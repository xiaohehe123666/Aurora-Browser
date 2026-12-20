/**
 * 设置页动效回归（aurora://settings）：
 * 滑动 glider / 弹性开关 / 分段滑动指示块 / 滚动渐入 / 涟漪 / 提示条
 * 输出 .film/viewshots/motion-*.png
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = 'C:/qwuu/Aurora';
const electron = process.env.AURORA_EXE || path.join(root, 'node_modules/electron/dist/electron.exe');
const outDir = path.join(root, '.film/viewshots');
const profRoot = path.join(root, '.film/prof-motion');

function freshProfile(name, settings = {}) {
  const dir = path.join(profRoot, name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const src = [path.join(root, '.dev/ud-mapbase/aurora-data.json'), path.join(root, '.dev/profile-dark/aurora-data.json')]
    .find((p) => fs.existsSync(p));
  const data = JSON.parse(fs.readFileSync(src, 'utf8'));
  data.settings = {
    ...data.settings,
    theme: 'light', language: 'zh-CN', sidebar: false, weather: false, calendar: false,
    bookmarkBar: true, restoreSession: true, accent: 'aurora', ...settings
  };
  delete data.session;
  data.zoomBySite = {};
  data.notes = [];
  fs.writeFileSync(path.join(dir, 'aurora-data.json'), JSON.stringify(data, null, 2), 'utf8');
  return dir;
}

function runEval(profile, evalCode, opts = {}) {
  return new Promise((resolve) => {
    const shot = path.join(outDir, `${opts.shot || 'motion-tmp'}.png`);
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
    execFile(electron, ['.', '--no-sandbox'], { cwd: root, env, timeout: 180000, maxBuffer: 1 << 24 }, (err, _o, stderr) => {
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
          if (/renderer\[3\]|Uncaught|TypeError|ReferenceError|shot failed|SyntaxError/.test(line)) errs.push(line.slice(0, 300));
        }
      } catch { /* ignore */ }
      const ok = fs.existsSync(shot);
      console.log(`${ok && !err ? 'OK  ' : 'FAIL'} ${String(opts.label || 'run').padEnd(18)} ${((Date.now() - t0) / 1000).toFixed(1)}s${err ? ' :: ' + String(stderr).slice(-200) : ''}`);
      if (errs.length) console.log(errs.slice(-5).map((l) => '     ' + l).join('\n'));
      resolve({ result, errs, ok });
    });
  });
}

fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(profRoot, { recursive: true });

let failed = 0;
function check(label, cond, extra) {
  if (!cond) failed += 1;
  console.log(`  ${cond ? 'PASS' : 'FAIL'} ${label}${extra !== undefined ? '  ' + JSON.stringify(extra) : ''}`);
}

const COLLECT = `(() => {
  const R = (el) => { const b = el.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; };
  const g = document.querySelector('#side .nav-glider');
  const act = document.querySelector('.nav-item.active');
  const segs = [...document.querySelectorAll('.dwn-seg')].map((s) => {
    const a = s.querySelector('.dwn-seg-btn.on');
    const ind = s.querySelector('.dwn-seg-ind');
    const ab = a ? a.getBoundingClientRect() : null;
    const ib = ind ? ind.getBoundingClientRect() : null;
    return {
      id: s.id, glide: !!ind,
      active: a ? a.textContent.trim() : '',
      dx: ab && ib ? Math.round(ab.x - ib.x) : 999,
      dr: ab && ib ? Math.round((ib.x + ib.width) - (ab.x + ab.width)) : 999,
      grid: a ? { ax: Math.round(a.offsetLeft), aw: Math.round(a.offsetWidth), sw: Math.round(s.offsetWidth) } : null
    };
  });
  const knob = document.querySelector('.dwn-knob');
  const swThumb = knob ? getComputedStyle(knob.querySelector('b')) : null;
  const secs = [...document.querySelectorAll('.sec')];
  const rootCs = getComputedStyle(document.documentElement);
  return JSON.stringify({
    theme: document.documentElement.dataset.theme,
    revealReady: document.body.classList.contains('reveal-ready'),
    secs: secs.length, secsIn: secs.filter((s) => s.classList.contains('in')).length,
    sec0: secs[0] ? secs[0].className : '',
    glider: g ? { r: R(g), y: g.style.getPropertyValue('--ng-y'), o: g.style.getPropertyValue('--ng-o'), h: g.style.height } : null,
    activeItem: act ? { sec: act.dataset.sec, r: R(act) } : null,
    hasGlide: document.getElementById('side').classList.contains('has-glide'),
    segs,
    swT: swThumb ? swThumb.transition : null,
    thumbT: swThumb ? swThumb.transition : null,
    knob: !!knob,
    spring: rootCs.getPropertyValue('--spring').trim()
  });
})()`;

