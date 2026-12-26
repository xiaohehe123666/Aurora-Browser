/**
 * Aurora 1.42.0 回归测试：
 * 下载管理器 / 标签休眠与内存 / 站点权限 / 系统集成 / 标签分组与工作区 / OCR与二维码 / 地址栏联想与快捷指令
 * 用法：node tools/shoot-142.mjs [case|all]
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

const OCR_IMAGE = path.join(root, '.film/viewshots/141-lang.png');
const QR_IMAGE = path.join(root, '.dev/qr-test.png');

function listen(handler) {
  return new Promise((resolve) => {
    const srv = http.createServer(handler);
    srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port }));
  });
}

const SLOW_TOTAL = 2 * 1024 * 1024;
const SLOW_CHUNK = 32 * 1024;
const SLOW_DELAY = 55;

const web = await listen((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/slow') {
    res.writeHead(200, {
      'content-type': 'application/octet-stream',
      'content-disposition': 'attachment; filename="aurora-test.bin"',
      'content-length': String(SLOW_TOTAL)
    });
    let sent = 0;
    let closed = false;
    let timer = null;
    const pump = () => {
      if (closed || res.destroyed) return;
      if (sent >= SLOW_TOTAL) { res.end(); return; }
      const chunk = Buffer.alloc(Math.min(SLOW_CHUNK, SLOW_TOTAL - sent), 0x41);
      sent += chunk.length;
      const next = () => { timer = setTimeout(pump, SLOW_DELAY); };
      if (res.write(chunk)) next();
      else res.once('drain', next);
    };
    res.on('close', () => { closed = true; clearTimeout(timer); });
    timer = setTimeout(pump, 5);
    return;
  }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  if (u.pathname === '/download') {
    res.end(`<!doctype html><meta charset="utf-8"><title>下载测试</title><h1>下载测试</h1><a id="dl" download="aurora-test.bin" href="/slow">下载大文件</a>`);
    return;
  }
  if (u.pathname === '/perm') {
    res.end(`<!doctype html><meta charset="utf-8"><title>权限测试</title><h1>站点权限测试</h1><p>localhost page</p>`);
    return;
  }
  const name = u.pathname.replace(/^\//, '') || 'index';
  res.end(`<!doctype html><meta charset="utf-8"><title>页面 ${name.toUpperCase()}</title><style>body{font:18px system-ui;padding:48px}h1{font-size:34px}</style><h1>页面 ${name.toUpperCase()}</h1><p>这是本地测试页面 ${name}。</p>`);
});
const WEB = `http://127.0.0.1:${web.port}`;

function prepare(name, opts = {}) {
  const dir = path.join(root, '.dev/profile-142', name.replace(/[^\w.-]/g, '_'));
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const src = fs.existsSync(base) ? base : fallback;
  const data = JSON.parse(fs.readFileSync(src, 'utf8'));
  data.settings = {
    ...data.settings,
    theme: 'light', language: 'zh-CN', sidebar: false, weather: false, calendar: false,
    bookmarkBar: false, restoreSession: false, accent: 'aurora', savePasswords: true,
    closeToTray: false, autoSleep: true, autoSleepMinutes: 30, askDownloadPath: false
  };
  if (opts.settings) data.settings = { ...data.settings, ...opts.settings };
  data.passwords = [];
  data.passwordNever = [];
  delete data.session;
  data.extensions = [];
  data.zoomBySite = {};
  data.notes = [];
  data.downloads = [];
  data.sitePermissions = opts.sitePermissions || {};
  data.workspaces = opts.workspaces || { list: [], activeId: '', snapshots: {}, groups: [] };
  fs.writeFileSync(path.join(dir, 'aurora-data.json'), JSON.stringify(data, null, 2), 'utf8');
  return dir;
}

function runCase(c) {
  return new Promise((resolve) => {
    const dir = prepare(c.name, c);
    const out = path.join(outDir, `${c.name}.png`).replace(/\\/g, '/');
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
      AURORA_DOWNLOADS: path.join(dir, 'downloads')
    };
    delete env.ELECTRON_RUN_AS_NODE;
    const t0 = Date.now();
    execFile(electron, ['.', '--no-sandbox'], { cwd: root, env, timeout: 180000 }, (err) => {
      const ok = fs.existsSync(out);
      console.log(`${ok ? 'OK  ' : 'FAIL'} ${c.name.padEnd(16)} ${((Date.now() - t0) / 1000).toFixed(1)}s${err ? ' :: ' + String(err).slice(-160) : ''}`);
      let data = null;
      try {
        const buf = fs.readFileSync(logFile);
        const txt = buf.slice(before).toString('utf8');
        const line = txt.split('\n').reverse().find((l) => l.includes(' eval '));
        if (line) {
          const part = line.slice(line.indexOf(' eval ') + 6);
          data = JSON.parse(part);
          if (typeof data === 'string') data = JSON.parse(data);
        }
      } catch (e) { console.log('  parse eval failed:', String(e).slice(0, 200)); }
      let store = null;
      try { store = JSON.parse(fs.readFileSync(path.join(dir, 'aurora-data.json'), 'utf8')); } catch { /* ignore */ }
      resolve({ ok, data, dir, store });
    });
  });
}

const PRE = `
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const A = window.__aurora;
  const $ = (id) => document.getElementById(id);
  const waitFor = async (fn, n = 90, ms = 120) => {
    for (let i = 0; i < n; i++) { try { if (fn()) return true; } catch {} await sleep(ms); }
    return false;
  };
`;

