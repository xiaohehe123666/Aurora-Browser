/**
 * 设置 / 下载面板（DawnUI 化）截图回归
 * 输出 .film/viewshots/prefs-*.png、dl-*.png
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

const root = 'C:/qwuu/Aurora';
const electron = process.env.AURORA_EXE || path.join(root, 'node_modules/electron/dist/electron.exe');
const base = path.join(root, '.dev/ud-mapbase');
const outDir = path.join(root, '.film/viewshots');

/* 一个下得很慢的文件，保证截图时还在下载中 */
const CHUNK = Buffer.alloc(64 * 1024, 7);
const srv = http.createServer((req, res) => {
  if (!req.url.startsWith('/slow')) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, {
    'content-type': 'application/octet-stream',
    'content-disposition': 'attachment; filename="aurora-demo-download.bin"',
    'content-length': String(CHUNK.length * 90)
  });
  let left = 90;
  const timer = setInterval(() => {
    if (left <= 0) {
      clearInterval(timer);
      res.end();
      return;
    }
    left -= 1;
    res.write(CHUNK);
  }, 90);
  req.on('close', () => clearInterval(timer));
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const SLOW = `http://127.0.0.1:${srv.address().port}/slow.bin`;

const PRE = `
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const panel = async (name) => {
    document.querySelector('#panel-tabs button[data-panel="' + name + '"]').click();
    await sleep(500);
  };
`;

const cases = [
  {
    name: 'nt-pop-light',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      document.getElementById('nt-gear').click();
      await sleep(600);
      const seg = document.querySelector('#ntp-type');
      const ind = seg && seg.querySelector('.dwn-seg-ind');
      return JSON.stringify({ open: !document.getElementById('nt-pop').hidden, ind: ind ? { l: ind.style.left, r: ind.style.right } : null });
    })()`
  },
  {
    name: 'nt-pop-dark',
    settings: { theme: 'dark', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      document.getElementById('nt-gear').click();
      await sleep(600);
      return JSON.stringify({ ok: 1 });
    })()`
  },
  {
    name: 'probe-switch',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await panel('settings');
      const sw = document.querySelector('.switch span');
      const cs = getComputedStyle(sw);
      const b = getComputedStyle(sw, '::before');
      const a = getComputedStyle(sw, '::after');
      return JSON.stringify({
        span: { w: cs.width, h: cs.height, bg: cs.backgroundColor, pos: cs.position },
        before: { content: b.content, w: b.width, h: b.height, bg: b.backgroundColor, transform: b.transform, display: b.display },
        after: { content: a.content, w: a.width, h: a.height, bg: a.backgroundColor, transform: a.transform, bfv: a.backfaceVisibility }
      });
    })()`
  },
  {
    name: 'prefs-light',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await panel('settings');
      const segs = [...document.querySelectorAll('#set-theme button')].map((b) => b.className);
      const ind = document.querySelector('#set-theme .dwn-seg-ind');
      const switches = document.querySelectorAll('.switch').length;
      return JSON.stringify({ segs, ind: ind ? { left: ind.style.left, right: ind.style.right } : null, switches });
    })()`
  },
  {
    name: 'prefs-dark',
    settings: { theme: 'dark', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await panel('settings');
      return JSON.stringify({ ok: 1 });
    })()`
  },
  {
    name: 'prefs-dark-scroll',
    settings: { theme: 'dark', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await panel('settings');
      const box = document.querySelector('.prefs');
      if (box) box.scrollTop = 640;
      await sleep(400);
      return JSON.stringify({ ok: 1 });
    })()`
  },
  {
    name: 'prefs-en',
    settings: { theme: 'light', language: 'en' },
    eval: `(async () => {
      ${PRE}
      await panel('settings');
      return JSON.stringify({ ok: 1 });
    })()`
  },
  {
    name: 'dl-progress',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      window.__aurora.open('${SLOW}');
      await sleep(2400);
      await panel('downloads');
      const rows = [...document.querySelectorAll('#dl-list .row')].map((r) => r.textContent.trim());
      const bars = [...document.querySelectorAll('#dl-list .dl-bar i')].map((i) => i.style.width);
      return JSON.stringify({ rows, bars });
    })()`
  },
  {
    name: 'dl-dark',
    settings: { theme: 'dark', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      window.__aurora.open('${SLOW}');
      await sleep(2400);
      await panel('downloads');
      return JSON.stringify({ ok: 1 });
    })()`
  },
  {
    name: 'prefs-about',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await panel('settings');
      const box = document.querySelector('.prefs');
      if (box) box.scrollTop = box.scrollHeight;
      await sleep(450);
      const btn = document.getElementById('open-guide');
      const r = btn ? btn.getBoundingClientRect() : null;
      return JSON.stringify({ btn: btn && btn.textContent.trim(), inView: r ? r.top > 0 && r.bottom < innerHeight : false });
    })()`
  },
  {
    name: 'guide-tab',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await panel('settings');
      const box = document.querySelector('.prefs');
      if (box) box.scrollTop = box.scrollHeight;
      await sleep(350);
      document.getElementById('open-guide').click();
      await sleep(8600);
      const title = document.querySelector('.tab.active .tab-title');
      const wv = document.querySelector('webview.active');
      return JSON.stringify({ tab: title && title.textContent.trim(), src: wv ? wv.getAttribute('src') : null });
    })()`
  },
  {
    name: 'guide-tab-dark-en',
    settings: { theme: 'dark', language: 'en' },
    eval: `(async () => {
      ${PRE}
      await panel('settings');
      const box = document.querySelector('.prefs');
      if (box) box.scrollTop = box.scrollHeight;
      await sleep(350);
      document.getElementById('open-guide').click();
      await sleep(8600);
      const title = document.querySelector('.tab.active .tab-title');
      const wv = document.querySelector('webview.active');
      return JSON.stringify({ tab: title && title.textContent.trim(), src: wv ? wv.getAttribute('src') : null });
    })()`
  },
  {
    name: 'guide-foot',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await panel('settings');
      const box = document.querySelector('.prefs');
      if (box) box.scrollTop = box.scrollHeight;
      await sleep(350);
      document.getElementById('open-guide').click();
      await sleep(8600);
      const wv = document.querySelector('webview.active');
      const ver = await wv.executeJavaScript("document.documentElement.style.scrollBehavior='auto'; scrollTo(0, document.body.scrollHeight); document.querySelector('.ver').textContent");
      await sleep(900);
      return JSON.stringify({ ver });
    })()`
  }
];
function prepare(name, settings) {
  let dir = path.join(root, '.film/prof-prefs', name);
  try {
    fs.rmSync(dir, { recursive: true, force: true });
  } catch {
    dir = `${dir}-${Date.now().toString(36)}`;
  }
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
    delete env.ELECTRON_RUN_AS_NODE;
    const t0 = Date.now();
    execFile(electron, ['.', '--no-sandbox'], { cwd: root, env, timeout: 180000 }, (err, _o, stderr) => {
      const ok = fs.existsSync(out);
      console.log(`${ok ? 'OK  ' : 'FAIL'} ${c.name.padEnd(16)} ${((Date.now() - t0) / 1000).toFixed(1)}s${err ? ' :: ' + String(stderr).slice(-160) : ''}`);
      const logFile = path.join(root, 'runtime.log');
      if (fs.existsSync(logFile)) {
        const lines = fs.readFileSync(logFile, 'utf8').trim().split('\n');
        const hit = lines.filter((l) => /eval |shot failed|Error/.test(l)).slice(-3);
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
srv.close();
