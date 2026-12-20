// 诊断：查看 renderAt 在各时间点激活了哪个场景
const { app, BrowserWindow } = require('electron');
const path = require('node:path');

app.disableHardwareAcceleration();
const ROOT = path.join(__dirname, '..');

app.whenReady().then(async () => {
  const win = new BrowserWindow({ width: 1200, height: 700, show: false });
  const errors = [];
  win.webContents.on('console-message', (_e, level, msg) => errors.push(`[${level}] ${msg}`));
  await win.loadFile(path.join(ROOT, '.film', 'scenes4.html'));
  await new Promise((r) => setTimeout(r, 1200));

  const probe = await win.webContents.executeJavaScript(`(() => {
    const out = { total: window.FILM_TOTAL };
    for (const t of [53.5, 56.5, 60.0, 62.0, 64.5, 70.0, 74.5]) {
      window.renderAt(t);
      const active = [...document.querySelectorAll('.scene')].filter(s => s.style.opacity === '1').map(s => s.id);
      out[t] = active.join(',');
    }
    return JSON.stringify(out);
  })()`);
  console.log('probe', probe);
  console.log('console', errors.slice(-8).join(' | '));
  app.quit();
});
