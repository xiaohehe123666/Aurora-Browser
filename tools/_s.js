const { app, BrowserWindow, screen } = require('electron');
const path = require('node:path'); const fs = require('node:fs');
app.disableHardwareAcceleration();
app.whenReady().then(async () => {
  const a = screen.getPrimaryDisplay().workAreaSize;
  const win = new BrowserWindow({ width: a.width, height: a.height, show: false, frame: false });
  await win.loadFile(path.join(__dirname, '..', '.film', 'scenes.html'));
  const info = await win.webContents.executeJavaScript('({w:innerWidth,dpr:devicePixelRatio})');
  await win.webContents.executeJavaScript(`document.querySelector('.stage').style.transform='scale(${info.w / 1920})';true`);
  for (const [id, t] of [['s5', 38.9], ['s6', 46.9], ['s7', 54.9], ['s3', 22.9]]) {
    await win.webContents.executeJavaScript(`(async()=>{ renderAt(${t}); await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))); return 1 })()`);
    await win.webContents.capturePage();
    const img = await win.webContents.capturePage();
    fs.writeFileSync(path.join(__dirname, '..', '.film', 'stills', `still-${id}.png`), img.toPNG());
  }
  console.log('ok'); app.quit();
});
