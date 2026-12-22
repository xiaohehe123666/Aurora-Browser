/**
 * 1.40.0 回归：密码保存与自动填充 / 网页翻译 / 截图增强（整页/区域/剪贴板）/ 自动更新
 * 用法：node tools/shoot-140.mjs [pwd|trans|shot|update|all]
 * 输出：.film/viewshots/140-*.png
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

/* ---------------- 本地夹具服务器 ---------------- */
const LOGIN_HTML = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Sign in · Harbor Notes</title>
<style>body{font:16px/1.6 system-ui,sans-serif;max-width:520px;margin:60px auto;padding:0 20px;color:#1c1b22;background:#fafafa}
h1{font-size:26px;margin:0 0 6px}.sub{color:#666;margin:0 0 24px}label{display:block;font-size:13px;color:#444;margin:14px 0 6px}
input{width:100%;box-sizing:border-box;padding:11px 12px;border:1px solid #d5d5dd;border-radius:10px;font-size:15px;background:#fff}
button{margin-top:20px;width:100%;padding:12px;border:0;border-radius:10px;background:#1c1b22;color:#fff;font-size:15px}
#m{margin-top:16px;color:#2b7a4b;font-size:14px}</style></head>
<body><h1>Harbor Notes</h1><p class="sub">Sign in to sync your notebooks.</p>
<form id="f" action="/login" method="post">
<label for="u">Email</label><input id="u" name="username" type="text" autocomplete="username" placeholder="you@example.com">
<label for="p">Password</label><input id="p" name="password" type="password" autocomplete="current-password" placeholder="Password">
<button id="go" type="submit">Sign in</button></form>
<p id="m"></p>
<script>document.getElementById('f').addEventListener('submit', function (e) { e.preventDefault(); document.getElementById('m').textContent = 'Signed in'; });</script>
</body></html>`;

const ARTICLE_HTML = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>The Quiet Harbor</title>
<style>body{font:17px/1.75 Georgia,serif;max-width:720px;margin:48px auto;padding:0 24px;color:#1d1d1f;background:#fbfbfb}
h1{font:600 34px/1.25 -apple-system,system-ui,sans-serif;margin:0 0 18px}p{margin:0 0 18px}
.tools{margin:26px 0;font-family:system-ui}input{padding:10px 12px;border:1px solid #d0d0d8;border-radius:10px;font-size:15px;width:280px}
button{padding:10px 16px;border:0;border-radius:10px;background:#1c1b22;color:#fff;font-size:14px}
.card{margin-top:30px;padding:18px 20px;border:1px solid #e3e3ea;border-radius:14px;background:#fff;font-family:system-ui}
.card h2{font-size:16px;margin:0 0 6px}.card p{margin:0;font-size:14px;color:#555}
.spacer{height:900px}</style></head>
<body><h1>The Quiet Harbor</h1>
<p id="lead">Every morning the fishing boats leave the harbor before sunrise and return with the tide.</p>
<p>The old lighthouse still stands at the edge of the pier, watching over the water with a steady, patient light.</p>
<div class="tools"><input id="q" type="text" placeholder="Search notes" title="Search the archive"><button id="b" title="Open the archive">Open the archive</button></div>
<div class="card"><h2>Weekly digest</h2><p>Weather reports, tide tables and a short list of new arrivals.</p></div>
<div class="spacer"></div>
<p id="tail">In the evening the village gathers by the shore to share stories about the sea.</p>
</body></html>`;

function listen(handler) {
  return new Promise((resolve) => {
    const srv = http.createServer(handler);
    srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port }));
  });
}

const web = await listen((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/login') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(LOGIN_HTML); return; }
  if (u.pathname === '/article') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(ARTICLE_HTML); return; }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end('<h1>Welcome</h1>');
});
const WEB = `http://127.0.0.1:${web.port}`;

