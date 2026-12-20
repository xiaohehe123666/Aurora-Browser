/**
 * Aurora 1.5–1.7 宣传片 · 真实界面截图
 * 用 CDP 驱动真实 app（--remote-debugging-port），可以进入 <webview> 里的 PDF 阅读器操作
 * 输出：.film/shots17/<name>.png
 *
 * 用法： node tools/shoot17.mjs [variant ...]
 */
import { execFile } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'C:/qwuu/Aurora';
const ELECTRON = path.join(ROOT, 'node_modules/electron/dist/electron.exe');
const OUT = path.join(ROOT, '.film/shots17');
const PROFDIR = path.join(ROOT, '.film/prof17');
const PDFDOC = path.join(ROOT, '.film/pdfdoc');
const PORT = 8791;
const DEBUG = 9333;
const PDF_URL = `http://127.0.0.1:${PORT}/aurora-spec.pdf`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------------- 静态服务：把 PDF 通过 http 送进浏览器 ---------------- */
function serve() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const name = decodeURIComponent((req.url || '/').split('?')[0]).replace(/^\/+/, '') || 'aurora-spec.pdf';
      const file = path.join(PDFDOC, name);
      if (!fs.existsSync(file)) { res.writeHead(404); res.end('no'); return; }
      const ext = path.extname(file).toLowerCase();
      const type = ext === '.pdf' ? 'application/pdf' : ext === '.png' ? 'image/png' : 'application/octet-stream';
      res.writeHead(200, { 'content-type': type, 'cache-control': 'no-store' });
      fs.createReadStream(file).pipe(res);
    });
    srv.listen(PORT, '127.0.0.1', () => resolve(srv));
  });
}

/* ---------------- 极简 CDP 客户端 ---------------- */
class CDP {
  constructor(url) {
    this.url = url;
    this.id = 0;
    this.pending = new Map();
  }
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
    const r = await this.send('Runtime.evaluate', {
      expression: js, awaitPromise, returnByValue: true, userGesture: true
    });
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
    } catch { /* not up yet */ }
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

function prepare(theme) {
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
    newTabBgType: 'default'
  };
  base.bookmarks = BOOKMARKS.map(([title, url], i) => ({ id: `bm${i}`, title, url, addedAt: Date.now() - i * 1000 }));
  base.history = [];
  fs.writeFileSync(path.join(PROFDIR, 'aurora-data.json'), JSON.stringify(base, null, 2), 'utf8');
}

/* ---------------- 变体 ---------------- */
const FITPAGE = `(async () => {
  document.getElementById('btn-zoom').click();
  await new Promise(r => setTimeout(r, 420));
  const b = document.querySelector('#zoom-menu [data-zoom="fit-page"]');
  if (b) b.click();
  await new Promise(r => setTimeout(r, 900));
  return document.getElementById('zoom-label').textContent;
})()`;

const OUTLINE = `(async () => {
  document.getElementById('btn-side').click();
  await new Promise(r => setTimeout(r, 500));
  const tab = document.querySelector('.side-tab[data-tab="outline"]');
  if (tab) tab.click();
  await new Promise(r => setTimeout(r, 700));
  return document.querySelectorAll('#outline .o-item, #outline a, #outline div').length;
})()`;

const THUMBS = `(async () => {
  document.getElementById('btn-side').click();
  await new Promise(r => setTimeout(r, 1400));
  return true;
})()`;

const gotoPage = (n) => `(async () => {
  const p = document.getElementById('page-input');
  p.focus(); p.value = '${n}';
  p.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  await new Promise(r => setTimeout(r, 1200));
  return p.value;
})()`;

