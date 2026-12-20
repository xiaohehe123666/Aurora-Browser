/**
 * Aurora 1.12 宣传片 · 真实界面截图
 * CDP 驱动真实 app，进入 1.12 新功能：分屏 / 笔记 / 天气模型 / 设置
 * 输出：.film/shots112/<name>.png
 *
 * 用法： node tools/shoot112.mjs [variant ...]
 */
import { execFile } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'C:/qwuu/Aurora';
const ELECTRON = path.join(ROOT, 'node_modules/electron/dist/electron.exe');
const OUT = path.join(ROOT, '.film/shots112');
const PROFDIR = path.join(ROOT, '.film/prof112');
const DOCDIR = path.join(ROOT, '.film/pdfdoc');
const PORT = 8793;
const DEBUG = 9335;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function serve() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const name = decodeURIComponent((req.url || '/').split('?')[0]).replace(/^\/+/, '') || 'spec.html';
      const file = path.join(DOCDIR, name);
      if (!fs.existsSync(file)) { res.writeHead(404); res.end('no'); return; }
      const ext = path.extname(file).toLowerCase();
      const type = ext === '.pdf' ? 'application/pdf' : ext === '.png' ? 'image/png'
        : ext === '.html' ? 'text/html; charset=utf-8' : 'application/octet-stream';
      res.writeHead(200, { 'content-type': type, 'cache-control': 'no-store' });
      fs.createReadStream(file).pipe(res);
    });
    srv.listen(PORT, '127.0.0.1', () => resolve(srv));
  });
}

class CDP {
  constructor(url) { this.url = url; this.id = 0; this.pending = new Map(); }
  async open() {
    this.ws = new WebSocket(this.url);
    await new Promise((res, rej) => {
      this.ws.addEventListener('open', res);
      this.ws.addEventListener('error', rej);
    });
    this.ws.addEventListener('message', (e) => {
      const msg = JSON.parse(e.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { res, rej } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) rej(new Error(msg.error.message));
        else res(msg.result);
      }
    });
    return this;
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((res, rej) => {
      this.pending.set(id, { res, rej });
      this.ws.send(JSON.stringify({ id, method, params }));
      setTimeout(() => {
        if (this.pending.has(id)) { this.pending.delete(id); rej(new Error('cdp timeout ' + method)); }
      }, 20000);
    });
  }
  async eval(js, awaitPromise = true) {
    const r = await this.send('Runtime.evaluate', { expression: js, awaitPromise, returnByValue: true, userGesture: true });
    if (r.exceptionDetails) throw new Error('eval: ' + JSON.stringify(r.exceptionDetails.exception?.description || r.exceptionDetails.text));
    return r.result?.value;
  }
  close() { try { this.ws.close(); } catch { /* ignore */ } }
}

const list = async () => (await (await fetch(`http://127.0.0.1:${DEBUG}/json/list`)).json());

async function waitTarget(pred, ms = 25000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    try {
      const t = (await list()).find(pred);
      if (t?.webSocketDebuggerUrl) return t;
    } catch { /* not up */ }
    await sleep(200);
  }
  throw new Error('target not found');
}

/* ---------------- profile ---------------- */
const BOOKMARKS = [
  ['哔哩哔哩', 'https://www.bilibili.com/'],
  ['GitHub', 'https://github.com/'],
  ['知乎', 'https://www.zhihu.com/'],
  ['Figma', 'https://www.figma.com/'],
  ['Notion', 'https://www.notion.so/'],
  ['少数派', 'https://sspai.com/'],
  ['MDN', 'https://developer.mozilla.org/'],
  ['V2EX', 'https://www.v2ex.com/'],
  ['豆瓣电影', 'https://movie.douban.com/'],
  ['掘金', 'https://juejin.cn/'],
  ['网易云音乐', 'https://music.163.com/'],
  ['小红书', 'https://www.xiaohongshu.com/']
];

const NOTES = [
  {
    title: '分屏判定：22%–78%',
    body: '分隔条拖到 22% 以下不再收紧，78% 以上同理，\n两侧都留出可读宽度。\n\n退出按钮只在悬停时出现，平时不占视觉。\n\n两条窗格各自持有地址栏、前进后退与刷新，\n焦点在谁身上，工具栏就跟谁。\n\n关掉任一半，另一半自动接管整屏；\n点不在分屏里的标签，直接退出分屏。\n\n分隔条拖动时 180ms 让位，不闪、不重排。',
    site: 'Aurora 设计规范', url: 'http://127.0.0.1:8793/spec.html'
  },
  {
    title: '动画时长统一为三档',
    body: '120ms 悬停 / 180ms 让位 / 240ms 展开。\n全部走同一组缓动，减少动效时只保留透明度。',
    site: 'Aurora 设计规范', url: 'http://127.0.0.1:8793/spec.html'
  },
  {
    title: '笔记自动保存 650ms',
    body: '输入停顿 650ms 落盘；Ctrl+S 立即写。\n切走面板前再强制落一次，避免丢字。',
    site: 'Aurora 设计规范', url: 'http://127.0.0.1:8793/spec.html'
  },
  {
    title: '天气六个预报模型',
    body: '自动最佳 / ECMWF / CMA / ICON / JMA / GFS\n切换后温度与署名一起刷新。',
    site: 'Aurora 设计规范', url: 'http://127.0.0.1:8793/spec.html'
  }
];

