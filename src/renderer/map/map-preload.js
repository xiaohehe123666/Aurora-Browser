'use strict';

/**
 * 内置地图页 preload
 * 暴露：读配置、记忆图源与视野、检索、写剪贴板
 */

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('auroraMap', {
  config: () => ipcRenderer.invoke('map:config'),
  setProvider: (id) => ipcRenderer.invoke('map:set-provider', id),
  setView: (center, zoom) => ipcRenderer.invoke('map:set-view', { center, zoom }),
  search: (q, lat, lon) => ipcRenderer.invoke('map:search', { q, lat, lon }),
  reverse: (lat, lon) => ipcRenderer.invoke('map:reverse', { lat, lon }),
  copy: (text) => ipcRenderer.invoke('map:copy', text)
});