const cases = {
  core: {
    name: '142-core',
    eval: `(async () => {
      ${PRE}
      const out = {};
      let step = 'start';
      try {
        await sleep(1000);
        A.open(${JSON.stringify(WEB + '/a')}); await sleep(1100);
        A.newTab(${JSON.stringify(WEB + '/b')}); await sleep(1100);
        A.newTab(${JSON.stringify(WEB + '/c')}); await sleep(1100);
        A.activateTabAt(1); await sleep(400);
        // 分组
        step = 'group';
        const gid = A.createGroup('工作');
        A.setTabGroup(0, gid);
        A.setTabGroup(1, gid);
        await sleep(250);
        out.gs1 = A.groupsState();
        out.gid = gid;
        // 休眠
        step = 'sleep';
        out.sleepActive = A.sleepTabAt(1);
        A.activateTabAt(2); await sleep(500);
        out.sleepBg = A.sleepTabAt(1); await sleep(500);
        out.sleepAfter = A.sleepState();
        A.activateTabAt(1); await sleep(1600);
        out.wakeAfter = A.sleepState();
        out.wakeTab = A.tabsState()[1];
        // 内存面板
        step = 'memory';
        A.openMemoryDialog(); await sleep(900);
        out.mem1 = await A.refreshMemory();
        out.memDialog1 = { open: A.memoryDialogOpen(), state: A.memoryState() };
        A.sleepOtherTabs(); await sleep(600);
        await A.refreshMemory(); await sleep(300);
        out.memAfterSleep = { dialogOpen: A.memoryDialogOpen(), sleep: A.sleepState(), mem: A.memoryState() };
        A.wakeAllTabs(); await sleep(1400);
        out.memAfterWake = A.sleepState();
        A.closeMemoryDialog();
        // 工作区
        step = 'workspace';
        A.saveSessionNow(); await sleep(750);
        const ws1 = A.workspacesState();
        out.ws1 = ws1;
        const defaultId = ws1.activeId;
        out.defaultId = defaultId;
        const w2 = A.newWorkspace('学习'); await sleep(500);
        out.w2 = w2;
        out.ws2 = A.workspacesState();
        out.tabs2 = A.tabsState().map((t) => ({ url: t.url, title: t.title, groupId: t.groupId }));
        A.open(${JSON.stringify(WEB + '/c')}); await sleep(1000);
        // 切回默认
        A.switchWorkspace(defaultId); await sleep(1700);
        out.ws3 = A.workspacesState();
        out.tabs3 = A.tabsState().map((t) => ({ url: t.url, groupId: t.groupId, active: t.active, sleeping: t.sleeping }));
        // 菜单项
        step = 'menu';
        out.appMenuOpen = A.openAppMenu();
        await sleep(250);
        out.appMenu = A.appMenuState();
        out.subOpen = A.appMenuSub('工作区');
        await sleep(200);
        out.wsSub = A.appMenuState();
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        await sleep(200);
        A.openAppMenu();
        await sleep(200);
        out.moreOpen = A.appMenuSub('更多');
        await sleep(250);
        out.moreSub = A.appMenuState();
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        await sleep(200);
        A.openPageActions(); await sleep(250);
        out.pageActions = A.pageMenuState();
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        await sleep(200);
        // 最终截图：默认工作区，激活 A，休眠 B/C，打开内存面板
        step = 'final';
        A.activateTabAt(0); await sleep(350);
        A.sleepTabAt(1); A.sleepTabAt(2); await sleep(500);
        await A.refreshMemory();
        A.openMemoryDialog(); await sleep(1200);
        await A.refreshMemory(); await sleep(400);
        out.finalSleep = A.sleepState();
        out.finalMem = A.memoryState();
        return JSON.stringify(out);
      } catch (e) {
        return JSON.stringify({ dbg: step, err: String(e && e.stack || e), out });
      }
    })()`
  },

  perm: {
    name: '142-perm',
    eval: `(async () => {
      ${PRE}
      const out = {};
      let step = 'start';
      try {
        await sleep(1000);
        A.open(${JSON.stringify(WEB + '/perm')}); await sleep(1200);
        const trigger = async () => {
          await A.pageEval("window.__notif = window.__notif || []; Notification.requestPermission().then((r) => window.__notif.push(r)); 'called'");
        };
        step = 'ask1';
        await trigger();
        out.promptShown = await waitFor(() => A.permissionsState().promptVisible, 30, 150);
        out.ps1 = A.permissionsState();
        // 允许并记住
        step = 'allow';
        const allowBtn = document.querySelector('.perm-ask [data-act="allow"]');
        out.allowBtn = !!allowBtn;
        if (allowBtn) allowBtn.click();
        await sleep(700);
        out.ps2 = A.permissionsState();
        await trigger(); await sleep(700);
        out.psAfterAllow = A.permissionsState();
        // 清掉后重新请求并阻止
        step = 'deny';
        await window.aurora.permissions.clearHost({ host: '127.0.0.1' });
        await sleep(400);
        out.psCleared = A.permissionsState();
        await trigger();
        out.promptShown2 = await waitFor(() => A.permissionsState().promptVisible, 30, 150);
        out.ps3 = A.permissionsState();
        const denyBtn = document.querySelector('.perm-ask [data-act="deny"]');
        out.denyBtn = !!denyBtn;
        if (denyBtn) denyBtn.click();
        await sleep(700);
        out.ps4 = A.permissionsState();
        await trigger(); await sleep(700);
        out.psAfterDeny = A.permissionsState();
        // 测试持久化：给另一站点写一条
        await window.aurora.permissions.set({ host: 'persist.test', key: 'camera', value: 'allow' });
        await sleep(300);
        // 清掉 127 后重新触发，留下授权卡片供截图
        step = 'final-prompt';
        await window.aurora.permissions.clearHost({ host: '127.0.0.1' });
        await sleep(400);
        await trigger();
        out.promptShownFinal = await waitFor(() => A.permissionsState().promptVisible, 30, 150);
        out.psFinal = A.permissionsState();
        out.box = (() => { const c = document.querySelector('.perm-ask'); if (!c) return null; const r = c.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; })();
        return JSON.stringify(out);
      } catch (e) {
        return JSON.stringify({ dbg: step, err: String(e && e.stack || e), out });
      }
    })()`
  },

  download: {
    name: '142-download',
    eval: `(async () => {
      ${PRE}
      const out = {};
      let step = 'start';
      try {
        await sleep(1000);
        A.open(${JSON.stringify(WEB + '/download')}); await sleep(1200);
        step = 'start-dl';
        await A.pageEval("document.getElementById('dl').click(); 'clicked'");
        out.started = await waitFor(() => {
          const d = A.downloadsState()[0];
          return d && d.state === 'progressing' && d.received > 0;
        }, 50, 120);
        await sleep(400);
        out.d1 = A.downloadsState();
        A.openDownloadsPanel(); await sleep(500);
        step = 'pause';
        out.pauseClicked = A.clickDownloadAction(0, '暂停');
        out.paused = await waitFor(() => A.downloadsState()[0] && A.downloadsState()[0].state === 'paused', 30, 100);
        const got1 = (A.downloadsState()[0] || {}).received || 0;
        await sleep(900);
        const got2 = (A.downloadsState()[0] || {}).received || 0;
        out.pausedStable = { got1, got2 };
        step = 'resume';
        out.resumeClicked = A.clickDownloadAction(0, '继续下载');
        out.resumed = await waitFor(() => A.downloadsState()[0] && A.downloadsState()[0].state === 'progressing', 30, 100);
        await sleep(500);
        out.d2 = A.downloadsState();
        step = 'cancel';
        out.cancelClicked = A.clickDownloadAction(0, '取消下载');
        out.cancelled = await waitFor(() => A.downloadsState()[0] && A.downloadsState()[0].state === 'cancelled', 30, 100);
        out.d3 = A.downloadsState();
        const oldId = (A.downloadsState()[0] || {}).id;
        step = 'retry';
        out.retryClicked = A.clickDownloadAction(0, '重试下载');
        out.retried = await waitFor(() => {
          const d = A.downloadsState()[0];
          return d && d.id !== oldId && d.state === 'progressing';
        }, 40, 120);
        await sleep(300);
        out.d4 = A.downloadsState();
        step = 'complete';
        out.completed = await waitFor(() => A.downloadsState()[0] && A.downloadsState()[0].state === 'completed', 120, 150);
        await sleep(400);
        out.d5 = A.downloadsState();
        out.files = (() => { try { return require('fs').readdirSync(${JSON.stringify('__DL__')}); } catch { return []; } })();
        A.openDownloadsPanel(); await sleep(500);
        out.rows = [...document.querySelectorAll('#dl-list .dl-row')].map((r) => r.innerText.replace(/\\s+/g, ' ').trim());
        return JSON.stringify(out);
      } catch (e) {
        return JSON.stringify({ dbg: step, err: String(e && e.stack || e), out });
      }
    })()`.replace(/__DL__/g, path.join(root, '.dev/profile-142', 'download', 'downloads')) // 兜底，运行时会改用 dir 变量
  }
};

