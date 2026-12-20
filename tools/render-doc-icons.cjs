// 用 Electron 离屏渲染文档图标：preview.png（预览板） + 各图标 512px PNG
// 用法：electron tools/render-doc-icons.cjs
const { app, BrowserWindow, nativeImage } = require('electron');
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'assets', 'doc-icons');

app.commandLine.appendSwitch('force-device-scale-factor', '1');
app.disableHardwareAcceleration();

app.whenReady().then(async () => {
  const win = new BrowserWindow({
    width: 1600, height: 570, show: false, useContentSize: true,
    webPreferences: { offscreen: true, contextIsolation: true }
  });
  await win.loadFile(path.join(dir, 'sheet.html'));
  await new Promise((r) => setTimeout(r, 900));
  const shot = await win.webContents.capturePage();
  fs.writeFileSync(path.join(dir, 'preview.png'), shot.toPNG());
  console.log('preview.png', shot.getSize());

  // 单个图标 512px 透明底 PNG
  const dataUrls = await win.webContents.executeJavaScript(`(async () => {
    const out = {};
    for (const [k, f] of [['word','word.svg'],['excel','excel.svg'],['ppt','ppt.svg'],['pdf','pdf.svg']]) {
      const img = new Image();
      img.src = './' + f;
      await img.decode();
      const c = document.createElement('canvas');
      c.width = 512; c.height = 512;
      c.getContext('2d').drawImage(img, 0, 0, 512, 512);
      out[k] = c.toDataURL('image/png');
    }
    return out;
  })()`);
  for (const [k, url] of Object.entries(dataUrls)) {
    const buf = Buffer.from(String(url).split(',')[1], 'base64');
    fs.writeFileSync(path.join(dir, k + '.png'), buf);
    console.log(k + '.png', buf.length);
  }
  app.quit();
}).catch((e) => { console.error(e); app.exit(1); });