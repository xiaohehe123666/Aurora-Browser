'use strict';

/**
 * Aurora · 插件弹出窗宿主脚本
 * ---------------------------------------------------------------
 * 插件自己的 popup.html 跑在这个窗口里，但它默认以为自己在 Chrome 里：
 *   - chrome.tabs.query({active:true,currentWindow:true}) 在 Electron 里永远返回空
 *   - chrome.tabs.create 不存在
 *   - chrome.windows 不存在
 *   - 窗口尺寸不会跟着内容变
 * 这里在页面脚本之前补齐这几样，并把内容尺寸回报给主进程。
 */

const { ipcRenderer } = require('electron');

/* 主进程里存的上下文：标签列表 + 当前页（用同步 IPC 拿，命令行参数在部分环境会被吃掉） */
function readHost() {
  try {
    const ctx = ipcRenderer.sendSync('ext:popup:host');
    if (ctx && typeof ctx === 'object') return ctx;
  } catch (err) {
    sendLog('host ctx failed: ' + err.message);
  }
  return {};
}

const HOST = readHost();
const HOST_TABS = Array.isArray(HOST.tabs) ? HOST.tabs : [];
const ACTIVE = HOST.active || {};
sendLog('host args: ' + process.argv.length + ' | ' + JSON.stringify({ tabs: HOST_TABS.length, active: ACTIVE }));

function sendLog(msg) {
  try { ipcRenderer.send('ext:popup-log', String(msg)); } catch { /* ignore */ }
}

/* ------------------------------------------------------------------ */
/* 标签模型                                                            */
/* ------------------------------------------------------------------ */

/** 把宿主标签转成 chrome.tabs.Tab 的样子（id 用真实 webContents id，消息才能投递到位） */
function toTab(t, i) {
  const url = t.url || 'about:blank';
  return {
    id: Number(t.wcId) || (i + 1),
    index: typeof t.index === 'number' ? t.index : i,
    windowId: 0,
    active: !!t.active,
    highlighted: !!t.active,
    selected: !!t.active,
    pinned: !!t.pinned,
    incognito: !!t.incognito,
    url,
    pendingUrl: '',
    title: t.title || url,
    status: 'complete',
    audible: false,
    mutedInfo: { muted: false },
    favIconUrl: '',
    discarded: false
  };
}

let tabsCache = HOST_TABS
  .filter((t) => t && !t.aurora)
  .map(toTab)
  .filter((t) => t.id > 0);

/** 当前网页标签；标签列表还没建立时兜底造一个 */
function activeTab() {
  return tabsCache.find((t) => t.active)
    || (ACTIVE.wcId ? toTab({ ...ACTIVE, active: true }, 0) : null);
}

function patternMatch(pattern, url) {
  if (!pattern || pattern === '<all_urls>') return true;
  if (pattern === '*://*/*') return true;
  const esc = String(pattern)
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '.*')
    .replace(/\?/g, '.');
  try { return new RegExp(`^${esc}$`, 'i').test(url || ''); } catch { return true; }
}

/* ------------------------------------------------------------------ */
/* 兼容层                                                              */
/* ------------------------------------------------------------------ */

let patched = false;

