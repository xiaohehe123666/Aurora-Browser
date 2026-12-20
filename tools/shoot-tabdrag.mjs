/**
 * 标签拖动重排回归（1.36.0）：
 * 1) 横向标签栏：跟手悬浮克隆、相邻标签让位、松手 FLIP 落位、顺序持久
 * 2) 快速松手：落位/让位动画在跑（WAAPI）
 * 3) 侧边竖排标签栏：纵向拖动重排
 * 4) 固定标签约束：普通标签不能插到固定区前，固定标签只在固定区里换位
 * 截图：.film/viewshots/tabdrag-mid.png / tabdrag-sidebar.png / tabdrag-dark.png
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

const root = 'C:/qwuu/Aurora';
const electron = process.env.AURORA_EXE || path.join(root, 'node_modules/electron/dist/electron.exe');
const outDir = path.join(root, '.film/viewshots');
const profRoot = path.join(root, '.film/prof-tabdrag');

const names = ['Alpha', 'Beta', 'Gamma', 'Delta'];
const srv = http.createServer((req, res) => {
  const m = /^\/p(\d)/.exec(req.url || '');
  const i = m ? Number(m[1]) : 0;
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  res.end(`<!doctype html><meta charset="utf-8"><title>P${i} ${names[i - 1] || ''}</title>
    <style>body{margin:0;font:16px/1.8 system-ui;background:#fafafa;color:#222}header{padding:26px 40px;background:#fff;border-bottom:1px solid #e5e5e5}h1{margin:0;font-size:26px}</style>
    <header><h1>Page P${i} ${names[i - 1] || ''}</h1></header><main style="padding:26px 40px">用于验证标签拖动排序与动画的本地页面 ${i}</main>`);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${srv.address().port}`;

function freshProfile(name, settings = {}) {
  const dir = path.join(profRoot, name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const src = path.join(root, '.dev/profile-dark/aurora-data.json');
  const data = JSON.parse(fs.readFileSync(src, 'utf8'));
  data.settings = { ...data.settings, theme: 'light', language: 'zh-CN', weather: false, calendar: false, restoreSession: false, ...settings };
  delete data.session;
  data.zoomBySite = {};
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

/* 公共注入：4 个页面标签 + 鼠标序列工具 */
const PRE = `
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const A = window.__aurora;
  window.AURORA_BASE = window.AURORA_BASE || '';
  const openPages = async (n) => {
    for (let i = 1; i <= n; i += 1) A.newTab(window.AURORA_BASE + '/p' + i);
    await sleep(2600);
  };
  const hostEl = () => document.querySelector('.app[data-sidebar="on"] .side-tabs') || document.getElementById('tabs');
  const titleOf = (el) => ((el.querySelector('.tab-title') || {}).textContent || '').trim();
  const tabEl = (title) => [...hostEl().querySelectorAll('.tab')].find((el) => titleOf(el) === title);
  const fire = (el, type, x, y) => el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 }));
  const moveTo = (x, y) => window.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, cancelable: true, clientX: x, clientY: y }));
  const dropAt = (x, y) => window.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 }));
  const titlesState = () => A.tabsState().map((t) => t.title);
`;

/* 1. 横向：拖到一半保持按住 → 截图看悬浮克隆 + 让位 */
{
  const profile = freshProfile('mid', { sidebar: false });
  const code = `(async () => {
    ${PRE}
    window.AURORA_BASE = ${JSON.stringify(BASE)};
    await openPages(4);
    const a = tabEl('P1 Alpha');
    const r = a.getBoundingClientRect();
    const sx = r.left + r.width / 2;
    const sy = r.top + r.height / 2;
    fire(a, 'mousedown', sx, sy);
    moveTo(sx + 12, sy); // 越过 5px 阈值 → 拾起
    await sleep(60);
    const last = tabEl('P4 Delta').getBoundingClientRect();
    const tx = last.right + 30;
    const ty = sy + 14;
    moveTo((sx + tx) / 2, sy + 6);
    await sleep(40);
    moveTo(tx, ty);
    await sleep(360);
    const mid = A.tabDragState();
    return JSON.stringify({ sx, sy, tx, ty, mid, state: titlesState() });
  })()`;
  const { result: r, ok } = await runEval(profile, code, 'tabdrag-mid');
  check('tabdrag-mid 截图已生成', ok);
  check('按住时出现悬浮克隆（跟手、放大带阴影）', r && r.mid.ghost && r.mid.ghostRect && Math.abs(r.mid.ghostRect.x - (r.tx - 0.5 * (r.mid.ghostRect.w / 1.04))) < 30 && r.mid.ghostRect.y < r.ty + 40, r && r.mid);
  check('原槽位隐身 + 拖动中光标 grabbing', r && r.mid.origin === true && r.mid.bodyClass === true, r && r.mid);
  check('相邻 3 个标签让位（transform 平移）', r && r.mid.shifted === 3, r && { shifted: r.mid.shifted });
  check('拖动过程中 state 顺序不变（只在松手落位）', r && r.state[0] === '新标签页' && r.state[1] === 'P1 Alpha' && r.state[4] === 'P4 Delta', r && r.state);
  check('拖动中 DOM 顺序也保持原样', r && r.mid.dom[1] === 'P1 Alpha' && r.mid.dom[4] === 'P4 Delta', r && r.mid.dom);
}

