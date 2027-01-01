// 抓取 GitHub README 深色页面（含滚动到「下载安装」一节），用于教程型宣传片
const { app, BrowserWindow, nativeTheme } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

const OUT = path.join(__dirname, '..', '.film', 'viewshots');
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

app.whenReady().then(async () => {
  nativeTheme.themeSource = 'dark';
  const win = new BrowserWindow({
    width: 1440, height: 900, show: false, frame: false,
    backgroundColor: '#0d1117',
    webPreferences: { backgroundThrottling: false, offscreen: false }
  });
  await win.loadURL('https://github.com/xiaohehe123666/Aurora-Browser?tab=readme-ov-file');
  await delay(6500);
  const res = await win.webContents.executeJavaScript(`(() => {
    const hs = [...document.querySelectorAll('article h2, article h3')];
    const h = hs.find((e) => e.textContent.includes('下载安装'));
    if (!h) return 'noheading';
    h.scrollIntoView({ block: 'start' });
    window.scrollBy(0, -140);
    return String(window.scrollY);
  })()`);
  await delay(1200);
  const img = await win.webContents.capturePage();
  fs.writeFileSync(path.join(OUT, 'gh-download.png'), img.toPNG());
  console.log('gh-download', res, img.getSize().width, img.getSize().height);
  app.quit();
});