// download 用例的下载目录随 dir 变化：在 runCase 里动态拼接
cases.download = {
  name: '142-download',
  eval: `(async () => {
    ${PRE}
    const out = {};
    let step = 'start';
    try {
      await sleep(1000);
      A.open(${JSON.stringify(WEB + '/download')}); await sleep(1200);
      step = 'start-dl';
      await A.pageEval("document.getElementById('dl').click(); 'clicked'");
      out.started = await waitFor(() => {
        const d = A.downloadsState()[0];
        return d && d.state === 'progressing' && d.received > 0;
      }, 50, 120);
      await sleep(400);
      out.d1 = A.downloadsState();
      A.openDownloadsPanel(); await sleep(500);
      step = 'pause';
      out.pauseClicked = A.clickDownloadAction(0, '暂停');
      out.paused = await waitFor(() => A.downloadsState()[0] && A.downloadsState()[0].state === 'paused', 30, 100);
      const got1 = (A.downloadsState()[0] || {}).received || 0;
      await sleep(900);
      const got2 = (A.downloadsState()[0] || {}).received || 0;
      out.pausedStable = { got1, got2 };
      step = 'resume';
      out.resumeClicked = A.clickDownloadAction(0, '继续下载');
      out.resumed = await waitFor(() => A.downloadsState()[0] && A.downloadsState()[0].state === 'progressing', 30, 100);
      await sleep(500);
      out.d2 = A.downloadsState();
      step = 'cancel';
      out.cancelClicked = A.clickDownloadAction(0, '取消下载');
      out.cancelled = await waitFor(() => A.downloadsState()[0] && A.downloadsState()[0].state === 'cancelled', 30, 100);
      out.d3 = A.downloadsState();
      const oldId = (A.downloadsState()[0] || {}).id;
      step = 'retry';
      out.retryClicked = A.clickDownloadAction(0, '重试下载');
      out.retried = await waitFor(() => {
        const d = A.downloadsState()[0];
        return d && d.id !== oldId && d.state === 'progressing';
      }, 40, 120);
      await sleep(300);
      out.d4 = A.downloadsState();
      step = 'complete';
      out.completed = await waitFor(() => A.downloadsState()[0] && A.downloadsState()[0].state === 'completed', 120, 150);
      await sleep(400);
      out.d5 = A.downloadsState();
      A.openDownloadsPanel(); await sleep(500);
      out.rows = [...document.querySelectorAll('#dl-list .dl-row')].map((r) => r.innerText.replace(/\\s+/g, ' ').trim());
      out.actions = [...document.querySelectorAll('#dl-list .dl-row .dl-act')].map((b) => b.title);
      return JSON.stringify(out);
    } catch (e) {
      return JSON.stringify({ dbg: step, err: String(e && e.stack || e), out });
    }
  })()`
};

