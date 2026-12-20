/**
 * Firefox 风格外框回归：标签条 / 工具栏 / 地址栏页面操作 / 应用菜单 / 新标签页 / 查找栏 / 阅读模式按钮 / 竖排标签
 * 输出 .film/viewshots/ff-*.png
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

const root = 'C:/qwuu/Aurora';
const electron = process.env.AURORA_EXE || path.join(root, 'node_modules/electron/dist/electron.exe');
const base = path.join(root, '.dev/ud-mapbase');
const outDir = path.join(root, '.film/viewshots');
const profRoot = path.join(root, '.film/prof-ff');

const longParas = Array.from({ length: 12 }, (_, i) =>
  `<p>第 ${i + 1} 段：这是用于验证阅读模式与 Firefox 风格外框的测试正文。Aurora 浏览器把阅读模式入口放在地址栏右端，与 Firefox 的页面操作保持一致。</p>`
).join('');

const PAGES = {
  '/alpha': `<!doctype html><html><head><meta charset="utf-8"><title>Aurora Alpha</title>
    <style>body{margin:0;font:16px/1.8 system-ui;background:#fafafa;color:#222}header{padding:28px 40px;background:#fff;border-bottom:1px solid #e5e5e5}h1{margin:0 0 6px;font-size:28px}main{padding:28px 40px;max-width:760px}</style></head>
    <body><header><h1>Aurora Alpha</h1><p>Firefox 风格外框测试页</p></header><main>${longParas}</main></body></html>`,
  '/beta': `<!doctype html><html><head><meta charset="utf-8"><title>Aurora Beta</title><style>body{margin:0;font:16px/1.8 system-ui;padding:40px;background:#fff}</style></head><body><h1>Aurora Beta</h1><p>第二个测试页面。</p></body></html>`,
  '/gamma': `<!doctype html><html><head><meta charset="utf-8"><title>Aurora Gamma</title><style>body{margin:0;font:16px/1.8 system-ui;padding:40px;background:#fff}</style></head><body><h1>Aurora Gamma</h1><p>第三个测试页面。</p></body></html>`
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

const PRE = `
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const A = window.__aurora;
`;

function freshProfile(name, settings = {}) {
  const dir = path.join(profRoot, name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const src = [path.join(base, 'aurora-data.json'), path.join(root, '.dev/profile-dark/aurora-data.json')]
    .find((p) => fs.existsSync(p));
  const data = JSON.parse(fs.readFileSync(src, 'utf8'));
  data.settings = {
    ...data.settings,
    theme: 'light', language: 'zh-CN', sidebar: false, weather: false, calendar: false,
    bookmarkBar: true, restoreSession: true, ...settings
  };
  delete data.session;
  data.zoomBySite = {};
  data.notes = [];
  fs.writeFileSync(path.join(dir, 'aurora-data.json'), JSON.stringify(data, null, 2), 'utf8');
  return dir;
}

function runEval(profile, evalCode, opts = {}) {
  return new Promise((resolve) => {
    const shot = path.join(outDir, `${opts.shot || 'ff-tmp'}.png`);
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
      try {
        const parts = [fs.readFileSync(logFile).slice(before).toString('utf8')];
        const localLog = path.join(profile, 'runtime.log');
        if (fs.existsSync(localLog)) parts.push(fs.readFileSync(localLog, 'utf8'));
        const text = parts.join('\n');
        for (const line of text.split('\n')) {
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
      resolve({ result, errs, ok });
    });
  });
}

let failed = 0;
function check(label, cond, extra) {
  if (!cond) failed += 1;
  console.log(`  ${cond ? 'PASS' : 'FAIL'} ${label}${extra !== undefined ? '  ' + JSON.stringify(extra) : ''}`);
}

fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(profRoot, { recursive: true });

/* 1. 新标签页（浅色） */
{
  const profile = freshProfile('nt-light');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    await sleep(600);
    return JSON.stringify({ c: A.chromeState(), vw: document.getElementById('start-view').clientWidth });
  })()`, { label: 'newtab-light', shot: 'ff-newtab-light' });
  const c = r && r.c;
  const vw = r && r.vw;
  check('新标签页截图', !!c);
  check('搜索框居中且不超过 560px', c && c.search.w <= 560 && Math.abs((c.search.x + c.search.w / 2) - vw / 2) <= 2, c && { search: c.search, vw });
  check('品牌区居中', c && Math.abs((c.brand.x + c.brand.w / 2) - vw / 2) <= 2, c && { brand: c.brand, vw });
  check('工具栏只留导航、插件与菜单', c && JSON.stringify(c.visibleTools) === JSON.stringify(['btn-back', 'btn-forward', 'btn-reload', 'btn-ext', 'btn-menu']), c && c.visibleTools);
  check('新标签页隐藏阅读按钮', c && c.readerHidden === true);
  check('窗口按钮 46px 宽', c && c.winBtn.w === 46, c && c.winBtn);
}

/* 2. 新标签页（深色） */
{
  const profile = freshProfile('nt-dark', { theme: 'dark' });
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    await sleep(600);
    return JSON.stringify({ c: A.chromeState() });
  })()`, { label: 'newtab-dark', shot: 'ff-newtab-dark' });
  check('深色新标签页', r && r.c.theme === 'dark');
}