/* 2. 横向：快速拖动到末尾松手 → FLIP 落位 + 顺序持久 + 清理内联样式 */
{
  const profile = freshProfile('drop', { sidebar: false });
  const code = `(async () => {
    ${PRE}
    window.AURORA_BASE = ${JSON.stringify(BASE)};
    await openPages(4);
    const a = tabEl('P1 Alpha');
    const r = a.getBoundingClientRect();
    const sx = r.left + r.width / 2;
    const sy = r.top + r.height / 2;
    fire(a, 'mousedown', sx, sy);
    moveTo(sx + 14, sy);
    await sleep(50);
    const last = tabEl('P4 Delta').getBoundingClientRect();
    const tx = last.right + 30;
    moveTo(tx, sy);
    await sleep(60); // 让位动画还在途中就松手
    dropAt(tx, sy);
    await sleep(20);
    const justDropped = {
      drag: A.tabDragState(),
      anims: document.getAnimations().filter((x) => x.playState === 'running' && x.effect && x.effect.target && x.effect.target.classList && x.effect.target.classList.contains('tab')).length,
      state: titlesState()
    };
    await sleep(520);
    const settled = { drag: A.tabDragState(), state: titlesState(), leftTransforms: [...hostEl().querySelectorAll('.tab')].filter((el) => el.style.transform).length };
    A.saveSessionNow();
    await sleep(700);
    return JSON.stringify({ justDropped, settled, total: A.tabsState().length });
  })()`;
  const { result: r, ok } = await runEval(profile, code, 'tabdrag-drop');
  check('tabdrag-drop 截图已生成', ok);
  check('松手后克隆/隐身/grabbing 状态全部清除', r && r.justDropped.drag.ghost === false && r.justDropped.drag.origin === false && r.justDropped.drag.bodyClass === false, r && r.justDropped.drag);
  check('落位有 FLIP 动画在跑（拖动 + 让位标签）', r && r.justDropped.anims >= 2, r && { anims: r.justDropped.anims });
  check('state 顺序立即更新：P1 移到末尾', r && r.justDropped.state.join(',') === '新标签页,P2 Beta,P3 Gamma,P4 Delta,P1 Alpha', r && r.justDropped.state);
  check('动画结束后 DOM 顺序与 state 一致且无残留 transform', r && r.settled.state.join(',') === '新标签页,P2 Beta,P3 Gamma,P4 Delta,P1 Alpha' && r.settled.drag.dom.join(',') === r.settled.state.join(',') && r.settled.leftTransforms === 0, r && r.settled);
  // 重排后的顺序写进存档（会话保存）
  const dataFile = path.join(profile, 'aurora-data.json');
  const saved = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  const savedTitles = (saved.session && saved.session.tabs ? saved.session.tabs : []).map((t) => t.title || '').join(',');
  check('新顺序已写入会话存档', /P2 Beta.*P3 Gamma.*P4 Delta.*P1 Alpha/.test(savedTitles), savedTitles);
}

/* 3. 侧边竖排标签栏：纵向拖动 */
{
  const profile = freshProfile('sidebar', { sidebar: true });
  const code = `(async () => {
    ${PRE}
    window.AURORA_BASE = ${JSON.stringify(BASE)};
    await openPages(4);
    const a = tabEl('P4 Delta');
    const r = a.getBoundingClientRect();
    const sx = r.left + r.width / 2;
    const sy = r.top + r.height / 2;
    fire(a, 'mousedown', sx, sy);
    moveTo(sx + 2, sy - 12);
    await sleep(60);
    const p2 = tabEl('P2 Beta').getBoundingClientRect();
    const ty = p2.top + 6;
    moveTo(sx + 3, ty);
    await sleep(360);
    const mid = A.tabDragState();
    dropAt(sx + 3, ty);
    await sleep(560);
    return JSON.stringify({ mid, state: titlesState(), drag: A.tabDragState() });
  })()`;
  const { result: r, ok } = await runEval(profile, code, 'tabdrag-sidebar');
  check('tabdrag-sidebar 截图已生成', ok);
  check('侧边栏竖向拖动时出现悬浮克隆并让位', r && r.mid.ghost === true && r.mid.origin === true && r.mid.shifted >= 1, r && r.mid);
  check('侧边栏纵向重排生效：P4 插到 P2 前面', r && r.state.join(',') === '新标签页,P1 Alpha,P4 Delta,P2 Beta,P3 Gamma', r && r.state);
  check('侧边栏落位后 DOM 与 state 一致', r && r.drag.dom.join(',') === r.state.join(',') && r.drag.ghost === false && r.drag.origin === false, r && r.drag);
}

