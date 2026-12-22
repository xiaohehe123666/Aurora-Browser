/**
 * 1.41.0 回归：翻译系统多语言切换（目标语言浮层 / 已译页面重译 / 自动反向 / 标题翻译 / 缓存 / 菜单入口）
 * 用法：node tools/shoot-141.mjs [lang|ja|all]
 * 输出：.film/viewshots/141-lang.png / 141-ja.png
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

const ARTICLE_HTML = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>The Quiet Harbor</title>
<style>body{font:17px/1.75 Georgia,serif;max-width:720px;margin:48px auto;padding:0 24px;color:#1d1d1f;background:#fbfbfb}
h1{font:600 34px/1.25 -apple-system,system-ui,sans-serif;margin:0 0 18px}p{margin:0 0 18px}
.tools{margin:26px 0;font-family:system-ui}input{padding:10px 12px;border:1px solid #d0d0d8;border-radius:10px;font-size:15px;width:280px}
button{padding:10px 16px;border:0;border-radius:10px;background:#1c1b22;color:#fff;font-size:14px}
.card{margin-top:30px;padding:18px 20px;border:1px solid #e3e3ea;border-radius:14px;background:#fff;font-family:system-ui}
.card h2{font-size:16px;margin:0 0 6px}.card p{margin:0;font-size:14px;color:#555}</style></head>
<body><h1>The Quiet Harbor</h1>
<p id="lead">Every morning the fishing boats leave the harbor before sunrise and return with the tide.</p>
<p>The old lighthouse still stands at the edge of the pier, watching over the water with a steady, patient light.</p>
<div class="tools"><input id="q" type="text" placeholder="Search notes" title="Search the archive"><button id="b" title="Open the archive">Open the archive</button></div>
<div class="card"><h2>Weekly digest</h2><p>Weather reports, tide tables and a short list of new arrivals.</p></div>
<p id="tail">In the evening the village gathers by the shore to share stories about the sea.</p>
</body></html>`;

const JP_HTML = `<!doctype html><html lang="ja"><head><meta charset="utf-8"><title>静かな港</title>
<style>body{font:17px/1.9 "Hiragino Sans","Yu Gothic",system-ui,sans-serif;max-width:720px;margin:48px auto;padding:0 24px;color:#1d1d1f;background:#fbfbfb}
h1{font-size:32px;margin:0 0 18px}p{margin:0 0 18px}
.tools{margin:26px 0}input{padding:10px 12px;border:1px solid #d0d0d8;border-radius:10px;font-size:15px;width:280px}
button{padding:10px 16px;border:0;border-radius:10px;background:#1c1b22;color:#fff;font-size:14px}</style></head>
<body><h1>静かな港</h1>
<p id="lead">毎朝、漁船は日の出前に港を出て、潮とともに戻ってきます。</p>
<p>古い灯台は今も桟橋の端に立って、静かな光で海を見守っています。</p>
<div class="tools"><input id="q" type="text" placeholder="メモを検索" title="資料を検索"><button id="b" title="資料を開く">資料を開く</button></div>
<p id="tail">夕暮れになると、村の人々は浜辺に集まり、海の物語を語り合います。</p>
</body></html>`;

function listen(handler) {
  return new Promise((resolve) => {
    const srv = http.createServer(handler);
    srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port }));
  });
}

const web = await listen((req, res) => {
  const u = new URL(req.url, 'http://x');
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  if (u.pathname === '/jp') { res.end(JP_HTML); return; }
  res.end(u.pathname === '/article' ? ARTICLE_HTML : '<h1>Welcome</h1>');
});
const WEB = `http://127.0.0.1:${web.port}`;
const ARTICLE = `${WEB}/article`;
const JP = `${WEB}/jp`;

const PRE = `
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const A = window.__aurora;
  const $ = (id) => document.getElementById(id);
  const toast = () => ($('toast') ? $('toast').textContent : '');
  const CAP = 'JSON.stringify({ h1: document.querySelector("h1").textContent, lead: document.getElementById("lead").textContent, tail: document.getElementById("tail").textContent, ph: document.getElementById("q").placeholder, title: document.getElementById("b").title, docTitle: document.title })';
  const cap = async () => JSON.parse(await A.pageEval(CAP));
  const waitTrans = async (target, prev, n = 90) => {
    for (let i = 0; i < n; i++) {
      await sleep(160);
      const s = A.translateState();
      if (!s.busy && s.translated && s.last && s.last.target === target && s.last !== prev) return s;
    }
    return A.translateState();
  };
  window.__AURORA_TEST_NO_UPDATE_CHECK = true;
`;

const cases = {
  lang: {
    name: '141-lang',
    target: 'zh-CN',
    updateApi: 'http://127.0.0.1:9/latest',
    eval: `(async () => {
      ${PRE}
      let step = 'start';
      try {
        await sleep(1100);
        A.open(${JSON.stringify(ARTICLE)});
        await sleep(2400);
        const st0 = A.translateState();
        const langs = A.translateLanguages();
        const orig = await cap();
        step = 'cn';
        const r1 = await A.toggleTranslate();
        await sleep(350);
        const st1 = A.translateState();
        const cn = await cap();
        const toast1 = toast();
        step = 'pop1';
        $('btn-translate-more').click();
        await sleep(220);
        const pop1 = A.translatePopState();
        const clickedJa = A.translatePopClick('ja');
        const lastBeforeJa = st1.last;
        const st2 = await waitTrans('ja', lastBeforeJa);
        await sleep(250);
        const ja = await cap();
        const toast2 = toast();
        const popAfterJa = A.translatePopState();
        step = 'tw';
        $('btn-translate-more').click();
        await sleep(200);
        const pop2 = A.translatePopState();
        A.translatePopClick('zh-TW');
        const st3 = await waitTrans('zh-TW', st2.last);
        await sleep(250);
        const tw = await cap();
        const toast3 = toast();
        step = 'back-cn';
        $('btn-translate-more').click();
        await sleep(200);
        A.translatePopClick('zh-CN');
        const st4 = await waitTrans('zh-CN', st3.last);
        await sleep(250);
        const cn2 = await cap();
        const toast4 = toast();
        step = 'esc';
        const popOpenA = A.openTranslatePopover();
        await sleep(180);
        const popEsc0 = A.translatePopState();
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        await sleep(140);
        const popEsc1 = A.translatePopState();
        step = 'ctx';
        $('btn-translate').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
        await sleep(200);
        const popCtx = A.translatePopState();
        A.translatePopClick('zh-CN');
        await sleep(450);
        const stSame = A.translateState();
        const toastSame = toast();
        const popSame = A.translatePopState();
        step = 'pagemenu';
        $('btn-pagemenu').click();
        await sleep(220);
        const paItems1 = [...document.querySelectorAll('.menu-pop .ctx-item')].map((x) => x.textContent.trim());
        const paLangRow = [...document.querySelectorAll('.menu-pop .ctx-item')].find((x) => x.textContent.includes('翻译语言'));
        if (paLangRow) paLangRow.click();
        await sleep(250);
        const popFromPa = A.translatePopState();
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        await sleep(160);
        const afterEscPa = A.translatePopState();
        step = 'mainmenu';
        $('btn-menu').click();
        await sleep(240);
        const mm = document.querySelector('.app-menu');
        const mmRow = mm ? mm.querySelector('[data-act="translate-lang"]') : null;
        const mmLabel = mmRow ? (mmRow.querySelector('.am-label') || {}).textContent || '' : '';
        if (mmRow) mmRow.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
        await sleep(220);
        const subLabels = [...document.querySelectorAll('.am-sub .am-item .am-label')].map((x) => x.textContent);
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        await sleep(160);
        step = 'restore';
        const r2 = await A.toggleTranslate();
        await sleep(350);
        const st5 = A.translateState();
        const back = await cap();
        const toastBack = toast();
        step = 'pa2';
        $('btn-pagemenu').click();
        await sleep(220);
        const paItems2 = [...document.querySelectorAll('.menu-pop .ctx-item')].map((x) => x.textContent.trim());
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        await sleep(180);
        step = 'final';
        await A.toggleTranslate();
        await sleep(350);
        $('btn-translate-more').click();
        await sleep(260);
        const popFinal = A.translatePopState();
        const stEnd = A.translateState();
        return JSON.stringify({ st0, langs, orig, r1, st1, cn, toast1, pop1, clickedJa, st2, ja, toast2, popAfterJa, pop2, st3, tw, toast3, st4, cn2, toast4, popOpenA, popEsc0, popEsc1, popCtx, stSame, toastSame, popSame, paItems1, popFromPa, afterEscPa, mmLabel, subLabels, r2, st5, back, toastBack, paItems2, popFinal, stEnd });
      } catch (err) { return JSON.stringify({ dbg: step, err: String((err && err.stack) || err) }); }
    })()`
  },
  ja: {
    name: '141-ja',
    target: 'ja',
    updateApi: 'http://127.0.0.1:9/latest',
    eval: `(async () => {
      ${PRE}
      let step = 'start';
      try {
        await sleep(1100);
        A.open(${JSON.stringify(JP)});
        await sleep(2400);
        const st0 = A.translateState();
        const orig = await cap();
        step = 'tr';
        const r1 = await A.toggleTranslate();
        await sleep(350);
        const st1 = A.translateState();
        const en = await cap();
        const toast1 = toast();
        step = 'restore';
        const r2 = await A.toggleTranslate();
        await sleep(350);
        const st2 = A.translateState();
        const back = await cap();
        const r3 = await A.toggleTranslate();
        await sleep(350);
        const stEnd = A.translateState();
        return JSON.stringify({ st0, orig, r1, st1, en, toast1, r2, st2, back, r3, stEnd });
      } catch (err) { return JSON.stringify({ dbg: step, err: String((err && err.stack) || err) }); }
    })()`
  }
};

function prepare(name, target) {
  const dir = path.join(root, '.film/prof-141', name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const src = fs.existsSync(base) ? base : fallback;
  const data = JSON.parse(fs.readFileSync(src, 'utf8'));
  data.settings = { ...data.settings, theme: 'light', language: 'zh-CN', sidebar: false, weather: false, calendar: false, bookmarkBar: false, restoreSession: false, accent: 'aurora', savePasswords: true, translateTarget: target };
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
    const dir = prepare(c.name, c.target);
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
    execFile(electron, ['.', '--no-sandbox'], { cwd: root, env, timeout: 180000 }, (err) => {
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
      resolve({ ok, data, dir, store });
    });
  });
}

const checks = [];
const check = (name, cond, info) => { checks.push({ name, cond: !!cond }); console.log(`  ${cond ? 'PASS' : 'FAIL'} ${name}${info !== undefined ? ' ' + JSON.stringify(info) : ''}`); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const hasCJK = (s) => /[\u4e00-\u9fff]/.test(String(s || ''));
const hasKana = (s) => /[\u3040-\u30ff]/.test(String(s || ''));
const hasLatin = (s) => /[A-Za-z]{3,}/.test(String(s || ''));

fs.mkdirSync(outDir, { recursive: true });
const which = process.argv[2] || 'all';
const list = which === 'all' ? ['lang', 'ja'] : [which];
for (const key of list) {
  const c = cases[key];
  if (!c) continue;
  console.log(`\n== ${key} ==`);
  const { data, store } = await runCase(c);
  if (!data) { console.log('  no eval data'); checks.push({ name: `${key}:eval`, cond: false }); continue; }
  if (data.dbg) { console.log('  eval error:', data.dbg, data.err); checks.push({ name: `${key}:eval`, cond: false }); continue; }
  const toastStep = data.toast1 || data.toast2 || data.toast3 || data.toast4 || '';
  if (key === 'lang') {
    check('初始状态：翻译按钮可见、箭头按钮可见且标题含当前语言', data.st0 && data.st0.btnHidden === false && data.st0.moreHidden === false && data.st0.target === 'zh-CN' && /简体中文/.test(data.st0.moreTitle || '') && /简体中文/.test(data.st0.btnTitle || ''), { st0: data.st0 });
    check('语言列表 16 种且包含常用语种', Array.isArray(data.langs) && data.langs.length === 16 && ['zh-CN', 'zh-TW', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'ru'].every((x) => data.langs.includes(x)), data.langs);
    check('默认译为简体中文：正文/占位符/标题属性/页面标题全部为中文', data.r1 && data.r1.translated === true && data.r1.last.ok === true && data.r1.last.target === 'zh-CN' && data.r1.last.src === 'en' && hasCJK(data.cn.h1) && hasCJK(data.cn.lead) && hasCJK(data.cn.ph) && hasCJK(data.cn.title) && hasCJK(data.cn.docTitle) && data.cn.docTitle !== data.orig.docTitle && data.cn.h1 !== data.orig.h1, { last: data.r1 && data.r1.last, docTitle: data.cn && data.cn.docTitle });
    check('toast 提示语种方向与数量 + 按钮 title 标注当前语言', /已翻译：English → 简体中文 · \d+ 处/.test(data.toast1 || '') && /显示原文（当前：简体中文）/.test(data.st1.btnTitle || ''), { toast1: data.toast1, btnTitle: data.st1 && data.st1.btnTitle });
    check('点击箭头打开语言浮层：16 项、当前项高亮、位置在窗口内', data.pop1 && data.pop1.open === true && data.pop1.items.length === 16 && data.pop1.items.filter((x) => x.on).length === 1 && data.pop1.items.find((x) => x.on).code === 'zh-CN' && /当前 · 简体中文/.test(data.pop1.cur || '') && data.pop1.rect && data.pop1.rect.x >= 8 && data.pop1.rect.y >= 8 && data.pop1.rect.x + data.pop1.rect.w <= 1440 - 7 && data.pop1.rect.y + data.pop1.rect.h <= 900 - 7, data.pop1 && { cur: data.pop1.cur, rect: data.pop1.rect });
    check('浮层内语言项含中文名称与代码', data.pop1 && data.pop1.items.find((x) => x.code === 'zh-TW').label === '繁體中文' && data.pop1.items.find((x) => x.code === 'ja').label === '日本語', data.pop1 && data.pop1.items.slice(0, 4));
    check('点选 日本語：浮层关闭、已译页面直接重译为日文', data.clickedJa === true && data.popAfterJa && data.popAfterJa.open === false && data.st2.translated === true && data.st2.lang === 'ja' && data.st2.last.ok === true && data.st2.last.target === 'ja' && data.st2.last.reversed === false, { popAfterJa: data.popAfterJa, st2: data.st2 && { lang: data.st2.lang, last: data.st2.last } });
    check('日文译文生效：正文/占位符/标题属性/页面标题出现假名', hasKana(data.ja.h1) && hasKana(data.ja.lead) && hasKana(data.ja.docTitle) && data.ja.lead !== data.cn.lead && data.ja.lead !== data.orig.lead && data.ja.docTitle !== data.orig.docTitle && hasKana(data.ja.title), { lead: data.ja && data.ja.lead, docTitle: data.ja && data.ja.docTitle });
    check('切到日文 toast：English → 日本語 + 按钮 title 当前：日本語', /已翻译：English → 日本語 · \d+ 处/.test(data.toast2 || '') && /显示原文（当前：日本語）/.test(data.st2.btnTitle || ''), { toast2: data.toast2, btnTitle: data.st2 && data.st2.btnTitle });
    check('切到 繁體中文 重译成功且与简中/日文不同', data.st3.translated === true && data.st3.lang === 'zh-TW' && data.st3.last.target === 'zh-TW' && hasCJK(data.tw.lead) && hasCJK(data.tw.docTitle) && data.tw.lead !== data.ja.lead && data.tw.lead !== data.cn.lead && /已翻译：English → 繁體中文/.test(data.toast3 || ''), { last: data.st3 && data.st3.last, toast3: data.toast3 });
    check('切回简体中文：命中缓存（provider=cache）且译文与首次一致', data.st4.translated === true && data.st4.last.target === 'zh-CN' && data.st4.last.provider === 'cache' && same(data.cn2, data.cn) && /已翻译：English → 简体中文/.test(data.toast4 || ''), { last: data.st4 && data.st4.last, toast4: data.toast4 });
    check('Esc 关闭语言浮层', data.popOpenA === true && data.popEsc0 && data.popEsc0.open === true && data.popEsc1 && data.popEsc1.open === false, { popEsc1: data.popEsc1 });
    check('右键翻译按钮打开语言浮层；选当前语言提示“当前已是简体中文”且译文保留', data.popCtx && data.popCtx.open === true && /当前已是简体中文/.test(data.toastSame || '') && data.stSame.translated === true && data.stSame.lang === 'zh-CN' && data.popSame && data.popSame.open === false, { toastSame: data.toastSame });
    check('页面操作菜单包含“显示原文”与“翻译语言…”入口，点击语言项打开浮层', Array.isArray(data.paItems1) && data.paItems1.some((x) => x.includes('显示原文')) && data.paItems1.some((x) => x.includes('翻译语言…')) && data.popFromPa && data.popFromPa.open === true && data.afterEscPa && data.afterEscPa.open === false, data.paItems1 && data.paItems1.filter((x) => /翻译|原文/.test(x)));
    check('主菜单有“翻译语言 · 简体中文”子菜单，16 种语言且当前项带 ✓', data.mmLabel === '翻译语言 · 简体中文' && Array.isArray(data.subLabels) && data.subLabels.length === 16 && data.subLabels.filter((x) => x.startsWith('✓')).length === 1 && data.subLabels.includes('✓ 简体中文'), { mmLabel: data.mmLabel, sub: data.subLabels && data.subLabels.slice(0, 4) });
    check('点击显示原文：正文/标题/页面标题全部还原', data.r2 && data.r2.translated === false && data.st5.translated === false && data.st5.lang === '' && same(data.back, data.orig) && /已还原为原文/.test(data.toastBack || ''), { back: data.back && data.back.docTitle, toastBack: data.toastBack });
    check('还原后页面操作菜单显示“翻译为简体中文”与“翻译语言…”', Array.isArray(data.paItems2) && data.paItems2.some((x) => x.includes('翻译为简体中文')) && data.paItems2.some((x) => x.includes('翻译语言…')), data.paItems2 && data.paItems2.filter((x) => /翻译/.test(x)));
    check('设置持久化：translateTarget 仍为 zh-CN', store && store.settings && store.settings.translateTarget === 'zh-CN', store && store.settings && store.settings.translateTarget);
    check('结束态：页面已重新译为中文且语言浮层打开（截图用）', data.stEnd && data.stEnd.translated === true && data.popFinal && data.popFinal.open === true, { stEnd: data.stEnd && { translated: data.stEnd.translated, lang: data.stEnd.lang }, pop: data.popFinal && data.popFinal.open });
  } else if (key === 'ja') {
    check('持久化语言加载：目标语言为日本語（箭头与按钮标题同步）', data.st0 && data.st0.target === 'ja' && data.st0.moreHidden === false && /日本語/.test(data.st0.moreTitle || '') && /日本語/.test(data.st0.btnTitle || ''), data.st0);
    check('日文页默认译为日文 → 自动反向译为英文', data.r1 && data.r1.translated === true && data.r1.last && data.r1.last.reversed === true && data.r1.last.target === 'en' && data.r1.last.src === 'ja' && data.st1.lang === 'en', data.r1 && data.r1.last);
    check('英文译文生效：正文/页面标题/占位符为英文，无假名', hasLatin(data.en.h1) && hasLatin(data.en.lead) && hasLatin(data.en.docTitle) && hasLatin(data.en.ph) && !hasKana(data.en.h1) && !hasKana(data.en.lead) && data.en.lead !== data.orig.lead && data.en.docTitle !== data.orig.docTitle, { h1: data.en && data.en.h1, docTitle: data.en && data.en.docTitle, ph: data.en && data.en.ph });
    check('自动反向 toast 说明原因 + 按钮 title 当前：English', /原文已是日本語，已译为English/.test(data.toast1 || '') && /显示原文（当前：English）/.test(data.st1.btnTitle || ''), { toast1: data.toast1, btnTitle: data.st1 && data.st1.btnTitle });
    check('还原日文原文与标题', data.r2 && data.r2.translated === false && data.st2.translated === false && same(data.back, data.orig), data.back && { h1: data.back.h1, docTitle: data.back.docTitle });
    check('结束态：再次翻译为英文（截图用）', data.r3 && data.r3.translated === true && data.stEnd && data.stEnd.lang === 'en', data.stEnd && { translated: data.stEnd.translated, lang: data.stEnd.lang });
  }
}
web.srv.close();
const failed = checks.filter((x) => !x.cond).length;
console.log(failed ? `\n${failed} FAILED` : '\nALL PASS');
process.exit(failed ? 1 : 0);