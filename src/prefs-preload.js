'use strict';

/**
 * 内置页面专用 preload，挂在所有标签页的 webview 上，但只在对应页面里暴露接口，普通网页拿不到任何东西。
 *  - aurora://settings → window.auroraPrefs（设置页）
 *  - aurora://music   → window.auroraPrefs（主题 / 语言）+ window.auroraMusic（音乐库 / 歌词 / 网易云）
 */
const { contextBridge, ipcRenderer, webUtils } = require('electron');

// 左键点击网页内容时通知宿主收起自绘菜单（隔离环境内监听，页面拿不到接口）
window.addEventListener('mousedown', (e) => {
  if (e.button === 0) {
    try { ipcRenderer.send('guest:dismiss-popup'); } catch { /* ignore */ }
  }
}, true);

/* ------------------------------ 普通网页增强（仅 http/https） ------------------------------ */
let guestCfg = { selectionTools: true, mouseGestures: true, superDrag: true, ttsRate: 1 };
try { guestCfg = Object.assign(guestCfg, ipcRenderer.sendSync('guest:config') || {}); } catch { /* ignore */ }
const isWebPage = /^https?:$/.test(location.protocol) && !(window.top !== window);

function hostSend(channel, payload) {
  try { ipcRenderer.sendToHost(channel, payload); } catch { /* ignore */ }
}

if (isWebPage) {
  /* ---- 划词工具条 ---- */
  if (guestCfg.selectionTools) {
    let selTimer = 0;
    const inEditable = (el) => {
      try {
        if (!el || !el.closest) return false;
        return !!el.closest('input, textarea, [contenteditable=""], [contenteditable="true"], [role="textbox"]');
      } catch { return false; }
    };
    window.addEventListener('mousedown', (e) => {
      if (e.button === 0) hostSend('aurora-page', { type: 'selection-clear' });
    }, true);
    window.addEventListener('scroll', () => hostSend('aurora-page', { type: 'selection-clear' }), true);
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' || e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'PageDown' || e.key === 'PageUp') {
        hostSend('aurora-page', { type: 'selection-clear' });
      }
    }, true);
    window.addEventListener('mouseup', (e) => {
      if (e.button !== 0) return;
      if (inEditable(e.target)) { hostSend('aurora-page', { type: 'selection-clear' }); return; }
      clearTimeout(selTimer);
      selTimer = setTimeout(() => {
        try {
          const sel = window.getSelection();
          const text = sel ? String(sel.toString() || '').replace(/\s+/g, ' ').trim() : '';
          if (!sel || sel.isCollapsed || text.length < 2 || text.length > 3000) {
            hostSend('aurora-page', { type: 'selection-clear' });
            return;
          }
          const range = sel.rangeCount ? sel.getRangeAt(0) : null;
          if (!range) return;
          const rect = range.getBoundingClientRect();
          if (!rect || (rect.width === 0 && rect.height === 0)) return;
          let box = range.getBoundingClientRect();
          // 多行选区：取首行与末行的外包框
          const rects = range.getClientRects();
          if (rects && rects.length) {
            let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
            for (const r of rects) {
              if (!r.width && !r.height) continue;
              left = Math.min(left, r.left); right = Math.max(right, r.right);
              top = Math.min(top, r.top); bottom = Math.max(bottom, r.bottom);
            }
            if (isFinite(left)) box = { left, right, top, bottom, width: right - left, height: bottom - top };
          }
          hostSend('aurora-page', {
            type: 'selection',
            text: text.slice(0, 3000),
            rect: { left: box.left, top: box.top, right: box.right, bottom: box.bottom, width: box.width, height: box.height },
            vw: window.innerWidth,
            vh: window.innerHeight,
            url: location.href,
            title: document.title || ''
          });
        } catch { /* ignore */ }
      }, 10);
    }, true);
  }

  /* ---- 鼠标手势（按住右键拖动） ---- */
  if (guestCfg.mouseGestures) {
    let down = false;
    let active = false;
    let sx = 0, sy = 0, ax = 0, ay = 0;
    let pattern = '';
    let lastDir = '';
    let suppressMenuUntil = 0;
    const DIR_THRESHOLD = 16;   // 起手阈值
    const STEP_THRESHOLD = 28;  // 每次换向阈值
    const dirFrom = (dx, dy) => (Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U'));

    window.addEventListener('mousedown', (e) => {
      if (e.button !== 2) return;
      down = true; active = false; pattern = ''; lastDir = '';
      sx = ax = e.clientX; sy = ay = e.clientY;
    }, true);

    window.addEventListener('mousemove', (e) => {
      if (!down) return;
      const dist = Math.hypot(e.clientX - sx, e.clientY - sy);
      if (!active && dist > DIR_THRESHOLD) {
        active = true;
        try { ipcRenderer.send('guest:gesture-start'); } catch { /* ignore */ }
      }
      if (!active) return;
      const dx = e.clientX - ax;
      const dy = e.clientY - ay;
      if (Math.abs(dx) < STEP_THRESHOLD && Math.abs(dy) < STEP_THRESHOLD) return;
      if (Math.abs(dx) < 12 && Math.abs(dy) < 12 && !lastDir) return;
      const dir = dirFrom(dx, dy);
      if (dir !== lastDir) {
        if (pattern.length < 3) pattern += dir;
        lastDir = dir;
        ax = e.clientX; ay = e.clientY;
        hostSend('aurora-gesture', { pattern, phase: 'move' });
      }
    }, true);

    window.addEventListener('mouseup', (e) => {
      if (e.button !== 2) return;
      if (!down) return;
      down = false;
      if (!active) return;
      active = false;
      suppressMenuUntil = Date.now() + 500;
      hostSend('aurora-gesture', { pattern, phase: 'end' });
      try { ipcRenderer.send('guest:gesture-done'); } catch { /* ignore */ }
    }, true);

    window.addEventListener('contextmenu', (e) => {
      if (Date.now() < suppressMenuUntil || active) {
        e.preventDefault();
        e.stopPropagation();
        try { ipcRenderer.send('guest:gesture-done'); } catch { /* ignore */ }
      }
    }, true);
  }

  /* ---- 超级拖拽 ---- */
  if (guestCfg.superDrag) {
    let payload = null;
    let startX = 0, startY = 0;
    let ready = false;
    let lastX = 0, lastY = 0;

    window.addEventListener('dragstart', (e) => {
      payload = null; ready = false;
      try {
        const t = e.target;
        let a = t && t.closest ? t.closest('a[href]') : null;
        let url = '';
        if (a) {
          url = a.href || '';
          if (window.top !== window) url = a.href || '';
        }
        if (url && /^https?:\/\//i.test(url)) {
          payload = { url };
        } else {
          const sel = window.getSelection();
          const text = sel ? String(sel.toString() || '').trim() : '';
          const el = e.target;
          const editable = el && el.closest && el.closest('input, textarea, [contenteditable=""], [contenteditable="true"]');
          if (text && text.length <= 500 && e.dataTransfer && e.dataTransfer.types && Array.from(e.dataTransfer.types).includes('text/plain') && !editable) {
            payload = { text: text.replace(/\s+/g, ' ') };
          }
        }
        if (payload) {
          startX = lastX = e.clientX || 0;
          startY = lastY = e.clientY || 0;
        }
      } catch { payload = null; }
    }, true);

    window.addEventListener('dragover', (e) => {
      if (!payload) return;
      try {
        const cx = e.clientX, cy = e.clientY;
        if (cx || cy) { lastX = cx; lastY = cy; }
        if (!ready && Math.hypot(lastX - startX, lastY - startY) > 32) ready = true;
        if (ready) { e.preventDefault(); try { e.dataTransfer.dropEffect = 'copy'; } catch { /* ignore */ } }
      } catch { /* ignore */ }
    }, true);

    window.addEventListener('drop', (e) => {
      if (!payload) return;
      const p = payload;
      payload = null; ready = false;
      try {
        if (e.clientX || e.clientY) { lastX = e.clientX; lastY = e.clientY; }
        if (Math.hypot(lastX - startX, lastY - startY) > 32) {
          e.preventDefault();
          e.stopPropagation();
          hostSend('aurora-drag', p);
        }
      } catch { /* ignore */ }
    }, true);

    window.addEventListener('dragend', () => {
      setTimeout(() => { payload = null; ready = false; }, 60);
    }, true);
  }
}

