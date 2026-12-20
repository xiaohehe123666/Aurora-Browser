// 逐帧渲染宣传片 IV（1.5–1.7 功能片）：舞台 → JPEG 序列
const { app, BrowserWindow, screen } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

app.disableHardwareAcceleration();

const ROOT = path.join(__dirname, '..');
const SEQ = path.join(ROOT, '.film', 'seq4');
const STILLS = path.join(ROOT, '.film', 'stills4');
const FPS = Number(process.env.FILM_FPS || 24);
const FROM = Number(process.env.FILM_FROM || 0);
const TO = Number(process.env.FILM_TO || 0);
const STILL_TIMES = (process.env.FILM_STILLS || '').split(',').map(Number).filter((n) => n >= 0);

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

app.whenReady().then(async () => {
  fs.mkdirSync(SEQ, { recursive: true });
  fs.mkdirSync(STILLS, { recursive: true });

  const area = screen.getPrimaryDisplay().workAreaSize;
  const win = new BrowserWindow({
    width: area.width,
    height: area.height,
    show: false,
    frame: false,
    backgroundColor: '#000000',
    webPreferences: { offscreen: false, backgroundThrottling: false }
  });

  await win.loadFile(path.join(ROOT, '.film', 'scenes4.html'));
  await delay(1200);

  const info = await win.webContents.executeJavaScript(
    '({ w: innerWidth, h: innerHeight, dpr: devicePixelRatio, total: window.FILM_TOTAL })'
  );
  const k = info.w / 1920;
  await win.webContents.executeJavaScript(`document.querySelector('.stage').style.transform = 'scale(${k})'; true`);
  await delay(500);

  const total = info.total;
  const meta = {
    fps: FPS,
    total,
    scale: k,
    dpr: info.dpr,
    cropW: Math.floor(1920 * k * info.dpr) & ~1,
    cropH: Math.floor(1080 * k * info.dpr) & ~1
  };
  fs.writeFileSync(path.join(ROOT, '.film', 'frames4-meta.json'), JSON.stringify(meta, null, 2));
  console.log('meta', JSON.stringify(meta));

  for (const t of STILL_TIMES) {
    await win.webContents.executeJavaScript(`
      (async () => {
        renderAt(${t});
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        return true;
      })()
    `);
    await delay(340);
    const img = await win.webContents.capturePage();
    fs.writeFileSync(path.join(STILLS, `t${t.toFixed(2)}.png`), img.toPNG());
  }
  if (STILL_TIMES.length) console.log('stills', STILL_TIMES.join(','));

  if (process.env.FILM_ONLY_STILLS) {
    app.quit();
    return;
  }

  const end = TO > 0 ? Math.min(TO, total) : total;
  const n0 = Math.round(FROM * FPS);
  const n1 = Math.round(end * FPS);
  const t0 = Date.now();

  for (let n = n0; n < n1; n += 1) {
    const t = n / FPS;
    await win.webContents.executeJavaScript(`
      (async () => {
        renderAt(${t.toFixed(4)});
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        return true;
      })()
    `);
    await win.webContents.capturePage();
    const image = await win.webContents.capturePage();
    fs.writeFileSync(path.join(SEQ, `f${String(n).padStart(5, '0')}.jpg`), image.toJPEG(95));

    if (n % 24 === 0 || n === n1 - 1) {
      const done = n - n0 + 1;
      const rate = done / ((Date.now() - t0) / 1000);
      process.stdout.write(`\rframe ${n + 1}/${n1}  ${rate.toFixed(2)} fps  eta ${((n1 - n) / Math.max(rate, 0.01) / 60).toFixed(1)}min`);
    }
  }

  console.log(`\ndone ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  app.quit();
});
