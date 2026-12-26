/**
 * Aurora 1.43 功能校验：强制深色 / 网页应用(PWA) / 视频画中画 / 命令面板
 * 用法：node tools/shoot-143.mjs [dark|pwa|pip|palette|all]
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const root = 'C:/qwuu/Aurora';
const electron = path.join(root, 'node_modules/electron/dist/electron.exe');
const outDir = path.join(root, '.film/viewshots');
const logFile = path.join(root, 'runtime.log');
const base = path.join(root, '.dev/ud-mapbase/aurora-data.json');
const fallback = path.join(root, '.dev/profile-dark/aurora-data.json');
const videoFile = path.join(root, '.film/prof-120/f20-ext-dark/extensions/odfafepnkmbhccpbejgmiehpchacaeak/web_accessible_resources/noop-1s.mp4');

function listen(handler) {
  return new Promise((resolve) => {
    const srv = http.createServer(handler);
    srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port }));
  });
}

const web = await listen((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/noop.mp4' && fs.existsSync(videoFile)) {
    res.writeHead(200, { 'content-type': 'video/mp4', 'content-length': String(fs.statSync(videoFile).size) });
    fs.createReadStream(videoFile).pipe(res);
    return;
  }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  if (u.pathname === '/video') {
    res.end(`<!doctype html><meta charset="utf-8"><title>视频测试</title>
      <style>body{font:18px system-ui;padding:48px;background:#fff;color:#111}h1{font-size:32px}</style>
      <h1>视频画中画测试</h1>
      <video id="v" src="/noop.mp4" autoplay muted loop playsinline width="480" height="270" style="border-radius:12px;background:#000"></video>`);
    return;
  }
  const name = u.pathname.replace(/^\//, '') || 'index';
  res.end(`<!doctype html><meta charset="utf-8"><title>页面 ${name.toUpperCase()}</title>
    <style>body{font:18px system-ui;padding:48px;background:#fff;color:#111}h1{font-size:34px;color:#174ea6}p{color:#333}</style>
    <h1>页面 ${name.toUpperCase()}</h1><p>这是强制深色测试页面 ${name}。</p>`);
});
const WEB = `http://127.0.0.1:${web.port}`;

function prepare(name) {
  const dir = path.join(root, '.dev/profile-143', name.replace(/[^\w.-]/g, '_'));
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const src = fs.existsSync(base) ? base : fallback;
  const data = JSON.parse(fs.readFileSync(src, 'utf8'));
  data.settings = {
    ...data.settings,
    theme: 'light', language: 'zh-CN', sidebar: false, weather: false, calendar: false,
    bookmarkBar: false, restoreSession: false, accent: 'aurora', savePasswords: true,
    closeToTray: false, autoSleep: true, autoSleepMinutes: 30, askDownloadPath: false,
    forceDarkSites: {}
  };
  data.passwords = [];
  data.passwordNever = [];
  delete data.session;
  data.extensions = [];
  data.zoomBySite = {};
  data.notes = [];
  data.downloads = [];
  data.sitePermissions = {};
  data.workspaces = { list: [], activeId: '', snapshots: {}, groups: [] };
  data.pwa = [];
  fs.writeFileSync(path.join(dir, 'aurora-data.json'), JSON.stringify(data, null, 2), 'utf8');
  return dir;
}

function parseEval(slice) {
  const lines = slice.split(/\r?\n/).filter((l) => l.includes('] eval '));
  if (!lines.length) return null;
  const raw = lines[lines.length - 1].slice(lines[lines.length - 1].indexOf('] eval ') + 7);
  try {
    const text = JSON.parse(raw);
    return typeof text === 'string' ? JSON.parse(text) : text;
  } catch {
    return null;
  }
}

function runCase(c) {
  return new Promise((resolve) => {
    const dir = prepare(c.name);
    const out = path.join(outDir, `${c.name}.png`).replace(/\\/g, '/');
    fs.rmSync(out, { force: true });
    const before = fs.existsSync(logFile) ? fs.statSync(logFile).size : 0;
    const env = {
      ...process.env,
      AURORA_USERDATA: dir,
      AURORA_SHOT: out,
      AURORA_SHOT_W: '1440',
      AURORA_SHOT_H: '900',
      AURORA_SHOT_EVAL: c.eval,
      AURORA_UPDATE_API: 'http://127.0.0.1:9/latest',
      AURORA_UPDATE_NO_INSTALL: '1',
      AURORA_NO_DESKTOP_SHORTCUT: '1',
      AURORA_DOWNLOADS: path.join(dir, 'downloads')
    };
    delete env.ELECTRON_RUN_AS_NODE;
    const t0 = Date.now();
    execFile(electron, ['.', '--no-sandbox'], { cwd: root, env, timeout: 180000 }, (err) => {
      const ok = fs.existsSync(out);
      let result = null;
      try {
        const buf = fs.readFileSync(logFile);
        const slice = buf.slice(before).toString('utf8');
        result = parseEval(slice);
      } catch { /* ignore */ }
      console.log(`${ok ? 'OK  ' : 'FAIL'} ${c.name.padEnd(12)} ${((Date.now() - t0) / 1000).toFixed(1)}s${err ? ' :: ' + String(err).slice(-180) : ''}`);
      console.log('  RESULT ' + JSON.stringify(result));
      resolve({ ok, result });
    });
  });
}