let isPrefs = false;
let isMusic = false;
try {
  isPrefs = location.protocol === 'aurora:' && location.hostname === 'settings';
  isMusic = location.protocol === 'aurora:' && location.hostname === 'music';
} catch { /* ignore */ }

if (isPrefs || isMusic) {
  let initial = { settings: {}, info: {}, account: null, sync: null };
  try {
    initial = ipcRenderer.sendSync('prefs:initial') || initial;
  } catch { /* ignore */ }

  contextBridge.exposeInMainWorld('auroraPrefs', isMusic ? {
    initial,
    onChanged: (cb) => {
      const fn = (_e, settings) => {
        try { cb(settings); } catch { /* ignore */ }
      };
      ipcRenderer.on('settings:changed', fn);
      return () => ipcRenderer.removeListener('settings:changed', fn);
    }
  } : {
    initial,
    load: () => ipcRenderer.invoke('prefs:load'),
    set: (patch) => ipcRenderer.invoke('settings:set', patch),
    pickImage: () => ipcRenderer.invoke('theme:pick-image'),
    pickAvatar: (opts) => ipcRenderer.invoke('avatar:pick', opts || {}),
    clearData: (payload) => ipcRenderer.invoke('data:clear', payload),
    command: (name) => ipcRenderer.send('prefs:command', name),
    system: {
      status: () => ipcRenderer.invoke('system:status'),
      setDefaultBrowser: () => ipcRenderer.invoke('system:set-default-browser')
    },
    permissions: {
      list: () => ipcRenderer.invoke('permissions:list'),
      set: (payload) => ipcRenderer.invoke('permissions:set', payload),
      clearHost: (payload) => ipcRenderer.invoke('permissions:clear-host', payload),
      clear: () => ipcRenderer.invoke('permissions:clear'),
      onChanged: (cb) => {
        const fn = (_e, rows) => {
          try { cb(rows); } catch { /* ignore */ }
        };
        ipcRenderer.on('permissions:changed', fn);
        return () => ipcRenderer.removeListener('permissions:changed', fn);
      }
    },
    /* 多用户配置档 */
    profiles: {
      list: () => ipcRenderer.invoke('profiles:list'),
      create: (payload) => ipcRenderer.invoke('profiles:create', payload),
      switch: (payload) => ipcRenderer.invoke('profiles:switch', payload),
      remove: (payload) => ipcRenderer.invoke('profiles:delete', payload)
    },
    privacy: {
      stats: () => ipcRenderer.invoke('privacy:stats')
    },
    /* 1.45.0 新增能力桥 */
    cloudSync: {
      status: () => ipcRenderer.invoke('cloudsync:status'),
      setConfig: (patch) => ipcRenderer.invoke('cloudsync:set-config', patch || {}),
      run: (opts) => ipcRenderer.invoke('cloudsync:run', opts || {}),
      test: () => ipcRenderer.invoke('cloudsync:test'),
      connectOneDrive: () => ipcRenderer.invoke('cloudsync:connect-onedrive'),
      disconnectOneDrive: () => ipcRenderer.invoke('cloudsync:disconnect-onedrive'),
      pickFolder: () => ipcRenderer.invoke('cloudsync:pick-folder'),
      openFolder: () => ipcRenderer.invoke('cloudsync:open-folder'),
      onStatus: (cb) => {
        const fn = (_e, st) => { try { cb(st); } catch { /* ignore */ } };
        ipcRenderer.on('cloudsync:status-changed', fn);
        return () => ipcRenderer.removeListener('cloudsync:status-changed', fn);
      }
    },
    browserImport: {
      detect: () => ipcRenderer.invoke('import:detect-browsers'),
      pickDir: () => ipcRenderer.invoke('import:pick-browser-dir'),
      run: (payload) => ipcRenderer.invoke('import:run', payload || {}),
      importPasswordCsv: (opts) => ipcRenderer.invoke('passwords:import-csv', opts || {}),
      exportPasswordCsv: () => ipcRenderer.invoke('passwords:export-csv'),
      pickKeywordIcon: () => ipcRenderer.invoke('keywords:pick-icon')
    },
    shortcuts: {
      list: () => ipcRenderer.invoke('shortcuts:list'),
      set: (id, accel) => ipcRenderer.invoke('shortcuts:set', { id, accel }),
      reset: (id) => ipcRenderer.invoke('shortcuts:reset', { id }),
      resetAll: () => ipcRenderer.invoke('shortcuts:reset', { all: true }),
      setRecording: (on) => ipcRenderer.send('shortcuts:recording', { on: !!on })
    },
    adblock: {
      state: () => ipcRenderer.invoke('adblock:state'),
      setEnabled: (id, enabled) => ipcRenderer.invoke('adblock:set-enabled', { id, enabled }),
      addCustom: (url, name) => ipcRenderer.invoke('adblock:add-custom', { url, name }),
      remove: (id) => ipcRenderer.invoke('adblock:remove', { id }),
      update: (id) => ipcRenderer.invoke('adblock:update', { id })
    },
    widevine: {
      status: () => ipcRenderer.invoke('widevine:status'),
      download: () => ipcRenderer.invoke('widevine:download'),
      pickDll: () => ipcRenderer.invoke('widevine:pick', { kind: 'dll' }),
      pickFolder: () => ipcRenderer.invoke('widevine:pick', { kind: 'dir' }),
      restart: () => ipcRenderer.invoke('widevine:restart')
    },
    privacyPlus: {
      overview: () => ipcRenderer.invoke('privacyPlus:overview')
    },
    onChanged: (cb) => {
      const fn = (_e, settings) => {
        try { cb(settings); } catch { /* ignore */ }
      };
      ipcRenderer.on('settings:changed', fn);
      return () => ipcRenderer.removeListener('settings:changed', fn);
    },

    /* 账户与同步（本地档案） */
    account: {
      signIn: (opts) => ipcRenderer.invoke('account:signin', opts || {}),
      cancelSignIn: () => ipcRenderer.send('account:signin-cancel'),
      unbind: () => ipcRenderer.invoke('account:unbind'),
      setSync: (patch) => ipcRenderer.invoke('sync:set', patch),
      syncNow: () => ipcRenderer.invoke('sync:now'),
      exportSettings: (opts) => ipcRenderer.invoke('settings:export', opts || {}),
      importSettings: (opts) => ipcRenderer.invoke('settings:import', opts || {}),
      resetSettings: () => ipcRenderer.invoke('settings:reset'),
      onChanged: (cb) => {
        const fn = (_e, payload) => {
          try { cb(payload); } catch { /* ignore */ }
        };
        ipcRenderer.on('account:changed', fn);
        return () => ipcRenderer.removeListener('account:changed', fn);
      }
    }
  });
}