function patchChrome() {
  if (patched) return true;
  const c = window.chrome;
  if (!c || !c.tabs) return false;
  patched = true;

  const tabs = c.tabs;

  /* ---- tabs.query：按宿主真实标签过滤，active 才算数 ---- */
  tabs.query = function query(info, cb) {
    const q = info || {};
    const wantCb = typeof cb === 'function';
    let list = tabsCache.map((t) => ({ ...t }));

    if (q.active === true) list = list.filter((t) => t.active);
    if (q.active === false) list = list.filter((t) => !t.active);
    if (q.highlighted === true) list = list.filter((t) => t.highlighted);
    if (q.pinned !== undefined) list = list.filter((t) => !!t.pinned === !!q.pinned);
    if (q.status) list = list.filter((t) => t.status === q.status);
    if (typeof q.index === 'number') list = list.filter((t) => t.index === q.index);
    if (q.title) {
      const needle = String(q.title).toLowerCase();
      list = list.filter((t) => String(t.title).toLowerCase().includes(needle));
    }
    if (q.url) {
      const pats = Array.isArray(q.url) ? q.url : [q.url];
      list = list.filter((t) => pats.some((p) => patternMatch(p, t.url)));
    }
    // 只支持单个窗口：windowId 不是 0 的都当作不存在
    if (typeof q.windowId === 'number' && q.windowId >= 0) list = [];

    if (q.active === true && !list.length) {
      const fallback = activeTab();
      list = fallback ? [{ ...fallback, active: true }] : [];
    }

    if (wantCb) { cb(list); return undefined; }
    return Promise.resolve(list);
  };

  /* ---- tabs.create：交给宿主开新标签 ---- */
  tabs.create = function create(props, cb) {
    const opts = props || {};
    const url = opts.url || '';
    const active = opts.active !== false;
    ipcRenderer.send('ext:tab-open', { url, active, opener: HOST.active && HOST.active.id });
    const tab = {
      id: -1, index: tabsCache.length, windowId: 0, active, highlighted: active,
      selected: active, pinned: false, incognito: false, url, title: url,
      status: 'complete', audible: false, mutedInfo: { muted: false }
    };
    if (typeof cb === 'function') { cb(tab); return undefined; }
    return Promise.resolve(tab);
  };

  /* ---- tabs.update：带 url 的交给我们导航，其余保持原样 ---- */
  const origUpdate = tabs.update;
  tabs.update = function update(tabId, props, cb) {
    if (props && props.url) {
      ipcRenderer.send('ext:tab-navigate', { wcId: Number(tabId) || 0, url: props.url });
      const tab = { ...(activeTab() || {}), id: Number(tabId) || -1, url: props.url };
      if (typeof cb === 'function') { cb(tab); return undefined; }
      return Promise.resolve(tab);
    }
    if (typeof origUpdate === 'function') {
      try { return origUpdate.call(tabs, tabId, props, cb); } catch { /* 忽略 */ }
    }
    if (typeof cb === 'function') { cb(activeTab()); return undefined; }
    return Promise.resolve(activeTab());
  };

  /* ---- tabs.getCurrent / get ---- */
  if (typeof tabs.getCurrent !== 'function') {
    tabs.getCurrent = function getCurrent(cb) {
      const t = activeTab();
      if (typeof cb === 'function') { cb(t); return undefined; }
      return Promise.resolve(t);
    };
  }

  /* ---- windows：Electron 完全没有，补一个单窗口版本 ---- */
  const makeWindow = (extra) => ({
    id: 0, focused: true, top: 0, left: 0, width: 1200, height: 800,
    incognito: false, type: 'normal', state: 'normal', alwaysOnTop: false,
    ...(extra || {})
  });
  const answer = (val, cb) => {
    if (typeof cb === 'function') { cb(val); return undefined; }
    return Promise.resolve(val);
  };
  if (!c.windows) {
    c.windows = {
      WINDOW_ID_NONE: -1,
      WINDOW_ID_CURRENT: -2,
      get: (_id, cb) => answer(makeWindow(), cb),
      getCurrent: (cb) => answer(makeWindow(), cb),
      getLastFocused: (cb) => answer(makeWindow(), cb),
      getAll: (cb) => answer([makeWindow()], cb),
      create: (props, cb) => {
        const url = props && props.url;
        if (url) ipcRenderer.send('ext:tab-open', { url, active: true });
        return answer(makeWindow(), cb);
      },
      update: (_id, _props, cb) => answer(makeWindow(), cb),
      remove: (_id, cb) => answer(undefined, cb)
    };
  }

  /* ---- action：Electron 没有浏览器工具栏，徽标改为回传给 Aurora 自己画 ---- */
  const act = c.action;
  if (act) {
    const origBadge = act.setBadgeText;
    act.setBadgeText = function setBadgeText(details, cb) {
      const text = (details && details.text) || '';
      try { ipcRenderer.send('ext:action', { badge: String(text).slice(0, 6) }); } catch { /* ignore */ }
      if (typeof origBadge === 'function') { try { return origBadge.call(act, details, cb); } catch { /* ignore */ } }
      if (typeof cb === 'function') cb();
      return Promise.resolve();
    };

    const origTitle = act.setTitle;
    act.setTitle = function setTitle(details, cb) {
      const title = (details && details.title) || '';
      try { ipcRenderer.send('ext:action', { title: String(title) }); } catch { /* ignore */ }
      if (typeof origTitle === 'function') { try { return origTitle.call(act, details, cb); } catch { /* ignore */ } }
      if (typeof cb === 'function') cb();
      return Promise.resolve();
    };
  }

  if (!c.tabs.get) {
    c.tabs.get = function get(id, cb) {
      const t = tabsCache.find((x) => x.id === Number(id)) || activeTab();
      if (typeof cb === 'function') { cb(t); return undefined; }
      return Promise.resolve(t);
    };
  }

  sendLog(`patched chrome (${tabsCache.length} tabs)`);
  return true;
}

