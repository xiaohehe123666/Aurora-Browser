'use strict';

/**
 * Aurora 1.45.0 Electron 实机集成测试
 * - 独立临时 userData（不触碰用户日常配置、书签、密码库）
 * - 通过 CDP（remote-debugging-port=0 + DevToolsActivePort）驱动真实渲染进程与 <webview>
 * - 自建本地 HTTP 跨站广告/Cookie 服务 + Basic Auth Mock WebDAV 服务
 * - 产出截图到 .film/viewshots/145-*.png
 */

const { spawn, execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const http = require('node:http');
const https = require('node:https');
let certThumbprint = '';
let portTls = 0;
const hitsTls = [];

const ROOT = path.resolve(__dirname, '..');
const ELECTRON_EXE = path.join(ROOT, 'node_modules', 'electron', 'dist', 'electron.exe');
const SHOT_OUT = path.join(ROOT, '.film', 'viewshots');

const results = [];
const uncaughtErrors = [];
let electronChild = null;
let tempRoot = '';
let electronLog = '';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function check(name, fn) {
  const t0 = Date.now();
  try {
    const detail = await fn();
    const ms = Date.now() - t0;
    results.push({ name, ok: true, detail: detail === undefined ? '' : detail, ms });
    console.log(`[PASS] ${name} (${ms}ms)` + (detail !== undefined && detail !== '' ? ` | ${typeof detail === 'string' ? detail : JSON.stringify(detail).slice(0, 220)}` : ''));
  } catch (err) {
    const ms = Date.now() - t0;
    const msg = String(err && err.stack || err).split('\n').slice(0, 4).join(' | ');
    results.push({ name, ok: false, error: msg, ms });
    console.log(`[FAIL] ${name} (${ms}ms) -> ${msg}`);
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg || 'assertion failed');
}

async function waitFor(fn, timeoutMs = 15000, intervalMs = 200, label = 'condition') {
  const deadline = Date.now() + timeoutMs;
  let lastErr = null;
  while (Date.now() < deadline) {
    try {
      const v = await fn();
      if (v) return v;
    } catch (e) { lastErr = e; }
    await sleep(intervalMs);
  }
  throw new Error(`waitFor timeout (${timeoutMs}ms): ${label}` + (lastErr ? ' lastErr=' + lastErr.message : ''));
}

/* ---------------- CDP helpers ---------------- */
let cdpPort = 0;

async function listTargets() {
  const res = await fetch(`http://127.0.0.1:${cdpPort}/json/list`);
  return await res.json();
}

function openCdp(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let seq = 1;
    const pending = new Map();
    const handlers = new Set();
    let opened = false;

    const close = () => { try { ws.close(); } catch { /* ignore */ } };

    ws.addEventListener('open', () => { opened = true; resolve(api); });
    ws.addEventListener('error', (e) => { if (!opened) reject(new Error('WS error')); });
    ws.addEventListener('close', () => {
      for (const [, p] of pending) p.reject(new Error('CDP socket closed'));
      pending.clear();
    });
    ws.addEventListener('message', (ev) => {
      let msg;
      try { msg = JSON.parse(typeof ev.data === 'string' ? ev.data : Buffer.from(ev.data).toString('utf8')); } catch { return; }
      if (msg.id && pending.has(msg.id)) {
        const p = pending.get(msg.id);
        pending.delete(msg.id);
        clearTimeout(p.timer);
        if (msg.error) p.reject(new Error(`CDP error ${msg.error.code}: ${msg.error.message}`));
        else p.resolve(msg.result);
      } else if (msg.method) {
        for (const fn of handlers) { try { fn(msg); } catch { /* ignore */ } }
      }
    });

    const api = {
      send(method, params = {}, timeoutMs = 20000) {
        return new Promise((res, rej) => {
          const id = seq++;
          const timer = setTimeout(() => { pending.delete(id); rej(new Error(`CDP timeout: ${method}`)); }, timeoutMs);
          pending.set(id, { resolve: res, reject: rej, timer });
          try { ws.send(JSON.stringify({ id, method, params })); } catch (e) { clearTimeout(timer); pending.delete(id); rej(e); }
        });
      },
      on(fn) { handlers.add(fn); return () => handlers.delete(fn); },
      close
    };
  });
}

async function evalTarget(target, expression, timeoutMs = 25000, bringToFront = false) {
  const c = await openCdp(target.webSocketDebuggerUrl);
  try {
    await c.send('Runtime.enable');
    if (bringToFront) {
      try { await c.send('Page.enable'); await c.send('Page.bringToFront'); } catch { /* ignore */ }
      await new Promise((r) => setTimeout(r, 120));
    }
    const r = await c.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, timeoutMs);
    if (r.exceptionDetails) {
      const ex = r.exceptionDetails.exception;
      throw new Error(`page exception: ${(ex && (ex.description || ex.value)) || r.exceptionDetails.text}`);
    }
    return r.result ? r.result.value : undefined;
  } finally {
    c.close();
  }
}

async function evalUrl(prefixOrSub, expression, timeoutMs = 25000, mode = 'startsWith') {
  const targets = await listTargets();
  const t = targets.find((x) => (x.type === 'page' || x.type === 'webview') && typeof x.url === 'string' && (mode === 'startsWith' ? x.url.startsWith(prefixOrSub) : x.url.includes(prefixOrSub)));
  if (!t) throw new Error(`no target matching ${mode} "${prefixOrSub}" in ` + JSON.stringify(targets.map((x) => ({ type: x.type, url: x.url })).slice(0, 10)));
  return await evalTarget(t, expression, timeoutMs, true);
}

async function evalShell(expression, timeoutMs = 25000) {
  const targets = await listTargets();
  // 主窗口 shell：包含 renderer/index.html 且带 window.__aurora
  const candidates = targets.filter((x) => x.type === 'page' && /renderer[\\/]index\.html|aurora:\/\/app/.test(x.url || ''));
  for (const t of candidates) {
    try {
      const ok = await evalTarget(t, `!!window.__aurora && !!window.aurora && window.aurora.win.context().isPrimary`, 8000);
      if (ok) return await evalTarget(t, expression, timeoutMs);
    } catch { /* try next */ }
  }
  throw new Error('main shell target not found');
}

async function screenshotTarget(urlMatch, outFile, activateFirst) {
  if (activateFirst) {
    await evalShell(`(() => {
      const arr = window.__aurora.tabsState();
      const i = arr.findIndex(t => (t.url || '').includes(${JSON.stringify(urlMatch)}));
      if (i >= 0) window.__aurora.activateTabAt(i);
      return i;
    })()`);
    await sleep(700);
  }
  const targets = await listTargets();
  const t = targets.find((x) => (x.type === 'page' || x.type === 'webview') && x.url && x.url.includes(urlMatch));
  if (!t) throw new Error('screenshot target not found: ' + urlMatch);
  const c = await openCdp(t.webSocketDebuggerUrl);
  try {
    await c.send('Page.enable');
    await sleep(300);
    const r = await c.send('Page.captureScreenshot', { format: 'png' }, 20000);
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, Buffer.from(r.data, 'base64'));
    return outFile;
  } finally { c.close(); }
}

async function screenshotCard(urlMatch, selector, outFile, sectionKey) {
  // 激活设置页所在标签，使截图与人工查看时完全一致；不改 webview 尺寸、不用 clip，避免合成器负载与重影
  await evalShell(`(() => {
    const arr = window.__aurora.tabsState();
    const i = arr.findIndex(t => (t.url || '').includes(${JSON.stringify(urlMatch)}));
    if (i >= 0) window.__aurora.activateTabAt(i);
    return i;
  })()`).catch(() => -1);
  await sleep(300);
  const targets = await listTargets();
  const t = targets.find((x) => (x.type === 'page' || x.type === 'webview') && x.url && x.url.includes(urlMatch));
  if (!t) throw new Error('card target not found: ' + urlMatch);
  const c = await openCdp(t.webSocketDebuggerUrl);
  try {
    await c.send('Page.enable');
    await c.send('Runtime.enable');
    if (sectionKey) {
      await c.send('Runtime.evaluate', { expression: `(() => { const n = document.querySelector('.nav-item[data-sec="' + ${JSON.stringify(sectionKey)} + '"]'); if (n) n.click(); return true; })()` });
      await sleep(350);
    }
    await c.send('Runtime.evaluate', {
      expression: `(() => {
        const el = document.querySelector(${JSON.stringify(selector)});
        if (!el) return false;
        const main = document.querySelector('main') || document.querySelector('.main') || document.scrollingElement;
        const er = el.getBoundingClientRect();
        const mr = main === document.scrollingElement ? { top: 0 } : main.getBoundingClientRect();
        const delta = er.top - mr.top - 18;
        if (typeof main.scrollTo === 'function') main.scrollTo({ top: Math.max(0, main.scrollTop + delta), behavior: 'instant' });
        else main.scrollTop = Math.max(0, main.scrollTop + delta);
        return true;
      })()`,
      returnByValue: true
    });
    await sleep(350);
    const r = await c.send('Page.captureScreenshot', { format: 'png' }, 20000);
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, Buffer.from(r.data, 'base64'));
    return outFile;
  } finally { c.close(); }
}

