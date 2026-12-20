/**
 * 标签页站点图标回归：
 * 无图标站点 → 按域名取色的单字块；有图标站点 → 页面声明 <link rel=icon> / /favicon.ico /
 * /apple-touch-icon.png / /favicon.png 都能拿到真实图标（本地 HTTP 服务，不走外网）
 * 输出 .film/viewshots/fav-*.png
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import zlib from 'node:zlib';

const root = 'C:/qwuu/Aurora';
const electron = process.env.AURORA_EXE || path.join(root, 'node_modules/electron/dist/electron.exe');
const outDir = path.join(root, '.film/viewshots');
const profRoot = path.join(root, '.film/prof-fav');

/* ---- 造一张 32x32 的图标 PNG ---- */
function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
function makeIcon() {
  const w = 32, h = 32;
  const rgba = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const d = Math.hypot(x - 15.5, y - 15.5);
      const ring = d < 13 && d > 6;
      const dot = d < 4;
      const on = ring || dot;
      rgba[i] = on ? 255 : 0x1f; rgba[i + 1] = on ? 255 : 0x9e; rgba[i + 2] = on ? 255 : 0x6b; rgba[i + 3] = 255;
    }
  }
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
const ICON = makeIcon();

const page = (title) => `<!doctype html><html><head><meta charset="utf-8"><title>${title}</title></head><body><h1>${title}</h1></body></html>`;

/* 按 Host 分流：不同回环主机名当不同站点用 */
const server = http.createServer((req, res) => {
  const host = (req.headers.host || '').split(':')[0];
  const p = req.url.split('?')[0];
  const html = (body) => { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(body); };
  const png = () => { res.writeHead(200, { 'content-type': 'image/png', 'cache-control': 'max-age=60' }); res.end(ICON); };
  const miss = () => { res.writeHead(404, { 'content-type': 'text/plain' }); res.end('nope'); };

  if (p === '/' || p === '/plain/') {
    if (host === 'localhost') return html(`<!doctype html><html><head><meta charset="utf-8"><title>声明图标</title><link rel="icon" href="/declared/logo.png"></head><body>declared</body></html>`);
    if (host === '127.0.0.1') return html(page('无图标站点'));
    if (host === '127.0.0.2') return html(page('根目录图标'));
    if (host === '127.0.0.3') return html(page('苹果图标'));
    if (host === '127.0.0.4') return html(page('PNG图标'));
    return html(page('未知'));
  }
  if (host === 'localhost' && p === '/declared/logo.png') return png();
  if (host === '127.0.0.2' && p === '/favicon.ico') return png();
  if (host === '127.0.0.3' && p === '/apple-touch-icon.png') return png();
  if (host === '127.0.0.4' && p === '/favicon.png') return png();
  return miss();
});

await new Promise((r) => server.listen(0, '0.0.0.0', r));
const port = server.address().port;
const sites = [
  ['无图标站点', `http://127.0.0.1:${port}/`],
  ['声明图标', `http://localhost:${port}/`],
  ['根目录图标', `http://127.0.0.2:${port}/`],
  ['苹果图标', `http://127.0.0.3:${port}/`],
  ['PNG图标', `http://127.0.0.4:${port}/`],
  ['哔哩哔哩', 'https://www.bilibili.com/'],
  ['知乎', 'https://www.zhihu.com/'],
  ['GitHub', 'https://github.com/']
];

