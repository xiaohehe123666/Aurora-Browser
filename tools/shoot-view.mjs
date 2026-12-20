/**
 * 分屏 / 笔记 截图回归
 * 输出 .film/viewshots/<name>.png
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = 'C:/qwuu/Aurora';
const electron = path.join(root, 'node_modules/electron/dist/electron.exe');
const base = path.join(root, '.dev/ud-mapbase');
const outDir = path.join(root, '.film/viewshots');

const A = 'file:///C:/qwuu/Aurora/.film/demo/a.html';
const B = 'file:///C:/qwuu/Aurora/.film/demo/b.html';

const PRE = `
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const open = async (u) => { window.__aurora.open(u); await sleep(1100); };
  const newTab = async () => { document.getElementById('btn-new-tab').click(); await sleep(420); };
  const splitOpen = async () => { document.getElementById('btn-split').click(); await sleep(420); };
  const splitPickFirst = async () => {
    const row = document.querySelector('#sp-list .sp-row');
    if (row) row.click();
    await sleep(900);
    return !!row;
  };
  const rects = () => [...document.querySelectorAll('#webviews webview.active')].map((v) => {
    const r = v.getBoundingClientRect();
    return { x: Math.round(r.left), w: Math.round(r.width) };
  });
`;

const cases = [
  {
    name: 'half-after-exit',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await open('${A}');
      await newTab();
      await open('${B}');
      await splitOpen();
      await splitPickFirst();
      document.getElementById('btn-split').click();
      await sleep(520);
      const vp = document.getElementById('viewport').getBoundingClientRect();
      const v = document.querySelector('#webviews webview.active');
      const r = v ? v.getBoundingClientRect() : { width: 0 };
      const peers = [...document.querySelectorAll('#webviews webview')].filter((x) => x.classList.contains('pane-l') || x.classList.contains('pane-r')).length;
      return JSON.stringify({ vp: Math.round(vp.width), w: Math.round(r.width), splitCls: document.getElementById('viewport').classList.contains('split'), barHidden: document.getElementById('split-bar').hidden, peers });
    })()`
  },
  {
    name: 'half-after-close',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await open('${A}');
      await newTab();
      await open('${B}');
      await splitOpen();
      await splitPickFirst();
      const peer = document.querySelector('#tabs .tab.split-peer');
      const btn = peer && peer.querySelector('.tab-close');
      if (btn) btn.click();
      await sleep(900);
      const vp = document.getElementById('viewport').getBoundingClientRect();
      const v = document.querySelector('#webviews webview.active');
      const r = v ? v.getBoundingClientRect() : { width: 0 };
      return JSON.stringify({ vp: Math.round(vp.width), w: Math.round(r.width), splitCls: document.getElementById('viewport').classList.contains('split'), barHidden: document.getElementById('split-bar').hidden, tabs: document.querySelectorAll('#tabs .tab').length });
    })()`
  },
  {
    name: 'half-start-full',
    settings: { theme: 'light', language: 'zh-CN', newTabBgType: 'color', newTabBgColor: '#dfe7f7' },
    eval: `(async () => {
      ${PRE}
      await sleep(300);
      const vp = document.getElementById('viewport').getBoundingClientRect();
      const s = document.getElementById('start-view').getBoundingClientRect();
      return JSON.stringify({ vp: Math.round(vp.width), start: Math.round(s.width), left: Math.round(s.left), style: document.getElementById('start-view').style.cssText.length });
    })()`
  },
  {
    name: 'split-picker',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await open('${A}');
      await newTab();
      await open('${B}');
      await splitOpen();
      const rows = [...document.querySelectorAll('#sp-list .sp-row')].map((r) => r.textContent.trim());
      return JSON.stringify({ open: !document.getElementById('split-picker').hidden, rows });
    })()`
  },
  {
    name: 'split-two',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await open('${A}');
      await newTab();
      await open('${B}');
      await splitOpen();
      const picked = await splitPickFirst();
      return JSON.stringify({ picked, state: window.__aurora.splitState(), rects: rects() });
    })()`
  },
  {
    name: 'split-resize',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await open('${A}');
      await newTab();
      await open('${B}');
      await splitOpen();
      await splitPickFirst();
      const bar = document.getElementById('split-bar');
      const r = document.getElementById('viewport').getBoundingClientRect();
      const x = r.left + r.width * 0.5;
      bar.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, clientX: x, clientY: 300 }));
      window.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: r.left + r.width * 0.68, clientY: 300 }));
      window.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
      await sleep(400);
      return JSON.stringify({ state: window.__aurora.splitState(), rects: rects() });
    })()`
  },
  {
    name: 'split-nt',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await open('${A}');
      await newTab();
      await splitOpen();
      await splitPickFirst();
      return JSON.stringify({ state: window.__aurora.splitState(), start: !document.getElementById('start-view').hidden, rects: rects() });
    })()`
  },
  {
    name: 'split-dark',
    settings: { theme: 'dark', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await open('${A}');
      await newTab();
      await open('${B}');
      await splitOpen();
      await splitPickFirst();
      return JSON.stringify({ state: window.__aurora.splitState() });
    })()`
  },
  {
    name: 'split-en',
    settings: { theme: 'dark', language: 'en' },
    eval: `(async () => {
      ${PRE}
      await open('${A}');
      await newTab();
      await open('${B}');
      await splitOpen();
      await splitPickFirst();
      return JSON.stringify({ state: window.__aurora.splitState() });
    })()`
  },
  {
    name: 'split-exit',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await open('${A}');
      await newTab();
      await open('${B}');
      await splitOpen();
      await splitPickFirst();
      const before = window.__aurora.splitState();
      document.getElementById('split-exit').click();
      await sleep(500);
      return JSON.stringify({ before, after: window.__aurora.splitState(), bar: document.getElementById('split-bar').hidden, rects: rects() });
    })()`
  },
  {
    name: 'split-sidebar',
    settings: { theme: 'light', language: 'zh-CN', sidebar: true },
    eval: `(async () => {
      ${PRE}
      await open('${A}');
      await newTab();
      await open('${B}');
      await splitOpen();
      await splitPickFirst();
      return JSON.stringify({ state: window.__aurora.splitState(), rects: rects(), side: document.getElementById('app').dataset.sidebar });
    })()`
  },
  {
    name: 'split-bg-tab',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await open('${A}');
      await newTab();
      await open('${B}');
      const first = document.querySelectorAll('#tabs .tab')[0];
      first.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, button: 0, clientX: 60, clientY: 20 }));
      window.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
      await sleep(400);
      await splitOpen();
      await splitPickFirst();
      const urls = [...document.querySelectorAll('#webviews webview.active')].map((v) => ({ url: v.getURL(), cls: v.className }));
      return JSON.stringify({ state: window.__aurora.splitState(), urls });
    })()`
  },
  {
    name: 'split-focus',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await open('${A}');
      await newTab();
      await open('${B}');
      await splitOpen();
      await splitPickFirst();
      const before = window.__aurora.splitState();
      const right = document.querySelector('#webviews webview.pane-r');
      if (right) right.dispatchEvent(new Event('focus'));
      await sleep(400);
      return JSON.stringify({ before: before.active, after: window.__aurora.splitState().active, addr: document.getElementById('address').value });
    })()`
  },
  {
    name: 'split-close',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await open('${A}');
      await newTab();
      await open('${B}');
      await splitOpen();
      await splitPickFirst();
      const before = window.__aurora.splitState();
      document.querySelector('#tabs .tab.active .tab-close').click();
      await sleep(600);
      return JSON.stringify({ before: before.on, after: window.__aurora.splitState(), tabs: document.querySelectorAll('#tabs .tab').length, rects: rects() });
    })()`
  },
  {
    name: 'note-switch',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      document.querySelector('#panel-tabs button[data-panel="notes"]').click();
      await sleep(300);
      document.getElementById('note-new').click();
      await sleep(300);
      document.getElementById('note-title').value = '草稿一';
      document.getElementById('note-body').value = '第一份草稿，紧接着就新建下一条。';
      document.getElementById('note-body').dispatchEvent(new Event('input', { bubbles: true }));
      await sleep(120);
      document.getElementById('note-new').click();
      await sleep(500);
      document.getElementById('note-title').value = '草稿二';
      document.getElementById('note-title').dispatchEvent(new Event('input', { bubbles: true }));
      await sleep(1100);
      document.getElementById('note-back').click();
      await sleep(400);
      const items = window.__aurora.notes.items.map((n) => ({ title: n.title, body: n.body }));
      return JSON.stringify({ count: items.length, items, rows: document.querySelectorAll('#notes-list .note-item').length });
    })()`
  },
  {
    name: 'note-search',
    settings: { theme: 'light', language: 'zh-CN' },
    seedNotes: [
      { id: 's1', title: '分屏与笔记的用法', body: '左边放文档，右边放搜索。', url: '', site: '', createdAt: Date.now() - 3600e3, updatedAt: Date.now() - 60e3 },
      { id: 's2', title: '三点待办', body: '整理书签、清理下载、写周报。', url: '', site: '', createdAt: Date.now() - 86400e3, updatedAt: Date.now() - 86400e3 }
    ],
    eval: `(async () => {
      ${PRE}
      document.querySelector('#panel-tabs button[data-panel="notes"]').click();
      await sleep(400);
      const q = document.getElementById('note-search');
      q.value = '待办';
      q.dispatchEvent(new Event('input', { bubbles: true }));
      await sleep(400);
      return JSON.stringify({ rows: document.querySelectorAll('#notes-list .note-item').length });
    })()`
  },
  {
    name: 'split-tabfocus',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await open('${A}');
      await newTab();
      await open('${B}');
      await splitOpen();
      await splitPickFirst();
      const before = window.__aurora.splitState();
      const peer = document.querySelector('#tabs .tab:not(.active)');
      peer.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, button: 0, clientX: 40, clientY: 24 }));
      window.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
      await sleep(400);
      const after = window.__aurora.splitState();
      return JSON.stringify({ before: [before.on, before.active], after: [after.on, after.active], tabs: document.querySelectorAll('#tabs .tab').length });
    })()`
  },
  {
    name: 'split-nav',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await open('${A}');
      await newTab();
      await open('${B}');
      await splitOpen();
      await splitPickFirst();
      const addr = document.getElementById('address');
      const urls = () => [...document.querySelectorAll('#webviews webview.active')].map((v) => v.getURL());
      const before = urls();
      addr.focus();
      addr.value = '${A}?left=1';
      addr.dispatchEvent(new Event('input', { bubbles: true }));
      addr.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      await sleep(1500);
      return JSON.stringify({ state: window.__aurora.splitState(), before, after: urls() });
    })()`
  },
  {
    name: 'start-bg-width',
    settings: { theme: 'light', language: 'zh-CN', newTabBgType: 'color', newTabBgColor: '#dfe7f7' },
    eval: `(async () => {
      ${PRE}
      await sleep(300);
      const r = document.getElementById('start-view').getBoundingClientRect();
      return JSON.stringify({ left: r.left, width: r.width, style: document.getElementById('start-view').style.cssText });
    })()`
  },
  {
    name: 'split-one-tab',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await open('${A}');
      await splitOpen();
      const empty = document.querySelector('#sp-list .sp-empty');
      const text = empty ? empty.textContent.trim().slice(0, 30) : '';
      document.getElementById('sp-new').click();
      await sleep(1200);
      return JSON.stringify({ emptyText: text, state: window.__aurora.splitState(), tabs: document.querySelectorAll('#tabs .tab').length });
    })()`
  },
  {
    name: 'note-empty',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      document.querySelector('#panel-tabs button[data-panel="notes"]').click();
      await sleep(500);
      return JSON.stringify({ state: window.__aurora.noteState(), text: document.getElementById('notes-list').textContent.trim().slice(0, 40) });
    })()`
  },
  {
    name: 'note-new',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      document.querySelector('#panel-tabs button[data-panel="notes"]').click();
      await sleep(300);
      document.getElementById('note-new').click();
      await sleep(500);
      document.getElementById('note-title').value = '分屏与笔记的用法';
      document.getElementById('note-body').value = '左边放文档，右边放搜索，对照着读。\\n笔记会自动保存，切换面板也不会丢。';
      document.getElementById('note-body').dispatchEvent(new Event('input', { bubbles: true }));
      await sleep(1300);
      return JSON.stringify({ state: window.__aurora.noteState(), saved: document.getElementById('note-state').textContent });
    })()`
  },
  {
    name: 'note-list',
    settings: { theme: 'light', language: 'zh-CN' },
    seedNotes: [
      { id: 'n1', title: '分屏与笔记的用法', body: '左边放文档，右边放搜索，对照着读。\\n笔记会自动保存。', url: 'https://example.com/a', site: '示例站点 A', createdAt: Date.now() - 3600e3, updatedAt: Date.now() - 600e3 },
      { id: 'n2', title: '', body: '这是一条没有标题的摘录笔记，列表里会用正文首行当标题。', url: '', site: '', createdAt: Date.now() - 86400e3, updatedAt: Date.now() - 86400e3 },
      { id: 'n3', title: '三点待办', body: '1. 整理书签\\n2. 清理下载\\n3. 写周报', url: '', site: '', createdAt: Date.now() - 2 * 86400e3, updatedAt: Date.now() - 2 * 86400e3 }
    ],
    eval: `(async () => {
      ${PRE}
      document.querySelector('#panel-tabs button[data-panel="notes"]').click();
      await sleep(600);
      return JSON.stringify({ count: document.querySelectorAll('#notes-list .note-item').length });
    })()`
  },
  {
    name: 'note-insert',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await open('${A}');
      document.querySelector('#panel-tabs button[data-panel="notes"]').click();
      await sleep(300);
      document.getElementById('note-new').click();
      await sleep(400);
      document.getElementById('note-title').value = '随手记';
      document.getElementById('note-title').dispatchEvent(new Event('input', { bubbles: true }));
      document.getElementById('note-anchor').click();
      await sleep(1200);
      return JSON.stringify({ body: document.getElementById('note-body').value });
    })()`
  },
  {
    name: 'note-dark',
    settings: { theme: 'dark', language: 'zh-CN' },
    seedNotes: [
      { id: 'd1', title: '深色主题下的笔记', body: '正文对比度要够，输入时不能有边框感。', url: 'https://example.com/x', site: '示例站点', createdAt: Date.now() - 3600e3, updatedAt: Date.now() - 60e3 }
    ],
    eval: `(async () => {
      ${PRE}
      document.querySelector('#panel-tabs button[data-panel="notes"]').click();
      await sleep(500);
      document.querySelector('#notes-list .note-item').click();
      await sleep(500);
      return 'dark';
    })()`
  },
  {
    name: 'note-en',
    settings: { theme: 'dark', language: 'en' },
    seedNotes: [
      { id: 'e1', title: 'Reading list', body: 'Why we split the view, and how notes stay out of the way.', url: 'https://example.com/en', site: 'Example', createdAt: Date.now() - 3600e3, updatedAt: Date.now() - 120e3 }
    ],
    eval: `(async () => {
      ${PRE}
      document.querySelector('#panel-tabs button[data-panel="notes"]').click();
      await sleep(600);
      return 'en';
    })()`
  },
  {
    name: 'note-delete',
    settings: { theme: 'light', language: 'zh-CN' },
    seedNotes: [
      { id: 'k1', title: '待删除的笔记', body: '点两次删除。', url: '', site: '', createdAt: Date.now() - 3600e3, updatedAt: Date.now() - 60e3 }
    ],
    eval: `(async () => {
      ${PRE}
      document.querySelector('#panel-tabs button[data-panel="notes"]').click();
      await sleep(400);
      document.querySelector('#notes-list .note-item').click();
      await sleep(400);
      document.getElementById('note-del').click();
      await sleep(300);
      return JSON.stringify({ armed: document.getElementById('note-del').classList.contains('armed') });
    })()`
  }
];

function prepare(name, settings, seedNotes) {
  const dir = path.join(root, '.film/prof-view', name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const src = fs.existsSync(path.join(base, 'aurora-data.json'))
    ? path.join(base, 'aurora-data.json')
    : path.join(root, '.dev/profile-dark/aurora-data.json');
  const data = JSON.parse(fs.readFileSync(src, 'utf8'));
  data.settings = { ...data.settings, theme: 'light', language: 'zh-CN', sidebar: false, weather: false, ...settings };
  delete data.session;
  data.notes = Array.isArray(seedNotes) ? seedNotes : [];
  fs.writeFileSync(path.join(dir, 'aurora-data.json'), JSON.stringify(data, null, 2), 'utf8');
  return dir;
}

function shoot(c) {
  return new Promise((resolve) => {
    const dir = prepare(c.name, c.settings, c.seedNotes);
    const out = path.join(outDir, `${c.name}.png`);
    const env = {
      ...process.env,
      AURORA_USERDATA: dir,
      AURORA_SHOT: out.replace(/\\/g, '/'),
      AURORA_SHOT_W: '1440',
      AURORA_SHOT_H: '900',
      AURORA_SHOT_EVAL: c.eval
    };
    delete env.ELECTRON_RUN_AS_NODE;
    const t0 = Date.now();
    execFile(electron, ['.', '--no-sandbox'], { cwd: root, env, timeout: 90000 }, (err, stdout, stderr) => {
      const ok = fs.existsSync(out);
      const size = ok ? fs.statSync(out).size : 0;
      console.log(`${ok ? 'OK  ' : 'FAIL'} ${c.name.padEnd(15)} ${((Date.now() - t0) / 1000).toFixed(1)}s ${(size / 1024).toFixed(0)}KB${err ? ' :: ' + String(stderr).slice(-240) : ''}`);
      const logFile = path.join(dir, 'runtime.log');
      if (fs.existsSync(logFile)) {
        const lines = fs.readFileSync(logFile, 'utf8').trim().split('\n');
        const hit = lines.filter((l) => /eval |renderer\[3\]|shot failed|Error/.test(l)).slice(-4);
        if (hit.length) console.log(hit.map((l) => '     ' + l.slice(0, 260)).join('\n'));
      }
      resolve(ok);
    });
  });
}

fs.mkdirSync(outDir, { recursive: true });
const only = process.argv.slice(2);
const list = only.length ? cases.filter((c) => only.includes(c.name)) : cases;
for (const c of list) await shoot(c);
