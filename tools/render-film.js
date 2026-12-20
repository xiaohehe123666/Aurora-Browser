// 逐帧渲染宣传片：把 1920×1080 舞台按屏幕像素比截图，输出 JPEG 序列
const { app, BrowserWindow, screen } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

app.disableHardwareAcceleration();

const ROOT = path.join(__dirname, '..');
const SEQ = path.join(ROOT, '.film', 'seq');
const STILLS = path.join(ROOT, '.film', 'stills');
const FPS = Number(process.env.FILM_FPS || 30);
const TOTAL = Number(process.env.FILM_TOTAL || 64);
const LIMIT = Number(process.env.FILM_LIMIT || 0);   // 试渲染：只跑前 N 帧
const START = Number(process.env.FILM_START || 0);
const TO = Number(process.env.FILM_TO || 0);         // 预览：只渲染到第几秒（从头累计状态）
const SAVE_FROM = Number(process.env.FILM_SAVE_FROM || 0); // 预览：从第几秒开始落盘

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

  await win.loadFile(path.join(ROOT, '.film', 'scenes.html'));

  const info = await win.webContents.executeJavaScript('({ w: innerWidth, h: innerHeight, dpr: devicePixelRatio })');
  const k = info.w / 1920;
  await win.webContents.executeJavaScript(`document.querySelector('.stage').style.transform = 'scale(${k})'; true`);
  await new Promise((r) => setTimeout(r, 300));

  const meta = {
    fps: FPS,
    total: TOTAL,
    scale: k,
    dpr: info.dpr,
    cropW: Math.round(1920 * k * info.dpr),
    cropH: Math.round(1080 * k * info.dpr)
  };
  fs.writeFileSync(path.join(ROOT, '.film', 'frames-meta.json'), JSON.stringify(meta, null, 2));
  console.log('meta', JSON.stringify(meta));

  const count = LIMIT || Math.round((TO || TOTAL) * FPS);
  const saveFrom = Math.round(SAVE_FROM * FPS);
  if (SAVE_FROM > 0 && fs.existsSync(SEQ)) {
    for (const f of fs.readdirSync(SEQ)) if (f.endsWith('.jpg')) fs.unlinkSync(path.join(SEQ, f));
  }
  const t0 = Date.now();

  for (let n = START; n < count; n += 1) {
    const t = n / FPS;
    await win.webContents.executeJavaScript(`
      (async () => {
        renderAt(${t.toFixed(4)});
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        return true;
      })()
    `);
    // 隐藏窗口的合成器会滞后一帧：抓两次，取第二张
    await win.webContents.capturePage();
    const image = await win.webContents.capturePage();
    if (n >= saveFrom) {
      fs.writeFileSync(path.join(SEQ, `f${String(n).padStart(5, '0')}.jpg`), image.toJPEG(94));
    }

    if (n % 30 === 0 || n === count - 1) {
      const done = n - START + 1;
      const rate = done / ((Date.now() - t0) / 1000);
      process.stdout.write(`\rframe ${n + 1}/${count}  ${rate.toFixed(1)} fps`);
    }
  }

  // 关键帧留档，便于用图片检查
  for (const t of [3, 10, 18, 26, 34, 42, 49, 58]) {
    await win.webContents.executeJavaScript(`
      (async () => {
        renderAt(${t});
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        return true;
      })()
    `);
    const img = await win.webContents.capturePage();
    fs.writeFileSync(path.join(STILLS, `t${t}.png`), img.toPNG());
  }

  console.log(`\ndone in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  app.quit();
});