function prepare(theme, opts = {}) {
  fs.rmSync(PROFDIR, { recursive: true, force: true });
  fs.mkdirSync(path.join(PROFDIR, 'wallpapers'), { recursive: true });
  const base = JSON.parse(fs.readFileSync(path.join(ROOT, '.dev/profile-dark/aurora-data.json'), 'utf8'));
  base.settings = {
    ...base.settings,
    theme,
    accent: 'aurora',
    language: 'zh-CN',
    bookmarkBar: true,
    sidebar: false,
    newTabBgType: 'default',
    weather: true,
    ...opts
  };
  const now = Date.now();
  base.bookmarks = BOOKMARKS.map(([title, url], i) => ({ id: `bm${i}`, title, url, addedAt: now - i * 1000 }));
  base.history = [];
  base.notes = NOTES.map((n, i) => ({
    id: `note${i}`, title: n.title, body: n.body, site: n.site, url: n.url,
    createdAt: now - (i + 1) * 3600e3, updatedAt: now - (i + 1) * 600e3
  }));
  fs.writeFileSync(path.join(PROFDIR, 'aurora-data.json'), JSON.stringify(base, null, 2), 'utf8');
}

const NAV = (url) => `(async () => {
  const a = document.getElementById('address');
  a.focus();
  a.value = ${JSON.stringify(url)};
  a.dispatchEvent(new Event('input', { bubbles: true }));
  a.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  await new Promise(r => setTimeout(r, 4200));
  return a.value;
})()`;

const SPLIT = `(async () => {
  document.getElementById('btn-split').click();
  await new Promise(r => setTimeout(r, 700));
  const picker = document.getElementById('split-picker');
  const open = picker && !picker.hidden;
  const nw = document.getElementById('sp-new');
  if (nw) nw.click();
  await new Promise(r => setTimeout(r, 2200));
  return 'picker=' + open + ' panes=' + document.querySelectorAll('.pane').length;
})()`;

const NOTES_OPEN = `(async () => {
  document.getElementById('btn-notes').click();
  await new Promise(r => setTimeout(r, 900));
  const item = document.querySelector('#notes-list .note-item');
  if (item) item.click();
  await new Promise(r => setTimeout(r, 800));
  return 'items=' + document.querySelectorAll('#notes-list .note-item').length +
    ' edit=' + (document.getElementById('note-edit') ? !document.getElementById('note-edit').hidden : 'no');
})()`;

const WX_READY = `(async () => {
  const t0 = Date.now();
  const tp = () => (document.getElementById('wx-temp') || {}).textContent || '';
  while (Date.now() - t0 < 12000) {
    if (tp() && tp() !== '--') break;
    await new Promise(r => setTimeout(r, 350));
  }
  return tp() + ' ' + (document.getElementById('wx-desc') || {}).textContent;
})()`;

const WX_PANEL = `(async () => {
  document.getElementById('wx-pill').click();
  return 'opened';
})()`;

const WX_MODELS = `(async () => {
  const m = document.getElementById('wx-model');
  if (m) m.click();
  await new Promise(r => setTimeout(r, 900));
  return 'temp=' + ((document.getElementById('wx-temp') || {}).textContent || '') +
    ' models=' + document.querySelectorAll('#wx-model-list .wx-model-row').length;
})()`;

const SETTINGS = `(async () => {
  const b = document.getElementById('btn-side');
  if (b) b.click();
  await new Promise(r => setTimeout(r, 800));
  const tab = document.querySelector('[data-panel="settings"]');
  if (tab) tab.click();
  await new Promise(r => setTimeout(r, 1100));
  return 'tab=' + !!tab + ' view=' + !!document.querySelector('.panel-view[data-view="settings"]');
})()`;

const NOTES_FLOW = `(async () => {
  const a = document.getElementById('address');
  a.focus();
  a.value = 'http://127.0.0.1:8793/spec-web.html';
  a.dispatchEvent(new Event('input', { bubbles: true }));
  a.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  await new Promise(r => setTimeout(r, 3600));
  document.getElementById('btn-notes').click();
  await new Promise(r => setTimeout(r, 900));
  const item = document.querySelector('#notes-list .note-item');
  if (item) item.click();
  await new Promise(r => setTimeout(r, 700));
  return 'items=' + document.querySelectorAll('#notes-list .note-item').length;
})()`;

