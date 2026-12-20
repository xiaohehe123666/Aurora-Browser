const { app, BrowserWindow, screen } = require('electron');
const path = require('node:path'); const fs = require('node:fs');
app.disableHardwareAcceleration();

const bright = (img) => {
  const { width, height } = img.getSize();
  const b = img.toBitmap();
  let sum = 0, n = 0;
  for (let y = 0; y < height; y += 7) for (let x = 0; x < width; x += 7) {
    const i = (y * width + x) * 4; sum += b[i] + b[i + 1] + b[i + 2]; n += 3;
  }
  return (sum / n).toFixed(2);
};

const variants = [
  ['base', ''],
  ['t5-control', 'renderAt(5); return 1;'],
  ['s1-no-transform', `document.getElementById('s1').style.transform='none';`],
  ['s1-rot-only', `document.getElementById('s1').style.transform='rotateY(-30deg)';`],
  ['s1-transz', `document.getElementById('s1').style.transform='translateZ(-40px)';`],
  ['hide-others', `document.querySelectorAll('.scene').forEach((s,i)=>{ if(i!==0) s.style.display='none' });`],
  ['no-flash', `document.getElementById('flash').style.display='none';`],
  ['no-camera', `document.getElementById('camera').style.transform='none';`],
  ['no-bf', `document.querySelectorAll('.scene').forEach(s=>s.style.backfaceVisibility='visible');`]
];

app.whenReady().then(async () => {
  const a = screen.getPrimaryDisplay().workAreaSize;
  const win = new BrowserWindow({ width: a.width, height: a.height, show: false, frame: false });
  await win.loadFile(path.join(__dirname, '..', '.film', 'scenes.html'));
  for (const [tag, js] of variants) {
    await win.webContents.reload();
    await new Promise(r => setTimeout(r, 300));
    await win.webContents.executeJavaScript(`(async()=>{ renderAt(7.2); ${js} await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))); return 1 })()`);
    await win.webContents.capturePage();
    const img = await win.webContents.capturePage();
    fs.writeFileSync(path.join(__dirname,'..','.film','stills',`v-${tag}.png`), img.toPNG());
    console.log(tag, 'brightness', bright(img));
  }
  app.quit();
});
