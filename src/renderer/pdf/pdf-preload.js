'use strict';

/**
 * PDF 阅读器页面（aurora://pdf）的 preload
 * 只暴露读取字节流与保存文件两项能力，页面本身拿不到 Node
 */

const { contextBridge, ipcRenderer } = require('electron');

window.addEventListener('mousedown', (e) => {
  if (e.button === 0) {
    try { ipcRenderer.send('guest:dismiss-popup'); } catch { /* ignore */ }
  }
}, true);

contextBridge.exposeInMainWorld('auroraPdf', {
  fetchPdf: (url) => ipcRenderer.invoke('pdf:fetch', { url }),
  save: (url, name) => ipcRenderer.invoke('pdf:save', { url, name }),
  // 请宿主把当前 PDF 交给内置办公编辑器，转成可编辑的 Word 文档
  toWord: () => ipcRenderer.sendToHost('pdf-to-word')
});
