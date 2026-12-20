/**
 * 新功能回归：会话恢复 / 标签搜索 / 固定与静音 / 截图 / 站点缩放 / 书签导入导出
 * 输出 .film/viewshots/feat-*.png 与 .film/prof-feat/* 数据
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

const root = 'C:/qwuu/Aurora';
const electron = process.env.AURORA_EXE || path.join(root, 'node_modules/electron/dist/electron.exe');
const base = path.join(root, '.dev/ud-mapbase');
const outDir = path.join(root, '.film/viewshots');
const profRoot = path.join(root, '.film/prof-feat');
const dlDir = path.join(profRoot, 'downloads');

/* ------------------------------ 本地测试站点 ------------------------------ */

function toneWav(seconds = 1, rate = 8000, freq = 440) {
  const n = seconds * rate;
  const buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVE', 8); buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(rate, 24);
  buf.writeUInt32LE(rate * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i += 1) buf.writeInt16LE(Math.round(Math.sin((2 * Math.PI * freq * i) / rate) * 9000), 44 + i * 2);
  return buf;
}

const longParas = Array.from({ length: 18 }, (_, i) =>
  `<p>第 ${i + 1} 段：这是用于验证整页截图的测试正文。Aurora 浏览器在截取整页时会通过调试协议把视口之外的滚动内容一并画进图片，所以这一段会一直延伸到页面很靠下的位置。</p>`
).join('');

const PAGES = {
  '/alpha': `<!doctype html><html><head><meta charset="utf-8"><title>Aurora Alpha</title>
    <style>body{margin:0;font:16px/1.8 system-ui;background:#fafafa;color:#222}header{padding:28px 40px;background:#fff;border-bottom:1px solid #e5e5e5}h1{margin:0 0 6px;font-size:28px}main{padding:28px 40px;max-width:760px}.spacer{height:2200px;background:linear-gradient(#fff,#dfe7f7);display:flex;align-items:flex-end;padding:24px}</style></head>
    <body><header><h1>Aurora Alpha</h1><p>用于测试截图、缩放与标签搜索的本地页面</p></header>
    <main>${longParas}<div class="spacer">页面底部（整页截图应包含这里）</div></main>
    <audio autoplay loop src="/tone.wav"></audio>
    </body></html>`,
  '/beta': `<!doctype html><html><head><meta charset="utf-8"><title>Aurora Beta</title><style>body{margin:0;font:16px/1.8 system-ui;padding:40px;background:#fff}</style></head><body><h1>Aurora Beta</h1><p>第二个测试页面。</p></body></html>`,
  '/gamma': `<!doctype html><html><head><meta charset="utf-8"><title>Aurora Gamma</title><style>body{margin:0;font:16px/1.8 system-ui;padding:40px;background:#fff}</style></head><body><h1>Aurora Gamma</h1><p>第三个测试页面。</p></body></html>`
};