/* ---------- 1. 浅色：初始状态 + 交互 ---------- */
{
  const profile = freshProfile('light');
  const { result: r } = await runEval(profile, `(async () => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const A = window.__aurora;
    const pe = async (code) => {
      const r = await A.settingsEval(code);
      if (typeof r === 'string') { try { return JSON.parse(r); } catch { return r; } }
      return r;
    };
    A.openSettingsTab();
    await sleep(1800);
    const init = await pe(${JSON.stringify(COLLECT)});

    await pe("(() => { document.querySelector('#p-cal-view .dwn-seg-btn[data-key=\\"week\\"]').click(); return 1; })()");
    await sleep(700);
    const afterSeg = await pe("(() => { const s = document.getElementById('p-cal-view'); const a = s.querySelector('.dwn-seg-btn.on'); const i = s.querySelector('.dwn-seg-ind'); const ab = a.getBoundingClientRect(); const ib = i.getBoundingClientRect(); return JSON.stringify({ active: a ? a.textContent.trim() : '', key: a ? a.dataset.key : '', dx: Math.round(ab.x - ib.x), dr: Math.round((ib.x + ib.width) - (ab.x + ab.width)) }); })()");

    await pe("(() => { document.querySelector('.dwn-knob[data-for=\\"p-sidebar\\"]').click(); return 1; })()");
    await sleep(600);
    const afterSw = await pe("(() => { const k = document.querySelector('.dwn-knob[data-for=\\"p-sidebar\\"]'); return JSON.stringify({ checked: document.getElementById('p-sidebar').checked, on: k.classList.contains('on'), aria: k.getAttribute('aria-checked') }); })()");

    await pe('(() => { document.getElementById("p-clear").click(); return 1; })()');
    await sleep(150);
    const toastOn = await pe('(() => { const t = document.getElementById("toast"); return JSON.stringify({ hidden: t.hidden, cls: t.className, text: t.textContent }); })()');
    await sleep(2600);
    const toastOff = await pe('(() => { const t = document.getElementById("toast"); return JSON.stringify({ hidden: t.hidden, cls: t.className }); })()');

    await pe('(() => { const q = document.getElementById("q"); q.value = "主题"; q.dispatchEvent(new Event("input")); return 1; })()');
    await sleep(400);
    const search = await pe('(() => JSON.stringify({ state: window.__prefs.searchState(), gliderO: document.querySelector("#side .nav-glider").style.getPropertyValue("--ng-o"), active: window.__prefs.active() }))()');
    await pe('(() => { const q = document.getElementById("q"); q.value = ""; q.dispatchEvent(new Event("input")); return 1; })()');
    await sleep(400);

    await pe('(() => { window.__prefs.go("appearance"); return 1; })()');
    await sleep(1000);
    const afterGo = await pe(${JSON.stringify(COLLECT)});
    await pe('(() => { window.__prefs.go("calendar"); return 1; })()');
    await sleep(1300);
    return JSON.stringify({ init, afterSeg, afterSw, toastOn, toastOff, search, afterGo });
  })()`, { label: 'motion-light', shot: 'motion-light' });

  const d = r;
  console.log('--- light ---');
  if (!d) { check('got result', false); } else {
    const i = d.init;
    check('reveal-ready + 首屏分区已 in', i.revealReady && i.secsIn >= 1 && i.sec0.includes('in'), { secsIn: i.secsIn, sec0: i.sec0, secs: i.secs });
    check('侧栏 glider 对齐激活项', !!i.glider && Math.abs((i.glider.r.y) - i.activeItem.r.y) <= 1 && i.hasGlide, { g: i.glider && i.glider.r, a: i.activeItem && i.activeItem.r });
    check('分段控件 glider 已启用', i.segs.length === 6 && i.segs.every((s) => s.glide && s.dx === 0), i.segs.map((s) => ({ id: s.id, dx: s.dx })));
    check('分段指示块与激活按钮等宽', i.segs.every((s) => s.grid && s.dx === 0 && s.dr === 0));
    check('开关过渡为弹性曲线', i.knob && /0\.5s/.test(i.thumbT || '') && /cubic-bezier/.test(i.thumbT || ''), i.thumbT);
    check('--spring / seg 颜色', i.spring === 'cubic-bezier(0.34, 1.56, 0.64, 1)', i.spring);
    check('点击分段 → 激活项与 glider 移到“周”', d.afterSeg && d.afterSeg.active === '周' && d.afterSeg.key === 'week' && d.afterSeg.dx === 0 && d.afterSeg.dr === 0, d.afterSeg);
    check('切换开关 → checked 且 DawnUI 旋钮翻面', d.afterSw && d.afterSw.checked === true && d.afterSw.on === true && d.afterSw.aria === 'true', d.afterSw);
    check('toast 显示（show 类）', d.toastOn && d.toastOn.hidden === false && /show/.test(d.toastOn.cls), d.toastOn);
    check('toast 自动淡出并隐藏', d.toastOff && d.toastOff.hidden === true, d.toastOff);
    check('搜索时空结果提示正常 + glider 隐藏', d.search && d.search.state.rows > 0 && d.search.gliderO === '0' && d.search.active === '', d.search);
    check('跳转分区后 glider 跟随到 appearance', d.afterGo && d.afterGo.activeItem && d.afterGo.activeItem.sec === 'appearance' && Math.abs(d.afterGo.glider.r.y - d.afterGo.activeItem.r.y) <= 1, { g: d.afterGo && d.afterGo.glider, a: d.afterGo && d.afterGo.activeItem });
    check('滚动后更多分区完成渐入', d.afterGo && d.afterGo.secsIn > i.secsIn, { before: i.secsIn, after: d.afterGo && d.afterGo.secsIn });
  }
}