// 音乐播放器：音乐库 / 歌词 / 网易云 / 拖入文件的真实路径
if (isMusic) {
  const invoke = (name, payload) => ipcRenderer.invoke(name, payload);
  contextBridge.exposeInMainWorld('auroraMusic', {
    library: () => invoke('music:library'),
    pick: () => invoke('music:pick'),
    addPaths: (paths) => invoke('music:add-paths', paths || []),
    update: (id, patch) => invoke('music:update', { id, patch }),
    remove: (ids) => invoke('music:remove', ids || []),
    saveState: (state) => invoke('music:state', state || {}),
    lyric: (id) => invoke('music:lyric', id),
    pickLrc: (id) => invoke('music:pick-lrc', id),
    search: (source, keywords, limit, offset) => invoke('music:search', { source: source || 'netease', keywords, limit, offset }),
    songUrl: (source, sid) => invoke('music:song-url', { source: source || 'netease', sid }),
    songDetail: (source, sid) => invoke('music:song-detail', { source: source || 'netease', sid }),
    onlineLyric: (source, sid) => invoke('music:online-lyric', { source: source || 'netease', sid }),
    onlineAdd: (entry) => invoke('music:online-add', entry || {}),
    qrKey: (source) => invoke('music:qr-key', source === 'qq' ? 'qq' : 'netease'),
    qrPoll: (key, source) => invoke('music:qr-poll', { key, source: source === 'qq' ? 'qq' : 'netease' }),
    loginStatus: (source) => invoke('music:login-status', source === 'qq' ? 'qq' : 'netease'),
    accounts: () => invoke('music:accounts'),
    logout: (source) => invoke('music:logout', source === 'qq' ? 'qq' : 'netease'),
    pathForFile: (file) => {
      try { return webUtils.getPathForFile(file) || ''; } catch { return ''; }
    }
  });
}