const wav = toneWav();
const srv = http.createServer((req, res) => {
  const u = (req.url || '/').split('?')[0];
  if (u === '/tone.wav') {
    res.writeHead(200, { 'content-type': 'audio/wav', 'content-length': String(wav.length), 'accept-ranges': 'bytes' });
    res.end(wav);
    return;
  }
  const html = PAGES[u];
  if (!html) { res.writeHead(404).end('not found'); return; }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  res.end(html);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const ORIGIN = `http://127.0.0.1:${srv.address().port}`;
const HOST = `127.0.0.1:${srv.address().port}`;
const BASE = ORIGIN;

/* ------------------------------ 工具 ------------------------------ */

const PRE = `
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const A = window.__aurora;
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
    restoreSession: true, ...settings
  };
  delete data.session;
  data.zoomBySite = {};
  data.notes = [];
  if (opts.bookmarks) data.bookmarks = opts.bookmarks;
  fs.writeFileSync(path.join(dir, 'aurora-data.json'), JSON.stringify(data, null, 2), 'utf8');
  return dir;
}

function runEval(profile, evalCode, opts = {}) {
  return new Promise((resolve) => {
    const shot = path.join(outDir, `${opts.shot || 'feat-tmp'}.png`);
    const env = {
      ...process.env,
      AURORA_USERDATA: profile,
      AURORA_SHOT: shot.replace(/\\/g, '/'),
      AURORA_SHOT_W: '1440',
      AURORA_SHOT_H: '900',
      AURORA_SHOT_EVAL: evalCode,
      AURORA_DOWNLOADS: opts.downloads || dlDir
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

function pngSize(file) {
  const b = fs.readFileSync(file);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), bytes: b.length };
}

const results = {};
let failed = 0;
function check(label, cond, extra) {
  if (!cond) failed += 1;
  console.log(`  ${cond ? 'PASS' : 'FAIL'} ${label}${extra !== undefined ? '  ' + JSON.stringify(extra) : ''}`);
}

fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(profRoot, { recursive: true });
fs.mkdirSync(dlDir, { recursive: true });

/* ------------------------------ 1. 标签搜索（逻辑） ------------------------------ */

{
  const profile = freshProfile('search');
  const evalCode = `(async () => {
    ${PRE}
    A.newTab('${BASE}/beta', { activate: false });
    A.newTab('${BASE}/gamma', { activate: false });
    A.activateTabAt(0);
    A.open('${BASE}/alpha');
    await sleep(1500);
    A.openTabSearch();
    await sleep(250);
    A.tabSearchType('beta');
    await sleep(150);
    const filtered = A.tabSearchState();
    A.tabSearchType('');
    await sleep(150);
    const all = A.tabSearchState();
    const input = document.getElementById('ts-input');
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    await sleep(60);
    const moved = A.tabSearchState();
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await sleep(600);
    const after = { hidden: document.getElementById('tab-search').hidden, tabs: A.tabsState().map((t) => ({ title: t.title, active: t.active })) };
    return JSON.stringify({ filtered, all, moved, after });
  })()`;
  const { result } = await runEval(profile, evalCode, { label: 'tab-search' });
  results.search = result;
  check('过滤后只剩 beta', result && result.filtered.count === 1 && result.filtered.titles[0] === 'Aurora Beta', result && result.filtered);
  check('清空后显示全部 3 个标签', result && result.all.count === 3 && result.all.rows === 3, result && result.all);
  check('ArrowDown 移动高亮', result && result.moved.index === 1 && result.moved.activeRow === 1, result && result.moved);
  check('Enter 切到 Beta 并关闭', result && result.after.hidden === true && result.after.tabs.find((t) => t.active)?.title === 'Aurora Beta', result && result.after);
}

/* ------------------------------ 2. 标签搜索（界面） ------------------------------ */

{
  const profile = freshProfile('search-ui');
  const evalCode = `(async () => {
    ${PRE}
    A.newTab('${BASE}/beta', { activate: false });
    A.newTab('${BASE}/gamma', { activate: false });
    A.activateTabAt(0);
    A.open('${BASE}/alpha');
    await sleep(1400);
    A.openTabSearch();
    await sleep(350);
    return JSON.stringify({ state: A.tabSearchState() });
  })()`;
  const { result } = await runEval(profile, evalCode, { label: 'tab-search-ui', shot: 'feat-tabsearch' });
  check('搜索浮层截图', result && result.state.open === true && result.state.rows === 3, result && result.state);
}

/* ------------------------------ 3. 固定与静音 ------------------------------ */

{
  const profile = freshProfile('pin-mute');
  const evalCode = `(async () => {
    ${PRE}
    A.newTab('${BASE}/beta', { activate: false });
    A.newTab('${BASE}/gamma', { activate: false });
    A.activateTabAt(0);
    A.open('${BASE}/alpha');
    await sleep(2600);
    const beforeAudio = A.tabsState().map((t) => ({ title: t.title, audible: t.audible, audioShown: t.audioShown }));
    const pin1 = A.togglePin(1);
    await sleep(150);
    const pin2 = A.togglePin(2);
    await sleep(150);
    const order = A.tabsState().map((t) => ({ title: t.title, pinned: t.pinned, cls: t.pinnedClass }));
    const muted = A.toggleMute(0);
    await sleep(300);
    const afterMute = A.tabsState().map((t) => ({ title: t.title, pinned: t.pinned, muted: t.muted, audioShown: t.audioShown }));
    const unmuted = A.toggleMute(0);
    await sleep(200);
    const afterUnmute = A.tabsState().map((t) => ({ title: t.title, muted: t.muted }));
    A.toggleMute(0);
    await sleep(200);
    return JSON.stringify({ beforeAudio, pin1, pin2, order, muted, afterMute, unmuted, afterUnmute });
  })()`;
  const { result } = await runEval(profile, evalCode, { label: 'pin-mute', shot: 'feat-pin-mute' });
  results.pinmute = result;
  check('音频检测（autoplay）', result && result.beforeAudio.some((t) => t.audible && t.audioShown), result && result.beforeAudio);
  check('固定后排在左侧', result && result.order[0].pinned && result.order[1].pinned && !result.order[2].pinned && result.order[0].cls, result && result.order);
  check('静音生效并显示喇叭', result && result.afterMute[0].muted && result.afterMute[0].audioShown, result && result.afterMute);
  check('取消静音恢复', result && result.afterUnmute[0].muted === false);
}

/* ------------------------------ 4. 截图（可见 + 整页） ------------------------------ */

{
  fs.rmSync(dlDir, { recursive: true, force: true });
  fs.mkdirSync(dlDir, { recursive: true });
  const profile = freshProfile('capture');
  const evalCode = `(async () => {
    ${PRE}
    A.open('${BASE}/alpha');
    await sleep(1800);
    await A.capture(false);
    await sleep(500);
    await A.capture(true);
    await sleep(600);
    return JSON.stringify({ done: true });
  })()`;
  const { result } = await runEval(profile, evalCode, { label: 'capture', shot: 'feat-capture' });
  const files = fs.existsSync(dlDir) ? fs.readdirSync(dlDir).filter((f) => /^aurora-.*\.png$/.test(f)).sort() : [];
  check('生成两张截图', result && result.done && files.length === 2, files);
  if (files.length === 2) {
    const sizes = files.map((f) => ({ f, ...pngSize(path.join(dlDir, f)) })).sort((a, b) => a.h - b.h);
    check('可见截图 1440x900 左右', sizes[0].w >= 1000 && sizes[0].h >= 600 && sizes[0].h < 1500, sizes[0]);
    check('整页截图明显更高', sizes[1].h > 1500 && sizes[1].w >= 1000, sizes[1]);
    results.capture = sizes;
  }
}

/* ------------------------------ 5. 每站点缩放 ------------------------------ */

{
  const profile = freshProfile('zoom');
  const evalCode = `(async () => {
    ${PRE}
    A.open('${BASE}/alpha');
    await sleep(1500);
    A.setZoom(0.1);
    await sleep(200);
    const s1 = A.zoomState();
    A.newTab('${BASE}/beta');
    await sleep(1500);
    const s2 = A.zoomState();
    A.resetZoom();
    await sleep(200);
    const s3 = A.zoomState();
    A.newTab('${BASE}/gamma');
    await sleep(1500);
    const s4 = A.zoomState();
    return JSON.stringify({ s1, s2, s3, s4, host: '${HOST}' });
  })()`;
  const { result } = await runEval(profile, evalCode, { label: 'zoom', shot: 'feat-zoom' });
  results.zoom = result;
  check('放大到 110% 并记住站点', result && Math.abs(result.s1.factor - 1.1) < 0.01 && Math.abs(result.s1.map['127.0.0.1'] - 1.1) < 0.01, result && result.s1);
  check('同站新标签沿用 110%', result && Math.abs(result.s2.factor - 1.1) < 0.01, result && result.s2);
  check('恢复 100% 并清除记录', result && Math.abs(result.s3.factor - 1) < 0.01 && result.s3.map['127.0.0.1'] === undefined, result && result.s3);
  check('其他页面回到 100%', result && Math.abs(result.s4.factor - 1) < 0.01, result && result.s4);
}

/* ------------------------------ 6. 书签导入导出 ------------------------------ */

{
  const profile = freshProfile('bookmarks', {}, { bookmarks: [] });
  const inHtml = path.join(profRoot, 'import-bookmarks.html');
  const outHtml = path.join(profRoot, 'exported-bookmarks.html');
  fs.rmSync(outHtml, { force: true });
  fs.writeFileSync(inHtml, `<!DOCTYPE NETSCAPE-Bookmark-file-1>
<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">
<TITLE>Bookmarks</TITLE>
<H1>Bookmarks</H1>
<DL><p>
  <DT><A HREF="https://example.com/one" ADD_DATE="1700000000">Example One</A>
  <DT><A HREF="https://example.org/two" ADD_DATE="1700000001">Example &amp; Two</A>
  <DT><A HREF="https://example.com/one" ADD_DATE="1700000002">Example One</A>
  <DT><A HREF="javascript:alert(1)">bad</A>
</DL><p>`, 'utf8');
  const evalCode = `(async () => {
    ${PRE}
    const r1 = await window.aurora.store.importBookmarks({ path: ${JSON.stringify(inHtml.replace(/\\/g, '/'))} });
    const r2 = await window.aurora.store.importBookmarks({ path: ${JSON.stringify(inHtml.replace(/\\/g, '/'))} });
    const r3 = await window.aurora.store.exportBookmarks({ path: ${JSON.stringify(outHtml.replace(/\\/g, '/'))} });
    return JSON.stringify({
      added: r1 && r1.added, total: r1 && r1.total, second: r2 && r2.added,
      exported: r3 && r3.ok, count: r3 && r3.count
    });
  })()`;
  const { result } = await runEval(profile, evalCode, { label: 'bookmarks', shot: 'feat-bookmarks-io' });
  results.bookmarks = result;
  const exported = fs.existsSync(outHtml) ? fs.readFileSync(outHtml, 'utf8') : '';
  check('导入 2 条并去重', result && result.added === 2 && result.total === 3 && result.second === 0, result);
  check('导出文件包含两条', result && result.exported && exported.includes('https://example.com/one') && exported.includes('https://example.org/two') && !exported.includes('javascript:'), { count: result && result.count });

  /* 重新启动同一配置，确认书签已持久化并显示在面板里 */
  const evalUi = `(async () => {
    ${PRE}
    document.querySelector('#panel-tabs button[data-panel="bookmarks"]').click();
    await sleep(600);
    return JSON.stringify({
      rows: document.querySelectorAll('#bm-list .row').length,
      titles: [...document.querySelectorAll('#bm-list .row-title')].map((x) => x.textContent),
      hasImportBtn: !!document.getElementById('bm-import'),
      hasExportBtn: !!document.getElementById('bm-export'),
      foot: [...document.querySelectorAll('.panel-view[data-view="bookmarks"] .panel-foot .btn')].map((x) => x.textContent)
    });
  })()`;
  const ui = await runEval(profile, evalUi, { label: 'bookmarks-panel', shot: 'feat-bookmarks' });
  check('书签面板显示导入/导出与两条书签', ui.result && ui.result.hasImportBtn && ui.result.hasExportBtn && ui.result.rows === 2, ui.result);
}

/* ------------------------------ 7. 会话恢复（两次启动） ------------------------------ */

{
  const profile = freshProfile('session');
  const phase1 = `(async () => {
    ${PRE}
    A.newTab('${BASE}/beta', { activate: false });
    A.newTab('${BASE}/gamma', { activate: false });
    A.activateTabAt(0);
    A.open('${BASE}/alpha');
    await sleep(1800);
    A.togglePin(1);
    await sleep(150);
    A.toggleMute(2);
    await sleep(150);
    A.activateTabAt(1);
    await sleep(300);
    A.saveSessionNow();
    await sleep(700);
    return JSON.stringify({ tabs: A.tabsState().map((t) => ({ title: t.title, pinned: t.pinned, muted: t.muted, active: t.active })) });
  })()`;
  const r1 = await runEval(profile, phase1, { label: 'session-save', shot: 'feat-session1' });
  check('第一次运行保存了 3 个标签', r1.result && r1.result.tabs.length === 3, r1.result && r1.result.tabs);
  await new Promise((r) => setTimeout(r, 600));

  const phase2 = `(async () => {
    ${PRE}
    await sleep(2200);
    return JSON.stringify({ tabs: A.tabsState().map((t) => ({ title: t.title, url: t.url, pinned: t.pinned, muted: t.muted, active: t.active, cls: t.pinnedClass, audioShown: t.audioShown })) });
  })()`;
  const r2 = await runEval(profile, phase2, { label: 'session-restore', shot: 'feat-session2' });
  results.session = r2.result;
  const tabs = r2.result ? r2.result.tabs : [];
  check('重启后恢复 3 个标签', tabs.length === 3, tabs.map((t) => t.title));
  check('固定标签排在最左', tabs[0] && tabs[0].pinned && tabs[0].cls, tabs[0]);
  check('静音状态保留', tabs.some((t) => t.muted && t.audioShown), tabs.map((t) => ({ t: t.title, m: t.muted })));
  check('恢复上次激活的标签', tabs.filter((t) => t.active).length === 1 && tabs.find((t) => t.active)?.title === 'Aurora Alpha', tabs.find((t) => t.active)?.title);

  /* 关闭会话恢复 → 只开一个新标签页 */
  const data = JSON.parse(fs.readFileSync(path.join(profile, 'aurora-data.json'), 'utf8'));
  data.settings.restoreSession = false;
  fs.writeFileSync(path.join(profile, 'aurora-data.json'), JSON.stringify(data, null, 2), 'utf8');
  const phase3 = `(async () => {
    ${PRE}
    await sleep(1800);
    return JSON.stringify({ tabs: A.tabsState().map((t) => ({ title: t.title, url: t.url })) });
  })()`;
  const r3 = await runEval(profile, phase3, { label: 'startup-new', shot: 'feat-session3' });
  check('关闭会话恢复后只开新标签页', r3.result && r3.result.tabs.length === 1 && /newtab/.test(r3.result.tabs[0].url), r3.result && r3.result.tabs);
}

/* ------------------------------ 8. 设置页启动选项 ------------------------------ */

{
  const profile = freshProfile('settings');
  const evalCode = `(async () => {
    ${PRE}
    document.querySelector('#panel-tabs button[data-panel="settings"]').click();
    await sleep(500);
    const sel = document.getElementById('set-startup');
    const val = sel ? sel.value : null;
    const opts = sel ? [...sel.options].map((o) => ({ v: o.value, t: o.textContent })) : [];
    if (sel) { sel.value = 'new'; sel.dispatchEvent(new Event('change', { bubbles: true })); }
    await sleep(400);
    const saved = await window.aurora.store.load();
    const box = document.querySelector('.prefs');
    const row = sel ? sel.closest('.setting-row') : null;
    if (box && row) box.scrollTop = row.offsetTop - 180;
    await sleep(350);
    return JSON.stringify({ val, opts, restore: saved.settings.restoreSession });
  })()`;
  const { result } = await runEval(profile, evalCode, { label: 'startup-setting', shot: 'feat-startup' });
  check('启动时选项默认 restore 并可切换', result && result.val === 'restore' && result.restore === false && result.opts.length === 2, result);
}

/* ------------------------------ 9. 阅读模式 ------------------------------ */

{
  const profile = freshProfile('reader');
  const evalCode = `(async () => {
    ${PRE}
    A.open('${BASE}/alpha');
    await sleep(1700);
    await A.toggleReader();
    await sleep(500);
    const opened = A.readerState();
    const size1 = A.readerSize(2);
    const cs = getComputedStyle(document.getElementById('reader-article')).fontSize;
    await sleep(300);
    return JSON.stringify({ opened, size1, cs });
  })()`;
  const { result } = await runEval(profile, evalCode, { label: 'reader', shot: 'feat-reader' });
  results.reader = result;
  check('阅读模式识别正文并显示', result && result.opened.open && result.opened.hidden === false && result.opened.paragraphs >= 15 && result.opened.heading === 'Aurora Alpha', result && result.opened);
  check('字号可调', result && result.size1 === 20 && result.cs === '20px', result && { size: result.size1, cs: result.cs });

  const evalClose = `(async () => {
    ${PRE}
    A.open('${BASE}/alpha');
    await sleep(1500);
    await A.toggleReader();
    await sleep(400);
    const on = A.readerState().open;
    await A.toggleReader();
    await sleep(300);
    const off = A.readerState();
    A.open('${BASE}/beta');
    await sleep(1500);
    await A.toggleReader();
    await sleep(400);
    return JSON.stringify({ on, off, beta: A.readerState() });
  })()`;
  const r2 = await runEval(profile, evalClose, { label: 'reader-toggle', shot: 'feat-reader2' });
  check('再次切换可退出', r2.result && r2.result.on === true && r2.result.off.open === false && r2.result.off.hidden === true, r2.result && r2.result.off);
  check('无正文页面提示且不打开', r2.result && r2.result.beta.open === false && r2.result.beta.hidden === true, r2.result && r2.result.beta);
}

srv.close();
console.log(failed ? `\n${failed} 项未通过` : '\n全部通过');
fs.writeFileSync(path.join(profRoot, 'results.json'), JSON.stringify(results, null, 2), 'utf8');
process.exit(failed ? 1 : 0);
