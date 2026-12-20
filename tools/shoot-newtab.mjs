/**
 * 新标签页接管（chrome_url_overrides.newtab）回归
 * 输出 .film/viewshots/nt-*.png
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = 'C:/qwuu/Aurora';
const electron = process.env.AURORA_EXE || path.join(root, 'node_modules/electron/dist/electron.exe');
const base = path.join(root, '.dev/ud-mapbase');
const outDir = path.join(root, '.film/viewshots');

const ITAB = 'inedkoakiaeepjoblbiiipedngonadhn';
const INFINITY = 'hajlmbnnniemimmaehcefkamdadpjlfa';

const PRE = `
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const api = window.aurora;
  const install = async (id) => { try { await api.ext.installStore(id); } catch (e) { return 'ERR:' + (e.message || e); } await sleep(700); return 'ok'; };
  const newTab = async () => { document.getElementById('btn-new-tab').click(); await sleep(4200); };
  const tabsInfo = () => [...document.querySelectorAll('#tabs .tab')].map((t) => t.querySelector('.tab-title').textContent.trim());
  const wcState = () => {
    const v = document.querySelector('#webviews webview.active');
    return v ? { src: v.getAttribute('src'), url: (() => { try { return v.getURL(); } catch (e) { return 'ERR:' + e.message; } })() } : null;
  };
`;

const cases = [
  {
    name: 'nt-none',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      await newTab();
      await sleep(600);
      const v = document.querySelector('#webviews webview.active');
      return JSON.stringify({ nt: await api.ext.newTab(), tabs: tabsInfo(), webview: !!v });
    })()`
  },
  {
    name: 'nt-itab',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      const inst = await install('${ITAB}');
      const nt = await api.ext.newTab();
      await newTab();
      await sleep(5000);
      return JSON.stringify({ inst, nt, tabs: tabsInfo(), view: wcState() });
    })()`
  },
  {
    name: 'nt-infinity',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      ${PRE}
      const inst = await install('${INFINITY}');
      const nt = await api.ext.newTab();
      await newTab();
      await sleep(5000);
      return JSON.stringify({ inst, nt, tabs: tabsInfo(), view: wcState() });
    })()`
  }
];

function prepare(name, settings) {
  const dir = path.join(root, '.film/prof-newtab', name);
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
    execFile(electron, ['.', '--no-sandbox'], { cwd: root, env, timeout: 180000 }, (err, _stdout, stderr) => {
      const ok = fs.existsSync(out);
      console.log(`${ok ? 'OK  ' : 'FAIL'} ${c.name.padEnd(14)} ${((Date.now() - t0) / 1000).toFixed(1)}s${err ? ' :: ' + String(stderr).slice(-160) : ''}`);
      const logFile = path.join(dir, 'runtime.log');
      if (fs.existsSync(logFile)) {
        const lines = fs.readFileSync(logFile, 'utf8').trim().split('\n');
        const hit = lines.filter((l) => /eval |ext|shot failed|Error/.test(l)).slice(-6);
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
