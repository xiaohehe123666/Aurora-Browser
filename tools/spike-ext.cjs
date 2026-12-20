/* 验证 Electron 能加载我们的 MV2 插件，并确认 content script / 注入动作都生效 */
const { app, BrowserWindow, session } = require('electron');
const LOG = require('fs').createWriteStream('C:/qwuu/Aurora/.film/spike-ext.log');
const log = (...a) => { LOG.write(a.join(' ') + '\n'); };
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', 'assets', 'extensions');
const PART = 'persist:extspike';

const PAGE = `<!doctype html><html><head><meta charset="utf-8"><title>测试文章</title></head>
<body style="margin:0;font-family:sans-serif">
<header style="position:sticky;top:0;height:70px;background:#fff;border-bottom:1px solid #ddd">站点头部</header>
<article style="max-width:700px;margin:0 auto;padding:20px">
<h1>一篇用来测试的文章</h1>
<p>${'这是一段正文内容，用来验证阅读模式和深色模式是否正常工作。'.repeat(8)}</p>
<p>${'第二段正文，继续堆一些字数让正文容器更容易被识别出来。'.repeat(8)}</p>
</article>
</body></html>`;

app.disableHardwareAcceleration();
app.whenReady().then(async () => {
  const ses = session.fromPartition(PART);
  const ids = [];
  for (const name of ['night-shield', 'word-count', 'video-speed']) {
    try {
      const ext = await ses.loadExtension(path.join(ROOT, name), { allowFileAccess: true });
      log('LOADED', name, ext.id, JSON.stringify(ext.manifest.name));
      ids.push(ext.id);
    } catch (e) {
      log('LOAD-FAIL', name, e.message);
    }
  }

  const srv = http.createServer((req, res) => {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(PAGE);
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const port = srv.address().port;

  const win = new BrowserWindow({ show: false, width: 1100, height: 800, webPreferences: { partition: PART } });
  await win.loadURL(`http://127.0.0.1:${port}/`);
  await new Promise((r) => setTimeout(r, 1200));

  const check = await win.webContents.executeJavaScript(`(() => ({
    night: document.documentElement.classList.contains('aurora-night'),
    nightBg: getComputedStyle(document.documentElement).backgroundColor,
    wordBadge: !!document.getElementById('aurora-word-count'),
    wordValue: window.__auroraWordCountValue || null,
    bodyFilter: getComputedStyle(document.body).filter
  }))()`);
  log('CHECK', JSON.stringify(check));

  // 测试宿主注入动作（阅读模式）
  const code = fs.readFileSync(path.join(ROOT, 'reader-view', 'action.js'), 'utf8');
  const r1 = await win.webContents.executeJavaScript(code);
  await new Promise((r) => setTimeout(r, 400));
  const r2 = await win.webContents.executeJavaScript(`(() => ({
    open: !!window.__auroraReaderOpen,
    host: !!document.getElementById('aurora-reader-host'),
    title: (document.getElementById('aurora-reader-host') && document.getElementById('aurora-reader-host').shadowRoot.querySelector('h1').textContent) || '',
    chars: (document.getElementById('aurora-reader-host') && document.getElementById('aurora-reader-host').shadowRoot.querySelector('article').innerText.length) || 0
  }))()`);
  log('READER', r1, JSON.stringify(r2));

  log('DONE');
  srv.close();
  app.exit(0);
}).catch((e) => {
  log('FATAL', e && e.stack);
  app.exit(1);
});
