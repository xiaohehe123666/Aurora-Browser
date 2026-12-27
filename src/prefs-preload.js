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
