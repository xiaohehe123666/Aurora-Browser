const { app, BrowserWindow, screen } = require('electron');
const path = require('node:path'); const fs = require('node:fs');
app.disableHardwareAcceleration();
app.whenReady().then(async () => {
  const a = screen.getPrimaryDisplay().workAreaSize;
  const win = new BrowserWindow({ width: a.width, height: a.height, show: false, frame: false });
  await win.loadFile(path.join(__dirname, '..', '.film', 'scenes.html'));
  for (const t of [7.2, 7.45, 7.8, 23.2, 23.8, 30.9, 31.3, 47.7]) {
    await win.webContents.executeJavaScript(`(async()=>{renderAt(${t});await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));return 1})()`);
    await win.webContents.capturePage();
    const img = await win.webContents.capturePage();
    fs.writeFileSync(path.join(__dirname,'..','.film','stills',`x${t}.png`), img.toPNG());
  }
  console.log('ok'); app.quit();
});