/* 3. 多标签：宽度铺满、激活标签融合工具栏、无顶部色条 */
{
  const profile = freshProfile('tabs');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    A.newTab('${BASE}/beta', { activate: false });
    A.newTab('${BASE}/gamma', { activate: false });
    A.newTab('${BASE}/alpha', { activate: false });
    A.activateTabAt(0);
    await sleep(1200);
    const c = A.chromeState();
    A.newTab('${BASE}/beta', { activate: false });
    A.newTab('${BASE}/gamma', { activate: false });
    A.newTab('${BASE}/alpha', { activate: false });
    await sleep(300);
    const many = A.chromeState();
    return JSON.stringify({ c, many });
  })()`, { label: 'tabs', shot: 'ff-tabs' });
  const c = r && r.c;
  check('4 个标签各 225px', c && c.tabs.length === 4 && c.tabs.every((t) => t.w === 225), c && c.tabs.map((t) => t.w));
  check('激活标签与工具栏同色', c && c.activeTabBg === c.toolbarBg, c && { a: c.activeTabBg, b: c.toolbarBg });
  check('激活标签无顶部色条', c && c.tabBefore === 'none', c && c.tabBefore);
  check('标签上沿 8px 圆角', c && c.tabRadius === '8px', c && c.tabRadius);
  check('7 个标签自动收窄', r && r.many.tabs.length === 7 && r.many.tabs.every((t) => t.w >= 76 && t.w < 225), r && r.many.tabs.map((t) => t.w));
}

/* 4. 应用菜单 + 书签子菜单 */
{
  const profile = freshProfile('appmenu');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    await sleep(700);
    A.openAppMenu();
    await sleep(200);
    if (!A.appMenuState().open) A.openAppMenu();
    await sleep(250);
    const opened = A.appMenuState();
    const sub = A.appMenuSub('书签');
    await sleep(250);
    const withSub = A.appMenuState();
    return JSON.stringify({ opened, sub, withSub });
  })()`, { label: 'app-menu', shot: 'ff-appmenu' });
  check('应用菜单打开且行数充足', r && r.opened.open && r.opened.rows >= 18, r && r.opened.rows);
  check('首行是新建标签页', r && r.opened.labels[0] === '新建标签页', r && r.opened.labels.slice(0, 3));
  check('书签子菜单展开', r && r.sub === true && r.withSub.subOpen && r.withSub.subLabels.includes('管理书签'), r && r.withSub.subLabels);
}

/* 5. 页面操作菜单（地址栏 ⋯） */
{
  const profile = freshProfile('pageactions');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    A.open('${BASE}/alpha');
    await sleep(1300);
    const c = A.chromeState();
    A.openPageActions();
    await sleep(300);
    return JSON.stringify({ c, menu: A.pageMenuState() });
  })()`, { label: 'page-actions', shot: 'ff-pageactions' });
  check('网页上显示阅读按钮', r && r.c.readerHidden === false);
  check('页面操作菜单含截图与阅读模式', r && r.menu.open && r.menu.labels.includes('截取整页') && r.menu.labels.includes('阅读模式'), r && r.menu.labels);
}

/* 6. 查找栏贴底通栏 */
{
  const profile = freshProfile('find');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    A.open('${BASE}/alpha');
    await sleep(1200);
    A.openFind();
    await sleep(400);
    const f = A.findState();
    const vp = document.getElementById('viewport').getBoundingClientRect();
    return JSON.stringify({ f, vp: { y: Math.round(vp.y), h: Math.round(vp.height), w: Math.round(vp.width) } });
  })()`, { label: 'find-bar', shot: 'ff-find' });
  check('查找栏贴在视口底部并通栏', r && r.f.rect.w === r.vp.w && Math.abs((r.f.rect.y + r.f.rect.h) - (r.vp.y + r.vp.h)) <= 1, r && r.f.rect);
}