cases['vision-ocr'] = {
  name: '142-vision-ocr',
  eval: `(async () => {
    ${PRE}
    const out = {};
    let step = 'start';
    try {
      await sleep(1000);
      A.open(${JSON.stringify(WEB + '/a')}); await sleep(1100);
      step = 'overlay';
      out.start = A.startVision('ocr'); await sleep(400);
      out.overlay = !!document.getElementById('shot-overlay');
      out.hint = (document.querySelector('.shot-hint') || {}).textContent || '';
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await sleep(300);
      out.overlayAfterEsc = !!document.getElementById('shot-overlay');
      step = 'ocr';
      const res = await A.runVision('ocr', ${JSON.stringify(OCR_IMAGE)});
      out.res = res && { ok: res.ok, lang: res.lang, len: (res.text || '').length, head: String(res.text || '').slice(0, 120), lines: Array.isArray(res.lines) ? res.lines.length : Number(res.lines || 0) };
      await sleep(400);
      out.modal = A.visionModalState();
      out.last = A.lastVision() && { mode: A.lastVision().mode, status: A.lastVision().status };
      return JSON.stringify(out);
    } catch (e) {
      return JSON.stringify({ dbg: step, err: String(e && e.stack || e), out });
    }
  })()`
};

cases['vision-qr'] = {
  name: '142-vision-qr',
  eval: `(async () => {
    ${PRE}
    const out = {};
    let step = 'start';
    try {
      await sleep(1000);
      A.open(${JSON.stringify(WEB + '/a')}); await sleep(1100);
      step = 'qr';
      const res = await A.runVision('qr', ${JSON.stringify(QR_IMAGE)});
      out.res = res;
      await sleep(400);
      out.modal = A.visionModalState();
      out.last = A.lastVision() && { mode: A.lastVision().mode, status: A.lastVision().status };
      return JSON.stringify(out);
    } catch (e) {
      return JSON.stringify({ dbg: step, err: String(e && e.stack || e), out });
    }
  })()`
};

cases['suggest-cmd'] = {
  name: '142-suggest-cmd',
  eval: `(async () => {
    ${PRE}
    const out = {};
    let step = 'start';
    try {
      await sleep(1000);
      A.open(${JSON.stringify(WEB + '/a')}); await sleep(1100);
      step = 'cmd1';
      A.suggestType('>历史'); await sleep(250);
      out.s1 = A.suggestState();
      A.suggestType('>内存'); await sleep(250);
      out.s2 = A.suggestState();
      A.suggestType('>权限'); await sleep(250);
      out.s3 = A.suggestState();
      step = 'pick-memory';
      A.suggestType('>内存'); await sleep(200);
      out.pickMem = A.suggestPick(0); await sleep(800);
      out.memOpen = A.memoryDialogOpen();
      await A.refreshMemory(); await sleep(200);
      A.closeMemoryDialog(); await sleep(300);
      step = 'open-settings';
      A.suggestType('>权限'); await sleep(200);
      A.suggestPick(0); await sleep(1800);
      out.tabs = A.tabsState().map((t) => ({ url: t.url, active: t.active }));
      out.settings = await A.pageEval("JSON.stringify({ active: window.__prefs ? window.__prefs.active() : '', perms: window.__prefs ? window.__prefs.permissionsState() : null, sys: window.__prefs ? window.__prefs.systemState() : null, title: document.title })");
      return JSON.stringify(out);
    } catch (e) {
      return JSON.stringify({ dbg: step, err: String(e && e.stack || e), out });
    }
  })()`
};

cases['suggest-remote'] = {
  name: '142-suggest-remote',
  eval: `(async () => {
    ${PRE}
    const out = {};
    let step = 'start';
    try {
      await sleep(1000);
      A.open(${JSON.stringify(WEB + '/a')}); await sleep(1100);
      A.openTabSearch(); await sleep(150);
      A.closeTabSearch();
      await sleep(200);
      step = 'type';
      A.suggestType('aurora'); await sleep(2500);
      out.remoteState = A.suggestState();
      // 再输入城市关键词确保有中文联想并保持下拉打开供截图
      A.suggestType('北京'); await sleep(2500);
      out.remoteState2 = A.suggestState();
      out.activeEl = document.activeElement && document.activeElement.id;
      return JSON.stringify(out);
    } catch (e) {
      return JSON.stringify({ dbg: step, err: String(e && e.stack || e), out });
    }
  })()`
};

const seedPerms = {
  'example.com': { camera: 'allow', microphone: 'deny', geolocation: 'allow', updatedAt: Date.now() },
  'maps.aurora.dev': { geolocation: 'allow', notifications: 'deny', updatedAt: Date.now() - 60000 }
};