if (!patchChrome()) {
  let tries = 0;
  const timer = setInterval(() => {
    if (patchChrome() || ++tries > 60) clearInterval(timer);
  }, 4);
}

/* ------------------------------------------------------------------ */
/* 尺寸回报                                                            */
/* ------------------------------------------------------------------ */

let lastSent = { w: 0, h: 0 };

function measure() {
  const b = document.body;
  if (!b) return null;
  const rect = b.getBoundingClientRect();
  const de = document.documentElement;
  const vw = window.innerWidth || de.clientWidth || 0;
  const vh = window.innerHeight || de.clientHeight || 0;
  const w = Math.max(Math.ceil(rect.width), Math.ceil(b.scrollWidth));
  const h = Math.max(Math.ceil(rect.height), Math.ceil(b.scrollHeight));
  return {
    w, h, vw, vh,
    fluidW: Math.abs(rect.width - vw) < 3,
    fluidH: Math.abs(h - vh) < 3
  };
}

function report() {
  const m = measure();
  if (!m || !m.w || !m.h) return;
  if (Math.abs(m.w - lastSent.w) < 2 && Math.abs(m.h - lastSent.h) < 2) return;
  lastSent = { w: m.w, h: m.h };
  try { ipcRenderer.send('ext:popup:size', m); } catch { /* ignore */ }
}

let reportTimer = null;
function reportSoon() {
  clearTimeout(reportTimer);
  reportTimer = setTimeout(report, 60);
}

document.addEventListener('DOMContentLoaded', () => {
  report();
  setTimeout(report, 150);
  setTimeout(report, 500);
  setTimeout(report, 1200);
});

window.addEventListener('load', () => {
  reportSoon();
  setTimeout(report, 300);
});

try {
  const ro = new ResizeObserver(reportSoon);
  ro.observe(document.documentElement);
  if (document.body) ro.observe(document.body);
} catch { /* 老环境没有 ResizeObserver */ }

/* 内容里异步插进来的节点（列表、加载态）也顺手量一次 */
try {
  const mo = new MutationObserver(reportSoon);
  mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'hidden'] });
} catch { /* ignore */ }

/* ------------------------------------------------------------------ */
/* 和后台脚本的桥                                                      */
/* ------------------------------------------------------------------ */

/** 把当前页同步给后台：后台的 tabs.query 靠它判断 active */
try {
  if (window.chrome && window.chrome.runtime && ACTIVE && ACTIVE.url) {
    window.chrome.runtime.sendMessage({
      type: '__aurora_sync',
      tab: { url: ACTIVE.url, title: ACTIVE.title || ACTIVE.url }
    });
  }
} catch { /* 没有后台的插件忽略 */ }

/** 后台想开标签时，通过这里转给宿主 */
try {
  if (window.chrome && window.chrome.runtime && window.chrome.runtime.onMessage) {
    window.chrome.runtime.onMessage.addListener((msg) => {
      if (msg && msg.type === '__aurora_call' && msg.call === 'tab-open' && msg.url) {
        ipcRenderer.send('ext:tab-open', { url: msg.url, active: true });
      }
    });
  }
} catch { /* ignore */ }