const SPLIT_FLOW = `(async () => {
  const titles = () => [...document.querySelectorAll('.tab')].map(n => (n.textContent || '').trim()).slice(0, 6).join('|');
  const go = (u) => {
    const a = document.getElementById('address');
    a.focus();
    a.value = u;
    a.dispatchEvent(new Event('input', { bubbles: true }));
    a.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  };
  go('aurora://map');
  await new Promise(r => setTimeout(r, 5200));
  const s1 = titles();
  const nb = document.querySelector('[data-tt="新建标签页 (Ctrl+T)"]') || document.querySelector('[data-tt^="新建标签页"]');
  nb.click();
  await new Promise(r => setTimeout(r, 900));
  go('http://127.0.0.1:8793/spec-web.html');
  await new Promise(r => setTimeout(r, 4000));
  const s2 = titles();
  document.getElementById('btn-split').click();
  await new Promise(r => setTimeout(r, 900));
  const row = document.querySelector('#sp-list .sp-row');
  if (row) row.click();
  await new Promise(r => setTimeout(r, 2600));
  return JSON.stringify({ s1, s2, s3: titles(), rows: document.querySelectorAll('.sp-row').length, paneR: !!document.querySelector('.view.pane-r'), splitBar: !document.getElementById('split-bar').hidden });
})()`;

const VARIANTS = [
  { name: 'split', theme: 'light', main: [SPLIT_FLOW] },
  { name: 'split-picker', theme: 'light', nav: `http://127.0.0.1:${PORT}/spec.html`, main: [`(async () => {
    document.getElementById('btn-split').click();
    await new Promise(r => setTimeout(r, 900));
    return !document.getElementById('split-picker').hidden;
  })()`] },
  { name: 'notes', theme: 'light', main: [NOTES_FLOW] },
  { name: 'wx-panel', theme: 'light', main: [WX_PANEL, WX_READY] },
  { name: 'wx-models', theme: 'light', main: [WX_PANEL, WX_READY, WX_MODELS] },
  { name: 'settings', theme: 'light', main: [SETTINGS] },

  /* 深色版：电影舞台用 */
  { name: 'split-d', theme: 'dark', main: [SPLIT_FLOW] },
  { name: 'notes-d', theme: 'dark', main: [NOTES_FLOW] },
  { name: 'panel-d', theme: 'dark', main: [NOTES_FLOW], clip: '#panel', scale: 2 },
  { name: 'wx-pop-d', theme: 'dark', main: [WX_PANEL, WX_READY], clip: '#wx-pop', scale: 2 },
  { name: 'wx-models-d', theme: 'dark', main: [WX_PANEL, WX_READY, WX_MODELS], clip: '#wx-pop', scale: 2 },
  { name: 'set-d', theme: 'dark', main: [SETTINGS] },
  { name: 'wx-panel-d', theme: 'dark', main: [WX_PANEL, WX_READY, WX_MODELS] },
  { name: 'nt-d', theme: 'dark', opts: { newTabBgType: 'color', newTabBgColor: '#2b2a33' }, main: [] }
];

/* ---------------- 单次拍摄 ---------------- */
async function shoot(v) {
  prepare(v.theme, v.opts || {});
  const proc = execFile(ELECTRON, ['.', '--no-sandbox', `--remote-debugging-port=${DEBUG}`], {
    cwd: ROOT,
    env: { ...process.env, AURORA_USERDATA: PROFDIR, ELECTRON_ENABLE_LOGGING: '' }
  });
  let main;
  try {
    const t = await waitTarget((x) => x.type === 'page' && /renderer\/index\.html/.test(x.url), 30000);
    main = await new CDP(t.webSocketDebuggerUrl).open();
    await main.send('Page.enable');
    await sleep(1600);

    if (v.nav) await main.eval(NAV(v.nav));
    if (v.main) {
      for (const js of v.main) {
        const r = await main.eval(js);
        console.log('  ·', v.name, String(r).slice(0, 400));
        await sleep(350);
      }
    }

    let params = { format: 'png', captureBeyondViewport: false };
    if (v.clip) {
      const rect = await main.eval(`(() => {
        const n = document.querySelector(${JSON.stringify(v.clip)});
        if (!n) return null;
        const r = n.getBoundingClientRect();
        return { x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.width), height: Math.round(r.height) };
      })()`);
      if (!rect || !rect.width) throw new Error('clip rect missing for ' + v.clip);
      console.log('  RECT', JSON.stringify(rect));
      params.clip = { x: rect.x, y: rect.y, width: rect.width, height: rect.height, scale: v.scale || 2 };
    }
    const shot = await main.send('Page.captureScreenshot', params);
    const file = path.join(OUT, `${v.name}.png`);
    fs.writeFileSync(file, Buffer.from(shot.data, 'base64'));
    console.log('OK  ', v.name, (fs.statSync(file).size / 1024).toFixed(0) + 'KB');
  } catch (err) {
    console.log('FAIL', v.name, err.message);
  } finally {
    try { main?.close(); } catch { /* ignore */ }
    proc.kill();
    await sleep(700);
  }
}

const srv = await serve();
fs.mkdirSync(OUT, { recursive: true });
const only = process.argv.slice(2);
const list2 = only.length ? VARIANTS.filter((v) => only.includes(v.name)) : VARIANTS;
for (const v of list2) await shoot(v);
srv.close();