/* ---------- 2. 暗色：主题切换动画 + 布局截图 ---------- */
{
  const profile = freshProfile('dark', { theme: 'dark', accent: 'aurora' });
  const { result: r } = await runEval(profile, `(async () => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const A = window.__aurora;
    const pe = async (code) => {
      const r = await A.settingsEval(code);
      if (typeof r === 'string') { try { return JSON.parse(r); } catch { return r; } }
      return r;
    };
    A.openSettingsTab('appearance');
    await sleep(2000);
    const info = await pe(${JSON.stringify(COLLECT)});
    await sleep(600);
    return JSON.stringify({ info });
  })()`, { label: 'motion-dark', shot: 'motion-dark' });
  const i = r && r.info;
  console.log('--- dark ---');
  check('暗色主题生效', !!i && i.theme === 'dark', i && i.theme);
  check('暗色下 glider 对齐', !!i && i.glider && Math.abs(i.glider.r.y - i.activeItem.r.y) <= 1 && i.activeItem.sec === 'appearance', i && { g: i.glider, a: i.activeItem });
  check('暗色下分段控件仍正常', !!i && i.segs.every((s) => s.glide && s.dx === 0 && s.dr === 0), i && i.segs.map((s) => s.dx));
}

/* ---------- 3. 浅色主题下“外观”分区截图（含 3 段分段控件 + 色板） ---------- */
{
  const profile = freshProfile('light2');
  const { result: r } = await runEval(profile, `(async () => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const A = window.__aurora;
    const pe = async (code) => { const r = await A.settingsEval(code); if (typeof r === 'string') { try { return JSON.parse(r); } catch { return r; } } return r; };
    A.openSettingsTab('appearance');
    await sleep(2000);
    await pe('(() => { window.__prefs.go("appearance"); return 1; })()');
    await sleep(800);
    await pe('(() => { const b = document.querySelector("#p-theme button.active"); return b ? b.textContent : "none"; })()');
    await sleep(500);
    return JSON.stringify({ ok: true });
  })()`, { label: 'motion-light-appearance', shot: 'motion-light-appearance' });
  check('浅色外观分区截图', !!(r && r.ok));
}

console.log(failed ? `\nFAILED: ${failed}` : '\nALL PASS');
process.exit(failed ? 1 : 0);