const VARIANTS = [
  { name: 'pdf-cover', theme: 'light', viewer: [FITPAGE] },
  { name: 'pdf-outline', theme: 'light', viewer: [FITPAGE, OUTLINE] },
  { name: 'pdf-thumbs', theme: 'dark', viewer: [FITPAGE, THUMBS] },
  { name: 'pdf-page8', theme: 'light', viewer: [FITPAGE, gotoPage(8)] },
  { name: 'pdf-page4', theme: 'light', viewer: [FITPAGE, gotoPage(4)] },
  {
    name: 'pdf-zoomenu', theme: 'light',
    viewer: [FITPAGE, gotoPage(7), `(async () => {
      document.getElementById('btn-zoom').click();
      await new Promise(r => setTimeout(r, 700));
      return document.getElementById('zoom-menu').hidden;
    })()`]
  },
  {
    name: 'pdf-zoom', theme: 'light',
    viewer: [FITPAGE, `(async () => {
      document.getElementById('btn-zoom').click();
      await new Promise(r => setTimeout(r, 500));
      const b = document.querySelector('#zoom-menu [data-zoom="1.5"]');
      if (b) b.click();
      await new Promise(r => setTimeout(r, 1600));
      return document.getElementById('zoom-label').textContent;
    })()`, gotoPage(8)]
  },
  {
    name: 'pdf-find', theme: 'light',
    viewer: [FITPAGE, gotoPage(10), `(async () => {
      document.getElementById('btn-find').click();
      await new Promise(r => setTimeout(r, 500));
      const f = document.getElementById('find-input');
      f.focus(); f.value = '动效';
      f.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise(r => setTimeout(r, 1600));
      document.getElementById('find-next').click();
      await new Promise(r => setTimeout(r, 400));
      document.getElementById('find-next').click();
      await new Promise(r => setTimeout(r, 900));
      return document.getElementById('find-count').textContent;
    })()`]
  },
  {
    name: 'pdf-find2', theme: 'light',
    viewer: [FITPAGE, gotoPage(10), `(async () => {
      document.getElementById('btn-find').click();
      await new Promise(r => setTimeout(r, 500));
      const f = document.getElementById('find-input');
      const out = {};
      for (const q of ['设计', '标签', 'ease', '38px', 'AURORA']) {
        f.focus(); f.value = q;
        f.dispatchEvent(new Event('input', { bubbles: true }));
        await new Promise(r => setTimeout(r, 2200));
        out[q] = document.getElementById('find-count').textContent;
      }
      f.value = 'ease';
      f.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise(r => setTimeout(r, 2500));
      document.getElementById('find-next').click();
      await new Promise(r => setTimeout(r, 900));
      return JSON.stringify(out);
    })()`]
  },
  {
    name: 'pdf-dark', theme: 'dark',
    viewer: [FITPAGE, gotoPage(5), `(async () => {
      document.getElementById('btn-invert').click();
      await new Promise(r => setTimeout(r, 900));
      return document.querySelector('#doc').className;
    })()`]
  },
  {
    name: 'pdf-dark-color', theme: 'dark',
    viewer: [FITPAGE, gotoPage(6), `(async () => {
      document.getElementById('btn-invert').click();
      await new Promise(r => setTimeout(r, 900));
      return true;
    })()`]
  }
];

const MAIN_DRAG = `(async () => {
  const chips = [...document.querySelectorAll('.bm-chip[data-id]')];
  const chip = chips[3];
  const r = chip.getBoundingClientRect();
  const sx = r.left + 30, sy = r.top + 14;
  chip.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, clientX: sx, clientY: sy, button: 0 }));
  for (const dx of [8, 26, 52, 78, 104]) {
    window.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: sx + dx, clientY: sy + 2 }));
    await new Promise(r => setTimeout(r, 40));
  }
  await new Promise(r => setTimeout(r, 220));
  return chips.map(c => c.textContent.trim()).join(' | ');
})()`;

const MAIN_WX = `(async () => {
  const p = document.getElementById('wx-pill');
  if (!p) return 'no-pill';
  p.click();
  await new Promise(r => setTimeout(r, 3200));
  const tp = document.getElementById('wx-temp');
  return (tp ? tp.textContent : '?') + ' | ' + (document.getElementById('wx-desc') || {}).textContent;
})()`;

const MAIN_NT = `(async () => {
  const g = document.getElementById('nt-gear');
  g.click();
  await new Promise(r => setTimeout(r, 700));
  return document.getElementById('nt-pop').hidden ? 'hidden' : 'open';
})()`;