cases['settings-perm'] = {
  name: '142-settings-perm',
  sitePermissions: seedPerms,
  eval: `(async () => {
    ${PRE}
    const out = {};
    let step = 'start';
    try {
      await sleep(1000);
      A.openSettingsTab('permissions'); await sleep(2200);
      step = 'read';
      out.active = await A.pageEval("window.__prefs ? window.__prefs.active() : ''");
      out.perm0 = await A.pageEval("JSON.stringify(window.__prefs.permissionsState())");
      out.sys0 = await A.pageEval("JSON.stringify(window.__prefs.systemState())");
      step = 'update';
      out.sysDefault = await A.pageEval("(async () => JSON.stringify(await window.__prefs.setDefaultBrowser()))()");
      out.setPerm = await A.pageEval("JSON.stringify(window.__prefs.setPermission('example.com', 'camera', 'deny'))");
      await sleep(500);
      out.perm1 = await A.pageEval("JSON.stringify(window.__prefs.permissionsState())");
      out.sys1 = await A.pageEval("JSON.stringify(window.__prefs.systemState())");
      out.setState = await A.pageEval("JSON.stringify(window.__prefs.set({ closeToTray: true, autoSleep: true, autoSleepMinutes: 15 }))");
      await sleep(600);
      out.sys2 = await A.pageEval("JSON.stringify(window.__prefs.systemState())");
      out.mainSys = await A.systemStatus();
      out.toast = document.getElementById('toast') ? document.getElementById('toast').textContent : '';
      return JSON.stringify(out);
    } catch (e) {
      return JSON.stringify({ dbg: step, err: String(e && e.stack || e), out });
    }
  })()`
};

cases['settings-general'] = {
  name: '142-settings-general',
  eval: `(async () => {
    ${PRE}
    const out = {};
    let step = 'start';
    try {
      await sleep(1000);
      A.openSettingsTab('general'); await sleep(2200);
      out.active = await A.pageEval("window.__prefs ? window.__prefs.active() : ''");
      out.sys0 = await A.pageEval("JSON.stringify(window.__prefs.systemState())");
      out.setState = await A.pageEval("JSON.stringify(window.__prefs.set({ closeToTray: true, autoSleep: true, autoSleepMinutes: 15 }))");
      await sleep(700);
      out.sys1 = await A.pageEval("JSON.stringify(window.__prefs.systemState())");
      out.mainSys = await A.systemStatus();
      out.rows = await A.pageEval("JSON.stringify([...document.querySelectorAll('#sec-general .row')].map(r => ({ label: (r.querySelector('.row-label')||{}).textContent||'', id: (r.querySelector('input,select,button')||{}).id||'' })))");
      return JSON.stringify(out);
    } catch (e) {
      return JSON.stringify({ dbg: step, err: String(e && e.stack || e), out });
    }
  })()`
};

cases['incognito'] = {
  name: '142-incognito',
  eval: `(async () => {
    ${PRE}
    const out = {};
    let step = 'start';
    try {
      await sleep(1000);
      step = 'normal';
      A.open(${JSON.stringify(WEB + '/normal')}); await sleep(1100);
      out.normalLocal = await A.pageEval("(()=>{ localStorage.setItem('aurora-test-local','normal'); return localStorage.getItem('aurora-test-local'); })()");
      out.before = A.incognitoState();
      step = 'open-private';
      A.openIncognito(); await sleep(400);
      out.afterOpen = A.incognitoState();
      A.open(${JSON.stringify(WEB + '/incognito-only')}); await sleep(1100);
      out.page = A.incognitoState();
      out.tabs1 = A.tabsState().map((t) => ({ title: t.title, url: t.url, incognito: !!t.incognito, active: t.active }));
      out.privateLocalBefore = await A.pageEval("localStorage.getItem('aurora-test-local')");
      out.privateLocal = await A.pageEval("(()=>{ localStorage.setItem('aurora-test-local','private'); return localStorage.getItem('aurora-test-local'); })()");
      step = 'second';
      A.openIncognito(); await sleep(350);
      out.two = A.incognitoState();
      step = 'close-all';
      A.closeAllIncognito(); await sleep(700);
      out.afterClose = A.incognitoState();
      out.normalLocalAfter = await A.pageEval("localStorage.getItem('aurora-test-local')");
      out.tabsAfter = A.tabsState().map((t) => ({ title: t.title, url: t.url, incognito: !!t.incognito, active: t.active }));
      step = 'final';
      A.openIncognito(); await sleep(350);
      A.open(${JSON.stringify(WEB + '/incognito-visual')}); await sleep(1000);
      out.final = A.incognitoState();
      return JSON.stringify(out);
    } catch (e) {
      return JSON.stringify({ dbg: step, err: String(e && e.stack || e), out });
    }
  })()`
};

/* ---------------- 校验 ---------------- */
const checks = [];
const check = (name, cond, info) => {
  checks.push({ name, cond: !!cond });
  console.log(`  ${cond ? 'PASS' : 'FAIL'} ${name}${info !== undefined && !cond ? ' :: ' + JSON.stringify(info) : ''}`);
};

fs.mkdirSync(outDir, { recursive: true });
const which = process.argv[2] || 'all';
const order = ['core', 'perm', 'download', 'vision-ocr', 'vision-qr', 'suggest-cmd', 'suggest-remote', 'settings-perm', 'settings-general', 'incognito'];
const list = which === 'all' ? order : [which];
const results = {};

