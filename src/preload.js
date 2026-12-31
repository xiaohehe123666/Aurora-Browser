'use strict';

const { contextBridge, ipcRenderer, webUtils } = require('electron');

/** 允许界面订阅的主进程通道白名单 */
const INBOUND = [
  'win:state',
  'command',
  'zoom-wheel',
  'window-open',
  'download:new',
  'download:progress',
  'download:done',
  'guest:html-fullscreen',
  'guest:crashed',
  'context-menu',
  'popup:close',
  'pdf:detected',
  'ext:changed',
  'ext:action',
  'ext:popup-closed',
  'ext:popup-error',
  'settings:changed',
  'data:cleared',
  'guest:msg',
  'update:progress',
  'permission:ask',
  'permission:resolved',
  'permissions:changed',
  'media:found',
  'media:progress',
  'readlater:changed',
  'data:changed',
  'tabs:merge-in'
];

contextBridge.exposeInMainWorld('aurora', {
  /* 窗口 */
  win: {
    minimize: () => ipcRenderer.send('win:minimize'),
    toggleMaximize: () => ipcRenderer.send('win:maximize'),
    close: () => ipcRenderer.send('win:close'),
    quit: () => ipcRenderer.send('win:quit'),
    toggleFullscreen: () => ipcRenderer.send('win:fullscreen-toggle'),
    zoomWindow: (delta) => ipcRenderer.invoke('app:zoom-window', { delta }),
    create: () => ipcRenderer.invoke('win:new'),
    context: () => { try { return ipcRenderer.sendSync('win:id-sync'); } catch { return { winId: '', isPrimary: true }; } },
    dragPoll: () => ipcRenderer.invoke('win:drag-poll'),
    detachTab: (payload) => ipcRenderer.invoke('tabs:detach', payload || {})
  },

  /* 数据 */
  store: {
    load: () => ipcRenderer.invoke('store:load'),
    setSettings: (patch) => ipcRenderer.invoke('settings:set', patch),
    addBookmark: (payload) => ipcRenderer.invoke('bookmarks:add', payload),
    removeBookmark: (payload) => ipcRenderer.invoke('bookmarks:remove', payload),
    renameBookmark: (payload) => ipcRenderer.invoke('bookmarks:rename', payload),
    reorderBookmarks: (ids) => ipcRenderer.invoke('bookmarks:reorder', ids),
    addHistory: (payload) => ipcRenderer.invoke('history:add', payload),
    listHistory: (payload) => ipcRenderer.invoke('history:list', payload),
    removeHistory: (payload) => ipcRenderer.invoke('history:remove', payload),
    clearHistory: () => ipcRenderer.invoke('history:clear'),
    listDownloads: () => ipcRenderer.invoke('downloads:list'),
    clearDownloads: (payload) => ipcRenderer.invoke('downloads:clear', payload),
    openDownload: (payload) => ipcRenderer.invoke('downloads:open', payload),
    showDownload: (payload) => ipcRenderer.invoke('downloads:show', payload),
    pauseDownload: ({ id } = {}) => ipcRenderer.invoke('downloads:pause', { id }),
    resumeDownload: ({ id } = {}) => ipcRenderer.invoke('downloads:resume', { id }),
    cancelDownload: ({ id } = {}) => ipcRenderer.invoke('downloads:cancel', { id }),
    retryDownload: ({ id } = {}) => ipcRenderer.invoke('downloads:retry', { id }),
    loadWorkspaces: () => ipcRenderer.invoke('workspaces:load'),
    saveWorkspaces: (payload) => ipcRenderer.invoke('workspaces:save', payload),
    clearData: (payload) => ipcRenderer.invoke('data:clear', payload),
    saveSession: (payload) => ipcRenderer.send('session:save', payload),
    importBookmarks: (payload) => ipcRenderer.invoke('bookmarks:import', payload),
    exportBookmarks: (payload) => ipcRenderer.invoke('bookmarks:export', payload),
    setSiteZoom: (payload) => ipcRenderer.invoke('zoom:set', payload)
  },

  /* 标签页能力 */
  tab: {
    capture: (payload) => ipcRenderer.invoke('tab:capture', payload),
    replaceMisspelling: (payload) => ipcRenderer.send('tab:replace-misspelling', payload),
    memory: (payload) => ipcRenderer.invoke('tab:memory', payload),
    savePdf: (payload) => ipcRenderer.invoke('tab:print-pdf', payload)
  },

  /* 稍后读 / 阅读清单 */
  readLater: {
    list: () => ipcRenderer.invoke('readlater:list'),
    add: (payload) => ipcRenderer.invoke('readlater:add', payload),
    remove: (payload) => ipcRenderer.invoke('readlater:remove', payload),
    mark: (payload) => ipcRenderer.invoke('readlater:mark', payload),
    clear: () => ipcRenderer.invoke('readlater:clear')
  },

  /* AI 侧栏（OpenAI 兼容接口） */
  ai: {
    chat: (payload) => ipcRenderer.invoke('ai:chat', payload)
  },

  /* 网页媒体嗅探与下载 */
  media: {
    list: (payload) => ipcRenderer.invoke('media:list', payload),
    clear: (payload) => ipcRenderer.invoke('media:clear', payload),
    downloadHls: (payload) => ipcRenderer.invoke('media:download-hls', payload)
  },

  /* 录屏 */
  record: {
    sources: () => ipcRenderer.invoke('record:sources'),
    save: (payload) => ipcRenderer.invoke('record:save', payload)
  },

  /* 隐私与配置档 */
  privacy: {
    stats: () => ipcRenderer.invoke('privacy:stats')
  },
  profiles: {
    list: () => ipcRenderer.invoke('profiles:list'),
    create: (payload) => ipcRenderer.invoke('profiles:create', payload),
    switch: (payload) => ipcRenderer.invoke('profiles:switch', payload),
    remove: (payload) => ipcRenderer.invoke('profiles:delete', payload)
  },

  /* 站点权限 */
  permissions: {
    list: () => ipcRenderer.invoke('permissions:list'),
    respond: (payload) => ipcRenderer.invoke('permissions:respond', payload),
    set: (payload) => ipcRenderer.invoke('permissions:set', payload),
    clearHost: (payload) => ipcRenderer.invoke('permissions:clear-host', payload),
    clear: () => ipcRenderer.invoke('permissions:clear')
  },

  /* 系统集成 */
  system: {
    status: () => ipcRenderer.invoke('system:status'),
    setDefaultBrowser: () => ipcRenderer.invoke('system:set-default-browser')
  },

  /* 截图 OCR / 二维码 */
  vision: {
    ocr: (payload) => ipcRenderer.invoke('vision:ocr', payload),
    qr: (payload) => ipcRenderer.invoke('vision:qr', payload)
  },

  /* 网页应用（PWA） */
  pwa: {
    list: () => ipcRenderer.invoke('pwa:list'),
    install: (payload) => ipcRenderer.invoke('pwa:install', payload),
    open: (id) => ipcRenderer.invoke('pwa:open', { id }),
    remove: (id) => ipcRenderer.invoke('pwa:remove', { id })
  },

  /* 无痕模式 */
  private: {
    clear: () => ipcRenderer.invoke('private:clear')
  },

  /* 地址栏搜索联想 */
  search: {
    suggest: (payload) => ipcRenderer.invoke('search:suggest', payload)
  },

  /* 笔记 */
  notes: {
    list: () => ipcRenderer.invoke('notes:list'),
    save: (payload) => ipcRenderer.invoke('notes:save', payload),
    remove: (payload) => ipcRenderer.invoke('notes:remove', payload)
  },

  /* 日历 */
  calendar: {
    list: () => ipcRenderer.invoke('calendar:list'),
    save: (payload) => ipcRenderer.invoke('calendar:save', payload),
    remove: (payload) => ipcRenderer.invoke('calendar:remove', payload)
  },

  /* 插件 */
  ext: {
    list: () => ipcRenderer.invoke('ext:list'),
    store: () => ipcRenderer.invoke('ext:store'),
    install: (id) => ipcRenderer.invoke('ext:install', { id }),
    installStore: (id) => ipcRenderer.invoke('ext:install-store', { id }),
    openStore: (id) => ipcRenderer.invoke('ext:open-store', { id }),
    installFolder: () => ipcRenderer.invoke('ext:install-folder'),
    installFile: () => ipcRenderer.invoke('ext:install-file'),
    toggle: (payload) => ipcRenderer.invoke('ext:toggle', payload),
    remove: (id) => ipcRenderer.invoke('ext:remove', { id }),
    run: (payload) => ipcRenderer.invoke('ext:run', payload),
    popup: (payload) => ipcRenderer.invoke('ext:popup', payload),
    options: (id) => ipcRenderer.invoke('ext:options', { id }),
    newTab: () => ipcRenderer.invoke('ext:newtab'),
    closePopup: () => ipcRenderer.invoke('ext:close-popup'),
    openFolder: () => ipcRenderer.invoke('ext:open-folder')
  },

  /* 站点图标（favicon）：主进程抓取后返回 data URL */
  site: {
    icon: (payload) => ipcRenderer.invoke('site:icon', payload)
  },

  /* 系统 */
  shell: {
    openExternal: (payload) => ipcRenderer.invoke('shell:openExternal', payload),
    showDownloads: () => ipcRenderer.invoke('shell:showDownloads')
  },

  about: () => ipcRenderer.invoke('app:about'),

  /* 密码库（本机加密保存，仅在主窗口界面调用） */
  passwords: {
    list: () => ipcRenderer.invoke('passwords:list'),
    save: (payload) => ipcRenderer.invoke('passwords:save', payload),
    get: (payload) => ipcRenderer.invoke('passwords:get', payload),
    remove: (payload) => ipcRenderer.invoke('passwords:delete', payload),
    clear: () => ipcRenderer.invoke('passwords:clear'),
    never: (payload) => ipcRenderer.invoke('passwords:never', payload),
    resetNever: () => ipcRenderer.invoke('passwords:reset-never'),
    match: (payload) => ipcRenderer.invoke('passwords:match', payload)
  },

  /* 网页翻译 */
  translate: {
    texts: (payload) => ipcRenderer.invoke('translate:texts', payload)
  },

  /* 自动更新 */
  update: {
    check: () => ipcRenderer.invoke('update:check'),
    download: (payload) => ipcRenderer.invoke('update:download', payload),
    cancel: () => ipcRenderer.invoke('update:cancel'),
    install: () => ipcRenderer.invoke('update:install'),
    openRelease: (payload) => ipcRenderer.invoke('update:open', payload),
    status: () => ipcRenderer.invoke('update:status')
  },

  /* 拖入文件时取本地路径（Electron 32+ 只能用 webUtils） */
  filePath: (file) => {
    try { return webUtils.getPathForFile(file) || ''; } catch { return (file && file.path) || ''; }
  },

  /* 应用级 */
  app: {
    setLanguage: (code) => ipcRenderer.invoke('app:set-language', code)
  },

  /* 外观 */
  theme: {
    pickImage: () => ipcRenderer.invoke('theme:pick-image')
  },

  /* PDF 阅读器（宿主侧） */
  pdf: {
    config: () => ipcRenderer.invoke('pdf:config')
  },

  /* 内置办公文档编辑器（宿主侧） */
  office: {
    config: () => ipcRenderer.invoke('office:config')
  },

  /* 内置地图（宿主侧） */
  map: {
    config: () => ipcRenderer.invoke('map:config'),
    search: (payload) => ipcRenderer.invoke('map:search', payload)
  },

  /* 天气（标签栏天气胶囊） */
  weather: {
    load: (payload) => ipcRenderer.invoke('weather:load', payload),
    setPlace: (place) => ipcRenderer.invoke('weather:place', place)
  },

  /* 事件订阅 */
  on: (channel, callback) => {
    if (!INBOUND.includes(channel)) return () => {};
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on(channel, listener);
    return () => ipcRenderer.removeListener(channel, listener);
  }
});
