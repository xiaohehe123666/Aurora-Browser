'use strict';
/* 在真实 Electron 环境内测试 MV3 插件安装、Service Worker 包装与 aurora-compat 兼容层。
 * 运行方式：electron.exe tools/test-ext-mv3-electron.cjs（环境变量 AURORA_EXT_USERDATA、AURORA_EXT_REPORT） */

const { app, session, BrowserWindow } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');

app.setPath('userData', process.env.AURORA_EXT_USERDATA);
app.disableHardwareAcceleration();

let httpSrv = null;
let mainWin = null;
let finished = false;

async function finish(code, report) {
  if (finished) return;
  finished = true;
  try { fs.writeFileSync(process.env.AURORA_EXT_REPORT, JSON.stringify(report, null, 2), 'utf8'); } catch { /* ignore */ }
  try { if (httpSrv) httpSrv.close(); } catch { /* ignore */ }
  try { if (mainWin && !mainWin.isDestroyed()) mainWin.destroy(); } catch { /* ignore */ }
  setTimeout(() => app.exit(code), 200);
}

setTimeout(() => {
  finish(3, { ok: false, timeout: true });
}, 45000).unref();

app.whenReady().then(async () => {
  try {
    let resolveProbe;
    const probePromise = new Promise((r) => { resolveProbe = r; });

    httpSrv = http.createServer((req, res) => {
      if (req.method === 'POST' && req.url === '/probe') {
        let body = '';
        req.on('data', (d) => { body += d; });
        req.on('end', () => {
          res.writeHead(200, { 'Access-Control-Allow-Origin': '*' });
          res.end('ok');
          try { resolveProbe(JSON.parse(body)); } catch { resolveProbe({ parseError: body.slice(0, 500) }); }
        });
        return;
      }
      res.writeHead(200, { 'Access-Control-Allow-Origin': '*' });
      res.end('ok');
    });
    await new Promise((r) => httpSrv.listen(0, '127.0.0.1', r));
    const port = httpSrv.address().port;

    const root = process.env.AURORA_EXT_USERDATA;
    const srcDir = path.join(root, 'mv3-probe-src');
    fs.mkdirSync(srcDir, { recursive: true });

    const manifest = {
      manifest_version: 3,
      name: 'AuroraMV3CompatProbe',
      version: '1.0.0',
      permissions: ['storage', 'cookies', 'bookmarks', 'history', 'webNavigation', 'tabs', 'sidePanel', 'alarms'],
      host_permissions: ['<all_urls>'],
      background: { service_worker: 'sw.js' },
      action: { default_title: 'probe' }
    };
    fs.writeFileSync(path.join(srcDir, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');

    const swCode = `
const REPORT_URL = ${JSON.stringify('http://127.0.0.1:' + port + '/probe')};
self.__probeResult = { steps: {}, threw: [], swCompatLoaded: typeof chrome !== 'undefined' };
async function runProbe() {
  const r = self.__probeResult;
  const step = async (name, fn) => {
    try { const v = await fn(); r.steps[name] = { ok: true, value: v }; }
    catch (e) { r.steps[name] = { ok: false, error: String(e && e.message || e) }; r.threw.push(name + ': ' + (e && e.message || e)); }
  };
  await step('actionBadge', async () => {
    await chrome.action.setBadgeText({ text: 'OK7' });
    return await chrome.action.getBadgeText({});
  });
  await step('sidePanel', async () => {
    await chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
    const b = await chrome.sidePanel.getPanelBehavior();
    return !!(b && b.openPanelOnActionClick);
  });
  await step('webNavigation', async () => {
    const f = await chrome.webNavigation.getAllFrames({ tabId: 0 });
    return Array.isArray(f) && f.length >= 1;
  });
  await step('cookiesGetAll', async () => {
    const c = await chrome.cookies.getAll({});
    return Array.isArray(c);
  });
  await step('cookiesStores', async () => {
    const s = await chrome.cookies.getAllCookieStores();
    return Array.isArray(s);
  });
  await step('bookmarksTree', async () => Array.isArray(await chrome.bookmarks.getTree()));
  await step('historySearch', async () => Array.isArray(await chrome.history.search({ text: '' })));
  await step('topSitesGet', async () => Array.isArray(await chrome.topSites.get()));
  await step('tabsQuery', async () => Array.isArray(await chrome.tabs.query({})));
  await step('storageLocal', async () => {
    await chrome.storage.local.set({ __probe: 123 });
    const d = await chrome.storage.local.get('__probe');
    return d && d.__probe === 123;
  });
  r.doneAt = Date.now();
  try { await fetch(REPORT_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(r) }); } catch (e) { self.__postErr = String(e); }
}
runProbe();
`;
    fs.writeFileSync(path.join(srcDir, 'sw.js'), swCode, 'utf8');

    const ses = session.fromPartition('persist:mv3-probe');
    mainWin = new BrowserWindow({
      width: 800, height: 600, show: false,
      webPreferences: { session: ses, contextIsolation: true, nodeIntegration: false, sandbox: false }
    });
    await mainWin.loadURL('http://127.0.0.1:' + port + '/host');

    const ext = require('../src/extensions');
    await ext.init(ses);
    const inst = await ext.installFromDir(srcDir);

    // 等 Service Worker 跑完并 POST 结果（最多 15 秒）
    const timeoutP = new Promise((r) => setTimeout(() => r({ timedOut: true }), 18000));
    const swReport = await Promise.race([probePromise, timeoutP]);

    const list = await ext.list();
    const entry = (Array.isArray(list) ? list : []).find((x) => x.id === inst.id || x.name === 'AuroraMV3CompatProbe') || null;

    const installedDir = path.join(root, 'extensions', inst.id);
    const files = fs.existsSync(installedDir) ? fs.readdirSync(installedDir) : [];
    const manifestAfter = JSON.parse(fs.readFileSync(path.join(installedDir, 'manifest.json'), 'utf8'));

    const steps = swReport.steps || {};
    const requiredSteps = ['actionBadge', 'sidePanel', 'webNavigation', 'cookiesGetAll', 'cookiesStores', 'bookmarksTree', 'historySearch', 'topSitesGet', 'tabsQuery', 'storageLocal'];
    const allStepsOk = requiredSteps.every((k) => steps[k] && steps[k].ok && steps[k].value !== false);

    const ok = !!(swReport.doneAt && allStepsOk && entry && entry.compat && !entry.error);

    await finish(ok ? 0 : 1, {
      ok,
      installResult: inst,
      entry: entry ? { id: entry.id, name: entry.name, enabled: entry.enabled, loaded: entry.loaded, error: entry.error, compat: entry.compat } : null,
      swReport,
      installedFiles: files,
      swWrapped: manifestAfter.background && manifestAfter.background.service_worker !== 'sw.js',
      swWorker: manifestAfter.background && manifestAfter.background.service_worker
    });
  } catch (err) {
    await finish(2, { ok: false, fatal: String(err && err.stack || err) });
  }
});
