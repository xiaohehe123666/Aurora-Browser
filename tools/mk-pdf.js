// 把 .film/pdfdoc/spec.html 打成 A4 PDF（含文档大纲），供内置 PDF 阅读器截图使用
const { app, BrowserWindow } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, '.film', 'pdfdoc', 'spec.html');
const OUT = path.join(ROOT, '.film', 'pdfdoc', 'aurora-spec.pdf');

app.whenReady().then(async () => {
  const win = new BrowserWindow({ width: 1200, height: 1600, show: false, webPreferences: { offscreen: false } });
  await win.loadFile(SRC);
  await new Promise((r) => setTimeout(r, 800));
  const buf = await win.webContents.printToPDF({
    pageSize: 'A4',
    printBackground: true,
    preferCSSPageSize: true,
    margins: { top: 0, bottom: 0, left: 0, right: 0 },
    generateTaggedPDF: true,
    generateDocumentOutline: true
  });
  fs.writeFileSync(OUT, buf);
  console.log('pdf', OUT, (buf.length / 1024).toFixed(0) + 'KB');
  app.quit();
});
