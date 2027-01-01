/**
 * 账户与同步 / 新设置项回归：
 * Microsoft 账户登录弹窗、绑定/同步/解绑、持久化、开机自启、下载询问、
 * 页面默认缩放、请勿跟踪、安全 DNS、设置导出/导入/重置、键盘快捷键
 * 输出 .film/viewshots/acct-*.png
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const root = 'C:/qwuu/Aurora';
const electron = process.env.AURORA_EXE || path.join(root, 'node_modules/electron/dist/electron.exe');
const base = path.join(root, '.dev/ud-mapbase');
const outDir = path.join(root, '.film/viewshots');
const profRoot = path.join(root, '.film/prof-acct');

const PRE = `
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const A = window.__aurora;
  const openPrefs = async (section) => {
    A.openSettingsTab(section);
    await sleep(1500);
    return A.settingsTabState();
  };
  const pe = (code) => A.settingsEval(code);
`;

function freshProfile(name, settings = {}, opts = {}) {
  const dir = path.join(profRoot, name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const src = [path.join(base, 'aurora-data.json'), path.join(root, '.dev/profile-dark/aurora-data.json')]
    .find((p) => fs.existsSync(p));
  const data = JSON.parse(fs.readFileSync(src, 'utf8'));
  data.settings = {
    ...data.settings,
    theme: 'light', language: 'zh-CN', sidebar: false, weather: false, calendar: false,
    bookmarkBar: true, restoreSession: true, accent: 'aurora', ...settings
  };
  delete data.session;
  delete data.account;
  delete data.sync;
  delete data.syncSnapshot;
  if (opts.bound) {
    data.account = { provider: 'microsoft', email: 'haoyu@outlook.com', name: 'haoyu', boundAt: Date.now(), verified: true };
  }
  data.zoomBySite = {};
  data.notes = [];
  fs.writeFileSync(path.join(dir, 'aurora-data.json'), JSON.stringify(data, null, 2), 'utf8');
  return dir;
}

function runEval(profile, evalCode, opts = {}) {
  return new Promise((resolve) => {
    const shot = path.join(outDir, `${opts.shot || 'acct-tmp'}.png`);
    const env = {
      ...process.env,
      AURORA_USERDATA: profile,
      AURORA_SHOT: shot.replace(/\\/g, '/'),
      AURORA_SHOT_W: '1440',
      AURORA_SHOT_H: '900',
      AURORA_SHOT_EVAL: evalCode
    };
    delete env.ELECTRON_RUN_AS_NODE;
    const logFile = path.join(root, 'runtime.log');
    const before = fs.existsSync(logFile) ? fs.statSync(logFile).size : 0;
    const t0 = Date.now();
    execFile(electron, ['.', '--no-sandbox'], { cwd: root, env, timeout: 180000 }, (err, _o, stderr) => {
      let result = null;
      const errs = [];
      let logText = '';
      try {
        const parts = [fs.readFileSync(logFile).slice(before).toString('utf8')];
        const localLog = path.join(profile, 'runtime.log');
        if (fs.existsSync(localLog)) parts.push(fs.readFileSync(localLog, 'utf8'));
        logText = parts.join('\n');
        for (const line of logText.split('\n')) {
          const m = line.match(/\] eval (.*)$/);
          if (m) {
            try { result = JSON.parse(JSON.parse(m[1])); } catch { try { result = JSON.parse(m[1]); } catch { result = m[1]; } }
          }
          if (/renderer\[3\]|Uncaught|TypeError|ReferenceError|shot failed/.test(line)) errs.push(line.slice(0, 260));
        }
      } catch { /* ignore */ }
      const ok = fs.existsSync(shot);
      console.log(`${ok && !err ? 'OK  ' : 'FAIL'} ${String(opts.label || 'run').padEnd(18)} ${((Date.now() - t0) / 1000).toFixed(1)}s${err ? ' :: ' + String(stderr).slice(-140) : ''}`);
      if (errs.length) console.log(errs.slice(-4).map((l) => '     ' + l).join('\n'));
      resolve({ result, errs, ok, logText });
    });
  });
}

