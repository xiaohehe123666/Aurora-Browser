// 指南页截图：用 Electron 渲染 src/renderer/guide/index.html 并截图
// 用法：GUIDE_OUT=路径 GUIDE_WAIT=毫秒 GUIDE_THEME=light|dark GUIDE_LANG=en GUIDE_SCROLL=1200 GUIDE_H=900
const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');

const root = 'C:/qwuu/Aurora';
const out = process.env.GUIDE_OUT || path.join(root, '.film/guide/guide.png');
const wait = Number(process.env.GUIDE_WAIT || 4500);
const theme = process.env.GUIDE_THEME || '';
const lang = process.env.GUIDE_LANG || '';
const scroll = Number(process.env.GUIDE_SCROLL || 0);
const W = Number(process.env.GUIDE_W || 1440);
const H = Number(process.env.GUIDE_H || 900);

app.whenReady().then(async () => {
  const errors = [];
  app.on('web-contents-created', (_e, wc) => {
    wc.on('console-message', (_ev, level, msg) => { if (level >= 2) errors.push(msg); });
  });
  const win = new BrowserWindow({
    width: W,
    height: H,
    show: false,
    backgroundColor: theme === 'dark' ? '#000000' : '#fbfbfd',
    webPreferences: { offscreen: false, backgroundThrottling: false }
  });

  await win.loadFile(path.join(root, 'src/renderer/guide/index.html'));

  if (theme || lang) {
    await win.webContents.executeJavaScript(`(() => {
      try {
        ${theme ? `localStorage.setItem('aurora-guide:theme', ${JSON.stringify(theme)});` : ''}
        ${lang ? `localStorage.setItem('aurora-guide:lang', ${JSON.stringify(lang)});` : ''}
      } catch (e) {}
      return true;
    })()`);
    await new Promise((resolve) => {
      win.webContents.once('did-finish-load', resolve);
      win.webContents.reload();
    });
  }

  await new Promise((r) => setTimeout(r, wait));

  if (scroll > 0) {
    await win.webContents.executeJavaScript(`(() => {
      document.documentElement.style.scrollBehavior = 'auto';
      window.scrollTo(0, ${scroll});
      return window.scrollY;
    })()`);
    await new Promise((r) => setTimeout(r, 900));
  }

  if (process.env.GUIDE_EVAL) {
    const r = await win.webContents.executeJavaScript(process.env.GUIDE_EVAL);
    console.log('eval ' + (typeof r === 'string' ? r : JSON.stringify(r)));
    await new Promise((res) => setTimeout(res, 500));
  }

  if (process.env.GUIDE_CLICK) {
    await win.webContents.executeJavaScript(`(() => { const el = document.querySelector(${JSON.stringify(process.env.GUIDE_CLICK)}); if (el) el.click(); return !!el; })()`);
    await new Promise((r) => setTimeout(r, 420));
  }

  win.showInactive();
  await new Promise((r) => setTimeout(r, 320));

  const state = await win.webContents.executeJavaScript(`JSON.stringify({
    word: document.getElementById('bootWord').textContent,
    done: document.getElementById('boot').classList.contains('done'),
    ready: document.body.classList.contains('ready'),
    scrollH: document.documentElement.scrollHeight,
    vw: innerWidth, vh: innerHeight, y: Math.round(scrollY)
  })`);
  console.log('state ' + state);

  if (process.env.GUIDE_FULL) {
    const dbg = win.webContents.debugger;
    dbg.attach('1.3');
    const m = await dbg.sendCommand('Page.getLayoutMetrics');
    const size = m.cssContentSize || m.contentSize;
    const shot = await dbg.sendCommand('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: true,
      clip: { x: 0, y: 0, width: size.width, height: Math.ceil(size.height), scale: 1 }
    });
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, Buffer.from(shot.data, 'base64'));
    dbg.detach();
    console.log('full ' + out + ' ' + Math.round(size.width) + 'x' + Math.ceil(size.height));
    app.quit();
    return;
  }

  const img = await win.webContents.capturePage();
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, img.toPNG());
  if (errors.length) console.log('console-errors ' + JSON.stringify(errors.slice(0, 5)));
  console.log('shot ' + out);
  app.quit();
});

app.on('window-all-closed', () => app.quit());
