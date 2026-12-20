/**
 * 页面缩放回归（1.35.0）：
 * 1) 汉堡菜单里的火狐风格缩放步进行（− 110% +）
 * 2) 地址栏 ⋯ 菜单里的缩放分组
 * 3) Ctrl+滚轮（zoom-changed → zoom-wheel）渲染层入口
 * 4) 上下限 50% / 220%
 * 输出 .film/viewshots/zoom-*.png
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

const root = 'C:/qwuu/Aurora';
const electron = process.env.AURORA_EXE || path.join(root, 'node_modules/electron/dist/electron.exe');
const outDir = path.join(root, '.film/viewshots');
const profRoot = path.join(root, '.film/prof-zoom');

const PAGES = {
  '/alpha': `<!doctype html><html><head><meta charset="utf-8"><title>Aurora Zoom Alpha</title>
    <style>body{margin:0;font:16px/1.8 system-ui;background:#fafafa;color:#222}header{padding:28px 40px;background:#fff;border-bottom:1px solid #e5e5e5}h1{margin:0 0 6px;font-size:28px}main{padding:28px 40px;max-width:760px}</style></head>
    <body><header><h1>Aurora Zoom Alpha</h1><p>用于验证页面缩放菜单与 Ctrl+滚轮 的本地页面</p></header>
    <main>${Array.from({ length: 12 }, (_, i) => `<p>第 ${i + 1} 段：缩放测试正文。</p>`).join('')}</main></body></html>`
};

const srv = http.createServer((req, res) => {
  const u = (req.url || '/').split('?')[0];
  const html = PAGES[u];
  if (!html) { res.writeHead(404).end('not found'); return; }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  res.end(html);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${srv.address().port}`;

function freshProfile(name, theme = 'light') {
  const dir = path.join(profRoot, name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const src = path.join(root, '.dev/profile-dark/aurora-data.json');
  const data = JSON.parse(fs.readFileSync(src, 'utf8'));
  data.settings = { ...data.settings, theme, language: 'zh-CN', sidebar: false, weather: false, calendar: false, restoreSession: false };
  delete data.session;
  data.zoomBySite = {};
  data.settings.defaultZoom = 1;
  fs.writeFileSync(path.join(dir, 'aurora-data.json'), JSON.stringify(data, null, 2), 'utf8');
  return dir;
}

function runEval(profile, evalCode, shot) {
  return new Promise((resolve) => {
    const out = path.join(outDir, `${shot}.png`);
    const env = {
      ...process.env,
      AURORA_USERDATA: profile,
      AURORA_SHOT: out.replace(/\\/g, '/'),
      AURORA_SHOT_W: '1440',
      AURORA_SHOT_H: '900',
      AURORA_SHOT_EVAL: evalCode
    };
    delete env.ELECTRON_RUN_AS_NODE;
    const logFile = path.join(root, 'runtime.log');
    const before = fs.existsSync(logFile) ? fs.statSync(logFile).size : 0;
    execFile(electron, ['.', '--no-sandbox'], { cwd: root, env, timeout: 180000, maxBuffer: 1 << 24 }, (err, _o, stderr) => {
      let result = null;
      try {
        const text = fs.readFileSync(logFile).slice(before).toString('utf8');
        for (const line of text.split('\n')) {
          const m = line.match(/\] eval (.*)$/);
          if (m) {
            try {
              let v = JSON.parse(m[1]);
              if (typeof v === 'string') v = JSON.parse(v);
              result = v;
            } catch { /* ignore */ }
          }
        }
      } catch { /* ignore */ }
      resolve({ result, ok: fs.existsSync(out), err: err ? String(stderr).slice(-300) : '' });
    });
  });
}

let failed = 0;
function check(name, cond, detail) {
  if (!cond) failed += 1;
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : ' :: ' + JSON.stringify(detail)}`);
}

const PRE = `
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const A = window.__aurora;
  const wv = () => document.querySelector('webview.active') || [...document.querySelectorAll('webview')].pop();
