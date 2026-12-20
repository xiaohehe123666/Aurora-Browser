// 诊断：量出各卡片在舞台坐标里的实际位置
const { app, BrowserWindow } = require('electron');
const path = require('node:path');
app.disableHardwareAcceleration();
const ROOT = path.join(__dirname, '..');

app.whenReady().then(async () => {
  const win = new BrowserWindow({ width: 1400, height: 800, show: false });
  await win.loadFile(path.join(ROOT, '.film', 'scenes4.html'));
  await new Promise((r) => setTimeout(r, 1000));
  const out = await win.webContents.executeJavaScript(`(() => {
    const stage = document.querySelector('.stage');
    const s = stage.getBoundingClientRect();
    const k = s.width / 1920;
    const box = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return sel + ' missing';
      const r = el.getBoundingClientRect();
      return sel + ' x=' + Math.round((r.left - s.left) / k) + ' y=' + Math.round((r.top - s.top) / k) +
        ' w=' + Math.round(r.width / k) + ' h=' + Math.round(r.height / k);
    };
    const res = [];
    for (const t of [34, 56.5, 64.5]) {
      window.renderAt(t);
      res.push('--- t=' + t);
      for (const sel of ['#w5', '#fb5', '#hl5', '#w8', '#st8', '#w9', '#w6', '#w4b', '#c2']) res.push(box(sel));
    }
    return res.join('\\n');
  })()`);
  console.log(out);
  app.quit();
});
