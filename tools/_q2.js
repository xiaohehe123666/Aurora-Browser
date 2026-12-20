const { app, BrowserWindow, screen } = require('electron');
const path = require('node:path');
app.disableHardwareAcceleration();
app.whenReady().then(async () => {
  const a = screen.getPrimaryDisplay().workAreaSize;
  const win = new BrowserWindow({ width: a.width, height: a.height, show: false, frame: false });
  await win.loadFile(path.join(__dirname, '..', '.film', 'scenes.html'));
  const info = await win.webContents.executeJavaScript(`(async()=>{
    renderAt(7.2);
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    const s1 = document.getElementById('s1');
    const w = s1.querySelector('.wordmark');
    const b = w.getBoundingClientRect();
    const cs1 = getComputedStyle(s1), cw = getComputedStyle(w);
    return {
      s1: { op: cs1.opacity, disp: cs1.display, vis: cs1.visibility, tf: cs1.transform, z: cs1.zIndex },
      word: { op: cw.opacity, tf: cw.transform, rect: [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)], color: cw.color },
      top: (document.elementFromPoint(400, 500) || {}).id || 'none',
      stage: getComputedStyle(document.querySelector('.stage')).transform
    };
  })()`);
  console.log(JSON.stringify(info, null, 1));
  app.quit();
});