`;

/* 1. 汉堡菜单缩放步进行（浅色，截图时保持菜单打开在 110%） */
{
  const profile = freshProfile('menu', 'light');
  const code = `(async () => {
    ${PRE}
    A.newTab('${BASE}/alpha');
    await sleep(2300);
    A.openAppMenu();
    await sleep(150);
    const s0 = { row: A.zoomRowState(), menu: A.appMenuState(), z: A.zoomState(), wv: wv().getZoomFactor() };
    const row = document.querySelector('.app-menu .am-zoom');
    const plus = row.querySelector('[data-z="in"]');
    const minus = row.querySelector('[data-z="out"]');
    const val = row.querySelector('.am-zval');
    plus.click(); await sleep(160);
    const s1 = { row: A.zoomRowState(), z: A.zoomState(), wv: wv().getZoomFactor(), menuOpen: !!document.querySelector('.app-menu') };
    plus.click(); await sleep(160);
    const s2 = { row: A.zoomRowState(), z: A.zoomState(), wv: wv().getZoomFactor() };
    minus.click(); await sleep(160);
    const s3 = { row: A.zoomRowState(), z: A.zoomState(), wv: wv().getZoomFactor(), menuOpen: !!document.querySelector('.app-menu') };
    return JSON.stringify({ s0, s1, s2, s3 });
  })()`;
  const { result: r, ok } = await runEval(profile, code, 'zoom-menu');
  check('zoom-menu 截图已生成', ok);
  check('汉堡菜单含「页面缩放」步进行（火狐同款 − 110% +）', r && r.s0 && r.s0.row && r.s0.row.val === '100%' && !r.s0.row.outOff && !r.s0.row.inOff && !r.s0.row.disabled, r && r.s0);
  check('点 + 放大到 110%，工具栏胶囊出现', r && r.s1.row.val === '110%' && Math.abs(r.s1.z.factor - 1.1) < 0.01 && Math.abs(r.s1.wv - 1.1) < 0.01 && r.s1.z.label === '110%' && r.s1.z.show === true, r && r.s1);
  check('点 + 保持菜单打开', r && r.s1.menuOpen === true);
  check('再点 + 到 120%', r && r.s2.row.val === '120%' && Math.abs(r.s2.z.factor - 1.2) < 0.01, r && r.s2);
  check('点 − 回到 110%（真实 webview 缩放同步）', r && r.s3.row.val === '110%' && Math.abs(r.s3.z.factor - 1.1) < 0.01 && Math.abs(r.s3.wv - 1.1) < 0.01 && r.s3.menuOpen === true, r && r.s3);
}

/* 2. 汉堡菜单点百分比恢复 100% + 上下限 50% / 220% */
{
  const profile = freshProfile('limits', 'light');
  const code = `(async () => {
    ${PRE}
    A.newTab('${BASE}/alpha');
    await sleep(2300);
    A.openAppMenu();
    await sleep(150);
    const row = document.querySelector('.app-menu .am-zoom');
    const plus = row.querySelector('[data-z="in"]');
    const minus = row.querySelector('[data-z="out"]');
    const val = row.querySelector('.am-zval');
    for (let i = 0; i < 16; i += 1) { plus.click(); await sleep(40); }
    await sleep(200);
    const hi = { row: A.zoomRowState(), z: A.zoomState(), wv: wv().getZoomFactor() };
    for (let i = 0; i < 26; i += 1) { minus.click(); await sleep(40); }
    await sleep(200);
    const lo = { row: A.zoomRowState(), z: A.zoomState(), wv: wv().getZoomFactor() };
    val.click();
    await sleep(250);
    const rs = { row: A.zoomRowState(), z: A.zoomState(), wv: wv().getZoomFactor() };
    return JSON.stringify({ hi, lo, rs });
  })()`;
  const { result: r, ok } = await runEval(profile, code, 'zoom-limits');
  check('zoom-limits 截图已生成', ok);
  check('上限 220% 且 + 按钮禁用', r && r.hi.row.val === '220%' && r.hi.row.inOff === true && Math.abs(r.hi.z.factor - 2.2) < 0.01 && Math.abs(r.hi.wv - 2.2) < 0.01, r && r.hi);
  check('下限 50% 且 − 按钮禁用', r && r.lo.row.val === '50%' && r.lo.row.outOff === true && Math.abs(r.lo.z.factor - 0.5) < 0.01 && Math.abs(r.lo.wv - 0.5) < 0.01, r && r.lo);
  check('点百分比恢复 100% 并隐藏胶囊', r && r.rs.row.val === '100%' && Math.abs(r.rs.z.factor - 1) < 0.01 && Math.abs(r.rs.wv - 1) < 0.01 && r.rs.z.show === false && r.rs.row.inOff === false && r.rs.row.outOff === false, r && r.rs);
}

/* 3. 地址栏 ⋯ 页面操作菜单 + Ctrl+滚轮（zoom-wheel 入口） */
{
  const profile = freshProfile('actions', 'light');
  const code = `(async () => {
    ${PRE}
    A.newTab('${BASE}/alpha');
    await sleep(2300);
    A.openPageActions();
    await sleep(150);
    const m0 = A.zoomMenuState();
    const clickItem = (label) => {
      const row = [...document.querySelectorAll('.menu-pop .ctx-item')].find((x) => (x.querySelector('.label') || {}).textContent === label);
      if (row) row.click();
      return !!row;
    };
    const hasIn = clickItem('放大');
    await sleep(250);
    const z1 = { z: A.zoomState(), wv: wv().getZoomFactor() };
    A.openPageActions();
    await sleep(150);
    const m1 = A.zoomMenuState();
    clickItem('缩小');
    await sleep(250);
    const z2 = { z: A.zoomState(), wv: wv().getZoomFactor() };
    A.openPageActions();
    await sleep(150);
    const m2 = A.zoomMenuState();
    clickItem('恢复 100%');
    await sleep(250);
    const z3 = { z: A.zoomState(), wv: wv().getZoomFactor() };
    const wcId = A.tabsState().find((t) => t.active).wcId;
    A.zoomWheel(1, wcId);
    await sleep(200);
    const w1 = { z: A.zoomState(), wv: wv().getZoomFactor() };
    A.zoomWheel(-1, wcId);
    await sleep(200);
    const w2 = { z: A.zoomState(), wv: wv().getZoomFactor() };
    A.zoomWheel(1, wcId); await sleep(120); A.zoomWheel(1, wcId); await sleep(120);
    A.openPageActions();
    await sleep(150);
    return JSON.stringify({ m0, hasIn, z1, m1, z2, m2, z3, w1, w2 });
  })()`;
  const { result: r, ok } = await runEval(profile, code, 'zoom-actions');
  check('zoom-actions 截图已生成（页面操作菜单显示页面缩放 · 120%）', ok);
  check('地址栏 ⋯ 菜单有页面缩放分组', r && r.m0 && r.m0.title === '页面缩放 · 100%' && r.m0.labels.includes('放大') && r.m0.labels.includes('缩小') && r.m0.labels.includes('恢复 100%'), r && r.m0);
  check('菜单点「放大」生效', r && r.hasIn && Math.abs(r.z1.z.factor - 1.1) < 0.01 && Math.abs(r.z1.wv - 1.1) < 0.01, r && r.z1);
  check('菜单标题跟随当前缩放 110%', r && r.m1 && r.m1.title === '页面缩放 · 110%', r && r.m1);
  check('菜单点「缩小」生效', r && Math.abs(r.z2.z.factor - 1) < 0.01 && Math.abs(r.z2.wv - 1) < 0.01, r && r.z2);
  check('菜单点「恢复 100%」生效', r && Math.abs(r.z3.z.factor - 1) < 0.01 && Math.abs(r.z3.wv - 1) < 0.01, r && r.z3);
  check('zoom-wheel 放大（Ctrl+滚轮 上滚）', r && Math.abs(r.w1.z.factor - 1.1) < 0.01 && Math.abs(r.w1.wv - 1.1) < 0.01, r && r.w1);
  check('zoom-wheel 缩小（Ctrl+滚轮 下滚）', r && Math.abs(r.w2.z.factor - 1) < 0.01 && Math.abs(r.w2.wv - 1) < 0.01, r && r.w2);
}

/* 4. 深色主题截图 */
{
  const profile = freshProfile('menu-dark', 'dark');
  const code = `(async () => {
    ${PRE}
    A.newTab('${BASE}/alpha');
    await sleep(2300);
    A.openAppMenu();
    await sleep(150);
    const row = document.querySelector('.app-menu .am-zoom');
    row.querySelector('[data-z="in"]').click(); await sleep(120);
    row.querySelector('[data-z="in"]').click(); await sleep(120);
    row.querySelector('[data-z="in"]').click(); await sleep(180);
    return JSON.stringify({ row: A.zoomRowState(), z: A.zoomState() });
  })()`;
  const { result: r, ok } = await runEval(profile, code, 'zoom-menu-dark');
  check('zoom-menu-dark 截图已生成', ok);
  check('深色主题下步进行 130%', r && r.row.val === '130%' && Math.abs(r.z.factor - 1.3) < 0.01, r && r.z);
}

srv.close();
console.log(failed ? `\n${failed} FAILED` : '\nALL PASS');
process.exit(failed ? 1 : 0);