function prepare(name, settings) {
  const dir = path.join(profRoot, name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const src = path.join(root, '.dev/profile-dark/aurora-data.json');
  const data = JSON.parse(fs.readFileSync(src, 'utf8'));
  data.settings = { ...data.settings, theme: 'light', language: 'zh-CN', sidebar: false, weather: false, calendar: false, bookmarkBar: true, ...settings };
  delete data.session;
  const now = Date.now();
  data.bookmarks = sites.map(([title, url], i) => ({ id: 'fav' + i, title, url, addedAt: now - i }));
  data.history = sites.map(([title, url], i) => ({ id: 'fh' + i, title, url, time: now - i * 1000, count: 1 }));
  fs.writeFileSync(path.join(dir, 'aurora-data.json'), JSON.stringify(data, null, 2), 'utf8');
  return dir;
}

const EVAL = `(async () => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const A = window.__aurora;
  const urls = ${JSON.stringify(sites.map((s) => s[1]))};
  urls.forEach((u) => A.newTab(u));
  await sleep(6000);
  const pick = (el) => {
    const img = el.querySelector('img');
    const cs = getComputedStyle(el);
    return {
      cls: el.className,
      letter: el.classList.contains('mono') ? el.textContent : null, svg: !!el.querySelector('svg'),
      mg: el.style.getPropertyValue('--mg'),
      img: img ? img.getAttribute('src') : null,
      bg: cs.backgroundColor, fg: cs.color
    };
  };
  return {
    tabs: [...document.querySelectorAll('#tabs .tab')].map((t) => ({ title: t.querySelector('.tab-title').textContent, ...pick(t.querySelector('.tab-fav')) })),
    quick: [...document.querySelectorAll('#quick-grid .qt-icon')].map(pick),
    bmbar: [...document.querySelectorAll('#bm-items .bm-chip .fav')].map(pick)
  };
})()`;

function shoot(name, settings) {
  return new Promise((resolve) => {
    const dir = prepare(name, settings);
    const out = path.join(outDir, `${name}.png`);
    const env = {
      ...process.env,
      AURORA_USERDATA: dir,
      AURORA_SHOT: out.replace(/\\/g, '/'),
      AURORA_SHOT_W: '1440',
      AURORA_SHOT_H: '900',
      AURORA_SHOT_EVAL: EVAL
    };
    delete env.ELECTRON_RUN_AS_NODE;
    const logFile = path.join(root, 'runtime.log');
    const before = fs.existsSync(logFile) ? fs.statSync(logFile).size : 0;
    const t0 = Date.now();
    execFile(electron, ['.', '--no-sandbox'], { cwd: root, env, timeout: 180000 }, (err, _stdout, stderr) => {
      const ok = fs.existsSync(out);
      console.log(`${ok ? 'OK  ' : 'FAIL'} ${name.padEnd(12)} ${((Date.now() - t0) / 1000).toFixed(1)}s${err ? ' :: ' + String(stderr).slice(-200) : ''}`);
      if (fs.existsSync(logFile)) {
        const lines = fs.readFileSync(logFile).slice(before).toString('utf8').split('\n');
        const ev = lines.find((l) => /\] eval /.test(l));
        if (ev) {
          const raw = ev.replace(/^.*\] eval /, '');
          let r = raw; try { r = JSON.parse(JSON.parse(raw)); } catch { try { r = JSON.parse(raw); } catch {} }
          if (r && typeof r === 'object') {
            const show = (x) => `${x.title || ''} cls=${x.cls} svg=${x.svg ? 'yes' : 'no'} img=${x.img ? 'yes' : 'no'} bg=${x.bg} fg=${x.fg}`;
            console.log('  tabs:\n' + (r.tabs || []).map((x) => '    ' + show(x)).join('\n'));
            console.log('  quick:\n' + (r.quick || []).map((x) => '    ' + show(x)).join('\n'));
            console.log('  bmbar:\n' + (r.bmbar || []).map((x) => '    ' + show(x)).join('\n'));
          } else {
            console.log('  eval:', String(raw).slice(0, 600));
          }
        }
        const errs = lines.filter((l) => /renderer\[3\]|Uncaught|TypeError|ReferenceError|shot failed/.test(l)).slice(-5);
        if (errs.length) console.log(errs.map((l) => '     ' + l.slice(0, 300)).join('\n'));
      }
      resolve(ok);
    });
  });
}

fs.mkdirSync(outDir, { recursive: true });
const only = process.argv.slice(2);
const plan = [['fav-light', { theme: 'light' }], ['fav-dark', { theme: 'dark' }]].filter(([n]) => !only.length || only.includes(n));
for (const [name, settings] of plan) await shoot(name, settings);
server.close();