/* 4. 固定标签约束 */
{
  const profile = freshProfile('pinned', { sidebar: false });
  const code = `(async () => {
    ${PRE}
    window.AURORA_BASE = ${JSON.stringify(BASE)};
    await openPages(4);
    const idxOf = (title) => A.tabsState().findIndex((t) => t.title === title);
    A.togglePin(idxOf('P1 Alpha'));
    await sleep(120);
    A.togglePin(idxOf('P2 Beta'));
    await sleep(160);
    const pinnedOrder = A.tabsState().map((t) => ({ title: t.title, pinned: t.pinned }));
    // (a) 把普通标签 P4 拖到最左边 → 只能落在固定区之后
    let a = tabEl('P4 Delta');
    let r = a.getBoundingClientRect();
    let sx = r.left + r.width / 2;
    let sy = r.top + r.height / 2;
    fire(a, 'mousedown', sx, sy);
    moveTo(sx - 12, sy);
    await sleep(50);
    moveTo(10, sy);
    await sleep(360);
    const midA = A.tabDragState();
    dropAt(10, sy);
    await sleep(520);
    const afterA = A.tabsState().map((t) => ({ title: t.title, pinned: t.pinned }));
    // (b) 把固定标签 P1 拖到最右 → 只能停在固定区里（P2 后面）
    a = tabEl('P1 Alpha');
    r = a.getBoundingClientRect();
    sx = r.left + r.width / 2;
    sy = r.top + r.height / 2;
    fire(a, 'mousedown', sx, sy);
    moveTo(sx + 12, sy);
    await sleep(50);
    const last = hostEl().querySelectorAll('.tab');
    const rightEdge = last[last.length - 1].getBoundingClientRect().right + 20;
    moveTo(rightEdge, sy);
    await sleep(360);
    const midB = A.tabDragState();
    dropAt(rightEdge, sy);
    await sleep(520);
    const afterB = A.tabsState().map((t) => ({ title: t.title, pinned: t.pinned }));
    return JSON.stringify({ pinnedOrder, midA, afterA, midB, afterB, domB: A.tabDragState().dom });
  })()`;
  const { result: r, ok } = await runEval(profile, code, 'tabdrag-pinned');
  check('tabdrag-pinned 截图已生成', ok);
  check('固定后顺序为 [P1,P2,新标签页,P3,P4]', r && r.pinnedOrder.map((t) => t.title).join(',') === 'P1 Alpha,P2 Beta,新标签页,P3 Gamma,P4 Delta', r && r.pinnedOrder);
  check('普通标签往左拖不会插进固定区', r && r.afterA[0].pinned === true && r.afterA[1].pinned === true && r.afterA[2].title === 'P4 Delta' && r.afterA[2].pinned === false, r && r.afterA);
  check('固定标签往右拖只停在固定区末尾', r && r.afterB[0].title === 'P2 Beta' && r.afterB[1].title === 'P1 Alpha' && r.afterB.slice(0, 2).every((t) => t.pinned) && r.afterB[2].pinned === false && r.domB.join(',') === r.afterB.map((t) => t.title).join(','), r && { afterB: r.afterB, domB: r.domB });
}

/* 5. 深色主题截图（按住状态） */
{
  const profile = freshProfile('dark', { sidebar: false, theme: 'dark' });
  const code = `(async () => {
    ${PRE}
    window.AURORA_BASE = ${JSON.stringify(BASE)};
    await openPages(4);
    const a = tabEl('P2 Beta');
    const r = a.getBoundingClientRect();
    const sx = r.left + r.width / 2;
    const sy = r.top + r.height / 2;
    fire(a, 'mousedown', sx, sy);
    moveTo(sx + 14, sy);
    await sleep(60);
    const t = tabEl('P3 Gamma').getBoundingClientRect();
    moveTo(t.right + 10, sy + 10);
    await sleep(380);
    return JSON.stringify({ mid: A.tabDragState(), state: titlesState() });
  })()`;
  const { result: r, ok } = await runEval(profile, code, 'tabdrag-dark');
  check('tabdrag-dark 截图已生成', ok);
  check('深色主题下拖动 P2 越到 P3 之后（让位 1 个）', r && r.mid.ghost === true && r.mid.shifted === 1, r && r.mid);
}

srv.close();
console.log(failed ? `\n${failed} FAILED` : '\nALL PASS');
process.exit(failed ? 1 : 0);