const MAIN_NT_COLOR = `(async () => {
  const g = document.getElementById('nt-gear');
  g.click();
  await new Promise(r => setTimeout(r, 500));
  const c = document.querySelector('#ntp-type button[data-value="color"]');
  if (c) c.click();
  await new Promise(r => setTimeout(r, 600));
  const sw = document.querySelectorAll('#ntp-colors .swatch, #ntp-colors button');
  if (sw[5]) sw[5].click();
  await new Promise(r => setTimeout(r, 900));
  return 'color:' + sw.length;
})()`;

const VARIANTS_MAIN = [
  { name: 'bm-bar', theme: 'light', main: [] },
  { name: 'bm-drag', theme: 'light', main: [MAIN_DRAG] },
  { name: 'bm-bar-dark', theme: 'dark', main: [] },
  { name: 'wx-pop', theme: 'light', main: [MAIN_WX], rect: '#wx-pop' },
  { name: 'wx-pop-dark', theme: 'dark', main: [MAIN_WX] },
  { name: 'nt-pop', theme: 'light', main: [MAIN_NT] },
  { name: 'nt-color', theme: 'light', main: [MAIN_NT_COLOR], rect: '#nt-pop' }
];

/* ---------------- 单次拍摄 ---------------- */
async function shoot(v) {
  prepare(v.theme);
  const proc = execFile(ELECTRON, ['.', '--no-sandbox', `--remote-debugging-port=${DEBUG}`], {
    cwd: ROOT,
    env: { ...process.env, AURORA_USERDATA: PROFDIR, ELECTRON_ENABLE_LOGGING: '' }
  });
  let main, viewer;
  try {
    const t = await waitTarget((x) => x.type === 'page' && /renderer\/index\.html/.test(x.url), 30000);
    main = await new CDP(t.webSocketDebuggerUrl).open();
    await main.send('Page.enable');
    await sleep(1500);

    if (v.main) {
      for (const js of v.main) await main.eval(js);
      await sleep(400);
      if (v.rect) {
        const r = await main.eval(`JSON.stringify((() => {
          const b = document.querySelector(${JSON.stringify(v.rect)}).getBoundingClientRect();
          return { x: b.x, y: b.y, w: b.width, h: b.height, dpr: devicePixelRatio };
        })())`);
        console.log('RECT', r);
      }
    } else {
      await main.eval(`(() => {
        const a = document.getElementById('address');
        a.focus();
        a.value = ${JSON.stringify(PDF_URL)};
        a.dispatchEvent(new Event('input', { bubbles: true }));
        a.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        return true;
      })()`);

      const vt = await waitTarget((x) => /aurora:\/\/pdf\//.test(x.url), 25000);
      viewer = await new CDP(vt.webSocketDebuggerUrl).open();
      // 等 PDF 文档真正渲染出来
      for (let i = 0; i < 40; i += 1) {
        const ok = await viewer.eval(`(() => {
          const total = (document.getElementById('page-total') || {}).textContent || '';
          return document.querySelectorAll('#doc .page, #doc canvas').length > 0 && total.trim() !== '–';
        })()`);
        if (ok) break;
        await sleep(400);
      }
      await sleep(700);
      for (const js of v.viewer) await viewer.eval(js);
      await sleep(500);
    }

    const shot = await main.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    const file = path.join(OUT, `${v.name}.png`);
    fs.writeFileSync(file, Buffer.from(shot.data, 'base64'));
    console.log('OK  ', v.name, (fs.statSync(file).size / 1024).toFixed(0) + 'KB');
  } catch (err) {
    console.log('FAIL', v.name, err.message);
  } finally {
    try { viewer?.close(); } catch { /* ignore */ }
    try { main?.close(); } catch { /* ignore */ }
    proc.kill();
    await sleep(600);
  }
}

/* ---------------- main ---------------- */
const srv = await serve();
fs.mkdirSync(OUT, { recursive: true });
const only = process.argv.slice(2);
const all = [...VARIANTS, ...VARIANTS_MAIN];
const list2 = only.length ? all.filter((v) => only.includes(v.name)) : all;
for (const v of list2) await shoot(v);
srv.close();
