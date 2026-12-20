/**
 * 批画（网页涂鸦）截图回归
 * 输出 .film/viewshots/ink-*.png
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = 'C:/qwuu/Aurora';
const electron = process.env.AURORA_EXE || path.join(root, 'node_modules/electron/dist/electron.exe');
const base = path.join(root, '.dev/ud-mapbase');
const outDir = path.join(root, '.film/viewshots');

const A = 'file:///C:/qwuu/Aurora/.film/demo/a.html';
const B = 'file:///C:/qwuu/Aurora/.film/demo/b.html';

const PRE = `
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const open = async (u) => { window.__aurora.open(u); await sleep(1300); };
  const newTab = async () => { document.getElementById('btn-new-tab').click(); await sleep(420); };
  const inkBtn = () => document.getElementById('btn-ink');
  const canvas = () => document.getElementById('ink-layer');
  const on = async () => { if (!window.__aurora.inkState().on) { inkBtn().click(); await sleep(520); } };
  const off = async () => { if (window.__aurora.inkState().on) { document.getElementById('ink-done').click(); await sleep(420); } };
  const draw = (pts, id = 1) => {
    const c = canvas();
    const r = c.getBoundingClientRect();
    const mk = (type, p) => c.dispatchEvent(new PointerEvent(type, {
      clientX: r.left + r.width * p[0],
      clientY: r.top + r.height * p[1],
      button: 0, buttons: 1, pointerId: id, isPrimary: true, bubbles: true, cancelable: true
    }));
    mk('pointerdown', pts[0]);
    for (let i = 1; i < pts.length; i += 1) mk('pointermove', pts[i]);
    mk('pointerup', pts[pts.length - 1]);
  };
  const stroke = (fx, fy, id = 1) => {
    const pts = [];
    for (let i = 0; i <= 18; i += 1) pts.push([fx + i * 0.022, fy + Math.sin(i / 2.4) * 0.045]);
    draw(pts, id);
  };
  const summary = () => {
    const s = window.__aurora.inkState();
    return JSON.stringify({
      on: s.on, strokes: s.strokes, undo: s.undo, eraser: s.eraser, width: s.width,
      bar: s.barVisible, canvasW: Math.round(s.canvasW),
      inking: document.getElementById('webviews').classList.contains('inking'),
      detail: window.__aurora.inkDetail()
    });
  };
`;

const cases = [
  {
    name: 'ink-draw',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await open('${A}');
      await on();
      stroke(0.24, 0.30, 1);
      await sleep(120);
      stroke(0.46, 0.58, 2);
      await sleep(220);
      return summary();
    })()`
  },
  {
    name: 'ink-colors',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await open('${A}');
      await on();
      const dots = [...document.querySelectorAll('#ink-swatches .ink-dot')];
      const ys = [0.24, 0.36, 0.48, 0.60, 0.72];
      for (let i = 0; i < ys.length; i += 1) {
        dots[i].click();
        await sleep(60);
        stroke(0.20, ys[i], i + 1);
        await sleep(80);
      }
      const sizes = [...document.querySelectorAll('#ink-sizes .ink-size')];
      sizes[2].click();
      await sleep(80);
      stroke(0.62, 0.36, 9);
      await sleep(200);
      return summary() + '|color=' + window.__aurora.inkState().color;
    })()`
  },
  {
    name: 'ink-undo',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await open('${A}');
      await on();
      stroke(0.22, 0.26, 1);
      stroke(0.22, 0.40, 2);
      stroke(0.22, 0.54, 3);
      await sleep(160);
      const before = window.__aurora.inkState().strokes;
      document.getElementById('ink-undo').click();
      await sleep(240);
      return JSON.stringify({ before, after: window.__aurora.inkState().strokes, undo: window.__aurora.inkState().undo });
    })()`
  },
  {
    name: 'ink-erase',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await open('${A}');
      await on();
      stroke(0.24, 0.30, 1);
      await sleep(120);
      document.getElementById('ink-eraser').click();
      await sleep(120);
      const c = canvas();
      const r = c.getBoundingClientRect();
      const mk = (type, x, y) => c.dispatchEvent(new PointerEvent(type, { clientX: r.left + r.width * x, clientY: r.top + r.height * y, button: 0, buttons: 1, pointerId: 7, isPrimary: true, bubbles: true, cancelable: true }));
      mk('pointerdown', 0.28, 0.30);
      for (let i = 0; i < 8; i += 1) mk('pointermove', 0.28 + i * 0.01, 0.30);
      mk('pointerup', 0.36, 0.30);
      await sleep(220);
      return summary();
    })()`
  },
  {
    name: 'ink-clear',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await open('${A}');
      await on();
      stroke(0.24, 0.30, 1);
      stroke(0.24, 0.46, 2);
      await sleep(180);
      document.getElementById('ink-clear').click();
      await sleep(260);
      const cleared = window.__aurora.inkState().strokes;
      document.getElementById('ink-undo').click();
      await sleep(260);
      return JSON.stringify({ cleared, restored: window.__aurora.inkState().strokes });
    })()`
  },
  {
    name: 'ink-split',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await open('${A}');
      await newTab();
      await open('${B}');
      document.getElementById('btn-split').click();
      await sleep(480);
      const row = document.querySelector('#sp-list .sp-row');
      if (row) row.click();
      await sleep(900);
      await on();
      stroke(0.20, 0.30, 1);       // 左半
      await sleep(140);
      stroke(0.72, 0.46, 2);       // 右半
      await sleep(240);
      return summary();
    })()`
  },
  {
    name: 'ink-off',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await open('${A}');
      await on();
      stroke(0.24, 0.30, 1);
      await sleep(200);
      await off();
      return summary();
    })()`
  },
  {
    name: 'ink-en',
    settings: { theme: 'light', language: 'en' },
    eval: `(async () => {
      ${PRE}
      await open('${A}');
      await on();
      stroke(0.24, 0.32, 1);
      await sleep(220);
      return summary();
    })()`
  },
  {
    name: 'ink-dark',
    settings: { theme: 'dark', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await open('${A}');
      await on();
      document.querySelectorAll('#ink-swatches .ink-dot')[6].click();
      await sleep(80);
      stroke(0.24, 0.30, 1);
      document.querySelectorAll('#ink-swatches .ink-dot')[0].click();
      await sleep(60);
      stroke(0.30, 0.52, 2);
      await sleep(240);
      return summary();
    })()`
  },
  {
    name: 'ink-newtab',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await on();
      stroke(0.30, 0.36, 1);
      await sleep(240);
      return summary();
    })()`
  },
  {
    name: 'ink-split-drag',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await open('${A}');
      await newTab();
      await open('${B}');
      document.getElementById('btn-split').click();
      await sleep(480);
      const row = document.querySelector('#sp-list .sp-row');
      if (row) row.click();
      await sleep(900);
      await on();
      stroke(0.06, 0.30, 1);
      await sleep(200);
      const bar = document.getElementById('split-bar');
      const vp = document.getElementById('viewport').getBoundingClientRect();
      bar.dispatchEvent(new MouseEvent('mousedown', { clientX: vp.left + vp.width * 0.5, clientY: vp.top + 60, bubbles: true, button: 0 }));
      await sleep(60);
      window.dispatchEvent(new MouseEvent('mousemove', { clientX: vp.left + vp.width * 0.32, clientY: vp.top + 60, bubbles: true }));
      await sleep(120);
      window.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
      await sleep(320);
      const c = document.getElementById('ink-layer');
      const ctx = c.getContext('2d');
      const img = ctx.getImageData(0, 0, c.width, c.height).data;
      const mid = Math.round(c.width * 0.32);
      let left = 0, right = 0;
      for (let y = 0; y < c.height; y += 6) {
        for (let x = 0; x < c.width; x += 3) {
          const alpha = img[(y * c.width + x) * 4 + 3];
          if (alpha > 8) { if (x < mid) left += 1; else right += 1; }
        }
      }
      return summary() + '|ratio=' + window.__aurora.splitState().ratio.toFixed(2) + '|pxL=' + left + '|pxR=' + right;
    })()`
  },
  {
    name: 'ink-keeps-after-switch',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await open('${A}');
      await on();
      stroke(0.24, 0.28, 1);
      await sleep(180);
      const before = window.__aurora.inkDetail().map((t) => t.strokes);
      await newTab();
      await open('${B}');
      const onB = window.__aurora.inkDetail().map((t) => t.strokes);
      document.querySelectorAll('#tabs .tab')[0].dispatchEvent(new MouseEvent('mousedown', { button: 0, bubbles: true }));
      await sleep(600);
      return JSON.stringify({ before, onB, backOnA: window.__aurora.inkDetail().map((t) => t.strokes) });
    })()`
  }
];

function prepare(name, settings) {
  const dir = path.join(root, '.film/prof-view', name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const src = fs.existsSync(path.join(base, 'aurora-data.json'))
    ? path.join(base, 'aurora-data.json')
    : path.join(root, '.dev/profile-dark/aurora-data.json');
  const data = JSON.parse(fs.readFileSync(src, 'utf8'));
  data.settings = { ...data.settings, theme: 'light', language: 'zh-CN', sidebar: false, weather: false, ...settings };
  delete data.session;
  data.notes = [];
  fs.writeFileSync(path.join(dir, 'aurora-data.json'), JSON.stringify(data, null, 2), 'utf8');
  return dir;
}

function shoot(c) {
  return new Promise((resolve) => {
    const dir = prepare(c.name, c.settings);
    const out = path.join(outDir, `${c.name}.png`);
    const env = {
      ...process.env,
      AURORA_USERDATA: dir,
      AURORA_SHOT: out.replace(/\\/g, '/'),
      AURORA_SHOT_W: '1440',
      AURORA_SHOT_H: '900',
      AURORA_SHOT_EVAL: c.eval
    };
    const t0 = Date.now();
    delete env.ELECTRON_RUN_AS_NODE;
    execFile(electron, ['.', '--no-sandbox'], { cwd: root, env, timeout: 90000 }, (err, stdout, stderr) => {
      const ok = fs.existsSync(out);
      const size = ok ? fs.statSync(out).size : 0;
      console.log(`${ok ? 'OK  ' : 'FAIL'} ${c.name.padEnd(22)} ${((Date.now() - t0) / 1000).toFixed(1)}s ${(size / 1024).toFixed(0)}KB${err ? ' :: ' + String(stderr).slice(-240) : ''}`);
      const logFile = path.join(dir, 'runtime.log');
      if (fs.existsSync(logFile)) {
        const lines = fs.readFileSync(logFile, 'utf8').trim().split('\n');
        const hit = lines.filter((l) => /eval |shot failed|Error|error/.test(l)).slice(-6);
        if (hit.length) console.log(hit.map((l) => '     ' + l.slice(0, 400)).join('\n'));
      }
      resolve(ok);
    });
  });
}

fs.mkdirSync(outDir, { recursive: true });
const only = process.argv.slice(2);
const list = only.length ? cases.filter((c) => only.includes(c.name)) : cases;
for (const c of list) await shoot(c);