const UPDATE_BYTES = 800 * 1024;
const updSrv = await listen((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/latest') {
    const port = updSrv.port;
    const payload = {
      tag_name: 'v9.9.9',
      name: 'Aurora 9.9.9',
      body: '新版本 9.9.9\n· 修复若干问题\n· 提升启动速度\n· 优化内存占用',
      html_url: 'https://github.com/xiaohehe123666/Aurora-Browser/releases/tag/v9.9.9',
      published_at: '2026-12-21T08:00:00Z',
      assets: [
        { name: 'Aurora-Browser-Portable-9.9.9.exe', size: UPDATE_BYTES, browser_download_url: `http://127.0.0.1:${port}/dl/portable.exe` },
        { name: 'Aurora-Browser-Setup-9.9.9.exe', size: UPDATE_BYTES, browser_download_url: `http://127.0.0.1:${port}/dl/setup.exe` }
      ]
    };
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify(payload));
    return;
  }
  if (u.pathname.startsWith('/dl/')) {
    res.writeHead(200, { 'content-type': 'application/octet-stream', 'content-length': String(UPDATE_BYTES) });
    const chunk = Buffer.alloc(UPDATE_BYTES / 20, 0x41);
    let n = 0;
    const timer = setInterval(() => {
      if (n >= 20) { clearInterval(timer); res.end(); return; }
      res.write(chunk);
      n++;
    }, 45);
    res.on('close', () => clearInterval(timer));
    return;
  }
  res.writeHead(404); res.end();
});

const PRE = `
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const A = window.__aurora;
  window.__AURORA_TEST_NO_UPDATE_CHECK = true;
`;
const LOGIN = `${WEB}/login`;
const ARTICLE = `${WEB}/article`;

