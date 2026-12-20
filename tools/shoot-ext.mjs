/**
 * 插件系统截图回归（真实 Edge 商店扩展）
 * 输出 .film/viewshots/ext-*.png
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
  const open = async (u) => { window.__aurora.open(u); await sleep(1800); };
  const wv = () => document.querySelector('#webviews webview.active');
  const probe = async (code) => { try { return await wv().executeJavaScript(code); } catch (e) { return 'ERR:' + (e.message || e); } };
  const panel = async (tab) => {
    const btn = document.querySelector('#panel-tabs button[data-panel="extensions"]');
    btn.click();
    await sleep(500);
    document.querySelector('#ext-seg button[data-exttab="' + tab + '"]').click();
    await sleep(600);
  };
  const install = async (id) => {
    try { await api.ext.installStore(id); } catch (e) { return 'ERR:' + (e.message || e); }
    await sleep(500);
    return 'ok';
  };
`;

const cases = [
  {
    name: 'ext-store',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await panel('store');
      await sleep(900);
      await sleep(900);
      const s = window.__aurora.extState();
      const names = [...document.querySelectorAll('#ext-grid .ext-card .ext-name')].map((n) => n.textContent.trim());
      const icons = document.querySelectorAll('#ext-grid .ext-ico.has-img').length;
      return JSON.stringify({ cards: s.cards, icons, names });
    })()`
  },
  {
    name: 'ext-store-dark',
    settings: { theme: 'dark', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await panel('store');
      await sleep(900);
      await sleep(900);
      return JSON.stringify({ cards: window.__aurora.extState().cards });
    })()`
  },
  {
    name: 'ext-install-real',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      const r = await install('${DARK_READER}');
      await panel('installed');
      const s = window.__aurora.extState();
      const row = s.list.find((x) => x.id === '${DARK_READER}');
      return JSON.stringify({ install: r, rows: s.rows, loaded: row && row.loaded, error: row && row.error, name: row && row.name });
    })()`
  },
  {
    name: 'ext-apply-real',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      const r = await install('${DARK_READER}');
      await open('${PAGE}');
      const dr = await probe('({ style: !!document.querySelector("style.darkreader"), cls: document.documentElement.className, bg: getComputedStyle(document.body).backgroundColor })');
      return JSON.stringify({ install: r, dr });
    })()`
  },
  {
    name: 'ext-installed',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      const a = await install('${DARK_READER}');
      const b = await install('${UBLOCK}');
      await panel('installed');
      const s = window.__aurora.extState();
      return JSON.stringify({ a, b, rows: s.rows, list: s.list });
    })()`
  },
  {
    name: 'ext-en',
    settings: { theme: 'light', language: 'en' },
    eval: `(async () => {
      ${PRE}
      await panel('store');
      await sleep(900);
      await sleep(900);
      const s = window.__aurora.extState();
      const btn = [...document.querySelectorAll('#ext-grid .ext-get')].map((b) => b.textContent.trim());
      return JSON.stringify({ cards: s.cards, btn: btn.slice(0, 3) });
    })()`
  },
  {
    name: 'ext-remove',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await install('${DARK_READER}');
      await panel('installed');
      const before = window.__aurora.extState().rows;
      await api.ext.remove('${DARK_READER}');
      await sleep(500);
      const s = window.__aurora.extState();
      return JSON.stringify({ before, rows: s.rows, list: s.list.length });
    })()`
  }
];

function prepare(name, settings) {
  const dir = path.join(root, '.film/prof-ext', name);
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
    delete env.ELECTRON_RUN_AS_NODE;
    const t0 = Date.now();
    execFile(electron, ['.', '--no-sandbox'], { cwd: root, env, timeout: 120000 }, (err, stdout, stderr) => {
      const ok = fs.existsSync(out);
      const size = ok ? fs.statSync(out).size : 0;
      console.log(`${ok ? 'OK  ' : 'FAIL'} ${c.name.padEnd(16)} ${((Date.now() - t0) / 1000).toFixed(1)}s ${(size / 1024).toFixed(0)}KB${err ? ' :: ' + String(stderr).slice(-200) : ''}`);
      const logFile = path.join(dir, 'runtime.log');
      if (fs.existsSync(logFile)) {
        const lines = fs.readFileSync(logFile, 'utf8').trim().split('\n');
        const hit = lines.filter((l) => /eval |shot failed|Error|ext:/.test(l)).slice(-3);
        if (hit.length) console.log(hit.map((l) => '     ' + l.slice(0, 320)).join('\n'));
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
