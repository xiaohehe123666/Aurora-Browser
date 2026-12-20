// 开发工具：生成应用图标（PNG + ICO），符号复用界面里的极光弧
// 用法：electron tools/make-icon.js
const { app, BrowserWindow, nativeImage } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

const ACCENT = '#0060df';

const html = `<!DOCTYPE html><html><body style="margin:0;background:transparent">
<div id="art" style="width:512px;height:512px;border-radius:116px;background:${ACCENT};
  display:flex;align-items:center;justify-content:center">
  <svg width="360" height="360" viewBox="0 0 320 320" fill="none">
    <path d="M40 208c44-84 96-126 152-126 40 0 72 24 96 74"
      stroke="#fff" stroke-width="30" stroke-linecap="round"/>
    <path d="M84 244c28-48 62-72 100-72 26 0 50 11 72 35"
      stroke="#fff" stroke-opacity=".52" stroke-width="30" stroke-linecap="round"/>
  </svg>
</div></body></html>`;

function buildIco(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);

  const entries = [];
  const payloads = [];
  let offset = 6 + images.length * 16;

  images.forEach(({ size, png }) => {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(png.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += png.length;
    entries.push(entry);
    payloads.push(png);
  });

  return Buffer.concat([header, ...entries, ...payloads]);
}

app.whenReady().then(async () => {
  const win = new BrowserWindow({
    width: 512,
    height: 512,
    show: false,
    frame: false,
    transparent: true,
    useContentSize: true,
    backgroundColor: '#00000000',
    webPreferences: { offscreen: false }
  });
  win.setBackgroundColor('#00000000');
  await win.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
  await new Promise((r) => setTimeout(r, 400));

  const shot = await win.webContents.capturePage();
  const base = shot.resize({ width: 512, height: 512, quality: 'best' });

  const out = path.join(__dirname, '..', 'assets');
  const big = base.toPNG();
  fs.writeFileSync(path.join(out, 'icon.png'), big);

  const sizes = [16, 32, 48, 256];
  const images = sizes.map((size) => ({
    size,
    png: base.resize({ width: size, height: size, quality: 'best' }).toPNG()
  }));
  fs.writeFileSync(path.join(out, 'icon-256.png'), images[3].png);
  fs.writeFileSync(path.join(out, 'icon.ico'), buildIco(images));

  console.log('icon written');
  app.quit();
});