/* 7. 地址栏阅读模式按钮 */
{
  const profile = freshProfile('reader');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    A.open('${BASE}/alpha');
    await sleep(1300);
    document.getElementById('btn-reader').click();
    await sleep(700);
    const st = A.readerState();
    const c = A.chromeState();
    return JSON.stringify({ st, c });
  })()`, { label: 'reader-btn', shot: 'ff-reader' });
  check('点击地址栏阅读按钮进入阅读模式', r && r.st.open && r.c.readerOn === true, r && r.st);
}

/* 8. 竖排标签（侧边标签栏） */
{
  const profile = freshProfile('vertical', { sidebar: true });
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    A.newTab('${BASE}/beta', { activate: false });
    A.newTab('${BASE}/gamma', { activate: false });
    A.activateTabAt(0);
    await sleep(1200);
    const tabs = [...document.querySelectorAll('#side-tabs .tab')].map((t) => {
      const cs = getComputedStyle(t);
      const before = getComputedStyle(t, '::before');
      return { w: Math.round(t.getBoundingClientRect().width), radius: cs.borderTopLeftRadius, before: before.display, active: t.classList.contains('active'), bg: cs.backgroundColor };
    });
    return JSON.stringify({ tabs });
  })()`, { label: 'vertical-tabs', shot: 'ff-vertical' });
  check('竖排标签圆角 6px 且无左侧色条', r && r.tabs.length === 3 && r.tabs.every((t) => t.radius === '6px' && t.before === 'none'), r && r.tabs);
}

/* 9. 深色多标签 + 页面（地址栏页面操作全亮） */
{
  const profile = freshProfile('tabs-dark', { theme: 'dark' });
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    A.newTab('${BASE}/beta', { activate: false });
    A.newTab('${BASE}/gamma', { activate: false });
    A.activateTabAt(0);
    A.open('${BASE}/alpha');
    await sleep(1300);
    return JSON.stringify({ c: A.chromeState() });
  })()`, { label: 'tabs-dark', shot: 'ff-tabs-dark' });
  const c = r && r.c;
  check('深色激活标签仍与工具栏同色', c && c.activeTabBg === c.toolbarBg && c.theme === 'dark', c && { a: c.activeTabBg, b: c.toolbarBg });
  check('深色页面显示阅读按钮', c && c.readerHidden === false);
}

/* 10. 左侧书签面板 */
{
  const profile = freshProfile('panel');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    document.getElementById('btn-bookmarks').click();
    await sleep(500);
    const p = document.getElementById('panel').getBoundingClientRect();
    return JSON.stringify({ open: document.getElementById('panel').classList.contains('open'), x: Math.round(p.x), w: Math.round(p.width) });
  })()`, { label: 'panel-left', shot: 'ff-panel' });
  check('书签面板从左侧滑出', r && r.open && r.x === 0, r);
}

/* 11. 标签很多时收窄到 76px 并横向滚动 */
{
  const profile = freshProfile('many');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    for (let i = 0; i < 17; i += 1) A.newTab('${BASE}/beta', { activate: false });
    await sleep(600);
    const box = document.getElementById('tabs');
    const c = A.chromeState();
    return JSON.stringify({ n: c.tabs.length, min: Math.min(...c.tabs.map((t) => t.w)), max: Math.max(...c.tabs.map((t) => t.w)), overflow: box.scrollWidth > box.clientWidth, visible: Math.round(box.getBoundingClientRect().width) });
  })()`, { label: 'many-tabs', shot: 'ff-many-tabs' });
  check('18 个标签收到最小宽度并横向滚动', r && r.n === 18 && r.min >= 76 && r.max <= 225 && r.overflow === true, r);
}

srv.close();
console.log(failed ? `\n${failed} 项失败` : '\n全部通过');
process.exit(failed ? 1 : 0);