let failed = 0;
const J = (v) => {
  if (typeof v !== 'string') return v;
  try { return JSON.parse(v); } catch { return v; }
};
function check(label, cond, extra) {
  if (!cond) failed += 1;
  console.log(`  ${cond ? 'PASS' : 'FAIL'} ${label}${extra !== undefined ? '  ' + JSON.stringify(extra) : ''}`);
}

fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(profRoot, { recursive: true });

/* 本地测试站：普通页面、DNT 回显 */
const srv = http.createServer((req, res) => {
  const u = String(req.url || '').split('?')[0];
  if (u === '/echo') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ dnt: req.headers['dnt'] || '' }));
    return;
  }
  if (u === '/dnt') {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(`<!doctype html><meta charset="utf-8"><title>dnt:loading</title><h1>DNT</h1>
      <script>fetch('/echo').then(r=>r.json()).then(j=>{document.title='dnt:'+(j.dnt||'none')})</script>`);
    return;
  }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  res.end('<!doctype html><meta charset="utf-8"><title>Alpha</title><h1>Alpha</h1>');
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${srv.address().port}`;

/* 1. 未绑定状态的账户与同步界面 */
{
  const profile = freshProfile('ui');
  const { result: r, errs } = await runEval(profile, `(async () => {
    ${PRE}
    await openPrefs();
    const page = await pe(\`(() => {
      const q = (s) => document.querySelector(s);
      return JSON.stringify({
        state: window.__prefs.accountState(),
        bindVisible: !q('#acct-bind').hidden,
        switchHidden: q('#acct-switch').hidden,
        unbindHidden: q('#acct-unbind').hidden,
        avatarSvg: !!q('#acct-avatar svg'),
        nav: [...document.querySelectorAll('.nav-item')].map((n) => n.dataset.sec),
        rows: document.querySelectorAll('#sec-account .row').length,
        legacyToggles: document.querySelectorAll('#sync-card input[type="checkbox"]').length,
        cardLocked: q('#sync-card').classList.contains('locked')
      });
    })()\`);
    await sleep(300);
    return JSON.stringify({ page });
  })()`, { label: 'acct-ui', shot: 'acct-signed-out' });
  const p = r && J(r.page);
  check('账户与同步是设置页第一个分类', p && p.nav[0] === 'account' && p.nav.length >= 13 && p.nav.includes('legal'), p && p.nav);
  check('未绑定：显示登录按钮与 Microsoft 标志', p && p.bindVisible === true && p.switchHidden === true && p.unbindHidden === true && p.avatarSvg === true, p && { bind: p.bindVisible, avatar: p.avatarSvg });
  check('未绑定：同步项锁定且立即同步不可用', p && p.cardLocked === true && p.state.locked === true && p.state.syncDisabled === true && p.state.switches.every((s) => s.disabled), p && p.state.switches);
  check('未绑定：状态提示绑定后可同步', p && p.state.status === '绑定 Microsoft 账户后可同步' && p.state.name === '绑定 Microsoft 账户', p && p.state.status);
  check('旧版档案同步含 5 个同步项开关', p && p.legacyToggles === 5, p && p.legacyToggles);
  check('无渲染错误', errs.length === 0, errs.slice(0, 2));
}

/* 2. 同步开关、立即同步与本地快照 */
{
  const profile = freshProfile('sync', {}, { bound: true });
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    await openPrefs();
    const page = await pe(\`(async () => {
      const sleep2 = (ms) => new Promise((r) => setTimeout(r, ms));
      const initialStatus = window.__prefs.accountState().status;
      // 关闭历史与标签页同步
      document.getElementById('p-sync-history').click();
      await sleep2(350);
      document.getElementById('p-sync-tabs').click();
      await sleep2(350);
      const partial = window.__prefs.accountState().sync;

      // 立即同步（部分内容）
      document.getElementById('p-sync-now').click();
      await sleep2(700);
      const first = window.__prefs.accountState();
      const firstToast = document.getElementById('toast').textContent;

      // 重新打开全部同步项后再同步
      document.getElementById('p-sync-history').click();
      await sleep2(300);
      document.getElementById('p-sync-tabs').click();
      await sleep2(300);
      document.getElementById('p-sync-now').click();
      await sleep2(700);
      const second = window.__prefs.accountState();
      const loaded = await window.auroraPrefs.load();
      return JSON.stringify({ initialStatus, partial, first, firstToast, second, loadedSync: loaded.sync });
    })()\`);
    await sleep(900);
    return JSON.stringify({ page });
  })()`, { label: 'acct-sync', shot: 'acct-synced' });
  const p = r && J(r.page);
  check('预置绑定后初始状态为尚未同步', p && p.initialStatus === '尚未同步', p && p.initialStatus);
  check('关闭同步项后立即保存', p && p.partial.history === false && p.partial.tabs === false && p.partial.bookmarks === true && p.partial.settings === true, p && p.partial);
  check('部分同步只统计已选内容', p && p.first.sync.counts.bookmarks > 0 && p.first.sync.counts.history === 0 && p.first.sync.counts.tabs === 0 && p.first.sync.counts.settings > 0 && p.first.sync.counts.total === p.first.sync.counts.bookmarks + p.first.sync.counts.settings, p && p.first.sync.counts);
  check('同步后状态显示上次同步与总数', p && /^上次同步：\d{4}-\d{2}-\d{2} \d{2}:\d{2} · 共 \d+ 项$/.test(p.first.status) && p.first.sync.lastSync > 0, p && p.first.status);
  check('同步完成提示总数', p && p.firstToast === `同步完成，共 ${p.first.sync.counts.total} 项`, p && p.firstToast);
  check('全部同步包含书签/历史/设置/标签页', p && p.second.sync.counts.bookmarks > 0 && p.second.sync.counts.history > 0 && p.second.sync.counts.settings > 0 && p.second.sync.counts.total > p.first.sync.counts.total && p.second.sync.rev >= 2, p && p.second.sync.counts);
  check('主进程返回的同步状态一致', p && p.loadedSync && p.loadedSync.lastSync === p.second.sync.lastSync && p.loadedSync.rev === p.second.sync.rev, p && p.loadedSync);

  const dataFile = path.join(profile, 'aurora-data.json');
  const saved = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  check('数据文件写入账户与同步快照', saved.account && saved.account.email === 'haoyu@outlook.com' && saved.syncSnapshot && Array.isArray(saved.syncSnapshot.bookmarks) && saved.syncSnapshot.settings && Array.isArray(saved.syncSnapshot.tabs), saved.account && { snapshotKeys: Object.keys(saved.syncSnapshot || {}) });
}

/* 3. 重启后保持绑定，解除绑定 */
{
  const profile = freshProfile('persist', {}, { bound: true });
  await runEval(profile, `(async () => {
    ${PRE}
    await openPrefs();
    await pe(\`(async () => {
      const sleep2 = (ms) => new Promise((r) => setTimeout(r, ms));
      document.getElementById('p-sync-now').click();
      await sleep2(700);
      return true;
    })()\`);
    await sleep(900);
    return JSON.stringify({ ok: true });
  })()`, { label: 'acct-persist-a', shot: 'acct-persist-a' });

  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    await openPrefs();
    const page = await pe(\`(async () => {
      const sleep2 = (ms) => new Promise((r) => setTimeout(r, ms));
      const before = window.__prefs.accountState();
      document.getElementById('acct-unbind').click();
      await sleep2(500);
      const after = window.__prefs.accountState();
      return JSON.stringify({
        before, after,
        toast: document.getElementById('toast').textContent,
        bindVisible: !document.getElementById('acct-bind').hidden,
        avatarSvg: !!document.querySelector('#acct-avatar svg')
      });
    })()\`);
    await sleep(300);
    return JSON.stringify({ page });
  })()`, { label: 'acct-persist-b', shot: 'acct-unbound' });
  const p = r && J(r.page);
  check('重启后账户仍绑定且保留上次同步', p && p.before.account && p.before.account.email === 'haoyu@outlook.com' && p.before.sync.lastSync > 0 && /^上次同步：/.test(p.before.status), p && { acc: p.before.account && p.before.account.email, last: p.before.sync.lastSync, status: p.before.status });
  check('解除绑定后回到未绑定状态', p && p.after.account === null && p.after.locked === true && p.after.syncDisabled === true && p.after.status === '绑定 Microsoft 账户后可同步' && p.after.sync.lastSync === 0, p && p.after);
  check('解除绑定提示并恢复登录按钮', p && p.toast === '已解除 Microsoft 账户绑定' && p.bindVisible === true && p.avatarSvg === true, p && { toast: p.toast, bind: p.bindVisible });
}

/* 4. 新增设置项：开机自启 / 下载询问 / 默认缩放 / DNT / 安全 DNS */
{
  const profile = freshProfile('opts');
  const { result: r, logText } = await runEval(profile, `(async () => {
    ${PRE}
    await openPrefs();
    const page = await pe(\`(async () => {
      const sleep2 = (ms) => new Promise((r) => setTimeout(r, ms));
      const click = async (el) => { el.click(); await sleep2(280); };
      await click(document.getElementById('p-launch'));
      await click(document.getElementById('p-ask-download'));
      await click(document.querySelector('#p-default-zoom button[data-value="1.1"]'));
      await click(document.getElementById('p-dnt'));
      const dns = document.getElementById('p-dns');
      dns.value = 'alidns';
      dns.dispatchEvent(new Event('change', { bubbles: true }));
      await sleep2(350);
      window.__prefsGo('sec-privacy');
      await sleep2(1000);
      return JSON.stringify({ state: window.__prefs.state(), dns: dns.value, zoomActive: (document.querySelector('#p-default-zoom .dwn-seg-btn.on') || document.querySelector('#p-default-zoom button.active')).dataset.value });
    })()\`);
    await sleep(300);
    return JSON.stringify({ page, main: A.settingsState() });
  })()`, { label: 'acct-opts', shot: 'acct-privacy' });
  const p = r && J(r.page);
  const m = r && r.main;
  check('设置页保存 5 个新设置项', p && p.state && p.state.launchAtLogin === true && p.state.askDownloadPath === true && p.state.defaultZoom === 1.1 && p.state.doNotTrack === true && p.state.secureDns === 'alidns' && p.zoomActive === '1.1', p && { s: p.state, zoom: p.zoomActive });
  check('主窗口同步新设置项', m && m.launchAtLogin === true && m.askDownloadPath === true && m.defaultZoom === 1.1 && m.doNotTrack === true && m.secureDns === 'alidns', m);
  check('安全 DNS 已应用到主进程', /secure dns alidns/.test(logText || ''));
}

/* 5. 页面默认缩放：新页面沿用，站点缩放优先，重置回到默认值 */
{
  const profile = freshProfile('zoom');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    await openPrefs();
    await pe(\`(async () => {
      document.querySelector('#p-default-zoom button[data-value="1.1"]').click();
      await new Promise((r) => setTimeout(r, 400));
      return true;
    })()\`);
    A.newTab('${BASE}/alpha');
    await sleep(1300);
    const z1 = A.zoomState();
    A.setZoom(0.1);
    await sleep(150);
    const z2 = A.zoomState();
    A.resetZoom();
    await sleep(150);
    const z3 = A.zoomState();

    // 修改默认缩放，已打开的页面跟随
    A.activateTabAt(1);
    await sleep(250);
    await pe(\`(async () => {
      document.querySelector('#p-default-zoom button[data-value="1.25"]').click();
      await new Promise((r) => setTimeout(r, 450));
      return true;
    })()\`);
    A.activateTabAt(2);
    await sleep(450);
    const z4 = A.zoomState();
    return JSON.stringify({ z1, z2, z3, z4 });
  })()`, { label: 'acct-zoom', shot: 'acct-zoom' });
  const p = r && J(r);
  check('默认缩放 110% 应用于新页面', p && Math.abs(p.z1.factor - 1.1) < 0.01 && p.z1.label === '110%', p && p.z1);
  check('站点缩放优先于默认缩放', p && Math.abs(p.z2.factor - 1.2) < 0.01 && Object.keys(p.z2.map).length === 1, p && p.z2);
  check('重置缩放回到默认比例并清除站点记录', p && Math.abs(p.z3.factor - 1.1) < 0.01 && Object.keys(p.z3.map).length === 0, p && p.z3);
  check('修改默认缩放为 125% 后当前页跟随', p && Math.abs(p.z4.factor - 1.25) < 0.01 && p.z4.label === '125%', p && p.z4);
}

/* 6. 请勿跟踪：开启后请求带 DNT: 1，关闭后不带 */
{
  const profile = freshProfile('dnt');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    await openPrefs();
    await pe(\`(async () => {
      document.getElementById('p-dnt').click();
      await new Promise((r) => setTimeout(r, 350));
      return true;
    })()\`);
    A.newTab('${BASE}/dnt');
    await sleep(1600);
    const titleOn = A.tabsState().find((t) => t.active).title;

    A.activateTabAt(1);
    await sleep(250);
    await pe(\`(async () => {
      document.getElementById('p-dnt').click();
      await new Promise((r) => setTimeout(r, 350));
      return true;
    })()\`);
    A.activateTabAt(2);
    await sleep(250);
    A.open('${BASE}/dnt?off');
    await sleep(1600);
    const titleOff = A.tabsState().find((t) => t.active).title;
    return JSON.stringify({ titleOn, titleOff, on: A.settingsState().doNotTrack });
  })()`, { label: 'acct-dnt', shot: 'acct-dnt' });
  const p = r && J(r);
  check('开启请勿跟踪后请求携带 DNT: 1', p && p.titleOn === 'dnt:1', p && p.titleOn);
  check('关闭后不再发送 DNT', p && p.titleOff === 'dnt:none' && p.on === false, p && { title: p.titleOff, on: p.on });
}

/* 7. 设置导出、导入与恢复默认 */
{
  const profile = freshProfile('backup');
  const exportPath = path.join(profile, 'export.json').replace(/\\/g, '/');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    await openPrefs();
    await pe(\`(async () => {
      const s = document.getElementById('p-search');
      s.value = 'google';
      s.dispatchEvent(new Event('change', { bubbles: true }));
      await new Promise((r) => setTimeout(r, 400));
      return true;
    })()\`);
    const exp = JSON.parse(await pe(\`(async () => JSON.stringify(await window.__prefs.exportSettings({ path: ${JSON.stringify(exportPath)} })))()\`));

    await pe(\`(async () => {
      const s = document.getElementById('p-search');
      s.value = 'baidu';
      s.dispatchEvent(new Event('change', { bubbles: true }));
      await new Promise((r) => setTimeout(r, 400));
      return true;
    })()\`);
    const mid = A.settingsState().searchEngine;

    const imp = JSON.parse(await pe(\`(async () => {
      const r = await window.__prefs.importSettings({ path: ${JSON.stringify(exportPath)} });
      await new Promise((r2) => setTimeout(r2, 500));
      return JSON.stringify({ r, state: window.__prefs.state(), toast: document.getElementById('toast').textContent, sel: document.getElementById('p-search').value });
    })()\`));
    const afterImport = A.settingsState().searchEngine;

    const rst = JSON.parse(await pe(\`(async () => {
      const r = await window.__prefs.resetSettings();
      await new Promise((r2) => setTimeout(r2, 300));
      window.__prefsGo('sec-backup');
      await new Promise((r2) => setTimeout(r2, 700));
      return JSON.stringify({ ok: r.ok, state: window.__prefs.state(), toast: document.getElementById('toast').textContent });
    })()\`));
    await sleep(200);
    return JSON.stringify({ exp, mid, imp, afterImport, rst, main: A.settingsState() });
  })()`, { label: 'acct-backup', shot: 'acct-backup' });
  const p = r && J(r);
  check('导出设置写入 JSON 文件', p && p.exp && p.exp.ok === true && fs.existsSync(exportPath), p && p.exp);
  const exported = fs.existsSync(exportPath) ? JSON.parse(fs.readFileSync(exportPath, 'utf8')) : null;
  check('导出文件包含完整设置与元信息', exported && exported.app === 'Aurora' && exported.settings && exported.settings.searchEngine === 'google', exported && { app: exported.app, search: exported.settings && exported.settings.searchEngine });
  check('导入设置恢复搜索为 Google 并同步主窗口', p && p.mid === 'baidu' && p.imp.r.ok === true && p.imp.r.count > 0 && p.imp.state.searchEngine === 'google' && p.imp.sel === 'google' && p.afterImport === 'google' && /^已导入 \d+ 项设置$/.test(p.imp.toast), p && { mid: p.mid, imp: p.imp.r, state: p.imp.state && p.imp.state.searchEngine, toast: p.imp.toast });
  check('恢复默认设置：回到默认值并保留语言', p && p.rst.ok === true && p.rst.state.searchEngine === 'bing' && p.rst.state.theme === 'system' && p.rst.state.defaultZoom === 1 && p.rst.state.doNotTrack === false && p.rst.state.language === 'zh-CN' && p.rst.toast === '已恢复默认设置', p && { s: p.rst.state, toast: p.rst.toast });
  check('重置结果同步到主窗口', p && p.main && p.main.searchEngine === 'bing' && p.main.defaultZoom === 1, p && { search: p.main && p.main.searchEngine, zoom: p.main && p.main.defaultZoom });
}

/* 8. 键盘快捷键分区 */
{
  const profile = freshProfile('shortcuts');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    await openPrefs();
    const page = await pe(\`(async () => {
      window.__prefsGo('sec-shortcuts');
      await new Promise((r) => setTimeout(r, 1200));
      const rows = [...document.querySelectorAll('#sc-list .row')];
      const allRows = [...document.querySelectorAll('#sec-shortcuts .row')];
      const listText = document.getElementById('sc-list') ? document.getElementById('sc-list').textContent : '';
      window.__prefs.search('快捷键');
      const sr = window.__prefs.searchState();
      window.__prefs.search('');
      return JSON.stringify({
        rows: allRows.length,
        hasNewTab: listText.includes('新建标签页'),
        listCount: rows.length,
        listFirst: rows[0] ? rows[0].textContent.slice(0, 24) : '',
        searchRows: sr.rows,
        searchSections: sr.sections
      });
    })()\`);
    await sleep(200);
    return JSON.stringify({ page });
  })()`, { label: 'acct-shortcuts', shot: 'acct-shortcuts' });
  const p = r && J(r.page);
  check('快捷键列表包含内置条目（新建标签页在列）', p && p.rows >= 16 && p.hasNewTab === true, p && { rows: p.rows, hasNewTab: p.hasNewTab, listCount: p.listCount });
  check('搜索「快捷键」命中快捷键相关条目', p && p.searchRows >= 16 && p.searchSections >= 1, p && { rows: p.searchRows, secs: p.searchSections });
}

srv.close();

console.log(failed ? `\n${failed} 项失败` : '\n全部通过');
process.exit(failed ? 1 : 0);