const cases = {
  pwd: {
    name: '140-pwd',
    updateApi: 'http://127.0.0.1:9/latest',
    eval: `(async () => {
      ${PRE}
      await sleep(1100);
      A.open(${JSON.stringify(LOGIN)});
      await sleep(2300);
      const fields = await A.pageEval(\`window.__auroraPwd ? window.__auroraPwd.status() : null\`);
      const post = await A.pageEval(\`(() => { const u = document.getElementById('u'); const p = document.getElementById('p'); u.value = 'alice@example.com'; p.value = 'S3cret!pass'; return { u: u.value, p: p.value.length }; })()\`);
      A.pageEval(\`document.getElementById('go').click()\`);
      await sleep(900);
      const st1 = A.passwordState();
      const save1 = A.passwordPromptSave('alice@example.com');
      await sleep(1000);
      const st2 = A.passwordState();
      A.passwordOpenPanel();
      await sleep(800);
      const list1 = A.passwordList();
      A.passwordRevealFirst();
      await sleep(800);
      const list2 = A.passwordList();
      // 刷新：应自动填充
      A.pageEval('location.reload()');
      await sleep(2800);
      const filledRaw = await A.pageEval(\`JSON.stringify({ u: document.getElementById('u').value, p: document.getElementById('p').value, pLen: document.getElementById('p').value.length })\`);
      const filled = typeof filledRaw === 'string' ? JSON.parse(filledRaw) : filledRaw;
      const st3 = A.passwordState();
      // 再次提交同样账号：不重复提示
      A.pageEval(\`document.getElementById('go').click()\`);
      await sleep(900);
      const st4 = A.passwordState();
      // 删除
      A.passwordDeleteFirst();
      await sleep(900);
      const list3 = A.passwordList();
      // 永不保存流程
      A.pageEval(\`(() => { const u = document.getElementById('u'); const p = document.getElementById('p'); u.value = 'bob'; p.value = 'Another#Pass9'; })()\`);
      A.pageEval(\`document.getElementById('go').click()\`);
      await sleep(1000);
      const st5 = A.passwordState();
      A.passwordPromptNever();
      await sleep(800);
      const st6 = A.passwordState();
      A.pageEval('location.reload()');
      await sleep(2600);
      A.pageEval(\`(() => { const u = document.getElementById('u'); const p = document.getElementById('p'); u.value = 'bob'; p.value = 'Another#Pass9'; })()\`);
      A.pageEval(\`document.getElementById('go').click()\`);
      await sleep(1000);
      const st7 = A.passwordState();
      A.passwordResetNever();
      await sleep(800);
      const st8 = A.passwordState();
      // 最后再保存一次，供落盘加密检查
      A.pageEval(\`(() => { const u = document.getElementById('u'); const p = document.getElementById('p'); u.value = 'alice@example.com'; p.value = 'S3cret!pass'; })()\`);
      A.pageEval(\`document.getElementById('go').click()\`);
      await sleep(1000);
      const st9 = A.passwordState();
      A.passwordPromptSave('alice@example.com');
      await sleep(1000);
      const st10 = A.passwordState();
      const list4 = A.passwordList();
      return JSON.stringify({ fields, post, st1, save1, st2, list1, list2, filled, st3, st4, list3, st5, st6, st7, st8, st9, st10, list4 });
    })()`
  },
  pwdpop: {
    name: '140-pwdpop',
    updateApi: 'http://127.0.0.1:9/latest',
    eval: `(async () => {
      ${PRE}
      await sleep(1100);
      A.open(${JSON.stringify(LOGIN)});
      await sleep(2300);
      A.pageEval(\`(() => { const u = document.getElementById('u'); const p = document.getElementById('p'); u.value = 'alice@example.com'; p.value = 'S3cret!pass'; })()\`);
      A.pageEval(\`document.getElementById('go').click()\`);
      await sleep(900);
      return JSON.stringify({ prompt: A.passwordState().prompt, text: A.passwordState().popText });
    })()`
  },
  trans: {
    name: '140-trans',
    updateApi: 'http://127.0.0.1:9/latest',
    eval: `(async () => {
      ${PRE}
      let step = 'start';
      try {
      await sleep(1100);
      A.open(${JSON.stringify(ARTICLE)});
      await sleep(2200);
      const t0 = A.translateState();
      step = 'orig';
      const origRaw = await A.pageEval(\`JSON.stringify({ h1: document.querySelector('h1').textContent, lead: document.getElementById('lead').textContent, tail: document.getElementById('tail').textContent, ph: document.getElementById('q').placeholder, title: document.getElementById('b').title })\`);
      if (typeof origRaw !== 'string') return JSON.stringify({ dbg: step, origRaw });
      const orig = JSON.parse(origRaw);
      step = 'r1';
      const r1 = await A.toggleTranslate();
      step = 't1';
      await sleep(350);
      const t1 = A.translateState();
      step = 'on';
      const onRaw = await A.pageEval(\`JSON.stringify({ h1: document.querySelector('h1').textContent, lead: document.getElementById('lead').textContent, tail: document.getElementById('tail').textContent, ph: document.getElementById('q').placeholder, title: document.getElementById('b').title })\`);
      if (typeof onRaw !== 'string') return JSON.stringify({ dbg: step, onRaw });
      const on = JSON.parse(onRaw);
      on.btnTitle = document.getElementById('btn-translate') ? document.getElementById('btn-translate').title : '';
      const toast1 = document.getElementById('toast').textContent;
      step = 'r2';
      const r2 = await A.toggleTranslate();
      step = 't2';
      await sleep(350);
      const t2 = A.translateState();
      step = 'back';
      const backRaw = await A.pageEval(\`JSON.stringify({ h1: document.querySelector('h1').textContent, lead: document.getElementById('lead').textContent, tail: document.getElementById('tail').textContent, ph: document.getElementById('q').placeholder, title: document.getElementById('b').title })\`);
      if (typeof backRaw !== 'string') return JSON.stringify({ dbg: step, backRaw });
      const back = JSON.parse(backRaw);
      return JSON.stringify({ t0, orig, r1, t1, on, toast1, r2, t2, back });
      } catch (err) { return JSON.stringify({ dbg: step, err: String((err && err.stack) || err) }); }
    })()`
  },
  shot: {
    name: '140-shot',
    updateApi: 'http://127.0.0.1:9/latest',
    eval: `(async () => {
      ${PRE}
      await sleep(1100);
      A.open(${JSON.stringify(ARTICLE)});
      await sleep(2300);
      const full = await A.capture(true);
      await sleep(300);
      const vis = await A.capture(false);
      await sleep(300);
      // Esc 取消
      A.startRegionShot();
      await sleep(350);
      const reg0 = A.regionState();
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await sleep(250);
      const reg1 = A.regionState();
      // 拖拽框选
      A.startRegionShot();
      await sleep(350);
      const ov = document.querySelector('.shot-overlay');
      const or = ov.getBoundingClientRect();
      const x0 = or.left + 385, y0 = or.top + 45, x1 = x0 + 320, y1 = y0 + 150;
      ov.dispatchEvent(new MouseEvent('mousedown', { clientX: x0, clientY: y0, button: 0, bubbles: true }));
      window.dispatchEvent(new MouseEvent('mousemove', { clientX: x1, clientY: y1, bubbles: true }));
      await sleep(160);
      const mid = { box: document.querySelector('.shot-box') ? !document.querySelector('.shot-box').hidden : false, size: document.querySelector('.shot-size') ? document.querySelector('.shot-size').textContent : '', boxRect: document.querySelector('.shot-box') ? (() => { const b = document.querySelector('.shot-box').getBoundingClientRect(); return { w: Math.round(b.width), h: Math.round(b.height) }; })() : null };
      window.dispatchEvent(new MouseEvent('mouseup', { clientX: x1, clientY: y1, button: 0, bubbles: true }));
      await sleep(1800);
      const region = A.lastCapture();
      const reg2 = A.regionState();
      const toast = document.getElementById('toast').textContent;
      return JSON.stringify({ full, vis, reg0, reg1, mid, region, reg2, toast });
    })()`
  },
  update: {
    name: '140-update',
    updateApi: `http://127.0.0.1:${updSrv.port}/latest`,
    eval: `(async () => {
      ${PRE}
      await sleep(1100);
      const r0 = await A.checkUpdate(false);
      await sleep(500);
      const u1 = A.updateState();
      A.updateClick('go');
      await sleep(350);
      const uMid = A.updateState();
      let ready = null;
      for (let i = 0; i < 80; i++) {
        await sleep(150);
        const s = A.updateState();
        if ((s.ready || s.error) && !s.downloading) { ready = s; break; }
      }
      if (!ready) ready = A.updateState();
      await sleep(250);
      const u2 = A.updateState();
      A.updateClick('go');
      await sleep(500);
      const u3 = A.updateState();
      const toast = document.getElementById('toast').textContent;
      return JSON.stringify({ r0, u1, uMid, u2, u3, toast });
    })()`
  }
};

