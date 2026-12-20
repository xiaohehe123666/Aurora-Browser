// 开发工具：裁剪并放大截图，便于逐像素检查界面细节
// 用法：electron tools/crop.js <src> <out> <x> <y> <w> <h> [scale]
const { app, nativeImage } = require('electron');
const fs = require('node:fs');

app.whenReady().then(() => {
  const [src, out, x, y, w, h, scale] = process.argv.slice(2);
  const img = nativeImage.createFromPath(src);
  const cropped = img.crop({ x: +x, y: +y, width: +w, height: +h });
  const s = Number(scale || 1);
  const resized = s !== 1 ? cropped.resize({ width: Math.round(+w * s), quality: 'best' }) : cropped;
  fs.writeFileSync(out, resized.toPNG());
  console.log('ok', out, resized.getSize());
  app.quit();
});
