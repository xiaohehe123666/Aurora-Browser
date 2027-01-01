import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = 'C:/qwuu/Aurora';
const electron = path.join(root, 'node_modules/electron/dist/electron.exe');
const outDir = path.join(root, '.film/viewshots');
const logFile = path.join(root, 'runtime.log');
const base = path.join(root, '.dev/ud-mapbase/aurora-data.json');
const fallback = path.join(root, '.dev/profile-dark/aurora-data.json');

function prepare(name) {
  const dir = path.join(root, '.dev/profile-i18n', name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const src = fs.existsSync(base) ? base : fallback;
  const data = JSON.parse(fs.readFileSync(src, 'utf8'));
  data.settings = {
    ...data.settings,
    theme: 'light', language: 'zh-CN', sidebar: false, weather: false, calendar: false,
    bookmarkBar: false, restoreSession: false, closeToTray: false, askDownloadPath: false
  };
  data.passwords = []; data.passwordNever = []; delete data.session;
  data.extensions = []; data.zoomBySite = {}; data.notes = []; data.downloads = [];
  data.sitePermissions = {}; data.workspaces = { list: [], activeId: '', snapshots: {}, groups: [] }; data.pwa = [];
  fs.writeFileSync(path.join(dir, 'aurora-data.json'), JSON.stringify(data, null, 2), 'utf8');
  return dir;
}

function parseEval(slice) {
  const lines = slice.split(/\r?\n/).filter((l) => l.includes('] eval '));
  if (!lines.length) return null;
  const raw = lines[lines.length - 1].slice(lines[lines.length - 1].indexOf('] eval ') + 7);
  try { const text = JSON.parse(raw); return typeof text === 'string' ? JSON.parse(text) : text; } catch { return null; }
}

function runCase(c) {
  return new Promise((resolve) => {
    const dir = prepare(c.name);
    const out = path.join(outDir, `${c.name}.png`).replace(/\\/g, '/');
    fs.rmSync(out, { force: true });
    const before = fs.existsSync(logFile) ? fs.statSync(logFile).size : 0;
    const env = {
      ...process.env, AURORA_USERDATA: dir, AURORA_SHOT: out,
      AURORA_SHOT_W: '1440', AURORA_SHOT_H: '900', AURORA_SHOT_EVAL: c.eval,
      AURORA_UPDATE_API: 'http://127.0.0.1:9/latest', AURORA_UPDATE_NO_INSTALL: '1',
      AURORA_NO_DESKTOP_SHORTCUT: '1', AURORA_DOWNLOADS: path.join(dir, 'downloads')
    };
    delete env.ELECTRON_RUN_AS_NODE;
    execFile(electron, ['.', '--no-sandbox'], { cwd: root, env, timeout: 180000 }, (err) => {
      let result = null;
      try { result = parseEval(fs.readFileSync(logFile).slice(before).toString('utf8')); } catch {}
      console.log(`${fs.existsSync(out) ? 'OK' : 'FAIL'} ${c.name}${err ? ' :: ' + String(err).slice(-160) : ''}`);
      console.log('RESULT ' + JSON.stringify(result, null, 2));
      resolve();
    });
  });
}

const sleep = `const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const A = window.__aurora;`;

const cases = [
  {
    name: '144-i18n-menu',
    eval: `(async () => {
      ${sleep}
      await sleep(1100);
      A.openAppMenu(); await sleep(200);
      const main = A.appMenuState();
      A.appMenuSub('更多'); await sleep(260);
      const more = A.appMenuState();
      const uiRow = document.querySelector('.am-sub [data-act="ui-lang"]');
      uiRow.dispatchEvent(new MouseEvent('mouseenter')); await sleep(320);
      const lv2 = document.querySelector('.am-sub[data-level="2"]');
      const langs = lv2 ? [...lv2.querySelectorAll('.am-label')].map(x => x.textContent) : [];
      // keep both menus open for screenshot
      return JSON.stringify({ main: main.labels, moreCount: more.subLabels.length, more: more.subLabels, langs });
    })()`
  },
  {
    name: '144-i18n-langs',
    eval: `(async () => {
      ${sleep}
      await sleep(1100);
      const labels = async () => {
        A.openAppMenu(); await sleep(120);
        const m = A.appMenuState();
        const more = document.querySelector('.app-menu [data-act="more"]');
        more.dispatchEvent(new MouseEvent('mouseenter')); await sleep(200);
        const s = A.appMenuState();
        return { main: m.labels, sub: s.subLabels };
      };
      const pick = async (code) => {
        A.openAppMenu(); await sleep(120);
        const more = document.querySelector('.app-menu [data-act="more"]');
        more.dispatchEvent(new MouseEvent('mouseenter')); await sleep(200);
        const r = document.querySelector('.am-sub [data-act="ui-lang"]');
        r.dispatchEvent(new MouseEvent('mouseenter')); await sleep(250);
        const item = document.querySelector('.am-sub[data-level="2"] [data-act="uil-' + code + '"]');
        if (!item) return 'missing';
        item.click(); await sleep(600);
        return document.documentElement.lang;
      };
      const out = {};
      for (const code of ['en', 'fr', 'de', 'es', 'ru', 'ja', 'ko', 'zh-TW', 'zh-CN']) {
        const lang = await pick(code);
        const L = await labels();
        const all = [...L.main, ...L.sub];
        const han = code === 'zh-CN' || code === 'zh-TW' ? [] : all.filter(x => /[\\u4e00-\\u9fff]/.test(x) && !/Aurora/.test(x));
        out[code] = { lang, main: L.main, subCount: L.sub.length, han };
        A.closeMenus ? A.closeMenus() : document.body.click();
      }
      return JSON.stringify(out);
    })()`
  }
];

for (const c of cases) await runCase(c);