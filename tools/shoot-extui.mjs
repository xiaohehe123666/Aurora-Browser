/**
 * 插件弹出窗 / 兼容层截图回归
 * 输出 .film/viewshots/extui-*.png 与 extui-*.popup.png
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
const IMMERSIVE = 'amkbmndfnliijdhojkpoglbnaaahippg';
const TAMPER = 'iikmkjmpaadaobahmlepeloendndfphd';

const ARTICLE = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>城市夜跑指南</title>
<style>
  body { margin:0; font:16px/1.8 -apple-system,"Microsoft YaHei",sans-serif; color:#1d1d22; background:#fff; }
  header.site { position:sticky; top:0; height:64px; display:flex; align-items:center; padding:0 24px; background:#fff; border-bottom:1px solid #e6e6ec; font-weight:600; }
  .wrap { max-width:720px; margin:0 auto; padding:28px 24px 80px; }
  h1 { font-size:30px; line-height:1.4; margin:0 0 8px; }
  .by { color:#8b8b98; font-size:13px; margin-bottom:24px; }
  p { margin:0 0 18px; }
  .cookie { position:fixed; left:0; right:0; bottom:0; height:96px; background:#14161c; color:#fff; display:flex; align-items:center; padding:0 24px; font-size:14px; }
</style></head>
<body>
<header class="site">城市生活 · 夜跑专栏</header>
<div class="wrap">
  <h1>城市夜跑指南：从路线到呼吸节奏</h1>
  <div class="by">林家禾 · 2026 年 12 月 12 日</div>
  <p>夜跑和晨跑最大的差别不在体力，而在判断。路灯的疏密、路面的材质、路口的车流方向，都会改变你该用什么样的节奏跑完这一段。</p>
  <p>先选路线再选配速。把路线拆成三段：热身段走人多灯亮的街区，巡航段挑河边或公园的环形路，收尾段回到起点附近，方便随时停下。</p>
  <p>呼吸不要刻意对齐步频。很多人跑到第二公里开始数步子，结果越数越乱。让呼吸自己找节奏，感觉喘了就降速，而不是加深呼吸。</p>
  <p>装备只关心三件事：鞋底是否防滑、衣服是否反光、手机是否还有电。其余的都可以明天再买。</p>
</div>
<div class="cookie" id="cookie">本站使用 Cookie 改善阅读体验 <button>知道了</button></div>
</body></html>`;

const srv = http.createServer((req, res) => {
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  res.end(ARTICLE);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const PAGE = `http://127.0.0.1:${srv.address().port}/article`;

const PRE = `
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const api = window.aurora;
  const open = async (u) => { window.__aurora.open(u); await sleep(2200); };
  const install = async (id) => { try { await api.ext.installStore(id); } catch (e) { return 'ERR:' + (e.message || e); } await sleep(600); return 'ok'; };
  const pinOf = (id) => document.querySelector('#ext-strip .ext-pin[data-id="' + id + '"]');
  const clickPin = async (id) => {
    const p = pinOf(id);
    if (!p) return 'no-pin';
    p.click();
    await sleep(2600);
    return 'clicked';
  };
`;

const cases = [
  {
    name: 'extui-en-panel',
    settings: { theme: 'light', language: 'en' },
    eval: `(async () => {
      ${PRE}
      await install('${DARK_READER}');
      await install('${UBLOCK}');
      document.querySelector('#panel-tabs button[data-panel="extensions"]').click();
      await sleep(700);
      const rows = [...document.querySelectorAll('#ext-list .ext-row')].map((r) => ({
        name: r.querySelector('.ext-name').textContent.trim(),
        actions: [...r.querySelectorAll('.ext-link')].map((a) => a.textContent.trim()),
        knob: !!r.querySelector('.dwn-knob')
      }));
      return JSON.stringify({ rows });
    })()`
  },
  {
    name: 'extui-store-dark',
    settings: { theme: 'dark', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      document.querySelector('#panel-tabs button[data-panel="extensions"]').click();
      await sleep(500);
      document.querySelector('#ext-seg .dwn-seg-btn:nth-child(3)').click();
      await sleep(600);
      return JSON.stringify({ ok: 1 });
    })()`
  },
  {
    name: 'extui-install',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      document.querySelector('#panel-tabs button[data-panel="extensions"]').click();
      await sleep(500);
      document.querySelector('#ext-seg .dwn-seg-btn:nth-child(3)').click();
      await sleep(600);
      const btn = document.querySelector('#ext-grid .dwn-btn');
      btn.click();
      await sleep(900);
      const tide = document.querySelector('#ext-grid .dwn-tide');
      return JSON.stringify({ busy: btn.disabled, text: btn.textContent.trim(), tideOn: tide ? tide.className : null });
    })()`
  },
  {
    name: 'extui-store',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      document.querySelector('#panel-tabs button[data-panel="extensions"]').click();
      await sleep(600);
      const segs = [...document.querySelectorAll('#ext-seg .dwn-seg-btn')].map((b) => b.textContent.trim());
      document.querySelector('#ext-seg .dwn-seg-btn:nth-child(3)').click();
      await sleep(700);
      const chips = [...document.querySelectorAll('#ext-cats .dwn-chip')].map((c) => c.textContent.trim());
      const cards = [...document.querySelectorAll('#ext-grid .ext-card')].length;
      const btns = [...document.querySelectorAll('#ext-grid .dwn-btn')].map((b) => b.textContent.trim());
      return JSON.stringify({ segs, chips, cards, btns });
    })()`
  },
  {
    name: 'extui-darkreader',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await install('${DARK_READER}');
      await open('${PAGE}');
      const pins = [...document.querySelectorAll('#ext-strip .ext-pin')].map((p) => p.dataset.id);
      const clicked = await clickPin('${DARK_READER}');
      return JSON.stringify({ pins, clicked, stripHidden: document.querySelector('#ext-strip').hidden });
    })()`
  },
  {
    name: 'extui-darkreader-dark',
    settings: { theme: 'dark', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await install('${DARK_READER}');
      await open('${PAGE}');
      await clickPin('${DARK_READER}');
      return JSON.stringify({ ok: 1 });
    })()`
  },
  {
    name: 'extui-ublock',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await install('${UBLOCK}');
      await open('${PAGE}');
      await clickPin('${UBLOCK}');
      return JSON.stringify({ ok: 1 });
    })()`
  },
  {
    name: 'extui-immersive',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await install('${IMMERSIVE}');
      await open('${PAGE}');
      await clickPin('${IMMERSIVE}');
      return JSON.stringify({ ok: 1 });
    })()`
  },
  {
    name: 'extui-tamper',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await install('${TAMPER}');
      await open('${PAGE}');
      await clickPin('${TAMPER}');
      return JSON.stringify({ ok: 1 });
    })()`
  },
  {
    name: 'extui-panel',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await install('${DARK_READER}');
      await install('${UBLOCK}');
      document.querySelector('#panel-tabs button[data-panel="extensions"]').click();
      await sleep(700);
      const rows = [...document.querySelectorAll('#ext-list .ext-row')].map((r) => ({
        id: r.dataset.id,
        ui: r.className.includes('has-ui'),
        links: [...r.querySelectorAll('.ext-link')].map((a) => a.textContent.trim())
      }));
      const pins = [...document.querySelectorAll('#ext-strip .ext-pin')].map((p) => p.dataset.id);
      return JSON.stringify({ rows, pins });
    })()`
  },
  {
    name: 'extui-en',
    settings: { theme: 'light', language: 'en' },
    eval: `(async () => {
      ${PRE}
      await install('${DARK_READER}');
      await open('${PAGE}');
      await clickPin('${DARK_READER}');
      return JSON.stringify({ ok: 1 });
    })()`
  }
];

function prepare(name, settings) {
  // 复用旧目录时优先清空；删不掉（文件被占用/安全删除超时）就换一个新目录
  let dir = path.join(root, '.film/prof-extui', name);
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
    const popupOut = path.join(outDir, `${c.name}.popup.png`);
    try { fs.rmSync(popupOut, { force: true }); } catch { /* ignore */ }
    const env = {
      ...process.env,
      AURORA_USERDATA: dir,
      AURORA_SHOT: out.replace(/\\/g, '/'),
      AURORA_SHOT_POPUP: popupOut.replace(/\\/g, '/'),
      AURORA_SHOT_SCREEN: path.join(outDir, `${c.name}.screen.png`).replace(/\\/g, '/'),
      AURORA_SHOT_SCREEN: path.join(outDir, `${c.name}.screen.png`).replace(/\\/g, '/'),
      AURORA_SHOT_W: '1440',
      AURORA_SHOT_H: '900',
      AURORA_SHOT_EVAL: c.eval
    };
    delete env.ELECTRON_RUN_AS_NODE;
    const t0 = Date.now();
    execFile(electron, ['.', '--no-sandbox'], { cwd: root, env, timeout: 180000 }, (err, stdout, stderr) => {
      const ok = fs.existsSync(out);
      const shotPopup = fs.existsSync(popupOut);
      console.log(`${ok ? 'OK  ' : 'FAIL'} ${c.name.padEnd(22)} ${((Date.now() - t0) / 1000).toFixed(1)}s popup=${shotPopup}${err ? ' :: ' + String(stderr).slice(-160) : ''}`);
      const logFile = path.join(dir, 'runtime.log');
      if (fs.existsSync(logFile)) {
        const lines = fs.readFileSync(logFile, 'utf8').trim().split('\n');
        const hit = lines.filter((l) => /eval |popup|shot failed|Error|ext/.test(l)).slice(-6);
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