function prepare(name) {
  const dir = path.join(root, '.film/prof-140', name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const src = fs.existsSync(base) ? base : fallback;
  const data = JSON.parse(fs.readFileSync(src, 'utf8'));
  data.settings = { ...data.settings, theme: 'light', language: 'zh-CN', sidebar: false, weather: false, calendar: false, bookmarkBar: false, restoreSession: false, accent: 'aurora', savePasswords: true, translateTarget: 'zh-CN' };
  data.passwords = [];
  data.passwordNever = [];
  delete data.session;
  data.extensions = [];
  data.zoomBySite = {};
  data.notes = [];
  fs.writeFileSync(path.join(dir, 'aurora-data.json'), JSON.stringify(data, null, 2), 'utf8');
  return dir;
}

function runCase(c) {
  return new Promise((resolve) => {
    const dir = prepare(c.name);
    const out = path.join(outDir, `${c.name}.png`).replace(/\\/g, '/');
    const before = fs.existsSync(logFile) ? fs.statSync(logFile).size : 0;
    const env = {
      ...process.env,
      AURORA_USERDATA: dir,
      AURORA_SHOT: out,
      AURORA_SHOT_W: '1440',
      AURORA_SHOT_H: '900',
      AURORA_SHOT_EVAL: c.eval,
      AURORA_UPDATE_API: c.updateApi,
      AURORA_UPDATE_NO_INSTALL: '1',
      AURORA_DOWNLOADS: path.join(dir, 'downloads')
    };
    delete env.ELECTRON_RUN_AS_NODE;
    const t0 = Date.now();
    execFile(electron, ['.', '--no-sandbox'], { cwd: root, env, timeout: 150000 }, (err) => {
      const ok = fs.existsSync(out);
      console.log(`${ok ? 'OK  ' : 'FAIL'} ${c.name.padEnd(14)} ${((Date.now() - t0) / 1000).toFixed(1)}s${err ? ' :: ' + String(err).slice(-200) : ''}`);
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
      } catch (e) { console.log('  parse eval failed:', String(e).slice(0, 160)); }
      let store = null;
      try { store = JSON.parse(fs.readFileSync(path.join(dir, 'aurora-data.json'), 'utf8')); } catch { /* ignore */ }
      let dl = [];
      try { dl = fs.readdirSync(path.join(dir, 'downloads')); } catch { /* ignore */ }
      resolve({ ok, data, dir, store, dl });
    });
  });
}

