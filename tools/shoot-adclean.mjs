/**
 * 广告净化（自动识别 + 手动点击移除）回归
 * 用法：node tools/shoot-adclean.mjs [auto|ui|all]
 * 输出：.film/viewshots/adclean-*.png
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = 'C:/qwuu/Aurora';
const electron = path.join(root, 'node_modules/electron/dist/electron.exe');
const outDir = path.join(root, '.film/viewshots');
const logFile = path.join(root, 'runtime.log');
const base = path.join(root, '.dev/ud-mapbase/aurora-data.json');
const fallback = path.join(root, '.dev/profile-dark/aurora-data.json');

const AD = 'file:///C:/qwuu/Aurora/.film/demo/ad-page.html';
const CLEAN = 'file:///C:/qwuu/Aurora/.film/demo/clean-page.html';

const PRE = `
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const A = window.__aurora;
  const st = (sel) => A.pageEval(\`(() => {
    const el = document.querySelector(\${JSON.stringify(sel)});
    if (!el) return 'missing';
    return getComputedStyle(el).display === 'none' ? 'hidden' : 'visible';
  })()\`);
`;

const cases = {
  auto: {
    name: 'adclean-auto',
    eval: `(async () => {
      ${PRE}
      await sleep(1100);
      A.open(${JSON.stringify(AD)});
      await sleep(1900);
      const ad = {
        topAd: await st('#top-ad'),
        google: await st('#google-slot'),
        adContainer: await st('#ad-container'),
        adWrap: await st('#ad-wrap'),
        adInner: await st('#ad-inner'),
        content: await st('#content-box'),
        adArticle: await st('#ad-article'),
        download: await st('#download-box'),
        headerBox: await st('#header-box'),
        article: await st('main > article')
      };
      const pageAd = await A.pageEval(\`(() => ({ hid: document.querySelectorAll('.__aurora_ad_hidden').length, style: !!document.getElementById('__aurora_adclean_style') }))()\`);
      const stAd = A.adCleanState();
      // 再点一次按钮：应提示“没有新广告（已清理 N 处）”
      await A.runAdClean();
      await sleep(250);
      const stAd2 = A.adCleanState();

      A.open(${JSON.stringify(CLEAN)});
      await sleep(1700);
      const clean0 = { target: await st('#target-note'), banner: await st('#banner-card'), article: await st('main > article') };
      const stClean = A.adCleanState();
      // 点工具栏按钮：没识别到广告 → 进入手动点击选择
      document.getElementById('btn-adclean').click();
      await sleep(520);
      const stPick = A.adCleanState();
      const pickUi = await A.pageEval(\`(() => ({ tip: !!document.querySelector('[data-aurora-pick]'), text: [...document.querySelectorAll('[data-aurora-pick]')].map((x) => x.textContent).join(' ') }))()\`);
      // 模拟鼠标移到 #target-note 并点击
      const hit = await A.pageEval(\`(() => {
        const el = document.getElementById('target-note');
        const r = el.getBoundingClientRect();
        const x = r.left + r.width / 2, y = r.top + r.height / 2;
        window.dispatchEvent(new MouseEvent('mousemove', { clientX: x, clientY: y, bubbles: true }));
        window.dispatchEvent(new MouseEvent('click', { clientX: x, clientY: y, bubbles: true, cancelable: true }));
        return { x: Math.round(x), y: Math.round(y), id: (document.elementFromPoint(x, y) || {}).id };
      })()\`);
      await sleep(520);
      const stAfter = A.adCleanState();
      const clean1 = { target: await st('#target-note'), banner: await st('#banner-card'), article: await st('main > article') };
      const stored = await A.pageEval(\`(() => { try { return localStorage.getItem('aurora-adclean-v1') || ''; } catch { return ''; } })()\`);
      // 刷新后应记住手动移除的规则
      await A.pageEval('location.reload()');
      await sleep(1900);
      const clean2 = { target: await st('#target-note'), banner: await st('#banner-card'), article: await st('main > article') };
      const stReload = A.adCleanState();
      return JSON.stringify({ ad, pageAd, stAd, stAd2, clean0, stClean, stPick, pickUi, hit, stAfter, clean1, stored, clean2, stReload });
    })()`
  },
  ui: {
    name: 'adclean-ui',
    eval: `(async () => {
      ${PRE}
      await sleep(1100);
      A.open(${JSON.stringify(CLEAN)});
      await sleep(1700);
      document.getElementById('btn-adclean').click();
      await sleep(600);
      const r = await A.pageEval(\`(() => {
        const el = document.getElementById('banner-card');
        const b = el.getBoundingClientRect();
        const x = b.left + b.width / 2, y = b.top + b.height / 2;
        window.dispatchEvent(new MouseEvent('mousemove', { clientX: x, clientY: y, bubbles: true }));
        return JSON.stringify({ x, y });
      })()\`);
      await sleep(400);
      return JSON.stringify({ pick: A.adCleanState(), r });
    })()`
  }
};

function prepare(name) {
  const dir = path.join(root, '.film/prof-adclean', name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const src = fs.existsSync(base) ? base : fallback;
  const data = JSON.parse(fs.readFileSync(src, 'utf8'));
  data.settings = { ...data.settings, theme: 'light', language: 'zh-CN', sidebar: false, weather: false, calendar: false, bookmarkBar: false, restoreSession: false, accent: 'aurora' };
  delete data.session;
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
    const env = { ...process.env, AURORA_USERDATA: dir, AURORA_SHOT: out, AURORA_SHOT_W: '1440', AURORA_SHOT_H: '900', AURORA_SHOT_EVAL: c.eval };
    delete env.ELECTRON_RUN_AS_NODE;
    const t0 = Date.now();
    execFile(electron, ['.', '--no-sandbox'], { cwd: root, env, timeout: 120000 }, (err) => {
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
      resolve({ ok, data });
    });
  });
}

const checks = [];
const check = (name, cond, info) => { checks.push({ name, cond: !!cond }); console.log(`  ${cond ? 'PASS' : 'FAIL'} ${name} ${info !== undefined ? JSON.stringify(info) : ''}`); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

fs.mkdirSync(outDir, { recursive: true });
const which = process.argv[2] || 'auto';
const list = which === 'all' ? ['auto', 'ui'] : [which];
for (const key of list) {
  const c = cases[key];
  if (!c) continue;
  const { data } = await runCase(c);
  if (!data) { console.log('  no eval data'); continue; }
  if (key === 'auto') {
    check('自动识别并隐藏 4 处广告（横幅/adsbygoogle/#ad-container/.ad-wrapper），正文与疑似词不误伤', same(data.ad, { topAd: 'hidden', google: 'hidden', adContainer: 'hidden', adWrap: 'hidden', adInner: 'visible', content: 'visible', adArticle: 'visible', download: 'visible', headerBox: 'visible', article: 'visible' }), data.ad);
    check('页面内隐藏计数 = 4 且样式表已注入', data.pageAd && data.pageAd.hid === 4 && data.pageAd.style === true, data.pageAd);
    check('自动清理后按钮高亮 on', data.stAd && data.stAd.on === true && data.stAd.btnOn === true && data.stAd.btnHidden === false, data.stAd);
    check('再次点击按钮：提示本页已清理 4 处广告，不进入选择态', data.stAd2 && data.stAd2.picking === false && /已清理 4 处广告/.test(data.stAd2.toast || ''), data.stAd2);
    check('无广告页：不隐藏任何元素、按钮不高亮', same(data.clean0, { target: 'visible', banner: 'visible', article: 'visible' }) && data.stClean && data.stClean.on === false && data.stClean.btnOn === false, { clean0: data.clean0, st: data.stClean });
    check('没识别到广告 → 自动进入手动点击选择（picking=true、按钮高亮、出现圈选层）', data.stPick && data.stPick.picking === true && data.stPick.btnOn === true && data.pickUi && data.pickUi.tip === true && /点击要移除的元素/.test(data.pickUi.text || ''), { stPick: data.stPick, pickUi: data.pickUi });
    check('点击目标元素后：该元素被隐藏、相邻元素与正文保留', same(data.clean1, { target: 'hidden', banner: 'visible', article: 'visible' }), data.clean1);
    check('手动移除完成：退出选择态、按钮高亮、提示已移除', data.stAfter && data.stAfter.picking === false && data.stAfter.on === true && data.stAfter.btnOn === true && /已移除所选元素/.test(data.stAfter.toast || ''), data.stAfter);
    check('手动规则写入本机存储', typeof data.stored === 'string' && data.stored.includes('#target-note'), String(data.stored).slice(0, 120));
    check('刷新后记住手动移除的元素（自动应用规则）并保持高亮', same(data.clean2, { target: 'hidden', banner: 'visible', article: 'visible' }) && data.stReload && data.stReload.on === true, { clean2: data.clean2, st: data.stReload });
  } else {
    check('手动选择态：圈选层存在、按钮高亮', data.pick && data.pick.picking === true && data.pick.btnOn === true, data.pick);
  }
}
const failed = checks.filter((x) => !x.cond).length;
console.log(failed ? `\n${failed} FAILED` : '\nALL PASS');