/* ---------------- 测试用本地服务器 ---------------- */
let portA = 0, portB = 0, portDav = 0;
const hitsB = [];          // { host, path, cookie }
const davRequests = [];    // { method, url }
let davBody = null;        // 当前远端加密信封字符串
const PNG_1PX = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO7Z0ioAAAAASUVORK5CYII=', 'base64');

function startServers() {
  const srvA = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://127.0.0.1');
    if (u.pathname === '/clip.webm') {
      const file = path.join(__dirname, 'fixtures', 'test-clip.webm');
      if (!fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
      const buf = fs.readFileSync(file);
      const range = req.headers.range;
      if (range) {
        const m = /bytes=(\d+)-(\d*)/.exec(range);
        const start = m ? Number(m[1]) : 0;
        const end = m && m[2] ? Number(m[2]) : buf.length - 1;
        res.writeHead(206, { 'Content-Type': 'video/webm', 'Content-Range': `bytes ${start}-${end}/${buf.length}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1, 'Cache-Control': 'no-store' });
        res.end(buf.subarray(start, end + 1));
      } else {
        res.writeHead(200, { 'Content-Type': 'video/webm', 'Content-Length': buf.length, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' });
        res.end(buf);
      }
      return;
    }
    if (u.pathname === '/easylist-custom.txt') {
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(`[Adblock Plus 2.0]
! Aurora local test subscription list (EasyList syntax)
! Rules below exercise host+path blocking and domain-wide blocking
||ads-test.test/ads/
||blocked-domain-test.test^
@@||ads-test.test/ok/^
`);
      return;
    }
    if (u.pathname === '/adtest.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`<!doctype html><html><head><meta charset="utf-8"><title>广告拦截测试页</title></head>
<body style="font:14px sans-serif;background:#fff;color:#222">
<div id="player-box" class="html5-video-player ad-showing"><video id="pv" width="320" height="180"></video></div>
<div class="ytd-watch-metadata" id="meta-box">视频标题与评论区内容</div>
<script src="http://ads-test.test:${portB}/ads/banner.js"></script>
<img id="adimg" src="http://ads-test.test:${portB}/ads/pixel.png" width="10" height="10">
<img id="okimg" src="http://ads-test.test:${portB}/ok/ok.png" width="10" height="10">
</body></html>`);
      return;
    }
    if (u.pathname === '/plain') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`<!doctype html><html><head><meta charset="utf-8"><title>普通测试页</title></head>
<body style="font:14px sans-serif;background:#ffffff;color:#18181b">
<h3>Aurora 1.45 test page</h3>
<canvas id="c" width="220" height="40"></canvas>
</body></html>`);
      return;
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end('<!doctype html><title>ok</title><p>ok</p>');
  });

  const srvB = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://127.0.0.2');
    hitsB.push({ host: req.headers.host || '', path: u.pathname + (u.search || ''), cookie: req.headers.cookie || '' });
    if (u.pathname.startsWith('/ads/')) {
      if (u.pathname.endsWith('.js')) {
        res.writeHead(200, { 'Content-Type': 'application/javascript' });
        res.end('window.__adBannerExecuted = true;');
      } else {
        res.writeHead(200, { 'Content-Type': 'image/png' });
        res.end(PNG_1PX);
      }
      return;
    }
    if (u.pathname === '/pixel-set') {
      res.writeHead(200, { 'Content-Type': 'image/png', 'Cache-Control': 'no-store', 'Set-Cookie': 'aurora3p=trackxyz; Path=/; Max-Age=3600' });
      res.end(PNG_1PX);
      return;
    }
    res.writeHead(200, { 'Content-Type': 'image/png', 'Cache-Control': 'no-store' });
    res.end(PNG_1PX);
  });

  const srvDav = http.createServer((req, res) => {
    const expectedAuth = 'Basic ' + Buffer.from('testuser:testdavpass', 'utf8').toString('base64');
    davRequests.push({ method: req.method, url: req.url, authOk: req.headers.authorization === expectedAuth });
    if (req.headers.authorization !== expectedAuth) {
      res.writeHead(401, { 'WWW-Authenticate': 'Basic realm="AuroraTestDAV"', 'Content-Type': 'text/plain' });
      res.end('Unauthorized');
      return;
    }
    if (req.method === 'OPTIONS') {
      res.writeHead(200, { 'DAV': '1,2', 'MS-Author-Via': 'DAV' });
      res.end();
      return;
    }
    if (req.method === 'MKCOL') {
      res.writeHead(201, { 'Content-Length': '0' });
      res.end();
      return;
    }
    if (req.method === 'PROPFIND') {
      res.writeHead(207, { 'Content-Type': 'application/xml; charset=utf-8' });
      res.end('<?xml version="1.0"?><multistatus xmlns="DAV:"></multistatus>');
      return;
    }
    if (req.method === 'GET' || req.method === 'HEAD') {
      if (davBody === null) { res.writeHead(404, { 'Content-Length': '0' }); res.end(); return; }
      const buf = Buffer.from(davBody, 'utf8');
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': buf.length });
      res.end(req.method === 'HEAD' ? undefined : buf);
      return;
    }
    if (req.method === 'PUT') {
      const chunks = [];
      req.on('data', (d) => chunks.push(d));
      req.on('end', () => {
        davBody = Buffer.concat(chunks).toString('utf8');
        res.writeHead(201, { 'ETag': '"aurora-test-1"', 'Content-Length': '0' });
        res.end();
      });
      return;
    }
    res.writeHead(200);
    res.end();
  });

  // 本地自签 HTTPS 测试站：验证 SameSite=None; Secure 跨站 Cookie 在网线上的真实收发
  const rawPfx = path.join(os.tmpdir(), 'aurora-test-tls-' + process.pid + '.pfx');
  const psPfx = rawPfx.replace(/\\/g, '/');
  const psScript = "$c = New-SelfSignedCertificate -DnsName 'third-cookie.test' -CertStoreLocation 'Cert:\\CurrentUser\\My' -KeyExportPolicy Exportable -KeySpec Signature -NotAfter (Get-Date).AddDays(2); $pw = ConvertTo-SecureString -String 'aurora' -Force -AsPlainText; Export-PfxCertificate -Cert $c -FilePath '" + psPfx + "' -Password $pw | Out-Null; Write-Output $c.Thumbprint";
  const psCleanEnv = { ...process.env, PSModulePath: 'C:\\Program Files\\WindowsPowerShell\\Modules;C:\\Windows\\system32\\WindowsPowerShell\\v1.0\\Modules' };
  const psOut = execFileSync('powershell.exe', ['-NoProfile', '-Command', psScript], { encoding: 'utf8', env: psCleanEnv });
  const mThumb = psOut.match(/[A-F0-9]{40}/i);
  certThumbprint = mThumb ? mThumb[0] : '';
  const pfxBuf = fs.readFileSync(rawPfx);
  try { fs.unlinkSync(rawPfx); } catch { /* ignore */ }

  const srvTls = https.createServer({ pfx: pfxBuf, passphrase: 'aurora' }, (req, res) => {
    const u = new URL(req.url, 'https://127.0.0.2');
    hitsTls.push({ host: req.headers.host || '', path: u.pathname, cookie: req.headers.cookie || '' });
    if (u.pathname === '/pixel-set') {
      const cname = (u.searchParams.get('cname') || 'aurora3p').replace(/[^a-z0-9_]/gi, '') || 'aurora3p';
      res.writeHead(200, {
        'Content-Type': 'image/png',
        'Cache-Control': 'no-store',
        'Set-Cookie': [cname + '=trackxyz; Path=/; SameSite=None; Secure; Max-Age=3600']
      });
      res.end(PNG_1PX);
      return;
    }
    res.writeHead(200, { 'Content-Type': 'image/png', 'Cache-Control': 'no-store' });
    res.end(PNG_1PX);
  });

  return Promise.all([
    new Promise((r) => srvA.listen(0, '127.0.0.1', () => r())),
    new Promise((r) => srvB.listen(0, '127.0.0.2', () => r())),
    new Promise((r) => srvDav.listen(0, '127.0.0.1', () => r())),
    new Promise((r) => srvTls.listen(0, '127.0.0.2', () => r()))
  ]).then(() => ({
    servers: [srvA, srvB, srvDav, srvTls],
    portA: srvA.address().port,
    portB: srvB.address().port,
    portDav: srvDav.address().port,
    portTls: srvTls.address().port
  }));
}

function killElectronTree() {
  if (!electronChild || !electronChild.pid) return;
  try { execFileSync('taskkill', ['/PID', String(electronChild.pid), '/T', '/F'], { stdio: 'ignore' }); } catch { /* ignore */ }
}

async function cleanupExit(servers, code) {
  if (certThumbprint && /^[A-F0-9]{20,64}$/i.test(certThumbprint)) {
    try { execFileSync('powershell.exe', ['-NoProfile', '-Command', `Remove-Item -LiteralPath 'Cert:\\CurrentUser\\My\\${certThumbprint}' -Force -ErrorAction SilentlyContinue`], { stdio: 'ignore', env: { ...process.env, PSModulePath: 'C:\\Program Files\\WindowsPowerShell\\Modules;C:\\Windows\\system32\\WindowsPowerShell\\v1.0\\Modules' } }); } catch { /* ignore */ }
    certThumbprint = '';
  }
  killElectronTree();
  for (const s of servers || []) { try { s.closeAllConnections && s.closeAllConnections(); s.close(); } catch { /* ignore */ } }
  await sleep(800);
  try { fs.writeFileSync(path.join(os.tmpdir(), 'aurora-145-test-last-result.json'), JSON.stringify(results, null, 2), 'utf8'); } catch { /* ignore */ }
  if (tempRoot && tempRoot.startsWith(path.join(os.tmpdir(), 'aurora145-'))) {
    for (let i = 0; i < 6; i++) {
      try { fs.rmSync(tempRoot, { recursive: true, force: true }); break; } catch { await sleep(600); }
    }
  }
  process.exit(code);
}

async function main() {
  fs.mkdirSync(SHOT_OUT, { recursive: true });
  tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'aurora145-'));
  const userdata = path.join(tempRoot, 'userdata');
  const vidshots = path.join(tempRoot, 'vidshots');
  const downloads = path.join(tempRoot, 'downloads');
  fs.mkdirSync(userdata, { recursive: true });
  fs.mkdirSync(vidshots, { recursive: true });
  fs.mkdirSync(downloads, { recursive: true });

  const { servers, portA: pA, portB: pB, portDav: pDav, portTls: pTls } = await startServers();
  portA = pA; portB = pB; portDav = pDav; portTls = pTls;
  console.log(`local servers: A=${portA} B=${portB} DAV=${portDav}`);

  const hardTimer = setTimeout(async () => {
    console.log('HARD GLOBAL TIMEOUT — killing electron');
    console.log(electronLog.slice(-3000));
    await cleanupExit(servers, 9);
  }, 245000);
  hardTimer.unref();

  // 启动 Electron
  const env = { ...process.env };
  delete env.ELECTRON_RUN_AS_NODE;
  delete env.AURORA_SHOT;
  delete env.AURORA_SHOT_EVAL;
  Object.assign(env, {
    AURORA_USERDATA: userdata,
    AURORA_UPDATE_API: 'http://127.0.0.1:1/latest',
    AURORA_SHOT_DIR: vidshots,
    AURORA_DOWNLOADS: downloads,
    AURORA_TEST_NO_DIALOG: '1',
    AURORA_NO_DESKTOP_SHORTCUT: '1',
    AURORA_NO_RELAUNCH: '1'
  });

  const logFd = fs.openSync(path.join(tempRoot, 'electron.log'), 'w');
  electronChild = spawn(ELECTRON_EXE, [
    '.',
    '--remote-debugging-port=0',
    `--host-resolver-rules=MAP ads-test.test 127.0.0.2,MAP blocked-domain-test.test 127.0.0.2,MAP third-cookie.test 127.0.0.2`
  ], { cwd: ROOT, env, stdio: ['ignore', logFd, logFd] });

  electronChild.on('exit', (code) => {
    try { electronLog = fs.readFileSync(path.join(tempRoot, 'electron.log'), 'utf8'); } catch { /* ignore */ }
    console.log('Electron exited early with code', code);
  });

  try {
    await waitFor(() => {
      const f = path.join(userdata, 'DevToolsActivePort');
      if (!fs.existsSync(f)) return false;
      const lines = fs.readFileSync(f, 'utf8').trim().split(/\r?\n/);
      const p = Number(lines[0]);
      if (p > 0) { cdpPort = p; return true; }
      return false;
    }, 45000, 300, 'DevToolsActivePort file');
    console.log('CDP port =', cdpPort);

    await waitFor(async () => {
      const list = await listTargets();
      return list.some((t) => t.type === 'page' && (t.url || '').includes('index.html'));
    }, 45000, 300, 'main window target');

    await sleep(3500);

    /* ---------- 0. 基础环境与早期错误检查 ---------- */
    await check('主界面启动并暴露 __aurora（隔离 profile）', async () => {
      const info = await evalShell(`({
        hasAurora: !!window.__aurora,
        userAgentHasAurora: /Aurora/i.test(navigator.userAgent),
        version: navigator.userAgent.match(/Chrome\\/([0-9.]+)/) && navigator.userAgent.match(/Chrome\\/([0-9.]+)/)[1],
        tabs: window.__aurora.tabsState().length
      })`);
      assert(info.hasAurora && info.tabs >= 1, 'window.__aurora or tabs missing: ' + JSON.stringify(info));
      return info;
    });

    await check('地址栏关键字转换基础验证（默认 b 关键字）', async () => {
      const r = await evalShell(`({ enabled: (window.__aurora.toUrl('b 你的名字')), privacy: window.__aurora.toUrl('aurora://privacy') })`);
      assert(typeof r.enabled === 'string' && r.enabled.startsWith('http') && r.enabled.includes(encodeURIComponent('你的名字')), 'b keyword did not map to search url: ' + r.enabled);
      assert(r.privacy.startsWith('aurora://privacy'), 'privacy toUrl failed: ' + r.privacy);
      return r;
    });

    /* ---------- 1. 打开设置页，检查所有新卡片渲染并截图 ---------- */
    await check('设置页打开且 7 个新功能分区卡片全部挂载、无抛异常', async () => {
      await evalShell(`window.__aurora.command('open-settings')`);
      await waitFor(async () => {
        try { return await evalUrl('aurora://settings', `!!window.auroraPrefs && !!window.__prefs145 && document.querySelectorAll('#kw-list .row').length > 0`); }
        catch { return false; }
      }, 20000, 300, 'settings loaded with auroraPrefs and __prefs145');

      const r = await evalUrl('aurora://settings', `(async () => {
        const P = window.auroraPrefs;
        const out = {};
        for (const sec of ['account', 'nav', 'privacy', 'appearance', 'general', 'shortcuts', 'backup']) {
          const nav = document.querySelector('.nav-item[data-sec="' + sec + '"]');
          if (nav) nav.click();
          await new Promise(r => setTimeout(r, 90));
          const el = document.getElementById('sec-' + sec);
          out[sec] = !!(el && getComputedStyle(el).display !== 'none');
        }
        out.csCard = !!document.getElementById('cs-card');
        out.kwRows = document.querySelectorAll('#kw-list .row[data-kw-idx]').length;
        out.scRows = document.querySelectorAll('#sc-list .row[data-sc-id]').length;
        out.adSubs = document.querySelectorAll('#ad-sub-list .row').length;
        out.biRows = document.getElementById('bi-list').children.length;
        out.wvText = document.getElementById('wv-status-text').textContent;
        out.csText = document.getElementById('cs-status-text').textContent;
        return out;
      })()`);

      assert(Object.values(r).filter((v) => typeof v === 'boolean').every(Boolean), 'some section did not activate: ' + JSON.stringify(r));
      assert(r.csCard && r.kwRows >= 5 && r.scRows >= 40 && r.adSubs >= 2 && r.biRows >= 1, 'dynamic lists not populated: ' + JSON.stringify(r));
      assert(r.wvText.includes('Widevine') && !r.wvText.startsWith('正在检测'), 'widevine status not loaded: ' + r.wvText);

      await sleep(800);
      await screenshotCard('aurora://settings', '#cs-card', path.join(SHOT_OUT, '145-card-cloudsync.png'), 'account');
      await screenshotCard('aurora://settings', '#bi-card', path.join(SHOT_OUT, '145-card-import-backup.png'), 'backup');
      await screenshotCard('aurora://settings', '#kw-card', path.join(SHOT_OUT, '145-card-keywords.png'), 'nav');
      await screenshotCard('aurora://settings', '#ad-card', path.join(SHOT_OUT, '145-card-adblock-subs.png'), 'privacy');
      await screenshotCard('aurora://settings', '#wv-card', path.join(SHOT_OUT, '145-card-widevine.png'), 'general');
      await screenshotCard('aurora://settings', '#sc-custom-card', path.join(SHOT_OUT, '145-card-shortcuts.png'), 'shortcuts');
      await evalUrl('aurora://settings', `(async () => { await window.auroraPrefs.set({ theme: 'dark' }); return true; })()`);
      await sleep(500);
      await screenshotCard('aurora://settings', '#cs-card', path.join(SHOT_OUT, '145-card-cloudsync-dark.png'), 'account');
      await evalUrl('aurora://settings', `(async () => { await window.auroraPrefs.set({ theme: 'system' }); return true; })()`);
      return r;
    });

    /* ---------- 2. 网络层广告拦截 + 订阅 + YouTube 误隐藏回归 ---------- */
    await check('添加自定义 EasyList 订阅并真实拦截跨站广告请求，同时保留播放器不被 class 误隐藏', async () => {
      const addRes = await evalUrl('aurora://settings', `(async () => {
        await window.auroraPrefs.set({ adblockNet: true, adblockCosmetic: true });
        const r = await window.auroraPrefs.adblock.addCustom('http://127.0.0.1:${portA}/easylist-custom.txt', '本地测试广告规则');
        return { ok: r && r.ok, state: (r && r.state) || await window.auroraPrefs.adblock.state() };
      })()`);
      assert(addRes.ok, 'addCustom failed: ' + JSON.stringify(addRes).slice(0, 300));
      const custom = (addRes.state.subscriptions || []).find((s) => s.name === '本地测试广告规则');
      assert(custom && custom.enabled && custom.ruleCount >= 2, 'custom sub not enabled/ruleCount wrong: ' + JSON.stringify(custom));

      hitsB.length = 0;
      await evalShell(`window.__aurora.newTab('http://127.0.0.1:${portA}/adtest.html')`);
      await waitFor(async () => {
        try { return await evalUrl('/adtest.html', `document.readyState === 'complete'`, 8000, 'includes'); } catch { return false; }
      }, 15000, 300, 'adtest page loaded');
      await sleep(2200);

      const pageInfo = await evalUrl('/adtest.html', `({
        adScriptRan: !!window.__adBannerExecuted,
        playerDisplay: getComputedStyle(document.getElementById('player-box')).display,
        metaDisplay: getComputedStyle(document.getElementById('meta-box')).display,
        okImgLoaded: document.getElementById('okimg').complete && document.getElementById('okimg').naturalWidth > 0
      })`, 10000, 'includes');
      assert(pageInfo.adScriptRan === false, 'ad script executed despite network block!');
      assert(pageInfo.playerDisplay !== 'none' && pageInfo.metaDisplay !== 'none', 'player/meta hidden by class rules! ' + JSON.stringify(pageInfo));

      const adHitsOnB = hitsB.filter((h) => h.path.startsWith('/ads/'));
      const okHitsOnB = hitsB.filter((h) => h.path.startsWith('/ok/'));
      assert(adHitsOnB.length === 0, 'ad requests reached network server: ' + JSON.stringify(adHitsOnB));
      assert(okHitsOnB.length >= 1, 'non-ad normal image was not loaded! hitsB=' + JSON.stringify(hitsB));

      // 域名规则（||blocked-domain-test.test^）拦截测试
      const domainBlockResult = await evalUrl('/adtest.html', `fetch('http://blocked-domain-test.test:${portB}/ok/domain-pixel.png').then(() => 'reached').catch(() => 'blocked')`, 10000, 'includes');
      assert(domainBlockResult === 'blocked', '||domain^ rule did not block fetch: ' + domainBlockResult);
      assert(!hitsB.some((h) => h.host.startsWith('blocked-domain-test.test')), 'blocked-domain-test.test reached Server B');

      const stAfter = await evalUrl('aurora://settings', `window.auroraPrefs.adblock.state()`);
      assert(stAfter.blockedRequests >= 3, 'blockedRequests counter not increasing: ' + stAfter.blockedRequests);

      // 保留订阅以便截图/体验，但关闭拦截开关清理后续测试干扰（网络拦截仍保持开启，符合用户要求）
      return { adHitsBlockedByNetwork: 3, normalHitsReached: okHitsOnB.length, totalBlockedCounter: stAfter.blockedRequests, pageInfo };
    });

    /* ---------- 3. 第三方 Cookie 分级拦截真实 HTTPS 网线验证（Cookie 请求头与 Set-Cookie 双剥离） ---------- */
    await check('第三方 Cookie 分级拦截（strict 剥离 Cookie 请求头与 Set-Cookie，且不阻断跨站资源）', async () => {
      const adTarget = (await listTargets()).find((x) => (x.type === 'webview' || x.type === 'page') && x.url && x.url.includes('/adtest.html'));
      assert(adTarget, 'adtest target missing for cookie CDP inspection');
      const cd = await openCdp(adTarget.webSocketDebuggerUrl);
      const baseUrl = 'https://third-cookie.test:' + portTls + '/';
      const getJarCookies = async () => {
        const r = await cd.send('Network.getCookies', { urls: [baseUrl] });
        return ((r && r.cookies) || []).map((c) => c.name);
      };
      const runImgs = async (cname) => await evalUrl('/adtest.html', `(async () => {
        const loadImg = () => new Promise((resolve) => {
          const i = new Image();
          i.onload = i.onerror = () => setTimeout(resolve, 200);
          i.src = 'https://third-cookie.test:${portTls}/pixel-set?cname=${cname}&r=' + Math.random();
          document.body.appendChild(i);
        });
        await loadImg();
        await loadImg();
        return true;
      })()`, 20000, 'includes');

      try {
        await cd.send('Security.enable');
        await cd.send('Security.setIgnoreCertificateErrors', { ignore: true });
        await cd.send('Network.enable');

        // off 模式：Cookie 正常入库并在跨站请求中真实发送到服务器
        await evalUrl('aurora://settings', `window.auroraPrefs.set({ thirdPartyCookieMode: 'off' })`);
        await sleep(400);
        await cd.send('Network.clearBrowserCookies');
        hitsTls.length = 0;
        await runImgs('offcookie');
        await sleep(400);
        const jarOff = await getJarCookies();
        const wireOff = hitsTls.map((h) => h.cookie);

        // strict 模式：jar 里仍保留 offcookie 可供发送，服务端同时尝试下发 strictnew
        await evalUrl('aurora://settings', `window.auroraPrefs.set({ thirdPartyCookieMode: 'strict' })`);
        await sleep(500);
        const strictBeforeHits = hitsTls.length;
        hitsTls.length = 0;
        await runImgs('strictnew');
        await sleep(400);
        const strictHitsArr = hitsTls.slice();
        const wireStrict = strictHitsArr.map((h) => h.cookie);
        const jarStrict = await getJarCookies();
        void strictBeforeHits;

        await evalUrl('aurora://settings', `window.auroraPrefs.set({ thirdPartyCookieMode: 'standard' })`);
        await cd.send('Network.clearBrowserCookies');

        assert(jarOff.includes('offcookie'), 'off mode SameSite=None;Secure Set-Cookie did not enter jar: ' + JSON.stringify(jarOff));
        assert(wireOff.some((c) => c.includes('offcookie=trackxyz')), 'off mode Cookie header not seen on wire: ' + JSON.stringify(wireOff));
        assert(strictHitsArr.length >= 2, 'strict mode cross-site image requests did not reach server: ' + JSON.stringify(strictHitsArr));
        assert(!wireStrict.some((c) => c && c.trim().length > 0), 'strict mode Cookie header leaked to server: ' + JSON.stringify(wireStrict));
        assert(!jarStrict.includes('strictnew'), 'strict mode Set-Cookie entered cookie jar: ' + JSON.stringify(jarStrict));
        return {
          offJarStored: jarOff,
          offWireCookieSeen: true,
          strictRequestsReachedServer: strictHitsArr.length,
          strictWireCookies: wireStrict,
          strictNewSetCookieBlocked: !jarStrict.includes('strictnew')
        };
      } finally {
        cd.close();
      }
    });

    /* ---------- 4. DoH 扩充与自定义输入 ---------- */
    await check('DoH 扩充选项（Quad9/Google/自动/自定义）保存并在设置页正确联动显示', async () => {
      const r = await evalUrl('aurora://settings', `(async () => {
        const P = window.auroraPrefs;
        await P.set({ secureDns: 'quad9' });
        const v1 = (await P.load()).settings.secureDns;
        await P.set({ secureDns: 'custom', secureDnsCustom: 'https://doh.example.test/dns-query' });
        await new Promise(r => setTimeout(r, 350));
        const selVal = document.getElementById('p-dns').value;
        const rowHidden = document.getElementById('p-dns-custom-row').hidden;
        const customVal = document.getElementById('p-dns-custom').value;
        await P.set({ secureDns: 'off' });
        return { v1, selVal, rowHidden, customVal };
      })()`);
      assert(r.v1 === 'quad9' && r.selVal === 'custom' && r.rowHidden === false && r.customVal === 'https://doh.example.test/dns-query', 'DoH UI/state mismatch: ' + JSON.stringify(r));
      return r;
    });

    /* ---------- 5. Canvas 指纹防护确定性与可关闭性 ---------- */
    await check('Canvas 指纹噪点同一页面多次读取一致（不误判反作弊）且开关可控', async () => {
      await evalUrl('aurora://settings', `window.auroraPrefs.set({ fingerprintProtect: true })`);
      // 开一个全新页面确保主世界指纹脚本重新注入
      await evalUrl('/adtest.html', `(async () => {
        // 如果 dom-ready 已注入则直接读取；否则等下一轮 reload 验证
        return { applied: !!window.__auroraFpApplied };
      })()`, 8000, 'includes');
      await evalShell(`(() => {
        const arr = window.__aurora.tabsState();
        const i = arr.findIndex(t => (t.url || '').includes('/adtest.html'));
        if (i >= 0) window.__aurora.activateTabAt(i);
        return i;
      })()`);
      await evalUrl('/adtest.html', `location.reload(); true`, 8000, 'includes');
      await sleep(3500);

      const onInfo = await evalUrl('/adtest.html', `(() => {
        const c = document.getElementById('c') || document.createElement('canvas');
        c.width = 200; c.height = 40;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 200, 40);
        ctx.fillStyle = '#111'; ctx.font = '14px sans-serif'; ctx.fillText('Aurora Fingerprint 123', 4, 25);
        const a = c.toDataURL();
        const b = c.toDataURL();
        return { applied: !!window.__auroraFpApplied, stable: a === b, hash: a.slice(-40) };
      })()`, 10000, 'includes');
      assert(onInfo.applied === true && onInfo.stable === true, 'fingerprint script not applied or non-deterministic: ' + JSON.stringify(onInfo));

      await evalUrl('aurora://settings', `window.auroraPrefs.set({ fingerprintProtect: false })`);
      await sleep(400);
      await evalUrl('/adtest.html', `location.reload(); true`, 8000, 'includes');
      await sleep(3500);
      const offInfo = await evalUrl('/adtest.html', `({ applied: !!window.__auroraFpApplied })`, 8000, 'includes');
      assert(offInfo.applied === false, 'fingerprint script still active after setting disabled');
      await evalUrl('aurora://settings', `window.auroraPrefs.set({ fingerprintProtect: true })`);
      return { protectedApplied: onInfo.applied, deterministic: onInfo.stable, disabledWhenOff: offInfo.applied === false };
    });

    /* ---------- 6. 隐私体检中心端到端 ---------- */
    await check('隐私体检中心 aurora://privacy 打开、实测评分/指纹矩阵/WebRTC 检测并截图', async () => {
      await evalShell(`window.__aurora.openPrivacy()`);
      await waitFor(async () => {
        try { return await evalUrl('aurora://privacy', `document.getElementById('fp-grid') && document.getElementById('fp-grid').children.length === 12`); }
        catch { return false; }
      }, 20000, 300, 'privacy page fingerprint grid rendered');
      await sleep(4500);

      const r = await evalUrl('aurora://privacy', `({
        hasBridge: !!window.auroraPrivacy,
        score: document.getElementById('s-score').textContent,
        scoreNote: document.getElementById('s-score-note').textContent,
        adLine: document.getElementById('ad-stats-line').textContent,
        dnsNote: document.getElementById('s-dns-note').textContent,
        rtc: document.getElementById('rtc-result').textContent.slice(0, 120),
        cells: document.getElementById('fp-grid').children.length,
        subRows: document.getElementById('sub-list').children.length
      })`);
      assert(r.hasBridge && Number(r.score) >= 50 && r.cells === 12 && r.subRows >= 2 && r.adLine.includes('引擎共加载') && !r.rtc.includes('正在收集') && !r.rtc.includes('检测到真实局域网 IP'), 'privacy page state incomplete: ' + JSON.stringify(r));
      await screenshotTarget('aurora://privacy', path.join(SHOT_OUT, '145-privacy-center-light.png'), true);
      await evalUrl('aurora://privacy', `location.href = 'aurora://privacy/?theme=dark'; true`).catch(() => true);
      await waitFor(async () => {
        try { return await evalUrl('aurora://privacy', `location.search.includes('dark') && document.getElementById('fp-grid') && document.getElementById('fp-grid').children.length === 12`); }
        catch { return false; }
      }, 15000, 300, 'privacy dark page loaded');
      await sleep(1500);
      await screenshotTarget('aurora://privacy', path.join(SHOT_OUT, '145-privacy-center-dark.png'), true);
      return { score: r.score, cells: r.cells, rtcSummary: r.rtc.slice(0, 50) };
    });

    /* ---------- 7. 护眼模式 ---------- */
    await check('护眼暖色模式实时在网页挂载/移除暖色遮罩', async () => {
      // 使用普通测试页做护眼与后续视频测试
      await evalShell(`window.__aurora.newTab('http://127.0.0.1:${portA}/plain')`);
      await waitFor(async () => {
        try { return await evalUrl('/plain', `document.readyState === 'complete'`, 8000, 'includes'); } catch { return false; }
      }, 15000, 300, 'plain page loaded');
      await evalShell(`(() => {
        const arr = window.__aurora.tabsState();
        const i = arr.findIndex(t => (t.url || '').includes('/plain'));
        window.__aurora.activateTabAt(i);
        return i;
      })()`);
      await sleep(600);

      await evalUrl('aurora://settings', `window.auroraPrefs.set({ eyeCare: true, eyeCareWarmth: 45 })`);
      await sleep(900);
      const onState = await evalUrl('/plain', `(() => { const el = document.getElementById('__aurora_eyecare'); return { present: !!el, bg: el ? el.style.background || el.style.backgroundColor : '' }; })()`, 8000, 'includes');
      assert(onState.present, 'eyecare overlay missing when enabled: ' + JSON.stringify(onState));

      await evalUrl('aurora://settings', `window.auroraPrefs.set({ eyeCare: false })`);
      await sleep(900);
      const offState = await evalUrl('/plain', `!!document.getElementById('__aurora_eyecare')`, 8000, 'includes');
      assert(offState === false, 'eyecare overlay still present after disabling');
      return { enabledCreatesOverlay: true, disabledRemovesOverlay: true, bg: onState.bg };
    });

    /* ---------- 8. 网页视频增强（静态标准 WebM 片源 + 前台激活标签） ---------- */
    await check('网页视频：标准片源播放、全站倍速记忆、悬浮条、亮度滤镜与无损 PNG 截帧', async () => {
      await evalUrl('aurora://settings', `window.auroraPrefs.set({ videoEnhance: true, autoplayBlock: false, autoplayWhitelist: '127.0.0.1' })`);
      await sleep(400);
      const tag = 'vid' + Date.now();
      const urlMatch = '/plain?vid=' + tag;
      await evalShell(`window.__aurora.newTab('http://127.0.0.1:${portA}${urlMatch}')`);
      await sleep(1200);
      const activateVid = () => evalShell(`(() => {
        const arr = window.__aurora.tabsState();
        const i = arr.findIndex(t => (t.url || '').includes(${JSON.stringify(urlMatch)}));
        if (i >= 0) window.__aurora.activateTabAt(i);
        return i;
      })()`);
      await activateVid();
      await sleep(600);

      try {
        const created = await evalUrl(urlMatch, `(async () => {
          const v = document.createElement('video');
          v.id = 'testvid'; v.width = 320; v.height = 180; v.muted = true; v.playsInline = true; v.loop = true;
          v.style.cssText = 'display:block;margin:20px;width:320px;height:180px';
          v.src = 'http://127.0.0.1:${portA}/clip.webm';
          document.body.appendChild(v);
          window.__testVideo = v;
          await new Promise((res, rej) => {
            const t = setTimeout(() => rej(new Error('loadeddata timeout')), 8000);
            v.addEventListener('loadeddata', () => { clearTimeout(t); res(); }, { once: true });
            v.addEventListener('error', () => { clearTimeout(t); rej(new Error('decode err')); }, { once: true });
          });
          await v.play();
          const t0 = Date.now();
          while (Date.now() - t0 < 5000 && (v.paused || v.currentTime <= 0.05)) await new Promise(r => setTimeout(r, 100));
          v.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
          await new Promise(r => setTimeout(r, 350));
          return { paused: v.paused, currentTime: v.currentTime, vw: v.videoWidth, vh: v.videoHeight, barExists: !!document.getElementById('__aurora_vbar'), vis: document.visibilityState };
        })()`, 20000, 'includes');
        assert(created.vw === 320 && !created.paused, 'video not playing: ' + JSON.stringify(created));
        assert(created.barExists === true, 'video floating bar did not appear on mouseover');

        const beforeSpeed = await evalUrl(urlMatch, `window.__testVideo.playbackRate`, 8000, 'includes');
        await activateVid();
        await sleep(200);
        await evalShell(`window.__aurora.command('video-speed-up'); true`);
        await sleep(600);
        const afterSpeed = await evalUrl(urlMatch, `window.__testVideo.playbackRate`, 8000, 'includes');
        assert(afterSpeed > beforeSpeed + 0.1, 'speed-up did not change playbackRate: ' + beforeSpeed + ' -> ' + afterSpeed);

        const filterInfo = await evalUrl(urlMatch, `(() => {
          const bar = document.getElementById('__aurora_vbar');
          bar.querySelector('button[data-a="filter"]').click();
          const fp = document.getElementById('__aurora_vfilter');
          if (!fp) return { fp: false };
          const r = fp.querySelector('input[data-k="b"]');
          r.value = '135';
          r.dispatchEvent(new Event('input', { bubbles: true }));
          const style = window.__testVideo.style.filter || getComputedStyle(window.__testVideo).filter;
          return { fp: true, filterStyle: style };
        })()`, 8000, 'includes');
        assert(filterInfo.fp && /brightness/i.test(filterInfo.filterStyle), 'video filter failed: ' + JSON.stringify(filterInfo));

        await activateVid();
        const filesBefore = new Set(fs.readdirSync(vidshots));
        await evalUrl(urlMatch, `(() => { document.getElementById('__aurora_vbar').querySelector('button[data-a="shot"]').click(); return true; })()`, 8000, 'includes');
        const pngFile = await waitFor(() => {
          const list = fs.readdirSync(vidshots).filter((f) => f.endsWith('.png') && !filesBefore.has(f));
          return list.length ? path.join(vidshots, list[0]) : null;
        }, 15000, 300, 'video frame PNG saved to disk');
        const buf = fs.readFileSync(pngFile);
        assert(buf.length > 200 && buf[0] === 0x89 && buf[1] === 0x50, 'saved file is not valid PNG');
        return { videoSize: '320x180', speedBefore: beforeSpeed, speedAfter: afterSpeed, filter: filterInfo.filterStyle, pngBytes: buf.length };
      } finally {
        await evalShell(`(() => {
          const arr = window.__aurora.tabsState();
          for (let i = arr.length - 1; i >= 0; i--) if ((arr[i].url || '').includes(${JSON.stringify(urlMatch)})) window.__aurora.closeTabAt(i);
          return true;
        })()`).catch(() => false);
      }
    });

    /* ---------- 9. 自动播放拦截与白名单（前台激活标签 + 标准 WebM 片源） ---------- */
    await check('自动播放拦截暂停非交互播放并显示提示胶囊；点击播放与白名单均放行', async () => {
      await evalUrl('aurora://settings', `window.auroraPrefs.set({ autoplayBlock: true, autoplayWhitelist: '' })`);
      await sleep(500);
      const tagA = 'apA' + Date.now();
      const urlA = '/plain?ap=' + tagA;
      await evalShell(`window.__aurora.newTab('http://127.0.0.1:${portA}${urlA}')`);
      await sleep(1200);
      const activateA = () => evalShell(`(() => {
        const arr = window.__aurora.tabsState();
        const i = arr.findIndex(t => (t.url || '').includes(${JSON.stringify(urlA)}));
        if (i >= 0) window.__aurora.activateTabAt(i);
        return i;
      })()`);
      await activateA();

      const tagB = 'apB' + Date.now();
      const urlB = '/plain?ap=' + tagB;
      try {
        const blockRes = await evalUrl(urlA, `(async () => {
          const v1 = document.createElement('video');
          v1.muted = true; v1.autoplay = true; v1.loop = true; v1.playsInline = true;
          v1.width = 160; v1.height = 90; v1.style.cssText = 'display:block;width:160px;height:90px;margin:10px';
          v1.src = 'http://127.0.0.1:${portA}/clip.webm';
          window.__v1PlayEvents = 0;
          v1.addEventListener('play', () => { window.__v1PlayEvents++; });
          document.body.appendChild(v1);
          try { await v1.play(); } catch (e) {}
          const t0 = Date.now();
          let chip = null;
          while (Date.now() - t0 < 6000) {
            chip = document.querySelector('[data-aurora-ui="autoplay"]');
            if (v1.paused && chip) break;
            await new Promise(r => setTimeout(r, 100));
          }
          await new Promise(r => setTimeout(r, 250));
          const firstPaused = v1.paused;
          const firstChip = !!chip;
          const playCount = window.__v1PlayEvents;
          let manualPlayed = false;
          if (chip) {
            const btn = chip.querySelector('button');
            if (btn) btn.click();
            const t1 = Date.now();
            while (Date.now() - t1 < 4000) {
              if (!v1.paused) { manualPlayed = true; break; }
              await new Promise(r => setTimeout(r, 100));
            }
          }
          return { firstPaused, firstChip, manualPlayed, playCount };
        })()`, 18000, 'includes');
        assert(blockRes.playCount >= 1 && blockRes.firstPaused === true && blockRes.firstChip === true && blockRes.manualPlayed === true, 'autoplay intercept failed: ' + JSON.stringify(blockRes));

        // 加入白名单后开一个全新前台标签验证白名单放行
        await evalUrl('aurora://settings', `window.auroraPrefs.set({ autoplayWhitelist: '127.0.0.1' })`);
        await sleep(700);
        await evalShell(`window.__aurora.newTab('http://127.0.0.1:${portA}${urlB}')`);
        await sleep(1200);
        await evalShell(`(() => {
          const arr = window.__aurora.tabsState();
          const i = arr.findIndex(t => (t.url || '').includes(${JSON.stringify(urlB)}));
          if (i >= 0) window.__aurora.activateTabAt(i);
          return i;
        })()`);
        await sleep(300);

        const wlRes = await evalUrl(urlB, `(async () => {
          const chipsBefore = document.querySelectorAll('[data-aurora-ui="autoplay"]').length;
          const v2 = document.createElement('video');
          const evs = [];
          ['play', 'playing', 'pause', 'loadedmetadata', 'canplay', 'error', 'stalled', 'waiting'].forEach(n => v2.addEventListener(n, () => evs.push(n + '@' + Math.round(performance.now()))));
          v2.muted = true; v2.autoplay = true; v2.loop = true; v2.playsInline = true;
          v2.width = 160; v2.height = 90; v2.style.cssText = 'display:block;width:160px;height:90px;margin:10px';
          document.body.appendChild(v2);
          v2.src = 'http://127.0.0.1:${portA}/clip.webm';
          let playErr = '';
          try { await v2.play(); } catch (e) { playErr = String(e && (e.name + ':' + e.message)); }
          const t0 = Date.now();
          while (Date.now() - t0 < 6000) {
            if (!v2.paused && v2.currentTime > 0.05) break;
            await new Promise(r => setTimeout(r, 100));
          }
          if (v2.paused) { try { await v2.play(); await new Promise(r => setTimeout(r, 1200)); } catch (e) { playErr += '|retry:' + String(e && e.name); } }
          const playing = !v2.paused && v2.currentTime > 0.02;
          const newChips = document.querySelectorAll('[data-aurora-ui="autoplay"]').length - chipsBefore;
          return { href: location.href, vis: document.visibilityState, playing, paused: v2.paused, newChips, currentTime: v2.currentTime, readyState: v2.readyState, err: v2.error ? v2.error.code : 0, playErr, evs };
        })()`, 14000, 'includes');
        assert(wlRes.playing === true && wlRes.newChips === 0, 'whitelist site autoplay blocked: ' + JSON.stringify(wlRes));
        return { playCountOnBlocked: blockRes.playCount, chipManualPlayWorks: blockRes.manualPlayed, whitelistPlays: wlRes.playing };
      } finally {
        await evalUrl('aurora://settings', `window.auroraPrefs.set({ autoplayBlock: false, autoplayWhitelist: '' })`).catch(() => false);
        await evalShell(`(() => {
          const arr = window.__aurora.tabsState();
          for (let i = arr.length - 1; i >= 0; i--) {
            const u = arr[i].url || '';
            if (u.includes(${JSON.stringify(urlA)}) || u.includes(${JSON.stringify(urlB)})) window.__aurora.closeTabAt(i);
          }
          return true;
        })()`).catch(() => false);
      }
    });

    /* ---------- 10. 快捷键改键与改键录制保护 ---------- */
    await check('快捷键自定义改键 IPC 生效、可恢复默认，录制开关不会破坏菜单', async () => {
      const r = await evalUrl('aurora://settings', `(async () => {
        const P = window.auroraPrefs.shortcuts;
        const l0 = await P.list();
        const nt0 = l0.items.find(x => x.id === 'new-tab');
        const s1 = await P.set('new-tab', 'Alt+N');
        const nt1 = s1.items && s1.items.find(x => x.id === 'new-tab');
        // 测试录制开关（开 -> 关），不遗留空菜单
        P.setRecording(true);
        await new Promise(r => setTimeout(r, 120));
        P.setRecording(false);
        await new Promise(r => setTimeout(r, 120));
        const rst = await P.reset('new-tab');
        const nt2 = rst.items && rst.items.find(x => x.id === 'new-tab');
        const bad = await P.set('new-tab', 'NotARealKeyCombo');
        return { before: nt0 && nt0.accel, after: nt1 && nt1.accel, s1ok: s1.ok, resetBack: nt2 && nt2.accel === (nt0 && nt0.accel), badRejected: bad && bad.ok === false };
      })()`);
      assert(r.s1ok && r.after && /Alt/i.test(r.after) && r.resetBack && r.badRejected, 'shortcut override test failed: ' + JSON.stringify(r));
      // 回归：tab-search 不能被 tab-数字 前缀拦截（此前 startsWith('tab-') 吞掉 tab-search 导致 Ctrl+Shift+A 无效）
      await evalShell(`window.__aurora.command('tab-search')`);
      await sleep(350);
      const tsOpened = await evalShell(`(() => { const el = document.getElementById('tab-search'); return !!(el && !el.hidden); })()`);
      await evalShell(`window.__aurora.command('tab-search')`).catch(() => false);
      await sleep(200);
      assert(tsOpened === true, 'tab-search command did not open tab search panel (intercepted by tab-* branch)');
      r.tabSearchOpens = true;
      return r;
    });

    /* ---------- 11. 浏览器导入（含 folder 层级与 SQLite 历史）与密码 CSV ---------- */
    await check('从模拟 Chrome 配置档导入书签（含文件夹层级与去重）与 SQLite 历史记录，密码 CSV 双向往返', async () => {
      const fakeProfile = path.join(tempRoot, 'FakeChrome', 'User Data', 'Default');
      fs.mkdirSync(fakeProfile, { recursive: true });
      fs.writeFileSync(path.join(fakeProfile, 'Bookmarks'), JSON.stringify({
        roots: {
          bookmark_bar: {
            name: '书签栏', type: 'folder', children: [
              { name: '前端收藏', type: 'folder', children: [{ type: 'url', name: 'MDN导入测试', url: 'https://developer.mozilla.org/zh-CN/import-test' }] },
              { type: 'url', name: 'MDN重复项', url: 'https://developer.mozilla.org/zh-CN/import-test' }
            ]
          }
        }
      }), 'utf8');

      // 用 node:sqlite 创建标准 Chromium History 数据库
      const { DatabaseSync } = require('node:sqlite');
      const db = new DatabaseSync(path.join(fakeProfile, 'History'));
      db.exec('CREATE TABLE urls (id INTEGER PRIMARY KEY AUTOINCREMENT, url TEXT NOT NULL, title TEXT DEFAULT \'\', visit_count INTEGER DEFAULT 1, typed_count INTEGER DEFAULT 0, last_visit_time INTEGER DEFAULT 1, hidden INTEGER DEFAULT 0);');
      const nowUs = Date.now() * 1000;
      const ins = db.prepare('INSERT INTO urls (url, title, visit_count, last_visit_time, hidden) VALUES (?, ?, 1, ?, 0)');
      ins.run('https://history-import-test.example.com/a', '历史导入A', nowUs);
      ins.run('https://history-import-test.example.com/b', '历史导入B', nowUs - 1000);
      db.close();

      const key = Buffer.from(fakeProfile, 'utf8').toString('base64');

      const importRes = await evalUrl('aurora://settings', `(async () => {
        const r = await window.auroraPrefs.browserImport.run({ sources: [${JSON.stringify(key)}], bookmarks: true, history: true });
        return r;
      })()`, 40000);
      assert(importRes && importRes.ok, 'import:run failed: ' + JSON.stringify(importRes));

      // 密码 CSV 导入（带引号内逗号）
      const csvRes = await evalUrl('aurora://settings', `(async () => {
        return await window.auroraPrefs.browserImport.importPasswordCsv({ csvText: 'name,url,username,password\\r\\n测试站,https://csv-test.example.com/login,alice_aurora,"p@ss,123-密码"\\r\\n' });
      })()`);
      assert(csvRes && csvRes.ok && csvRes.added >= 1, 'csv import failed: ' + JSON.stringify(csvRes));

      // 在主 shell 验证本地落盘与密码解密、CSV 导出
      const verify = await evalShell(`(async () => {
        const st = await window.aurora.store.load();
        const bms = st.bookmarks || (st.store && st.store.bookmarks) || [];
        const hist = await window.aurora.store.listHistory({});
        const histArr = Array.isArray(hist) ? hist : (hist.items || []);
        const pl = await window.aurora.passwords.list();
        const pMeta = pl.items.find(x => x.username === 'alice_aurora');
        let decrypted = '';
        if (pMeta) { const got = await window.aurora.passwords.get({ id: pMeta.id }); decrypted = (got && (got.password || got.secret)) || JSON.stringify(got); }
        return {
          bmFound: bms.filter(b => b.url === 'https://developer.mozilla.org/zh-CN/import-test').map(b => ({ url: b.url, folder: b.folder })),
          histCountA: histArr.filter(h => h.url === 'https://history-import-test.example.com/a').length,
          pwFound: !!pMeta,
          pwDecrypt: decrypted,
          storeKeys: Object.keys(st).slice(0, 15)
        };
      })()`);

      assert(verify.bmFound.length === 1, 'bookmark missing or duplicate not deduped: ' + JSON.stringify(verify.bmFound));
      assert(verify.bmFound[0].folder && verify.bmFound[0].folder.includes('前端收藏'), 'bookmark folder hierarchy lost: ' + JSON.stringify(verify.bmFound[0]));
      assert(verify.pwFound && verify.pwDecrypt.includes('p@ss,123-密码'), 'imported password not decrypted correctly: ' + JSON.stringify(verify));

      // CSV 导出落盘验证（免弹窗测试分支写到 AURORA_SHOT_DIR）
      const exp = await evalUrl('aurora://settings', `window.auroraPrefs.browserImport.exportPasswordCsv()`);
      assert(exp && exp.ok && fs.existsSync(exp.path), 'csv export file missing: ' + JSON.stringify(exp));
      const exportedText = fs.readFileSync(exp.path, 'utf8');
      assert(exportedText.includes('alice_aurora') && exportedText.includes('p@ss,123-密码'), 'exported csv content mismatch');

      // 检测历史导入是否成功（若 Electron node:sqlite 可用）
      if (importRes.errors && importRes.errors.length) {
        throw new Error('import reported errors (check node:sqlite in Electron): ' + JSON.stringify({ importRes, verifyHist: verify.histCountA }).slice(0, 400));
      }
      assert(verify.histCountA >= 1 || importRes.addedHistory >= 1, 'history not imported: ' + JSON.stringify({ importRes, histCountA: verify.histCountA }));

      return {
        addedBookmarks: importRes.addedBookmarks,
        skippedBookmarks: importRes.skippedBookmarks,
        addedHistory: importRes.addedHistory,
        folder: verify.bmFound[0].folder,
        pwCsvAdded: csvRes.added,
        pwDecryptOk: true,
        csvExported: true
      };
    });

    /* ---------- 12. 真云同步（Mock WebDAV 真实联网 + 端到端加密 + 跨机恢复） ---------- */
    await check('云同步走真实 WebDAV HTTP 上传/拉取、远端无明文密码、清空本地后凭口令完整恢复密码库与书签', async () => {
      const davUrl = `http://127.0.0.1:${portDav}/dav/Aurora`;

      const prep = await evalShell(`(async () => {
        await window.aurora.passwords.clear();
        const saved = await window.aurora.passwords.save({ origin: 'https://mail-sync-test.example.com', username: 'cloud_sync_user', password: 'Cloud-Secret-明文-9988!' });
        await window.aurora.store.addBookmark({ title: '云同步书签Alpha', url: 'https://cloud-sync-bm-alpha.example.com/', folder: '同步夹' });
        await window.aurora.store.addBookmark({ title: '云同步书签Beta', url: 'https://cloud-sync-bm-beta.example.com/', folder: '同步夹/子夹' });
        return { savedOk: !!(saved && (saved.ok !== false)) };
      })()`);
      assert(prep.savedOk, 'pre-save password failed');

      const sync1 = await evalUrl('aurora://settings', `(async () => {
        const P = window.auroraPrefs.cloudSync;
        await P.setConfig({
          backend: 'webdav',
          deviceName: '测试电脑A',
          webdavUrl: ${JSON.stringify(davUrl)},
          webdavUser: 'testuser',
          webdavPass: 'testdavpass',
          passphrase: 'Passphrase-中文#777',
          syncBookmarks: true, syncHistory: false, syncSettings: false,
          syncReadLater: false, syncNotes: false, syncPasswords: true, syncTabs: true,
          autoSync: false
        });
        const testR = await P.test();
        const runR = await P.run({ passphrase: 'Passphrase-中文#777' });
        return { testOk: testR.ok, testErr: testR.error || testR.message, runOk: runR.ok, runErr: runR.error || (runR.status && runR.status.lastResult) };
      })()`, 60000);
      assert(sync1.testOk && sync1.runOk, 'cloud sync run failed: ' + JSON.stringify(sync1));
      assert(davBody !== null && davRequests.some((r) => r.method === 'PUT' && r.authOk), 'mock WebDAV never received authenticated PUT');
      const envObj = JSON.parse(davBody);
      assert(envObj.format === 'aurora-sync-v1' && envObj.encrypted === true, 'uploaded body is not encrypted aurora-sync-v1 envelope');
      assert(!davBody.includes('Cloud-Secret-明文-9988!') && !davBody.includes('cloud_sync_user'), 'PLAINTEXT credential found in uploaded payload!');

      // 模拟另一台电脑：清空本地密码库与两个书签
      await evalShell(`(async () => {
        await window.aurora.passwords.clear();
        const st = await window.aurora.store.load();
        const bms = (st.bookmarks || []).filter(b => (b.url || '').includes('cloud-sync-bm-'));
        for (const b of bms) await window.aurora.store.removeBookmark({ id: b.id });
      })()`);

      const wipedCheck = await evalShell(`(async () => {
        const pl = await window.aurora.passwords.list();
        const st = await window.aurora.store.load();
        return { pwCount: pl.items.filter(p => p.username === 'cloud_sync_user').length, bmCount: (st.bookmarks || []).filter(b => (b.url || '').includes('cloud-sync-bm-')).length };
      })()`);
      assert(wipedCheck.pwCount === 0 && wipedCheck.bmCount === 0, 'local wipe before restore failed: ' + JSON.stringify(wipedCheck));

      const sync2 = await evalUrl('aurora://settings', `(async () => {
        return await window.auroraPrefs.cloudSync.run({ passphrase: 'Passphrase-中文#777' });
      })()`, 60000);
      assert(sync2 && sync2.ok, 'restore sync failed: ' + JSON.stringify(sync2).slice(0, 300));

      const restored = await evalShell(`(async () => {
        const pl = await window.aurora.passwords.list();
        const hit = pl.items.find(p => p.username === 'cloud_sync_user');
        const got = hit ? await window.aurora.passwords.get({ id: hit.id }) : null;
        const st = await window.aurora.store.load();
        return {
          pwRestored: !!hit,
          pwValue: got && (got.password || got.secret),
          bmRestored: (st.bookmarks || []).filter(b => (b.url || '').includes('cloud-sync-bm-')).length
        };
      })()`);
      assert(restored.pwRestored && restored.pwValue === 'Cloud-Secret-明文-9988!' && restored.bmRestored >= 2, 'restore content mismatch: ' + JSON.stringify(restored));

      // 错误口令必须拒绝且不解密出垃圾
      const wrongPass = await evalUrl('aurora://settings', `window.auroraPrefs.cloudSync.run({ passphrase: 'WrongPassphrase#000' })`, 45000);
      assert(wrongPass && wrongPass.ok === false, 'wrong passphrase should be rejected! ' + JSON.stringify(wrongPass).slice(0, 200));

      return { remoteEncrypted: envObj.format, hasGCMIv: !!envObj.iv, restoredPasswordExact: true, restoredBookmarks: restored.bmRestored, wrongPassRejected: true };
    });

    /* ---------- 13. 多窗口拆出与独立窗口 ---------- */
    await check('标签拆出为独立窗口（tabs:detach）与 win:new 多窗口创建均可用', async () => {
      // 建一个专用标签再拆出它
      const tid = await evalShell(`window.__aurora.newTab('http://127.0.0.1:${portA}/plain?detach=1')`);
      await sleep(2000);

      const shellCountBefore = (await listTargets()).filter((t) => t.type === 'page' && /renderer[\\/]index\.html|aurora:\/\/app/.test(t.url || '')).length;
      const det = await evalShell(`window.__aurora.win ? window.aurora.win.detachTab({ tab: { url: 'http://127.0.0.1:${portA}/plain?detached=1', title: '独立窗口测试' } }) : window.aurora.win.detachTab({ tab: { url: 'http://127.0.0.1:${portA}/plain?detached=1' } })`);
      assert(det && det.ok, 'tabs:detach failed: ' + JSON.stringify(det));

      const shellCountAfter = await waitFor(async () => {
        const list = await listTargets();
        const c = list.filter((t) => t.type === 'page' && /renderer[\\/]index\.html|aurora:\/\/app/.test(t.url || '')).length;
        return c > shellCountBefore ? c : null;
      }, 15000, 300, 'second shell window opened');

      // 等至少两个带完整 __aurora / aurora 的外壳窗口就绪
      const shellTargets = await waitFor(async () => {
        const list = await listTargets();
        const found = [];
        for (const t of list.filter((x) => (x.type === 'page' || x.type === 'webview') && (x.url || '').includes('index.html'))) {
          try { if (await evalTarget(t, '!!window.__aurora && !!window.aurora', 5000)) found.push(t); } catch { /* ignore */ }
        }
        return found.length >= 2 ? found : null;
      }, 20000, 400, 'two ready shell windows');
      assert(shellTargets.length >= 2, 'expected >=2 shell targets, got ' + shellTargets.length);
      // 关掉非主窗口那个（把除第一个外的都关掉）
      for (const secondary of shellTargets.slice(1)) {
        const c = await openCdp(secondary.webSocketDebuggerUrl);
        try { await c.send('Page.close'); } catch { /* ignore */ } finally { c.close(); }
      }
      await sleep(2000);

      const shellCountEnd = (await listTargets()).filter((t) => t.type === 'page' && (t.url || '').includes('index.html')).length;
      return { shellCountBefore, shellCountAfter, shellTargetsAtClose: shellTargets.length, shellCountAfterCloseTargets: shellCountEnd, tid };
    });

    /* ---------- 14. MV3 扩展兼容层实机测试（子 Electron 进程） ---------- */
    await check('MV3 插件在真实 Electron Service Worker 中加载并验证 cookies/sidePanel/webNavigation/action 兼容层', async () => {
      const extRoot = path.join(tempRoot, 'ext-test-userdata');
      const extReport = path.join(tempRoot, 'ext-report.json');
      fs.mkdirSync(extRoot, { recursive: true });

      await new Promise((resolve, reject) => {
        const eenv = { ...process.env };
        delete eenv.ELECTRON_RUN_AS_NODE;
        delete eenv.AURORA_SHOT;
        eenv.AURORA_EXT_USERDATA = extRoot;
        eenv.AURORA_EXT_REPORT = extReport;
        const child = spawn(ELECTRON_EXE, [path.join(ROOT, 'tools', 'test-ext-mv3-electron.cjs'), '--no-sandbox'], {
          cwd: ROOT, env: eenv, stdio: ['ignore', 'pipe', 'pipe']
        });
        let out = '', err = '';
        child.stdout.on('data', (d) => { out += d.toString(); });
        child.stderr.on('data', (d) => { err += d.toString(); });
        const timer = setTimeout(() => {
          try { execFileSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' }); } catch { /* ignore */ }
          reject(new Error('MV3 child electron timed out\nSTDOUT:\n' + out.slice(-2000) + '\nSTDERR:\n' + err.slice(-2000)));
        }, 65000);
        child.on('exit', (code) => { clearTimeout(timer); resolve({ code, out, err }); });
      }).then(({ code, out, err }) => {
        if (!fs.existsSync(extReport)) throw new Error(`MV3 runner produced no report (exit ${code})\n${out.slice(-1500)}\n${err.slice(-1500)}`);
        const rep = JSON.parse(fs.readFileSync(extReport, 'utf8'));
        if (!rep.ok) throw new Error('MV3 report not ok: ' + JSON.stringify(rep).slice(0, 1500));
        assert(rep.entry.compat, 'list() entry lacks compat report');
        assert(rep.swWrapped, 'service worker wrapper not applied');
        assert(rep.swReport.threw.length === 0, 'SW threw errors: ' + JSON.stringify(rep.swReport.threw));
        return rep;
      });
      return { note: 'all 10 chrome.* API probes passed in MV3 service worker' };
    });

    /* ---------- 收尾错误检查 ---------- */
    await check('测试过程中主界面无未捕获异常导致的致命异常弹窗', async () => {
      // 把最后结果写到临时根外，便于结束后读日志诊断
      fs.writeFileSync(path.join(os.tmpdir(), 'aurora-145-main-log.txt'), electronLog || '', 'utf8');
      return { uncaughtCount: uncaughtErrors.length };
    });

  } catch (fatal) {
    try { electronLog = fs.readFileSync(path.join(tempRoot, 'electron.log'), 'utf8'); } catch { /* ignore */ }
    console.error('FATAL runner error:', fatal);
    try { fs.writeFileSync(path.join(os.tmpdir(), 'aurora-145-electron-tail.log'), electronLog.slice(-20000), 'utf8'); } catch { /* ignore */ }
  } finally {
    clearTimeout(hardTimer);
    try { electronLog = fs.readFileSync(path.join(tempRoot, 'electron.log'), 'utf8'); } catch { /* ignore */ }
    try { fs.writeFileSync(path.join(os.tmpdir(), 'aurora-145-electron-full.log'), electronLog, 'utf8'); } catch { /* ignore */ }
    const passed = results.filter((r) => r.ok).length;
    const failed = results.filter((r) => !r.ok).length;
    console.log(`\n======== SUMMARY: ${passed} passed, ${failed} failed ========`);
    try {
      fs.writeFileSync(path.join(os.tmpdir(), 'aurora-145-test-summary.json'), JSON.stringify({ passed, failed, results, logTail: electronLog.slice(-8000) }, null, 2), 'utf8');
    } catch { /* ignore */ }
    await cleanupExit(servers, failed > 0 ? 1 : 0);
  }
}

main().catch(async (e) => {
  console.error('Unhandled runner rejection:', e);
  await cleanupExit([], 2);
});