const sleepCode = `const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const A = window.__aurora;`;

const cases = {
  dark: {
    name: '143-dark',
    eval: `(async () => {
      ${sleepCode}
      await sleep(900);
      A.open(${JSON.stringify(WEB + '/dark')}); await sleep(1600);
      const before = A.forceDarkState();
      const toggled = await A.togglePageForceDark();
      await sleep(700);
      const after = A.forceDarkState();
      const css = await A.pageEval('getComputedStyle(document.documentElement).filter');
      const bg = await A.pageEval('getComputedStyle(document.body).backgroundColor');
      A.open(${JSON.stringify(WEB + '/dark2')}); await sleep(1600);
      const afterNav = A.forceDarkState();
      const css2 = await A.pageEval('getComputedStyle(document.documentElement).filter');
      return JSON.stringify({ before, toggled, after, css, bg, afterNav, css2 });
    })()`
  },
  pwa: {
    name: '143-pwa',
    eval: `(async () => {
      ${sleepCode}
      await sleep(900);
      A.open(${JSON.stringify(WEB + '/app')}); await sleep(1500);
      const before = A.pwaState();
      document.getElementById('btn-pagemenu').click(); await sleep(250);
      const item = [...document.querySelectorAll('.menu-pop .ctx-item')].find((x) => x.textContent.includes('安装为应用'));
      if (item) item.click();
      await sleep(300);
      const dialog = !!document.querySelector('.prompt-backdrop');
      const input = document.querySelector('.prompt-input');
      const defaultName = input ? input.value : '';
      if (input) {
        input.value = 'UI Test App';
        document.querySelector('.prompt-card [data-act="ok"]').click();
      }
      await sleep(700);
      const after = A.pwaState();
      const toast = document.getElementById('toast').innerText;
      const opened = after.apps[0] ? await A.pwaOpen(after.apps[0].id) : false;
      await sleep(900);
      return JSON.stringify({ before, menuItem: !!item, dialog, defaultName, after, toast, opened });
    })()`
  },
  pip: {
    name: '143-pip',
    eval: `(async () => {
      ${sleepCode}
      await sleep(900);
      A.open(${JSON.stringify(WEB + '/video')}); await sleep(1800);
      const info = await A.pageEval('(() => { const v = document.querySelector("video"); return v ? { ready: v.readyState, w: v.videoWidth, h: v.videoHeight, paused: v.paused } : null; })()');
      const enter = await A.pipPage();
      await sleep(900);
      const inPip = await A.pageEval('!!document.pictureInPictureElement');
      const toast = document.getElementById('toast').innerText;
      const exit = await A.pipPage();
      await sleep(500);
      const after = await A.pageEval('!!document.pictureInPictureElement');
      return JSON.stringify({ info, enter, inPip, toast, exit, after });
    })()`
  },
  palette: {
    name: '143-palette',
    eval: `(async () => {
      ${sleepCode}
      await sleep(1300);
      A.newTab(${JSON.stringify(WEB + '/beta')}, { activate: false });
      await sleep(500);
      const ws1 = A.newWorkspace('学习'); await sleep(500);
      const ws2 = A.newWorkspace('工作'); await sleep(500);
      A.openTabSearch(); await sleep(200);
      const cmdCount = A.tabSearchType('>tabs'); await sleep(150);
      const cmdState = A.tabSearchState();
      A.tabSearchType('@学习'); await sleep(150);
      const wsState = A.tabSearchState();
      const input = document.getElementById('ts-input');
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      await sleep(600);
      return JSON.stringify({
        ws1, ws2, cmdCount,
        cmdTitles: cmdState.titles, cmdRows: cmdState.rows,
        wsTitles: wsState.titles, wsRows: wsState.rows,
        hidden: document.getElementById('tab-search').hidden,
        activeWs: A.workspacesState().activeId
      });
    })()`
  }
};

const which = process.argv[2] || 'all';
const list = which === 'all' ? Object.values(cases) : [cases[which]].filter(Boolean);
for (const c of list) await runCase(c);
web.srv.close();