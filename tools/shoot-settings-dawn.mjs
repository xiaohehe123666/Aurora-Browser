/**
 * 设置页 DawnUI 化 + 用户自定义头像 回归（1.30.0）
 * 检查：DawnUI 分段控制器 / 翻面开关 / 标签多选 / 潮汐进度 / 角标 / 橡皮搜索，
 * 以及头像选择（nativeImage 裁方缩 256 → PNG Data URL）、恢复默认、多语言、持久化。
 * 输出 .film/viewshots/dawn-*.png
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = 'C:/qwuu/Aurora';
const electron = process.env.AURORA_EXE || path.join(root, 'node_modules/electron/dist/electron.exe');
const outDir = path.join(root, '.film/viewshots');
const profRoot = path.join(root, '.film/prof-dawn');
const avatarSrc = path.join(root, 'assets/mascot/aurora-mascot-avatar.png');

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
    bookmarkBar: true, restoreSession: true, accent: 'aurora', avatarImage: '', ...settings
  };
  delete data.session;
  delete data.account;
  data.zoomBySite = {};
  data.notes = [];
  fs.writeFileSync(path.join(dir, 'aurora-data.json'), JSON.stringify(data, null, 2), 'utf8');
  return dir;
}

function runEval(profile, evalCode, opts = {}) {
  return new Promise((resolve) => {
    const shot = path.join(outDir, `${opts.shot || 'dawn-tmp'}.png`);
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
          if (/renderer\[3\]|Uncaught|TypeError|ReferenceError|shot failed|SyntaxError|prefs console/.test(line)) errs.push(line.slice(0, 400));
        }
      } catch { /* ignore */ }
      const ok = fs.existsSync(shot);
      console.log(`${ok && !err ? 'OK  ' : 'FAIL'} ${String(opts.label || 'run').padEnd(24)} ${((Date.now() - t0) / 1000).toFixed(1)}s${err ? ' :: ' + String(stderr).slice(-200) : ''}`);
      if (errs.length) console.log(errs.slice(-6).map((l) => '     ' + l).join('\n'));
      resolve({ result, errs, ok, shot });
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
  const segs = [...document.querySelectorAll('.dwn-seg')].map((s) => {
    const a = s.querySelector('.dwn-seg-btn.on');
    const ind = s.querySelector('.dwn-seg-ind');
    const ab = a ? a.getBoundingClientRect() : null;
    const ib = ind ? ind.getBoundingClientRect() : null;
    return {
      id: s.id, active: a ? a.dataset.key : '',
      dx: ab && ib ? Math.round(ab.x - ib.x) : 999,
      dr: ab && ib ? Math.round((ib.x + ib.width) - (ab.x + ab.width)) : 999,
      indW: ib ? Math.round(ib.width) : 0, btnW: ab ? Math.round(ab.width) : 0
    };
  });
  const knobs = [...document.querySelectorAll('.dwn-knob')].map((k) => ({
    id: k.dataset.for, on: k.classList.contains('on'), dis: k.disabled, aria: k.getAttribute('aria-checked'), role: k.getAttribute('role')
  }));
  const chips = [...document.querySelectorAll('.checks-dawn .dwn-chip')].map((c) => ({ t: c.textContent.trim(), on: c.classList.contains('on') }));
  const av = document.getElementById('acct-avatar');
  const img = av ? av.querySelector('img') : null;
  const oldSegs = [...document.querySelectorAll('.seg')];
  const oldSw = [...document.querySelectorAll('label.switch')].filter((s) => s.querySelector('input[id]'));
  const oldChecks = document.querySelector('.checks');
  return JSON.stringify({
    theme: document.documentElement.dataset.theme,
    hasDawnUI: !!window.DawnUI,
    dawnCssLoaded: getComputedStyle(document.querySelector('.dwn-knob')).borderRadius !== '0px' || !!document.querySelector('.dwn-seg-ind'),
    segs, knobs, chips,
    tide: !!document.querySelector('#sync-status + .dwn-tide'),
    searchDwn: !!document.getElementById('find') && document.getElementById('find').classList.contains('dwn-search'),
    avTag: av ? av.tagName : '', avHasImg: av ? av.classList.contains('has-img') : false,
    avImg: img ? { src: img.src.slice(0, 22), nw: img.naturalWidth, nh: img.naturalHeight } : null,
    avHasMs: !!(av && av.querySelector('.ms-mark')),
    clearHidden: document.getElementById('acct-avatar-clear') ? document.getElementById('acct-avatar-clear').hidden : null,
    oldSegsHidden: oldSegs.length === 6 && oldSegs.every((s) => s.hidden),
    oldSwHidden: oldSw.length > 0 && oldSw.every((s) => s.hidden),
    oldChecksHidden: !!(oldChecks && oldChecks.hidden),
    spring: getComputedStyle(document.documentElement).getPropertyValue('--spring').trim(),
    panelVar: getComputedStyle(document.querySelector('.dwn-seg-ind')).backgroundColor,
    errors: window.__dawnErrors || []
  });
})()`;

/* ---------- 1. 浅色：DawnUI 组件 + 交互 + 头像更换 + 多语言 ---------- */
{
  const profile = freshProfile('light');
  const { result: r, errs } = await runEval(profile, `(async () => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const A = window.__aurora;
    const pe = async (code) => {
      const r = await A.settingsEval(code);
      if (typeof r === 'string') { try { return JSON.parse(r); } catch { return r; } }
      return r;
    };
    A.openSettingsTab();
    await sleep(2200);
    const init = await pe(${JSON.stringify(COLLECT)});

    // 分段控制器：点“周”
    await pe("(() => { document.querySelector('#p-cal-view .dwn-seg-btn[data-key=\\"week\\"]').click(); return 1; })()");
    await sleep(650);
    const segAfter = await pe("(() => JSON.stringify({ state: window.__prefs.state().calendarView, on: document.querySelector('#p-cal-view .dwn-seg-btn.on').dataset.key, dx: (() => { const s = document.querySelector('#p-cal-view'); const a = s.querySelector('.dwn-seg-btn.on').getBoundingClientRect(); const i = s.querySelector('.dwn-seg-ind').getBoundingClientRect(); return Math.round(a.x - i.x); })() }))()");

    // 翻面开关：点“侧边标签栏”
    await pe("(() => { document.querySelector('.dwn-knob[data-for=\\"p-sidebar\\"]').click(); return 1; })()");
    await sleep(600);
    const knobAfter = await pe("(() => { const k = document.querySelector('.dwn-knob[data-for=\\"p-sidebar\\"]'); const inp = document.getElementById('p-sidebar'); return JSON.stringify({ sidebar: window.__prefs.state().sidebar, native: inp.checked, knobOn: k.classList.contains('on'), aria: k.getAttribute('aria-checked') }); })()");
    await pe("(() => { document.querySelector('.dwn-knob[data-for=\\"p-sidebar\\"]').click(); return 1; })()");
    await sleep(500);

    // 标签多选：取消“Cookie”再勾回
    await pe("(() => { document.querySelectorAll('.checks-dawn .dwn-chip')[1].click(); return 1; })()");
    await sleep(400);
    const chipOff = await pe("(() => JSON.stringify({ cookie: document.getElementById('p-clr-cookies').checked, on: [...document.querySelectorAll('.checks-dawn .dwn-chip')].map((c) => c.classList.contains('on')) }))()");
    await pe("(() => { document.querySelectorAll('.checks-dawn .dwn-chip')[1].click(); return 1; })()");
    await sleep(300);

    // 搜索：角标 + 橡皮搜索
    await pe('(() => { const q = document.getElementById("q"); q.value = "主题"; q.dispatchEvent(new Event("input")); q.focus(); return 1; })()');
    await sleep(600);
    const search = await pe('(() => { const b = document.getElementById("search-count"); const svg = document.querySelector("#find > svg"); return JSON.stringify({ badge: b.classList.contains("dwn-badge"), text: b.textContent, noteHidden: document.getElementById("search-note").hidden, svgT: getComputedStyle(svg).transform }); })()');
    await pe('(() => { const q = document.getElementById("q"); q.value = ""; q.dispatchEvent(new Event("input")); q.blur(); return 1; })()');
    await sleep(400);

    // 头像：选择本地图片（走主进程 nativeImage 裁方 + 256 缩放）
    const pick1 = await pe('window.__prefs.pickAvatar({ path: ' + JSON.stringify(${JSON.stringify(avatarSrc)}) + ' }).then((r) => JSON.stringify({ ok: !!(r && r.ok), len: r && r.dataUrl ? r.dataUrl.length : 0, head: r && r.dataUrl ? r.dataUrl.slice(0, 22) : "" }))');
    await sleep(700);
    const avAfterPick = await pe('(() => { const av = document.getElementById("acct-avatar"); const img = av.querySelector("img"); return JSON.stringify({ custom: window.__prefs.accountState().avatarCustom, hasImg: av.classList.contains("has-img"), nw: img ? img.naturalWidth : 0, nh: img ? img.naturalHeight : 0, srcHead: img ? img.src.slice(0, 22) : "", clearHidden: document.getElementById("acct-avatar-clear").hidden, savedHead: String(window.__prefs.state().avatarImage || "").slice(0, 22), savedLen: String(window.__prefs.state().avatarImage || "").length, avatarDebug: window.__prefs.accountState().avatar }); })()');

    // 恢复默认：回到微软方块图标
    await pe('window.__prefs.clearAvatar().then(() => 1)');
    await sleep(600);
    const avAfterClear = await pe('(() => { const av = document.getElementById("acct-avatar"); return JSON.stringify({ custom: window.__prefs.accountState().avatarCustom, hasImg: av.classList.contains("has-img"), hasMs: !!av.querySelector(".ms-mark"), clearHidden: document.getElementById("acct-avatar-clear").hidden, saved: window.__prefs.state().avatarImage }); })()');

    // 再换一次，用于截图（同时验证重复更换）
    const pick2 = await pe('window.__prefs.pickAvatar({ path: ' + JSON.stringify(${JSON.stringify(avatarSrc)}) + ' }).then((r) => JSON.stringify({ ok: !!(r && r.ok) }))');
    await sleep(700);

    // 多语言：切到英文后 DawnUI 分段 / 多选标签同步翻译，再切回
    await pe('window.__prefs.set({ language: "en" }).then(() => 1)');
    await sleep(600);
    const en = await pe('(() => JSON.stringify({ themeLabels: [...document.querySelectorAll("#p-theme .dwn-seg-btn")].map((b) => b.textContent.trim()), chips: [...document.querySelectorAll(".checks-dawn .dwn-chip")].map((c) => c.textContent.trim()), foot: document.querySelector(".acct-foot-avatar").textContent.trim().slice(0, 36), pick: document.getElementById("acct-avatar-pick").textContent.trim() }))()');
    await pe('window.__prefs.set({ language: "zh-CN" }).then(() => 1)');
    await sleep(600);
    const zh = await pe('(() => JSON.stringify({ themeLabels: [...document.querySelectorAll("#p-theme .dwn-seg-btn")].map((b) => b.textContent.trim()), chips: [...document.querySelectorAll(".checks-dawn .dwn-chip")].map((c) => c.textContent.trim()) }))()');

    await pe('(() => { window.__prefs.go("account"); return 1; })()');
    await sleep(900);
    return JSON.stringify({ init, segAfter, knobAfter, chipOff, search, pick1, avAfterPick, avAfterClear, pick2, en, zh });
  })()`, { label: 'dawn-light-account', shot: 'dawn-light-account' });

  const d = r;
  console.log('--- light ---');
  if (errs.length) console.log(errs.map((l) => '  ERR ' + l).join('\n'));
  if (!d) { check('got result', false); } else {
    const i = d.init;
    check('DawnUI 脚本与样式已加载', i.hasDawnUI && i.dawnCssLoaded && i.spring === 'cubic-bezier(0.34, 1.56, 0.64, 1)', { has: i.hasDawnUI, css: i.dawnCssLoaded, spring: i.spring, blob: i.panelVar });
    check('6 个分段控制器已换成 DawnUI.segmented', i.segs.length === 6 && i.segs.every((s) => ['p-theme', 'p-default-zoom', 'p-nt-type', 'p-wx-unit', 'p-cal-week', 'p-cal-view'].includes(s.id)) && i.oldSegsHidden, i.segs.map((s) => s.id));
    check('分段指示块与激活按钮对齐', i.segs.every((s) => Math.abs(s.dx) <= 1 && Math.abs(s.dr) <= 1 && s.btnW > 0), i.segs.map((s) => ({ id: s.id, dx: s.dx, dr: s.dr })));
    check('静态开关全部换成 DawnUI.knob（原生 label 隐藏）', i.knobs.length >= 37 && i.oldSwHidden && i.knobs.every((k) => k.role === 'switch' && (k.aria === 'true' || k.aria === 'false')), { n: i.knobs.length, hidden: i.oldSwHidden });
    check('清除浏览数据换成 DawnUI.chips 且默认全选', i.chips.length === 3 && i.chips.every((c) => c.on) && i.oldChecksHidden, i.chips);
    check('同步行挂载潮汐进度 + 搜索框橡皮反馈', i.tide && i.searchDwn);
    check('默认头像仍是微软方块（按钮）', i.avTag === 'BUTTON' && i.avHasMs && !i.avHasImg && i.clearHidden === true);
    check('点分段“周”→ 状态保存且指示块跟随', d.segAfter && d.segAfter.state === 'week' && d.segAfter.on === 'week' && Math.abs(d.segAfter.dx) <= 1, d.segAfter);
    check('点翻面开关→ 侧边栏开启、原生 checkbox 与 aria 同步', d.knobAfter && d.knobAfter.sidebar === true && d.knobAfter.native === true && d.knobAfter.knobOn && d.knobAfter.aria === 'true', d.knobAfter);
    check('标签多选取消 Cookie→ 原生 checkbox 同步为 false', d.chipOff && d.chipOff.cookie === false && d.chipOff.on[0] === true && d.chipOff.on[1] === false && d.chipOff.on[2] === true, d.chipOff);
    check('搜索计数是 DawnUI 主题色角标', d.search && d.search.badge && !d.search.noteHidden, d.search);
    check('选择头像 → 256×256 PNG data URL 并保存', d.pick1 && d.pick1.ok && d.pick1.head === 'data:image/png;base64,' && d.avAfterPick && d.avAfterPick.custom && d.avAfterPick.hasImg && d.avAfterPick.nw === 256 && d.avAfterPick.nh === 256 && d.avAfterPick.srcHead === 'data:image/png;base64,' && d.avAfterPick.savedHead === 'data:image/png;base64,' && d.avAfterPick.clearHidden === false && d.avAfterPick.avatarDebug === 'img', { pick: d.pick1, after: d.avAfterPick });
    check('恢复默认头像 → 回到微软方块且保存为空', d.avAfterClear && d.avAfterClear.custom === false && d.avAfterClear.hasImg === false && d.avAfterClear.hasMs === true && d.avAfterClear.clearHidden === true && d.avAfterClear.saved === '', d.avAfterClear);
    check('再次更换头像成功', d.pick2 && d.pick2.ok);
    check('英文界面：DawnUI 分段/多选/按钮文案已翻译', d.en && d.en.themeLabels.includes('System') && !d.en.chips.includes('历史记录') && d.en.chips.includes('History') && d.en.pick === 'Change avatar' && !/点击/.test(d.en.foot), d.en);
    check('切回中文：DawnUI 文案还原', d.zh && d.zh.themeLabels.join(',') === '浅色,深色,系统' && d.zh.chips.join(',') === '历史记录,Cookie,缓存', d.zh);
    // 持久化检查
    const store = JSON.parse(fs.readFileSync(path.join(profile, 'aurora-data.json'), 'utf8'));
    check('头像已写入 aurora-data.json（data:image/png）', String(store.settings.avatarImage || '').startsWith('data:image/png;base64,'), { len: String(store.settings.avatarImage || '').length });
  }
}

/* ---------- 2. 深色：自定义头像 + 外观分段 ---------- */
{
  const profile = freshProfile('dark', { theme: 'dark', accent: 'aurora' });
  // 预置一个已保存的自定义头像（取浅色用例保存下来的那张），验证重启后仍然显示
  const seed = JSON.parse(fs.readFileSync(path.join(profile, 'aurora-data.json'), 'utf8'));
  try {
    const lightStore = JSON.parse(fs.readFileSync(path.join(profRoot, 'light', 'aurora-data.json'), 'utf8'));
    if (lightStore.settings && lightStore.settings.avatarImage) seed.settings.avatarImage = lightStore.settings.avatarImage;
  } catch { /* 浅色用例未产出时忽略 */ }
  fs.writeFileSync(path.join(profile, 'aurora-data.json'), JSON.stringify(seed, null, 2), 'utf8');
  const { result: r } = await runEval(profile, `(async () => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const A = window.__aurora;
    const pe = async (code) => { const r = await A.settingsEval(code); if (typeof r === 'string') { try { return JSON.parse(r); } catch { return r; } } return r; };
    A.openSettingsTab('appearance');
    await sleep(2200);
    const init = await pe(${JSON.stringify(COLLECT)});
    await pe('(() => { window.__prefs.go("account"); return 1; })()');
    await sleep(900);
    return JSON.stringify({ init });
  })()`, { label: 'dawn-dark-account', shot: 'dawn-dark-account' });
  const i = r && r.init;
  console.log('--- dark ---');
  check('暗色主题生效', !!i && i.theme === 'dark', i && i.theme);
  check('暗色下分段指示块对齐 + 卡片色底', !!i && i.segs.every((s) => Math.abs(s.dx) <= 1 && Math.abs(s.dr) <= 1) && i.panelVar === 'rgb(43, 42, 51)', i && { panel: i.panelVar, dx: i.segs.map((s) => s.dx) });
  check('暗色下 DawnUI 开关/多选正常', !!i && i.knobs.length >= 37 && i.chips.length === 3 && i.chips.every((c) => c.on));
  check('重启后仍显示已保存的自定义头像', !!i && i.avHasImg && i.avTag === 'BUTTON' && i.clearHidden === false, i && { hasImg: i.avHasImg, img: i.avImg });
}

/* ---------- 3. 浅色：隐私与安全（标签多选） ---------- */
{
  const profile = freshProfile('privacy');
  const { result: r } = await runEval(profile, `(async () => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const A = window.__aurora;
    const pe = async (code) => { const r = await A.settingsEval(code); if (typeof r === 'string') { try { return JSON.parse(r); } catch { return r; } } return r; };
    A.openSettingsTab('privacy');
    await sleep(2200);
    await pe('(() => { window.__prefs.go("privacy"); return 1; })()');
    await sleep(900);
    const chips = await pe('(() => JSON.stringify([...document.querySelectorAll(".checks-dawn .dwn-chip")].map((c) => ({ t: c.textContent.trim(), on: c.classList.contains("on"), r: Math.round(c.getBoundingClientRect().width) }))))()');
    return JSON.stringify({ chips });
  })()`, { label: 'dawn-light-privacy', shot: 'dawn-light-privacy' });
  check('隐私分区截图（标签多选渲染正常）', !!(r && r.chips && r.chips.length === 3 && r.chips.every((c) => c.r > 30)), r && r.chips);
}

/* ---------- 4. 浅色：查找设置（角标 + 橡皮搜索 + 结果渐入） ---------- */
{
  const profile = freshProfile('search');
  const { result: r } = await runEval(profile, `(async () => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const A = window.__aurora;
    const pe = async (code) => { const r = await A.settingsEval(code); if (typeof r === 'string') { try { return JSON.parse(r); } catch { return r; } } return r; };
    A.openSettingsTab();
    await sleep(2200);
    await pe('(() => { const q = document.getElementById("q"); q.value = "主题"; q.dispatchEvent(new Event("input")); q.focus(); return 1; })()');
    await sleep(800);
    const s = await pe('(() => JSON.stringify({ badge: document.getElementById("search-count").className, text: document.getElementById("search-count").textContent, rows: window.__prefs.searchState().rows }))()');
    return JSON.stringify({ s });
  })()`, { label: 'dawn-light-search', shot: 'dawn-light-search' });
  check('搜索截图（角标显示命中数量）', !!(r && r.s && /dwn-badge/.test(r.s.badge) && r.s.rows > 0), r && r.s);
}

console.log(failed ? `\nFAILED: ${failed}` : '\nALL PASS');
process.exit(failed ? 1 : 0);