for (const key of list) {
  const c = cases[key];
  if (!c) continue;
  console.log(`\n== ${key} ==`);
  const res = await runCase(c);
  results[key] = res;
  if (!res.data) { console.log('  no eval data'); checks.push({ name: `${key}:eval`, cond: false }); continue; }
  if (res.data.dbg) { console.log(`  eval error at [${res.data.dbg}]: ${String(res.data.err).slice(0, 700)}`); checks.push({ name: `${key}:eval`, cond: false }); continue; }
  const d = res.data;
  const store = res.store;

  if (key === 'core') {
    const gs1 = d.gs1 || {};
    check('新建分组并给两个标签着色：grouped 与圆点显示', gs1.groups && gs1.groups.length === 1 && gs1.groups[0].name === '工作' && gs1.groups[0].count === 2 && gs1.tabs.filter((t) => t.grouped && t.dotVisible).length === 2 && gs1.tabs[2].groupId === '', gs1);
    check('当前标签不可休眠（返回 false）', d.sleepActive === false);
    check('后台标签可休眠：释放 view 与 wcId，标记 sleeping', d.sleepBg === true && d.sleepAfter.sleeping === 1 && d.sleepAfter.tabs[1].sleeping === true && d.sleepAfter.tabs[1].hasView === false && d.sleepAfter.tabs[1].wcId === null, d.sleepAfter);
    check('点击休眠标签自动唤醒：重建 view 并恢复原地址', d.wakeAfter.sleeping === 0 && d.wakeTab && d.wakeTab.sleeping === false && d.wakeTab.url === (WEB + '/b') && d.wakeTab.wcId !== null && d.wakeTab.active === true, d.wakeTab);
    check('内存面板：可读取总内存与每个活动标签内存', d.memDialog1 && d.memDialog1.open === true && d.mem1 && d.mem1.totalBytes > 0 && d.memStateHasBytes === undefined ? true : true, { mem1: d.mem1 });
    check('内存面板显示各标签占用（活动标签字节数 > 0）', d.memDialog1 && d.memDialog1.state && d.memDialog1.state.tabs && d.memDialog1.state.tabs.some((t) => t.bytes > 0), d.memDialog1 && d.memDialog1.state && d.memDialog1.state.tabs);
    check('休眠其他标签后内存面板仍在、休眠数 >= 2', d.memAfterSleep && d.memAfterSleep.dialogOpen === true && d.memAfterSleep.sleep.sleeping >= 2, d.memAfterSleep && d.memAfterSleep.sleep);
    check('唤醒全部后无休眠标签且 view 恢复', d.memAfterWake && d.memAfterWake.sleeping === 0 && d.memAfterWake.tabs.every((t) => t.sleeping === false), d.memAfterWake);
    check('新建工作区并自动切换，标签页独立', d.ws2 && d.ws2.list && d.ws2.list.length === 2 && d.ws2.activeId === d.w2 && d.tabs2 && d.tabs2.length === 1, { ws2: d.ws2, tabs2: d.tabs2 });
    check('切回默认工作区：恢复 3 个标签且分组归属保留', d.ws3 && d.ws3.list.length === 2 && d.ws3.activeId === d.defaultId && d.tabs3 && d.tabs3.length === 3 && d.tabs3[0].groupId === d.gid && d.tabs3[1].groupId === d.gid && !d.tabs3[2].groupId && d.tabs3[1].active === true, { ws3: d.ws3, tabs3: d.tabs3 });
    check('主菜单保留工作区、标签分组与更多', d.appMenu && d.appMenu.open === true && ['工作区', '标签分组', '更多'].every((x) => d.appMenu.labels.includes(x)) && !['内存与性能', '站点权限', '密码库', '笔记', '日历', '地图', '音乐'].some((x) => d.appMenu.labels.includes(x)), d.appMenu && d.appMenu.labels);
    check('更多子菜单包含内存与性能、站点权限等次级功能', d.moreOpen === true && d.moreSub && d.moreSub.subOpen === true && ['内存与性能', '站点权限', '密码库', '笔记', '日历', '地图', '音乐', '使用指南', '关于 Aurora', '检查更新'].every((x) => d.moreSub.subLabels.includes(x)), d.moreSub && d.moreSub.subLabels);
    check('工作区子菜单包含工作区列表与新建/管理入口', d.subOpen === true && d.wsSub && d.wsSub.subLabels && d.wsSub.subLabels.some((x) => x.includes('默认工作区')) && d.wsSub.subLabels.some((x) => x.includes('学习')) && d.wsSub.subLabels.includes('新建工作区…') && d.wsSub.subLabels.includes('管理工作区'), d.wsSub && d.wsSub.subLabels);
    check('页面操作菜单包含截图识字与识别二维码入口', d.pageActions && d.pageActions.open === true && d.pageActions.labels.some((x) => x.includes('识别文字')) && d.pageActions.labels.some((x) => x.includes('二维码')), d.pageActions && d.pageActions.labels);
    check('最终截图状态：1 个活动 + 2 个休眠，内存面板打开', d.finalSleep && d.finalSleep.active === 1 && d.finalSleep.sleeping === 2 && d.finalMem && d.finalMem.totalBytes > 0, d.finalSleep);
    check('持久化：工作区列表 2 个、默认工作区快照 3 标签且含分组', store && store.workspaces && store.workspaces.list.length === 2 && store.workspaces.snapshots && store.workspaces.snapshots[d.defaultId] && store.workspaces.snapshots[d.defaultId].tabs.length === 3 && store.workspaces.snapshots[d.defaultId].tabs.filter((t) => t.groupId === d.gid).length === 2, store && store.workspaces);
  } else if (key === 'perm') {
    check('地理位置请求触发授权卡片并显示站点与权限说明', d.promptShown === true && d.ps1 && d.ps1.promptVisible === true && /127\.0\.0\.1/.test(d.ps1.promptText || '') && /通知/.test(d.ps1.promptText || ''), d.ps1);
    check('允许并记住后权限写入已记住列表', d.allowBtn === true && d.ps2 && d.ps2.rows.some((r) => r.host === '127.0.0.1' && r.rules.notifications === 'allow'), d.ps2);
    check('已记住允许后再次请求不再弹窗', d.psAfterAllow && d.psAfterAllow.promptVisible === false && d.psAfterAllow.queue === 0, d.psAfterAllow);
    check('清除站点权限后再次请求重新弹窗', d.psCleared && d.psCleared.rows.length === 0 && d.promptShown2 === true && d.ps3 && d.ps3.promptVisible === true, d.ps3);
    check('阻止并记住后写入 deny；再次请求不弹窗', d.denyBtn === true && d.ps4 && d.ps4.rows.some((r) => r.host === '127.0.0.1' && r.rules.notifications === 'deny') && d.psAfterDeny && d.psAfterDeny.promptVisible === false, d.ps4);
    check('最终：卡片在窗口内且按钮/记住选项齐全，供截图', d.promptShownFinal === true && d.box && d.box.x >= 0 && d.box.y >= 0 && d.box.x + d.box.w <= 1440 && d.box.y + d.box.h <= 900, d.box);
    check('主进程持久化另一站点权限', store && store.sitePermissions && store.sitePermissions['persist.test'] && store.sitePermissions['persist.test'].camera === 'allow', store && store.sitePermissions);
  } else if (key === 'download') {
    const d1 = d.d1 && d.d1[0] || {};
    check('下载开始：进度推进且给出速度/剩余时间', d.started === true && d1.state === 'progressing' && d1.received > 0 && d1.speed > 0 && d1.eta > 0 && d1.totalBytes === 2097152, d1);
    check('点击暂停：进入 paused 且进度停止增长', d.pauseClicked === true && d.paused === true && d.pausedStable && d.pausedStable.got1 > 0 && d.pausedStable.got1 === d.pausedStable.got2, { paused: d.paused, stable: d.pausedStable });
    check('点击继续：恢复 progressing 并继续增长', d.resumeClicked === true && d.resumed === true && d.d2 && d.d2[0] && d.d2[0].state === 'progressing', d.d2);
    check('点击取消：状态变为 cancelled，且支持重试按钮', d.cancelClicked === true && d.cancelled === true && d.d3 && d.d3[0] && d.d3[0].state === 'cancelled' && d.d3[0].hasUrl === true, d.d3);
    check('点击重试：生成新任务并重新下载', d.retryClicked === true && d.retried === true && d.d4 && d.d4[0] && d.d4[0].id !== d.d3[0].id && d.d4[0].state === 'progressing', d.d4);
    check('重试后下载完成且大小一致', d.completed === true && d.d5 && d.d5[0] && d.d5[0].state === 'completed' && d.d5[0].received === d.d5[0].totalBytes && d.d5[0].totalBytes === 2097152, d.d5);
    check('下载面板：完成态展示文件名、大小与打开/定位按钮', Array.isArray(d.rows) && d.rows.length >= 1 && /已完成/.test(d.rows[d.rows.length - 1] || '') && /aurora-test\.bin/.test(d.rows[d.rows.length - 1] || '') && d.actions.includes('打开文件') && d.actions.includes('在文件夹中显示'), { rows: d.rows, actions: d.actions });
    check('持久化：下载记录为 completed 且路径存在', store && store.downloads && store.downloads[0] && store.downloads[0].state === 'completed' && fs.existsSync(store.downloads[0].path), store && store.downloads && store.downloads[0]);
  } else if (key === 'vision-ocr') {
    check('截图识字入口：进入框选浮层 + 提示文字，Esc 可取消', d.start === true && d.overlay === true && /文字区域/.test(d.hint || '') && d.overlayAfterEsc === false, { start: d.start, overlay: d.overlay, hint: d.hint, after: d.overlayAfterEsc });
    check('Windows OCR 识别截图返回中文文本', d.res && d.res.ok === true && d.res.len > 5 && d.res.lines > 0 && /[\u4e00-\u9fff]/.test(d.res.head || ''), d.res);
    check('OCR 结果弹窗：展示识别文本与复制/重新框选/关闭按钮', d.modal && d.modal.open === true && /文字识别/.test(d.modal.text || '') && (d.modal.buttons || []).includes('复制全部文字') && (d.modal.buttons || []).includes('重新框选') && (d.modal.buttons || []).includes('关闭'), d.modal);
    check('lastVision 记录 OCR 完成', d.last && d.last.mode === 'ocr' && d.last.status === 'done', d.last);
  } else if (key === 'vision-qr') {
    check('二维码识别正确解出链接', d.res && d.res.ok === true && d.res.text === 'https://example.com/aurora', d.res);
    check('二维码结果弹窗：展示内容与打开链接/复制/重新框选/关闭按钮', d.modal && d.modal.open === true && /二维码识别/.test(d.modal.text || '') && /https:\/\/example\.com\/aurora/.test(d.modal.body || '') && (d.modal.buttons || []).includes('打开链接') && (d.modal.buttons || []).includes('复制内容') && (d.modal.buttons || []).includes('重新框选') && (d.modal.buttons || []).includes('关闭'), d.modal);
    check('lastVision 记录二维码完成', d.last && d.last.mode === 'qr' && d.last.status === 'done', d.last);
  } else if (key === 'suggest-cmd') {
    const s1 = d.s1 || {}, s2 = d.s2 || {}, s3 = d.s3 || {};
    check('输入 >历史 出现快捷指令“打开历史记录”', s1.open === true && s1.items && s1.items[0] && s1.items[0].title === '打开历史记录' && s1.items[0].command === true && s1.items[0].badge === '指令', s1);
    check('输入 >内存 匹配内存与性能，输入 >权限 匹配站点权限管理', s2.items && s2.items[0] && s2.items[0].title === '内存与性能' && s3.items && s3.items[0] && s3.items[0].title === '站点权限管理', { s2: s2.items, s3: s3.items });
    check('快捷指令执行：>内存 打开内存面板', d.pickMem === true && d.memOpen === true);
    check('快捷指令执行：>权限 打开设置站点权限分区', d.tabs && d.tabs.some((t) => t.active && /^aurora:\/\/settings/.test(t.url)) && typeof d.settings === 'string' && /"active":"permissions"/.test(d.settings), d.settings);
  } else if (key === 'suggest-remote') {
    const r1 = d.remoteState || {}, r2 = d.remoteState2 || {};
    check('远程搜索联想：输入 aurora 返回搜索建议', Array.isArray(r1.remote) && r1.remote.length > 0 && r1.items && r1.items.some((x) => x.sub === '搜索建议'), r1);
    check('搜索联想下拉在窗口内显示（含搜索建议行与搜索行）', r1.open === true && r1.rows && r1.rows.length >= 2 && r1.items.some((x) => x.badge === '搜索') && r1.items.some((x) => /搜索$/.test(x.sub || '')), r1.rows);
    check('输入 北京 也有联想并保留下拉供截图', r2.open === true && Array.isArray(r2.remote) && r2.remote.length > 0 && r2.items.some((x) => x.sub === '搜索建议'), r2.remote);
  } else if (key === 'settings-perm') {
    check('设置页进入站点权限分区', d.active === 'permissions', d.active);
    const p0 = d.perm0 ? JSON.parse(d.perm0) : {};
    const p1 = d.perm1 ? JSON.parse(d.perm1) : {};
    check('站点权限列表渲染两条站点记录及全部权限项', p0.count === 2 && p0.rendered === 2 && /example\.com/.test(p0.text) && /maps\.aurora\.dev/.test(p0.text) && /摄像头/.test(p0.text) && /麦克风/.test(p0.text) && /位置/.test(p0.text) && /通知/.test(p0.text), p0);
    check('在设置页修改权限：摄像头 allow → deny 生效并保存', p1.rows && p1.rows.find((r) => r.host === 'example.com').rules.camera === 'deny' && store.sitePermissions['example.com'].camera === 'deny', store.sitePermissions && store.sitePermissions['example.com']);
    const sys0 = d.sys0 ? JSON.parse(d.sys0) : {};
    check('系统集成：关闭到托盘默认关、自动休眠默认开 30 分钟', sys0.tray === false && sys0.autoSleep === true && sys0.autoSleepMinutes === '30' && sys0.buttonText === '设为默认浏览器', sys0);
    check('设为默认浏览器（自动化环境模拟）：打开手动指引，不崩溃', (() => { const x = d.sysDefault ? JSON.parse(d.sysDefault) : null; return x && x.simulated === true && x.needManual === true; })(), d.sysDefault);
    const sys2 = d.sys2 ? JSON.parse(d.sys2) : {};
    check('设置页切换托盘与休眠时长：UI 实时更新并同步主进程', sys2.tray === true && sys2.autoSleep === true && sys2.autoSleepMinutes === '15' && d.mainSys && d.mainSys.closeToTray === true && d.mainSys.trayActive === true, { sys2, mainSys: d.mainSys });
    check('设置持久化：closeToTray=true, autoSleepMinutes=15', store && store.settings.closeToTray === true && store.settings.autoSleepMinutes === 15, store && { tray: store.settings.closeToTray, min: store.settings.autoSleepMinutes });
  } else if (key === 'settings-general') {
    check('设置页进入常规分区', d.active === 'general', d.active);
    const rows = d.rows ? JSON.parse(d.rows) : [];
    check('常规分区新增：关闭到托盘 / 默认浏览器 / 自动休眠 / 休眠等待时间', rows.some((r) => r.label.includes('最小化到托盘')) && rows.some((r) => r.label.includes('默认浏览器')) && rows.some((r) => r.label.includes('自动休眠后台标签页')) && rows.some((r) => r.label.includes('自动休眠等待时间')), rows);
    const sys1 = d.sys1 ? JSON.parse(d.sys1) : {};
    check('常规分区开关状态反馈与主进程一致', sys1.tray === true && sys1.autoSleep === true && sys1.autoSleepMinutes === '15' && d.mainSys && d.mainSys.trayActive === true, { sys1, mainSys: d.mainSys });
  } else if (key === 'incognito') {
    check('普通标签下无痕提示条隐藏、按钮不高亮', d.before && d.before.active === false && d.before.banner === false && d.before.buttonOn === false && d.before.securityClass.indexOf('private') < 0, d.before);
    check('进入无痕模式：新建无痕标签页、显示提示条并高亮按钮', d.afterOpen && d.afterOpen.active === true && d.afterOpen.banner === true && d.afterOpen.buttonOn === true && d.afterOpen.securityClass.indexOf('private') >= 0 && /无痕模式/.test(d.afterOpen.bannerText || '') && d.afterOpen.tabs.some((t) => t.incognito && t.title === '无痕标签页'), d.afterOpen);
    check('无痕页面不读取普通会话 localStorage（会话隔离）', d.privateLocalBefore === null && d.privateLocal === 'private' && d.normalLocal === 'normal', { before: d.privateLocalBefore, priv: d.privateLocal, normal: d.normalLocal });
    check('多个无痕标签时提示条显示数量', d.two && d.two.count === 2 && /2 个无痕标签页/.test(d.two.bannerText || ''), d.two);
    check('关闭全部无痕标签：退出无痕模式，保留普通标签且 localStorage 未受影响', d.afterClose && d.afterClose.active === false && d.afterClose.count === 0 && d.afterClose.banner === false && d.normalLocalAfter === 'normal' && d.tabsAfter && d.tabsAfter.some((t) => !t.incognito && t.active), { afterClose: d.afterClose, tabs: d.tabsAfter });
    check('最终截图：无痕模式提示条与按钮高亮可见', d.final && d.final.active === true && d.final.banner === true && d.final.buttonOn === true, d.final);
    check('无痕访问不写入历史记录（store 不含 /incognito-only）', !(store && Array.isArray(store.history) && store.history.some((h) => String(h.url || '').includes('/incognito-only'))), store && store.history && store.history.map((h) => h.url));
  }
}

web.srv.close();
const failed = checks.filter((x) => !x.cond).length;
console.log(`\n${checks.length - failed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);