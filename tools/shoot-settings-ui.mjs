/**
 * Aurora 设置页 UI 截图与结构自检工具
 * 用法：node tools/shoot-settings-ui.mjs [before|after] [nameFilter]
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = 'C:/qwuu/Aurora';
const electron = path.join(root, 'node_modules/electron/dist/electron.exe');
const outDir = path.join(root, '.film/viewshots');
const logFile = path.join(root, 'runtime.log');
const mode = process.argv[2] || 'before';
const tag = ['before', 'after'].includes(mode) ? mode : mode;
const only = process.argv[3];

fs.mkdirSync(outDir, { recursive: true });

function prepare(name, theme) {
  const dir = path.join(root, `.dev/profile-settings-${name}-${tag}`);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const base = path.join(root, '.dev/profile-dark/aurora-data.json');
  const data = fs.existsSync(base)
    ? JSON.parse(fs.readFileSync(base, 'utf8'))
    : { settings: {} };
  data.settings = {
    ...(data.settings || {}),
    theme,
    language: 'zh-CN',
    sidebar: false,
    weather: false,
    calendar: false,
    bookmarkBar: false,
    restoreSession: false,
    closeToTray: false
  };
  data.passwords = [];
  data.extensions = [];
  data.downloads = [];
  data.notes = [];
  delete data.session;
  fs.writeFileSync(path.join(dir, 'aurora-data.json'), JSON.stringify(data, null, 2), 'utf8');
  return dir;
}

function parseEval(slice) {
  const lines = slice.split(/\r?\n/).filter((l) => l.includes('] eval '));
  if (!lines.length) return null;
  const raw = lines[lines.length - 1].slice(lines[lines.length - 1].indexOf('] eval ') + 7);
  try {
    const text = JSON.parse(raw);
    return typeof text === 'string' ? JSON.parse(text) : text;
  } catch {
    return null;
  }
}

function evalFor(c) {
  const inner = `
    (() => {
      const pref = window.__prefs;
      pref.set({ theme: ${JSON.stringify(c.theme === 'dark' ? 'dark' : 'light')} });
      const key = ${JSON.stringify(c.sec || '')};
      if (key) {
        const el = document.getElementById('sec-' + key);
        const main = document.getElementById('main');
        if (el && main) {
          main.scrollTop = Math.max(0, main.scrollTop + (el.getBoundingClientRect().top - main.getBoundingClientRect().top) - 18);
          main.dispatchEvent(new Event('scroll'));
        }
      }
      ${c.search ? `pref.search(${JSON.stringify(c.search)});` : ''}
      ${c.focusSearch ? `document.getElementById('q').focus();` : ''}
      return true;
    })()`;
  const inspect = `
    (() => {
      const side = document.getElementById('side');
      const main = document.getElementById('main');
      const wrap = document.querySelector('.wrap');
      const active = document.querySelector('.nav-item.active');
      const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
      const navColor = active ? getComputedStyle(active).color : '';
      const navBg = active ? getComputedStyle(active).backgroundColor : '';
      let overlapRows = 0;
      const overlaps = [];
      document.querySelectorAll('.row').forEach((r) => {
        if (!r.classList.contains('filtered') && r.offsetParent !== null && getComputedStyle(r).flexDirection !== 'column') {
          const ctl = r.querySelector('.row-ctl');
          const txt = r.querySelector('.row-text');
          if (ctl && txt && ctl.getBoundingClientRect().left < txt.getBoundingClientRect().right - 1) {
            overlapRows++;
            overlaps.push({ label: (r.querySelector('.row-label') || {}).textContent || '', cls: r.className, ctlW: Math.round(ctl.getBoundingClientRect().width) });
          }
        }
      });
      // 卡片相邻间距检查
      const cardGaps = [];
      document.querySelectorAll('.sec').forEach((sec) => {
        const cards = [...sec.children].filter((el) => el.classList.contains('card') && el.offsetParent !== null);
        for (let i = 1; i < cards.length; i++) {
          const gap = cards[i].getBoundingClientRect().top - cards[i - 1].getBoundingClientRect().bottom;
          if (gap < 8) cardGaps.push({ sec: sec.id, gap: Math.round(gap) });
        }
      });
      const glider = document.querySelector('.nav-glider');
      const gliderDelta = glider && active ? Math.round(Math.abs(glider.getBoundingClientRect().top - active.getBoundingClientRect().top)) : -1;
      return {
        theme: document.documentElement.dataset.theme,
        accent, navColor, navBg,
        scrollTop: Math.round(main.scrollTop),
        activeNav: active ? active.dataset.sec : null,
        sideClientH: side.clientHeight, sideScrollH: side.scrollHeight,
        wrapW: Math.round(wrap.getBoundingClientRect().width),
        visibleRows: [...document.querySelectorAll('.row')].filter((r) => !r.classList.contains('filtered')).length,
        overlapRows, overlaps, cardGaps, gliderDelta,
        sideGroups: document.querySelectorAll('.side-group').length,
        searchState: window.__prefs.searchState()
      };
    })()`;
  return `(async () => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const A = window.__aurora;
    await sleep(800);
    A.openSettingsTab(${JSON.stringify(c.sec || '')});
    for (let i = 0; i < 50; i++) {
      const ok = await A.settingsEval('!!(window.__prefs && document.querySelectorAll(".row").length > 5)');
      if (ok) break;
      await sleep(150);
    }
    await sleep(600);
    await A.settingsEval(${JSON.stringify(inner)});
    await sleep(900);
    return JSON.stringify(await A.settingsEval(${JSON.stringify(inspect)}));
  })()`;
}

const cases = [
  { name: 'top-light', theme: 'light', sec: '' },
  { name: 'appearance-light', theme: 'light', sec: 'appearance' },
  { name: 'shortcuts-light', theme: 'light', sec: 'shortcuts' },
  { name: 'privacy-dark', theme: 'dark', sec: 'privacy' },
  { name: 'search-light', theme: 'light', sec: '', search: '密码' },
  { name: 'general-light', theme: 'light', sec: 'general' },
  { name: 'narrow-light', theme: 'light', sec: 'general', shotW: 740 },
  { name: 'medium-light', theme: 'light', sec: 'general', shotW: 840 }
];

const list = only ? cases.filter((c) => c.name.includes(only)) : cases;
for (const c of list) {
  const dir = prepare(c.name, c.theme);
  const out = path.join(outDir, `settings-${tag}-${c.name}.png`);
  fs.rmSync(out, { force: true });
  const before = fs.existsSync(logFile) ? fs.statSync(logFile).size : 0;
  const env = {
    ...process.env,
    AURORA_USERDATA: dir,
    AURORA_SHOT: out,
    AURORA_SHOT_W: String(c.shotW || 1440),
    AURORA_SHOT_H: '920',
    AURORA_SHOT_EVAL: evalFor(c),
    AURORA_UPDATE_API: 'http://127.0.0.1:9/latest',
    AURORA_UPDATE_NO_INSTALL: '1',
    AURORA_NO_DESKTOP_SHORTCUT: '1',
    AURORA_DOWNLOADS: path.join(dir, 'downloads')
  };
  delete env.ELECTRON_RUN_AS_NODE;
  await new Promise((resolve) => {
    execFile(electron, ['.', '--no-sandbox'], { cwd: root, env, timeout: 90000 }, (err) => {
      const ok = fs.existsSync(out);
      let result = null;
      try {
        result = parseEval(fs.readFileSync(logFile).slice(before).toString('utf8'));
      } catch {}
      console.log(`${ok ? 'OK  ' : 'FAIL'} ${c.name} -> ${path.basename(out)}`);
      console.log('  ' + JSON.stringify(result));
      resolve();
    });
  });
}