/* ------------------------------ 隐私体检中心桥（aurora://privacy） ------------------------------ */
try {
  if (location.protocol === 'aurora:' && location.hostname === 'privacy') {
    contextBridge.exposeInMainWorld('auroraPrivacy', {
      overview: () => ipcRenderer.invoke('privacyPlus:overview'),
      set: (patch) => ipcRenderer.invoke('settings:set', patch || {}),
      adblock: {
        state: () => ipcRenderer.invoke('adblock:state'),
        setEnabled: (id, enabled) => ipcRenderer.invoke('adblock:set-enabled', { id, enabled }),
        addCustom: (url, name) => ipcRenderer.invoke('adblock:add-custom', { url, name }),
        remove: (id) => ipcRenderer.invoke('adblock:remove', { id }),
        update: (id) => ipcRenderer.invoke('adblock:update', { id })
      },
      openSettings: (section) => ipcRenderer.invoke('privacyPlus:open-settings', section || 'privacy'),
      onUpdate: (cb) => {
        const fn = () => { try { cb(); } catch { /* ignore */ } };
        ipcRenderer.on('settings:changed', fn);
        return () => ipcRenderer.removeListener('settings:changed', fn);
      }
    });
  }
} catch { /* ignore */ }

/* ================================================================================================ */
/* 网页增强扩展（1.45.0）：视频倍速记忆/无损截帧/亮度滤镜、护眼暖色、自动播放拦截、安全网络配套元素隐藏 */
/* 仅运行于普通 http/https 顶层网页，所有 UI 纯实色灰阶无渐变，均带 data-aurora-ui 供观察器忽略 */
/* ================================================================================================ */
if (isWebPage) {
  (function auroraGuestPlus() {
    const TAG = '__aurora_plus_style__';
    const BAR_ID = '__aurora_vbar';
    const FILTER_ID = '__aurora_vfilter';
    const EYE_ID = '__aurora_eyecare';
    const TOAST_ID = '__aurora_toast';

    let live = {
      videoEnhance: guestCfg.videoEnhance !== false,
      eyeCare: !!guestCfg.eyeCare,
      eyeCareWarmth: Number(guestCfg.eyeCareWarmth) || 35,
      autoplayBlock: !!guestCfg.autoplayBlock,
      autoplayWhitelist: guestCfg.autoplayWhitelist || '',
      adblockCosmetic: guestCfg.adblockCosmetic !== false,
      cosmeticSelectors: Array.isArray(guestCfg.cosmeticSelectors) ? guestCfg.cosmeticSelectors : []
    };
    const savedSpeeds = Object.assign({}, guestCfg.videoSpeedBySite || {});
    const videoFilterBySite = {};
    let userInteracted = false;
    let activeVideo = null;
    let barVisible = false;
    let barDismissed = false;
    let hideBarTimer = 0;
    let toastTimer = 0;

    function ensureBaseStyle() {
      if (document.getElementById(TAG)) return;
      const st = document.createElement('style');
      st.id = TAG;
      st.textContent = `
        #${BAR_ID}, #${BAR_ID} button, #${FILTER_ID} { font-family: "Segoe UI", "Microsoft YaHei", system-ui, sans-serif !important; }
        #${BAR_ID} { position: fixed; z-index: 2147483600; display: flex; align-items: center; gap: 2px;
          padding: 3px 5px; border-radius: 7px; background: #202022 !important; color: #f4f4f5 !important;
          border: 1px solid rgba(255,255,255,0.14) !important; box-shadow: 0 4px 14px rgba(0,0,0,0.22) !important;
          font-size: 12px; line-height: 1; user-select: none; backdrop-filter: none !important; }
        #${BAR_ID} button { appearance: none !important; border: 0 !important; background: transparent !important;
          color: #e4e4e7 !important; cursor: pointer !important; height: 24px !important; min-width: 24px !important;
          padding: 0 6px !important; margin: 0 !important; border-radius: 4px !important; font-size: 12px !important;
          font-weight: 500 !important; box-shadow: none !important; text-shadow: none !important; letter-spacing: 0 !important; }
        #${BAR_ID} button:hover { background: rgba(255,255,255,0.11) !important; color: #ffffff !important; }
        #${BAR_ID} .aur-sep { width: 1px; height: 14px; background: rgba(255,255,255,0.16); margin: 0 3px; flex: none; }
        #${BAR_ID} .aur-rate { min-width: 46px !important; font-variant-numeric: tabular-nums; color: #ffffff !important; }
        #${FILTER_ID} { position: fixed; z-index: 2147483601; background: #202022 !important; color: #e4e4e7 !important;
          border: 1px solid rgba(255,255,255,0.14) !important; border-radius: 8px !important; padding: 10px 12px !important;
          width: 196px; box-shadow: 0 6px 20px rgba(0,0,0,0.26) !important; font-size: 12px !important; }
        #${FILTER_ID} .aur-frow { display: flex; align-items: center; justify-content: space-between; margin: 6px 0; color: #d4d4d8 !important; }
        #${FILTER_ID} input[type=range] { width: 112px !important; accent-color: #d4d4d8 !important; margin: 0 !important; }
        #${TOAST_ID} { position: fixed; left: 50%; bottom: 26px; transform: translateX(-50%); z-index: 2147483620;
          background: #202022 !important; color: #f4f4f5 !important; border: 1px solid rgba(255,255,255,0.16) !important;
          border-radius: 8px; padding: 8px 14px; font: 12px/1.4 "Segoe UI","Microsoft YaHei",sans-serif;
          pointer-events: none; box-shadow: 0 4px 16px rgba(0,0,0,0.25) !important; white-space: nowrap; }
      `;
      (document.head || document.documentElement).appendChild(st);
    }

    function toast(text, ms = 2400) {
      ensureBaseStyle();
      let el = document.getElementById(TOAST_ID);
      if (!el) {
        el = document.createElement('div');
        el.id = TOAST_ID;
        el.setAttribute('data-aurora-ui', 'toast');
        (document.body || document.documentElement).appendChild(el);
      }
      el.textContent = String(text || '');
      el.style.display = 'block';
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { try { el.style.display = 'none'; } catch { /* ignore */ } }, ms);
    }

    function report(action, ok, extra) {
      try {
        ipcRenderer.send('guest-video-report', Object.assign({ action, ok, host: location.hostname, at: Date.now() }, extra || {}));
      } catch { /* ignore */ }
    }

    function visibleVideos() {
      const out = [];
      const vids = document.querySelectorAll('video');
      const vw = window.innerWidth || 1280, vh = window.innerHeight || 800;
      for (const v of vids) {
        if (!v || !v.getBoundingClientRect) continue;
        const r = v.getBoundingClientRect();
        if (r.width < 120 || r.height < 80) continue;
        const overlapW = Math.min(r.right, vw) - Math.max(r.left, 0);
        const overlapH = Math.min(r.bottom, vh) - Math.max(r.top, 0);
        if (overlapW < 40 || overlapH < 40) continue;
        out.push({ v, area: overlapW * overlapH, r });
      }
      out.sort((a, b) => b.area - a.area);
      return out;
    }

    function bestVideo() {
      if (activeVideo && activeVideo.isConnected) {
        const r = activeVideo.getBoundingClientRect();
        if (r.width >= 80 && r.height >= 60) return activeVideo;
      }
      const list = visibleVideos();
      if (activeVideo && !list.length) return activeVideo;
      return list.length ? list[0].v : (activeVideo && activeVideo.isConnected ? activeVideo : null);
    }

    function currentSpeedRate() {
      const v = bestVideo();
      if (v && Number.isFinite(v.playbackRate)) return v.playbackRate;
      return savedSpeeds[location.hostname] || 1;
    }

    function setVideoSpeed(rate, fromUser = true) {
      const r = Math.round(Math.max(0.25, Math.min(16, Number(rate) || 1)) * 100) / 100;
      const target = bestVideo();
      document.querySelectorAll('video').forEach((v) => {
        try { if (v === target || (!v.paused && v.getBoundingClientRect().width > 100)) v.playbackRate = r; } catch { /* ignore */ }
      });
      if (fromUser) {
        savedSpeeds[location.hostname] = r;
        hostSend('aurora-page', { type: 'video-speed', host: location.hostname, rate: r });
      }
      syncBarRate(r);
      report('speed', true, { rate: r });
      toast('播放速度 ' + r.toFixed(2).replace(/\.00$/, '.0') + 'x', 1400);
      return r;
    }

    function syncBarRate(r) {
      const el = document.querySelector('#' + BAR_ID + ' .aur-rate');
      const val = r === undefined ? currentSpeedRate() : r;
      if (el) el.textContent = (Math.abs(val - Math.round(val)) < 0.001 ? val.toFixed(1) : val.toFixed(2).replace(/0$/, '')) + 'x';
    }

    async function captureFrame() {
      const v = bestVideo();
      if (!v || !v.videoWidth || !v.videoHeight) {
        toast('当前没有可截帧的视频画面');
        report('shot', false, { error: 'no-video' });
        return { ok: false, error: 'no-video' };
      }
      try {
        const c = document.createElement('canvas');
        c.width = v.videoWidth; c.height = v.videoHeight;
        const ctx = c.getContext('2d');
        ctx.drawImage(v, 0, 0, c.width, c.height);
        const dataUrl = c.toDataURL('image/png');
        const res = await ipcRenderer.invoke('video:save-frame', {
          dataUrl, width: c.width, height: c.height, host: location.hostname, title: document.title
        });
        if (res && res.ok) {
          toast('当前帧已无损保存：' + res.name, 3200);
          report('shot', true, { path: res.path, width: c.width, height: c.height });
        } else if (res && res.canceled) {
          report('shot', false, { canceled: true });
        } else {
          toast('截图保存失败');
          report('shot', false, { error: (res && res.error) || 'save-failed' });
        }
        return res || { ok: false };
      } catch (err) {
        toast('跨域保护限制了直接截帧，可使用「区域截图」保存画面', 3600);
        report('shot', false, { error: 'tainted-or-cors' });
        return { ok: false, error: 'tainted-or-cors' };
      }
    }

    function currentFilter() {
      return videoFilterBySite[location.hostname] || { b: 100, c: 100, s: 100 };
    }

    function applyFilter(cfg) {
      videoFilterBySite[location.hostname] = cfg;
      document.querySelectorAll('video').forEach((v) => {
        try {
          if (cfg.b === 100 && cfg.c === 100 && cfg.s === 100) v.style.removeProperty('filter');
          else v.style.setProperty('filter', `brightness(${cfg.b}%) contrast(${cfg.c}%) saturate(${cfg.s}%)`, '');
        } catch { /* ignore */ }
      });
    }

    function positionFilterPanel() {
      const fp = document.getElementById(FILTER_ID);
      const bar = document.getElementById(BAR_ID);
      if (!fp || !bar) return;
      const br = bar.getBoundingClientRect();
      const top = Math.max(8, br.top - fp.offsetHeight - 8);
      fp.style.left = Math.min(Math.max(8, br.right - 204), Math.max(8, (window.innerWidth || 800) - 208)) + 'px';
      fp.style.top = top + 'px';
    }

    function toggleFilterPanel(force) {
      ensureBaseStyle();
      let fp = document.getElementById(FILTER_ID);
      const show = force !== undefined ? force : !fp;
      if (!show) { if (fp) fp.remove(); return; }
      if (!fp) {
        fp = document.createElement('div');
        fp.id = FILTER_ID;
        fp.setAttribute('data-aurora-ui', 'filter');
        const cfg = currentFilter();
        fp.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;font-weight:600;color:#fff">画面调节</div>
          <div class="aur-frow"><span>亮度</span><input type="range" data-k="b" min="50" max="150" step="5" value="${cfg.b}"></div>
          <div class="aur-frow"><span>对比度</span><input type="range" data-k="c" min="50" max="150" step="5" value="${cfg.c}"></div>
          <div class="aur-frow"><span>饱和度</span><input type="range" data-k="s" min="50" max="150" step="5" value="${cfg.s}"></div>
          <div style="text-align:right;margin-top:8px"><button data-reset="1" style="background:#2c2c30;color:#f4f4f5;border:1px solid #3f3f46;border-radius:4px;padding:3px 10px;font-size:11px;cursor:pointer">恢复默认</button></div>
        `;
        (document.body || document.documentElement).appendChild(fp);
        fp.addEventListener('input', (e) => {
          const k = e.target && e.target.getAttribute('data-k');
          if (!k) return;
          const cur = Object.assign({}, currentFilter());
          cur[k] = Number(e.target.value);
          applyFilter(cur);
        });
        fp.querySelector('[data-reset]').addEventListener('click', () => {
          applyFilter({ b: 100, c: 100, s: 100 });
          fp.querySelectorAll('input[type=range]').forEach((inp) => { inp.value = '100'; });
        });
      }
      positionBar();
      positionFilterPanel();
    }

    function ensureBar() {
      ensureBaseStyle();
      let bar = document.getElementById(BAR_ID);
      if (bar) return bar;
      bar = document.createElement('div');
      bar.id = BAR_ID;
      bar.setAttribute('data-aurora-ui', 'vbar');
      bar.innerHTML = `
        <button type="button" data-a="down" title="减速 0.25x">−</button>
        <button type="button" class="aur-rate" data-a="reset" title="点击恢复 1 倍速">1.0x</button>
        <button type="button" data-a="up" title="加速 0.25x">＋</button>
        <div class="aur-sep"></div>
        <button type="button" data-a="shot" title="无损截取当前帧 PNG">截帧</button>
        <button type="button" data-a="filter" title="亮度 / 对比度 / 饱和度">调节</button>
        <div class="aur-sep"></div>
        <button type="button" data-a="close" title="隐藏本页增强条">✕</button>
      `;
      bar.addEventListener('click', (e) => {
        const b = e.target && e.target.closest('button');
        if (!b) return;
        e.preventDefault(); e.stopPropagation();
        const a = b.getAttribute('data-a');
        const cur = currentSpeedRate();
        if (a === 'up') setVideoSpeed(cur + 0.25);
        else if (a === 'down') setVideoSpeed(cur - 0.25);
        else if (a === 'reset') setVideoSpeed(1);
        else if (a === 'shot') captureFrame();
        else if (a === 'filter') toggleFilterPanel();
        else if (a === 'close') { barVisible = false; barDismissed = true; bar.style.display = 'none'; toggleFilterPanel(false); }
        pokeBarTimer();
      }, true);
      bar.addEventListener('mouseenter', () => clearTimeout(hideBarTimer));
      bar.addEventListener('mouseleave', () => pokeBarTimer());
      (document.body || document.documentElement).appendChild(bar);
      return bar;
    }

    function positionBar() {
      const bar = document.getElementById(BAR_ID);
      if (!bar || !barVisible) return;
      const v = bestVideo();
      if (!v) { bar.style.display = 'none'; return; }
      const r = v.getBoundingClientRect();
      if (r.width < 100 || r.height < 70 || r.bottom < 0 || r.top > (window.innerHeight || 800)) {
        bar.style.display = 'none';
        return;
      }
      bar.style.display = 'flex';
      const bw = bar.offsetWidth || 236, bh = bar.offsetHeight || 30;
      const left = Math.max(8, Math.min(window.innerWidth - bw - 8, r.left + (r.width - bw) / 2));
      const top = Math.max(8, Math.min(window.innerHeight - bh - 8, r.bottom - bh - 14));
      bar.style.left = Math.round(left) + 'px';
      bar.style.top = Math.round(top) + 'px';
      syncBarRate();
      positionFilterPanel();
    }

    function pokeBarTimer() {
      clearTimeout(hideBarTimer);
      hideBarTimer = setTimeout(() => {
        const bar = document.getElementById(BAR_ID);
        const fp = document.getElementById(FILTER_ID);
        if (bar && (!fp || !fp.isConnected)) { bar.style.display = 'none'; barVisible = false; }
      }, 2800);
    }

    window.addEventListener('play', (e) => {
      const v = e.target;
      if (!v || v.tagName !== 'VIDEO') return;
      activeVideo = v;
      const sp = savedSpeeds[location.hostname];
      if (sp && Number(sp) !== 1 && Math.abs((v.playbackRate || 1) - sp) > 0.01) {
        try { v.playbackRate = Number(sp); } catch { /* ignore */ }
      }
    }, true);

    document.addEventListener('mouseover', (e) => {
      if (!live.videoEnhance || barDismissed) return;
      if (e.target && e.target.closest && e.target.closest('[data-aurora-ui]')) return;
      const t = e.target;
      let v = null;
      if (t && t.tagName === 'VIDEO') v = t;
      else if (t && t.closest) {
        const wrap = t.closest('.html5-video-player, #movie_player, .bpx-player-container, .video-js, .player, [class*="player"]');
        if (wrap) { const cand = wrap.querySelector('video'); if (cand && cand.getBoundingClientRect().width >= 120) v = cand; }
      }
      if (v) {
        activeVideo = v;
        barVisible = true;
        ensureBar();
        positionBar();
        pokeBarTimer();
      }
    }, true);

    document.addEventListener('mousedown', (e) => {
      if (e.target && e.target.closest && e.target.closest('#' + FILTER_ID + ', #' + BAR_ID)) return;
      const fp = document.getElementById(FILTER_ID);
      if (fp) fp.remove();
    }, true);
    window.addEventListener('scroll', () => { if (barVisible) positionBar(); }, true);
    window.addEventListener('resize', () => { if (barVisible) positionBar(); });

    /* ---------- 自动播放拦截（非白名单且未发生用户交互时） ---------- */
    const manualAllowed = new WeakSet();
    function isAutoplayWhitelisted() {
      const raw = String(live.autoplayWhitelist || '');
      const host = location.hostname.toLowerCase();
      return raw.split(/[\s,，;]+/).map((s) => s.trim().toLowerCase().replace(/^\.+/, '')).filter(Boolean)
        .some((d) => host === d || host.endsWith('.' + d));
    }
    function guardAutoplayEl(el) {
      if (!el || (el.tagName !== 'VIDEO' && el.tagName !== 'AUDIO')) return;
      if (!live.autoplayBlock || userInteracted || isAutoplayWhitelisted() || manualAllowed.has(el)) return;
      try {
        if (el.paused) return;
        el.pause();
      } catch { /* ignore */ }
      report('autoplay-blocked', true, { tag: el.tagName.toLowerCase() });
      showAutoplayChip(el);
    }
    function showAutoplayChip(el) {
      if (!el || el.tagName !== 'VIDEO' || el.dataset.auroraAutoplayChip === '1') return;
      try {
        el.dataset.auroraAutoplayChip = '1';
        const chip = document.createElement('div');
        chip.setAttribute('data-aurora-ui', 'autoplay');
        chip.style.cssText = 'position:fixed;z-index:2147483590;background:#202022;color:#f4f4f5;border:1px solid rgba(255,255,255,.16);border-radius:6px;padding:5px 8px;font:12px "Segoe UI","Microsoft YaHei",sans-serif;display:flex;align-items:center;gap:8px;';
        const label = document.createElement('span');
        label.textContent = '已拦截自动播放';
        const btn = document.createElement('button');
        btn.textContent = '播放';
        btn.style.cssText = 'background:#f4f4f5;color:#18181b;border:0;border-radius:4px;padding:2px 8px;font-size:12px;cursor:pointer';
        btn.addEventListener('click', (e) => {
          e.preventDefault(); e.stopPropagation();
          manualAllowed.add(el);
          el.play().catch(() => {});
          chip.remove();
        }, true);
        chip.appendChild(label); chip.appendChild(btn);
        (document.body || document.documentElement).appendChild(chip);
        const place = () => {
          if (!el.isConnected || manualAllowed.has(el)) { chip.remove(); return; }
          const r = el.getBoundingClientRect();
          if (r.bottom < 0 || r.top > (window.innerHeight || 800)) { chip.style.display = 'none'; return; }
          chip.style.display = 'flex';
          chip.style.left = Math.max(8, r.left + 10) + 'px';
          chip.style.top = Math.max(8, Math.min((window.innerHeight || 800) - 40, r.top + 10)) + 'px';
        };
        place();
        window.addEventListener('scroll', place, { passive: true, capture: true });
        setTimeout(() => { try { chip.remove(); delete el.dataset.auroraAutoplayChip; } catch { /* ignore */ } }, 45000);
      } catch { /* ignore */ }
    }
    window.addEventListener('play', (e) => guardAutoplayEl(e.target), true);
    ['pointerdown', 'mousedown', 'touchstart', 'keydown'].forEach((ev) => {
      window.addEventListener(ev, () => { userInteracted = true; }, true);
    });
    setTimeout(() => {
      if (!live.autoplayBlock || userInteracted || isAutoplayWhitelisted()) return;
      document.querySelectorAll('video, audio').forEach((el) => guardAutoplayEl(el));
    }, 1800);

    /* ---------- 安全广告元素兜底：仅精确广告选择器 + 绝不碰播放器/含视频容器 ---------- */
    function applySafeCosmetic() {
      if (!live.adblockCosmetic || !live.cosmeticSelectors.length) return;
      let st = document.getElementById('__aurora_adclean_style');
      if (!st) {
        st = document.createElement('style');
        st.id = '__aurora_adclean_style';
        st.textContent = '.__aurora_ad_hidden{display:none!important}';
        (document.head || document.documentElement).appendChild(st);
      }
      for (const sel of live.cosmeticSelectors) {
        if (typeof sel !== 'string' || !sel || sel.length > 120) continue;
        let list;
        try { list = document.querySelectorAll(sel); } catch { continue; }
        for (const el of list) {
          if (!el || el.nodeType !== 1 || el.classList.contains('__aurora_ad_hidden')) continue;
          const tag = el.tagName;
          if (['HTML', 'BODY', 'MAIN', 'ARTICLE', 'NAV', 'HEADER', 'FOOTER'].includes(tag)) continue;
          try {
            if (el.matches('.html5-video-player, #movie_player, ytd-player, ytd-watch-flexy, ytd-watch-metadata, .bpx-player-container, .video-js')) continue;
            if (el.closest('.html5-video-player, #movie_player, ytd-player')) continue;
            if (el.querySelector('video, audio, canvas, .html5-video-player, #movie_player')) continue;
          } catch { continue; }
          el.classList.add('__aurora_ad_hidden');
        }
      }
    }
    if (live.adblockCosmetic) {
      setTimeout(applySafeCosmetic, 600);
      setTimeout(applySafeCosmetic, 2500);
      const mo = new MutationObserver((muts) => {
        let hasNew = false;
        for (const m of muts) {
          if (m.target && m.target.nodeType === 1 && m.target.closest && m.target.closest('[data-aurora-ui]')) continue;
          if (m.addedNodes && m.addedNodes.length) hasNew = true;
          if (hasNew) break;
        }
        if (hasNew) { clearTimeout(window.__auroraCosTimer); window.__auroraCosTimer = setTimeout(applySafeCosmetic, 900); }
      });
      try { mo.observe(document.documentElement, { childList: true, subtree: true }); } catch { /* ignore */ }
    }

    /* ---------- 护眼暖色模式 ---------- */
    function applyEyeCare() {
      let el = document.getElementById(EYE_ID);
      if (live.eyeCare) {
        if (!el) {
          el = document.createElement('div');
          el.id = EYE_ID;
          el.setAttribute('data-aurora-ui', 'eyecare');
          el.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;pointer-events:none;z-index:2147483580;background-color:#ff9d3c;';
          (document.body || document.documentElement).appendChild(el);
        }
        const warm = Math.max(0, Math.min(100, Number(live.eyeCareWarmth) || 35));
        el.style.opacity = String((warm / 100) * 0.30);
      } else if (el) el.remove();
    }
    applyEyeCare();

    /* ---------- 宿主指令与实时配置同步 ---------- */
    function handleCmd(msg) {
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'video') {
        if (msg.action === 'speed-up') setVideoSpeed(currentSpeedRate() + 0.25);
        else if (msg.action === 'speed-down') setVideoSpeed(currentSpeedRate() - 0.25);
        else if (msg.action === 'speed-normal') setVideoSpeed(1);
        else if (msg.action === 'set-speed' && msg.rate) setVideoSpeed(Number(msg.rate));
        else if (msg.action === 'shot') captureFrame();
        else if (msg.action === 'toggle-filter') { toggleFilterPanel(); positionBar(); }
      } else if (msg.type === 'ping-state') {
        report('state', true, {
          eyeCare: !!live.eyeCare, eyeCareEl: !!document.getElementById(EYE_ID),
          videoCount: document.querySelectorAll('video').length,
          barPresent: !!document.getElementById(BAR_ID),
          speed: currentSpeedRate()
        });
      }
    }
    try {
      ipcRenderer.on('aurora:guest-cmd', (_e, msg) => handleCmd(msg));
      ipcRenderer.on('aurora:guest-live', (_e, patch) => {
        if (!patch || typeof patch !== 'object') return;
        live = Object.assign({}, live, patch);
        if (patch.videoSpeedBySite) {
          Object.keys(patch.videoSpeedBySite).forEach((k) => { savedSpeeds[k] = patch.videoSpeedBySite[k]; });
        }
        applyEyeCare();
        if (!live.videoEnhance) {
          const bar = document.getElementById(BAR_ID); if (bar) bar.remove();
          toggleFilterPanel(false);
        }
        applySafeCosmetic();
      });
    } catch { /* ignore */ }

    try {
      window.__auroraGuestPlusTest = {
        setSpeed: (r) => setVideoSpeed(r, true),
        shot: () => captureFrame(),
        eyeCare: applyEyeCare,
        cosmetic: applySafeCosmetic,
        state: () => ({ live: Object.assign({}, live), eyeCareEl: !!document.getElementById(EYE_ID), savedSpeeds: Object.assign({}, savedSpeeds) })
      };
    } catch { /* ignore */ }
  })();
}
