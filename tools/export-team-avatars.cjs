// 导出团队专属头像的 512x512 圆形 PNG 与预览拼图
const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const avDir = path.join(root, 'src/renderer/settings/avatars');
const outDir = 'C:/qwuu/团队头像';
const sheetOut = path.join(root, '.film/viewshots/team-avatars-preview.png');
fs.mkdirSync(outDir, { recursive: true });

const items = [
  { name: '松暶啾橘', file: 'm-songjiu.svg', hint: '松针啾鸟与橘子' },
  { name: 'bwd我日你仙人', file: 'm-bwd2.svg', hint: '墨镜祥云猫仙人' },
  { name: '烤面包机', file: 'm-toaster.svg', hint: '弹吐司小面包机' },
  { name: '宋', file: 'm-song-seal.svg', hint: '朱砂「宋」字印章' }
].map((it) => ({
  ...it,
  b64: Buffer.from(fs.readFileSync(path.join(avDir, it.file), 'utf8')).toString('base64')
}));

app.disableHardwareAcceleration();

app.whenReady().then(async () => {
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: #f7f7f9; font-family: "Microsoft YaHei UI", "Microsoft YaHei", sans-serif; color: #18181b; padding: 34px 36px; width: 1060px; height: 390px; }
    h2 { font-size: 20px; font-weight: 600; letter-spacing: .01em; margin-bottom: 6px; }
    p.sub { font-size: 13px; color: #71717a; margin-bottom: 24px; }
    .row { display: flex; gap: 22px; }
    .card { width: 234px; background: #fff; border: 1px solid #e4e4e7; border-radius: 10px; padding: 22px 16px 18px; text-align: center; }
    .av { width: 136px; height: 136px; border-radius: 50%; margin: 0 auto 16px; overflow: hidden; border: 1px solid rgba(0,0,0,.08); }
    .av img { width: 100%; height: 100%; display: block; }
    .nm { font-size: 16px; font-weight: 600; margin-bottom: 5px; }
    .hint { font-size: 12px; color: #71717a; }
    #canvasHost { position: fixed; left: -9999px; top: -9999px; }
  </style></head><body>
    <h2>Aurora 团队专属头像</h2>
    <p class="sub">按每位成员的名字与风格定制 · 矢量绘制无限放大清晰</p>
    <div class="row">${items.map((it) => `
      <div class="card">
        <div class="av" id="prev-${it.file}"><img src="data:image/svg+xml;base64,${it.b64}"></div>
        <div class="nm">${it.name}</div>
        <div class="hint">${it.hint}</div>
      </div>`).join('')}
    </div>
    <div id="canvasHost"></div>
    <script>
      window.exportAvatars = async (items) => {
        const results = [];
        for (const it of items) {
          const img = new Image();
          img.src = 'data:image/svg+xml;base64,' + it.b64;
          await img.decode();
          const c = document.createElement('canvas');
          c.width = 512; c.height = 512;
          const ctx = c.getContext('2d');
          ctx.beginPath(); ctx.arc(256, 256, 256, 0, Math.PI * 2); ctx.closePath(); ctx.clip();
          ctx.drawImage(img, 0, 0, 512, 512);
          results.push({ name: it.name, data: c.toDataURL('image/png') });
        }
        return results;
      };
    </script>
  </body></html>`;

  const win = new BrowserWindow({ width: 1060, height: 390, show: false, webPreferences: { offscreen: true } });
  await win.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
  await new Promise((r) => setTimeout(r, 500));

  const imgs = items.map(({ name, b64 }) => ({ name, b64 }));
  const pngs = await win.webContents.executeJavaScript(`window.exportAvatars(${JSON.stringify(imgs)})`);
  for (const p of pngs) {
    const out = path.join(outDir, `Aurora头像_${p.name}.png`);
    fs.writeFileSync(out, Buffer.from(p.data.split(',')[1], 'base64'));
    console.log('written', out);
  }

  const shot = await win.webContents.capturePage();
  fs.writeFileSync(sheetOut, shot.toPNG());
  console.log('sheet', sheetOut);
  app.quit();
});