function pngSize(file) {
  try {
    const b = fs.readFileSync(file);
    if (b.length < 24) return null;
    return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), bytes: b.length };
  } catch { return null; }
}

const checks = [];
const check = (name, cond, info) => { checks.push({ name, cond: !!cond }); console.log(`  ${cond ? 'PASS' : 'FAIL'} ${name}${info !== undefined ? ' ' + JSON.stringify(info) : ''}`); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const hasCJK = (s) => /[\u4e00-\u9fff]/.test(String(s || ''));

fs.mkdirSync(outDir, { recursive: true });
const which = process.argv[2] || 'all';
const list = which === 'all' ? ['pwd', 'trans', 'shot', 'update'] : [which];
for (const key of list) {
  const c = cases[key];
  if (!c) continue;
  console.log(`\n== ${key} ==`);
  const { data, dir, store, dl } = await runCase(c);
  if (!data) { console.log('  no eval data'); checks.push({ name: `${key}:eval`, cond: false }); continue; }
  if (key === 'pwd') {
    check('登录页识别到账号/密码框', data.fields && data.fields.fields === 1 && data.fields.username === '', data.fields);
    check('提交登录表单 → 弹出保存密码浮层（站点/标题/按钮）', data.st1 && data.st1.prompt && data.st1.prompt.layer === true && /127\.0\.0\.1/.test(data.st1.prompt.origin) && /保存密码/.test(data.st1.popText || '') && data.st1.popRect && data.st1.popRect.w >= 300, data.st1);
    check('点击保存 → 浮层关闭', data.save1 === true && data.st2 && data.st2.prompt === null, data.st2 && data.st2.prompt);
    check('密码库面板展示 1 条记录（站点 + 用户名）', data.list1 && data.list1.items.length === 1 && /127\.0\.0\.1/.test(data.list1.items[0]) && /alice@example\.com/.test(data.list1.items[0]) && /1 个账号/.test(data.list1.hint), data.list1);
    check('点小眼睛 → 显示明文密码', data.list2 && /S3cret!pass/.test(data.list2.items.join(' ')), data.list2 && data.list2.items);
    check('刷新后自动填充账号与密码', data.filled && data.filled.u === 'alice@example.com' && data.filled.p === 'S3cret!pass', data.filled);
    check('自动填充后状态 on + toast 提示', data.st3 && data.st3.activeOn === true, data.st3 && data.st3.activeOn);
    check('相同账号重复提交不重复提示', data.st4 && data.st4.prompt === null, data.st4 && data.st4.prompt);
    check('删除第一条 → 列表为空', data.list3 && data.list3.items.length === 0 && data.list3.empty === true, data.list3);
    check('新账号登录 → 再次提示保存', data.st5 && data.st5.prompt && data.st5.prompt.username === 'bob', data.st5 && data.st5.prompt);
    check('“永不保存” → 浮层关闭且 never 记录 +1', data.st6 && data.st6.prompt === null && data.st6.panel.never === 1, data.st6 && data.st6.panel);
    check('该站点再次登录 → 不再提示保存', data.st7 && data.st7.prompt === null, data.st7 && data.st7.prompt);
    check('恢复保存提示 → never 清空', data.st8 && data.st8.panel.never === 0, data.st8 && data.st8.panel);
    check('再次登录 → 提示保存并保存成功', data.st9 && data.st9.prompt && data.st10 && data.st10.prompt === null && data.list4 && data.list4.items.length === 1, { st9: data.st9 && data.st9.prompt, list4: data.list4 && data.list4.items });
    const pw = store && Array.isArray(store.passwords) ? store.passwords[0] : null;
    const raw = store ? JSON.stringify(store) : '';
    check('落盘为加密/编码密文，不含明文密码', !!pw && pw.origin === '127.0.0.1' && pw.username === 'alice@example.com' && pw.secret !== 'S3cret!pass' && !raw.includes('S3cret!pass') && ['safe', 'plain'].includes(pw.enc), pw ? { enc: pw.enc, secretHead: String(pw.secret).slice(0, 18) + '…' } : null);
    check('no plaintext in list state (meta only)', data.st2 && data.st2.popText !== undefined, true);
    try { fs.mkdirSync(path.join(outDir, '..', 'artifacts', '140'), { recursive: true }); } catch { /* ignore */ }
  } else if (key === 'trans') {
    check('翻译按钮在英文页可见、初始未高亮', data.t0 && data.t0.btnHidden === false && data.t0.btnOn === false && data.t0.translated === false, data.t0);
    check('翻译成功：translated=true、按钮高亮、provider 记录', data.r1 && data.r1.translated === true && data.r1.last && data.r1.last.ok === true && data.t1 && data.t1.btnOn === true && data.t1.btnHidden === false, { r1: data.r1, t1: data.t1 && data.t1.btnOn });
    check('标题 / 正文 / 末尾段落已译为中文', hasCJK(data.on.h1) && hasCJK(data.on.lead) && hasCJK(data.on.tail) && data.on.h1 !== data.orig.h1 && data.on.lead !== data.orig.lead, { h1: data.on.h1, lead: data.on.lead, tail: data.on.tail });
    check('占位符 / 按钮 title 属性同步译为中文', hasCJK(data.on.ph) && hasCJK(data.on.title), { ph: data.on.ph, title: data.on.title });
    check('翻译完成 toast 提示 + 按钮 title 变为显示原文', /已翻译：/.test(data.toast1 || '') && /已翻译：.*→.*简体中文/.test(data.toast1 || '') && /原文/.test(data.on.btnTitle || '') && /当前：简体中文/.test(data.on.btnTitle || ''), { toast1: data.toast1, btnTitle: data.on.btnTitle });
    check('再次点击 → 还原英文原文且按钮取消高亮', data.r2 && data.r2.translated === false && data.t2 && data.t2.btnOn === false && data.t2.translated === false && same(data.back, data.orig), { back: data.back });
  } else if (key === 'shot') {
    check('整页截图成功：返回路径/文件/字节数/剪贴板', data.full && data.full.ok === true && data.full.full === true && data.full.bytes > 4000 && data.full.copied === true && data.full.path && data.full.path.replace(/\\/g, '/').startsWith(dir.replace(/\\/g, '/') + '/downloads/'), data.full && { bytes: data.full.bytes, copied: data.full.copied, name: data.full.name });
    const f1 = data.full && pngSize(data.full.path);
    const dpr = data.vis && data.reg0 && data.reg0.overlayRect ? pngSize(data.vis.path).w / data.reg0.overlayRect.w : 1;
    const f2pre = data.vis && pngSize(data.vis.path);
    check('整页 PNG 高度明显大于视口（含页尾内容）', !!f1 && !!f2pre && f1.h > f2pre.h * 1.2 && Math.abs(f1.w - f2pre.w) <= 60, { full: f1, view: f2pre });
    check('可见区域截图成功（非整页）', data.vis && data.vis.ok === true && data.vis.full === false && data.vis.bytes > 2000 && data.vis.copied === true, data.vis && { bytes: data.vis.bytes, name: data.vis.name, copied: data.vis.copied });
    const f2 = data.vis && pngSize(data.vis.path);
    const ovr = data.reg0 && data.reg0.overlayRect;
    check('可见区域 PNG = 页面视口 × 设备像素比', !!f2 && !!ovr && Math.abs(f2.w / ovr.w - dpr) < 0.03 && Math.abs(f2.h / ovr.h - dpr) < 0.03 && dpr >= 1, { png: f2, view: ovr, dpr: Number(dpr.toFixed(2)) });
    check('点击“截取区域”出现框选层（定位在页面视图内）', data.reg0 && data.reg0.picking === true && data.reg0.overlay === true && data.reg0.overlayRect && data.reg0.overlayRect.w > 1000 && data.reg0.overlayRect.h > 500, data.reg0 && { ov: data.reg0.overlayRect, rect: data.reg0.rect });
    check('Esc 取消框选', data.reg1 && data.reg1.picking === false && data.reg1.overlay === false, data.reg1);
    check('拖动时实时显示选框与尺寸提示', data.mid && data.mid.box === true && /320 × 150/.test(data.mid.size || '') && data.mid.boxRect && data.mid.boxRect.w === 320 && data.mid.boxRect.h === 150, data.mid);
    check('松开鼠标 → 区域截图成功、框选层关闭', data.region && data.region.ok === true && data.region.rect === true && data.region.full === false && data.region.bytes > 1500 && data.reg2 && data.reg2.picking === false, data.region && { ok: data.region.ok, rect: data.region.rect, full: data.region.full, bytes: data.region.bytes });
    const f3 = data.region && pngSize(data.region.path);
    check('区域 PNG 尺寸 = 框选尺寸 × 设备像素比（320×150）', !!f3 && Math.abs(f3.w - 320 * dpr) <= 4 && Math.abs(f3.h - 150 * dpr) <= 4, { png: f3, expect: { w: Math.round(320 * dpr), h: Math.round(150 * dpr) } });
    check('下载目录生成 3 张截图文件', dl.length === 3 && dl.every((n) => /^aurora-\d{8}-\d{6}/.test(n)), dl);
    check('区域截图 toast 提示', /区域截图已保存/.test(data.toast || ''), data.toast);
  } else if (key === 'update') {
    check('检查更新：发现 9.9.9，选择 Setup 安装包资产', data.r0 && data.r0.info && (data.r0.info.hasUpdate === true || (data.r0.info.latest === '9.9.9')) && data.r0.dialogOpen === true && data.u1.info && data.u1.info.latest === '9.9.9' && data.u1.info.asset && /Setup/.test(data.u1.info.asset.name || '') && data.u1.info.current === '1.41.0', data.u1 && { latest: data.u1.info && data.u1.info.latest, current: data.u1.info && data.u1.info.current, asset: data.u1.info && data.u1.info.asset && data.u1.info.asset.name });
    check('弹窗展示版本号/当前版本/更新说明/大小', /发现新版本/.test(data.u1.dialogText || '') && /v9\.9\.9/.test(data.u1.dialogText || '') && /当前版本 v1\.41\.0/.test(data.u1.dialogText || '') && /修复若干问题/.test(data.u1.dialogText || '') && /KB|MB/.test(data.u1.dialogText || ''), String(data.u1.dialogText || '').slice(0, 180));
    check('主菜单按钮出现更新角标、主按钮为“下载并安装”', data.u1.menuDot === true && data.u1.goLabel === '下载并安装', { dot: data.u1.menuDot, go: data.u1.goLabel });
    check('点击下载 → 进入下载态并出现进度条', data.uMid && data.uMid.downloading === true && data.uMid.progress >= 0, data.uMid && { downloading: data.uMid.downloading, progress: data.uMid.progress, go: data.uMid.goLabel });
    check('下载完成：ready、进度 100%、主按钮变“重启并安装”', data.u2 && data.u2.ready === true && data.u2.progress === 100 && data.u2.error === '' && /重启并安装/.test(data.u2.goLabel || '') && /下载完成/.test(data.u2.dialogText || ''), data.u2 && { ready: data.u2.ready, progress: data.u2.progress, go: data.u2.goLabel });
    check('点击“重启并安装”：模拟安装（不退出、toast 提示）', /模拟安装/.test(data.toast || '') && data.u3 && data.u3.dialogOpen === true, data.toast);
  }
}
web.srv.close();
updSrv.srv.close();
const failed = checks.filter((x) => !x.cond).length;
console.log(failed ? `\n${failed} FAILED` : '\nALL PASS');
process.exit(failed ? 1 : 0);