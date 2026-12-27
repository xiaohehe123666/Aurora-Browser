'use strict';

/**
 * 内置办公文档页面（aurora://office）的 preload
 * 仅暴露：读取文档字节、保存（原地写回 / 另存为）、用系统程序打开
 * 页面本身拿不到 Node，也拿不到任意文件系统访问
 */

const { contextBridge, ipcRenderer } = require('electron');

window.addEventListener('mousedown', (e) => {
  if (e.button === 0) {
    try { ipcRenderer.send('guest:dismiss-popup'); } catch { /* ignore */ }
  }
}, true);

contextBridge.exposeInMainWorld('auroraOffice', {
  fetchDoc: (src) => ipcRenderer.invoke('office:fetch', { src }),
  save: (payload) => ipcRenderer.invoke('office:save', payload),
  openExternal: (src) => ipcRenderer.invoke('office:open-external', { src })
});