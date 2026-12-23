'use strict';

/**
 * 内置页面专用 preload，挂在所有标签页的 webview 上，但只在对应页面里暴露接口，普通网页拿不到任何东西。
 *  - aurora://settings → window.auroraPrefs（设置页）
 *  - aurora://music   → window.auroraPrefs（主题 / 语言）+ window.auroraMusic（音乐库 / 歌词 / 网易云）
 */
const { contextBridge, ipcRenderer, webUtils } = require('electron');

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
