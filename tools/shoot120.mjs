/**
 * 1.16–1.20 功能片素材：插件栏 / DawnUI 面板 / 设置 / 下载 / 日历 / 指南
 * 输出 .film/viewshots/f20-*.png（2160×1353，深色）
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

const root = 'C:/qwuu/Aurora';
const electron = process.env.AURORA_EXE || path.join(root, 'node_modules/electron/dist/electron.exe');
const base = path.join(root, '.dev/ud-mapbase');
const outDir = path.join(root, '.film/viewshots');

const DARK_READER = 'ifoakfbpdcdoeenechcleahebpibofpc';
const UBLOCK = 'odfafepnkmbhccpbejgmiehpchacaeak';

const pad2 = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const now = new Date();
const day = (o) => ymd(new Date(now.getFullYear(), now.getMonth(), now.getDate() + o));

const SEED = [
  { id: 'c1', date: day(0), time: '09:30', title: '产品评审 · 第三轮', cat: 'work', createdAt: 1 },
  { id: 'c2', date: day(0), time: '14:00', title: '和设计师对齐动效', cat: 'work', createdAt: 2 },
  { id: 'c3', date: day(0), time: '', title: '给妈妈打电话', cat: 'life', createdAt: 3 },
  { id: 'c4', date: day(2), time: '19:00', title: '林小满生日', cat: 'life', createdAt: 4 },
  { id: 'c5', date: day(4), time: '11:00', title: '体检', cat: 'life', createdAt: 5 },
  { id: 'c6', date: day(-3), time: '16:00', title: '发布 1.19', cat: 'work', createdAt: 6 },
  { id: 'c7', date: day(9), time: '10:00', title: '1.20 打包', cat: 'work', createdAt: 7 }
];

/* 慢速下载，截图时进度条停在中间 */
const CHUNK = Buffer.alloc(64 * 1024, 7);
const srv = http.createServer((req, res) => {
  if (!req.url.startsWith('/slow')) { res.writeHead(404).end(); return; }
  res.writeHead(200, {
    'content-type': 'application/octet-stream',
    'content-disposition': 'attachment; filename="aurora-1.20.0-demo.bin"',
    'content-length': String(CHUNK.length * 90)
  });
  let left = 90;
  const timer = setInterval(() => {
    if (left <= 0) { clearInterval(timer); res.end(); return; }
    left -= 1;
    res.write(CHUNK);
  }, 90);
  req.on('close', () => clearInterval(timer));
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const SLOW = `http://127.0.0.1:${srv.address().port}/slow.bin`;

const PRE = `
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const api = window.aurora;
  const panel = async (n) => { document.querySelector('#panel-tabs button[data-panel="' + n + '"]').click(); await sleep(700); };
  const install = async (id) => { try { await api.ext.installStore(id); } catch (e) { return 'ERR'; } await sleep(700); return 'ok'; };
`;

const cases = [
  {
    name: 'f20-ext-dark',
    settings: { theme: 'dark', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      const log = [];
      try {
        log.push('dr:' + await install('${DARK_READER}'));
        log.push('ub:' + await install('${UBLOCK}'));
        await panel('extensions');
        log.push('segs:' + [...document.querySelectorAll('#ext-seg .dwn-seg-btn')].map((b) => b.textContent.trim()).join('|'));
        const first = document.querySelector('#ext-seg .dwn-seg-btn');
        if (first) { first.click(); await sleep(800); }
        log.push('rows:' + [...document.querySelectorAll('#ext-list .ext-row')].map((r) => r.querySelector('.ext-name').textContent.trim()).join('|'));
        log.push('pins:' + document.querySelectorAll('#ext-strip .ext-pin').length);
        log.push('hidden:' + document.querySelector('#ext-strip').hidden);
      } catch (e) { log.push('THROW:' + (e && e.message)); }
      return JSON.stringify({ log });
    })()`
  },
  {
    name: 'f20-store-dark',
    settings: { theme: 'dark', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await install('${DARK_READER}');
      await panel('extensions');
      document.querySelector('#ext-seg .dwn-seg-btn:nth-child(3)').click();
      await sleep(900);
      const chips = [...document.querySelectorAll('#ext-cats .dwn-chip')].length;
      return JSON.stringify({ chips });
    })()`
  },
  {
    name: 'f20-set-dark',
    settings: { theme: 'dark', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await panel('settings');
      await sleep(400);
      return JSON.stringify({ switches: document.querySelectorAll('.dwn-knob').length });
    })()`
  },
  {
    name: 'f20-dl-dark',
    settings: { theme: 'dark', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      window.__aurora.open('${SLOW}');
      await sleep(2600);
      await panel('downloads');
      const bars = [...document.querySelectorAll('#dl-list .dl-bar i')].map((i) => i.style.width);
      return JSON.stringify({ bars });
    })()`
  },
  {
    name: 'f20-cal-dark',
    settings: { theme: 'dark', language: 'zh-CN', calendar: true },
    eval: `(async () => { ${PRE} window.__aurora.calOpen(true); await sleep(600); return JSON.stringify(window.__aurora.calState()); })()`
  },
  {
    name: 'f20-calwk-dark',
    settings: { theme: 'dark', language: 'zh-CN', calendar: true },
    eval: `(async () => { ${PRE} window.__aurora.calOpen(true); await sleep(400); window.__aurora.calView('week'); await sleep(600); return JSON.stringify(window.__aurora.calState()); })()`
  },
  {
    name: 'f20-guide-dark',
    settings: { theme: 'dark', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await panel('settings');
      const box = document.querySelector('.prefs');
      if (box) box.scrollTop = box.scrollHeight;
      await sleep(500);
      document.getElementById('open-guide').click();
      await sleep(9000);
      const t = document.querySelector('.tab.active .tab-title');
      const wv = document.querySelector('webview.active');
      return JSON.stringify({ tab: t && t.textContent.trim(), src: wv && wv.getAttribute('src') });
    })()`
  }
];

function prepare(name, settings) {
  let dir = path.join(root, '.film/prof-120', name);
  try { fs.rmSync(dir, { recursive: true, force: true }); }
  catch { dir = `${dir}-${Date.now().toString(36)}`; }
  fs.mkdirSync(dir, { recursive: true });
  const src = fs.existsSync(path.join(base, 'aurora-data.json'))
    ? path.join(base, 'aurora-data.json')
    : path.join(root, '.dev/profile-dark/aurora-data.json');
  const data = JSON.parse(fs.readFileSync(src, 'utf8'));
  data.settings = { ...data.settings, theme: 'dark', language: 'zh-CN', sidebar: false, weather: true, calendar: true, ...settings };
  delete data.session;
  data.notes = [];
  data.calendar = SEED.map((x) => ({ ...x }));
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
    delete env.ELECTRON_RUN_AS_NODE;
    const t0 = Date.now();
    execFile(electron, ['.', '--no-sandbox'], { cwd: root, env, timeout: 180000 }, (err, _o, stderr) => {
      const ok = fs.existsSync(out);
      console.log(`${ok ? 'OK  ' : 'FAIL'} ${c.name.padEnd(18)} ${((Date.now() - t0) / 1000).toFixed(1)}s${err ? ' :: ' + String(stderr).slice(-200) : ''}`);
      const logFile = path.join(dir, 'runtime.log');
      if (fs.existsSync(logFile)) {
        const lines = fs.readFileSync(logFile, 'utf8').trim().split('\n');
        const hit = lines.filter((l) => /eval |shot failed|Error/.test(l)).slice(-4);
        if (hit.length) console.log(hit.map((l) => '     ' + l.slice(0, 300)).join('\n'));
      }
      resolve(ok);
    });
  });
}

fs.mkdirSync(outDir, { recursive: true });
const only = process.argv.slice(2);
const list = only.length ? cases.filter((c) => only.includes(c.name)) : cases;
for (const c of list) await shoot(c);
srv.close();