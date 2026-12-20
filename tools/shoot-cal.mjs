/**
 * 日历（标签栏日期胶囊 + 弹层）截图回归
 * 输出 .film/viewshots/cal-*.png
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = 'C:/qwuu/Aurora';
const electron = process.env.AURORA_EXE || path.join(root, 'node_modules/electron/dist/electron.exe');
const base = path.join(root, '.dev/ud-mapbase');
const outDir = path.join(root, '.film/viewshots');

const pad2 = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const now = new Date();
const day = (offset) => ymd(new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset));

const SEED = [
  { id: 'c1', date: day(0), time: '09:30', title: '产品评审 · 第三轮', cat: 'work', createdAt: 1 },
  { id: 'c2', date: day(0), time: '14:00', title: '和设计师对齐动效', cat: 'work', createdAt: 2 },
  { id: 'c3', date: day(0), time: '', title: '给妈妈打电话', cat: 'life', createdAt: 3 },
  { id: 'c4', date: day(2), time: '19:00', title: '林小满生日', cat: 'birthday', createdAt: 4 },
  { id: 'c5', date: day(4), time: '11:00', title: '体检', cat: 'life', createdAt: 5 },
  { id: 'c6', date: day(-3), time: '16:00', title: '发布 1.19', cat: 'work', createdAt: 6 }
];

const PRE = `const sleep = (ms) => new Promise((r) => setTimeout(r, ms));`;

const cases = [
  { name: 'cal-pill', theme: 'light', lang: 'zh-CN', eval: `(async () => { ${PRE} return JSON.stringify(window.__aurora.calState()); })()` },
  {
    name: 'cal-light',
    theme: 'light',
    lang: 'zh-CN',
    eval: `(async () => { ${PRE} window.__aurora.calOpen(true); await sleep(500); return JSON.stringify(window.__aurora.calState()); })()`
  },
  {
    name: 'cal-dark',
    theme: 'dark',
    lang: 'zh-CN',
    eval: `(async () => { ${PRE} window.__aurora.calOpen(true); await sleep(500); return JSON.stringify(window.__aurora.calState()); })()`
  },
  {
    name: 'cal-week',
    theme: 'light',
    lang: 'zh-CN',
    eval: `(async () => { ${PRE} window.__aurora.calOpen(true); await sleep(300); window.__aurora.calView('week'); await sleep(400); return JSON.stringify(window.__aurora.calState()); })()`
  },
  {
    name: 'cal-en',
    theme: 'dark',
    lang: 'en',
    eval: `(async () => { ${PRE} window.__aurora.calOpen(true); await sleep(500); return JSON.stringify(window.__aurora.calState()); })()`
  },
  {
    name: 'cal-add',
    theme: 'light',
    lang: 'zh-CN',
    eval: `(async () => {
      ${PRE}
      window.__aurora.calOpen(true);
      await sleep(400);
      window.__aurora.calAdd('整理发布说明', '20:00', 'life');
      await sleep(700);
      return JSON.stringify(window.__aurora.calState());
    })()`
  },
  {
    name: 'cal-edit',
    theme: 'light',
    lang: 'zh-CN',
    eval: `(async () => {
      ${PRE}
      window.__aurora.calOpen(true);
      await sleep(400);
      const row = document.querySelector('#cal-list .cal-ev');
      if (row) row.click();
      await sleep(400);
      return JSON.stringify(window.__aurora.calState());
    })()`
  },
  {
    name: 'cal-settings',
    theme: 'light',
    lang: 'zh-CN',
    eval: `(async () => {
      ${PRE}
      document.querySelector('#panel-tabs button[data-panel="settings"]').click();
      await sleep(500);
      const h = [...document.querySelectorAll('.prefs-group h3')].find((x) => /日历/.test(x.textContent));
      if (h) h.closest('.prefs-group').scrollIntoView({ block: 'center' });
      await sleep(400);
      return JSON.stringify({ ok: 1, has: !!h });
    })()`
  },
{
    name: 'cal-empty',
    theme: 'light',
    lang: 'zh-CN',
    eval: `(async () => { ${PRE} window.__aurora.calOpen(true); await sleep(350); window.__aurora.calSelect('${day(-1)}'); await sleep(300); return JSON.stringify(window.__aurora.calState()); })()`
  },
  {
    name: 'cal-next',
    theme: 'light',
    lang: 'zh-CN',
    eval: `(async () => {
      ${PRE}
      window.__aurora.calOpen(true);
      await sleep(350);
      document.getElementById('cal-next').click();
      await sleep(250);
      document.getElementById('cal-next').click();
      await sleep(400);
      return JSON.stringify(window.__aurora.calState());
    })()`
  },
  {
    name: 'cal-many',
    theme: 'light',
    lang: 'zh-CN',
    eval: `(async () => {
      ${PRE}
      window.__aurora.calOpen(true);
      await sleep(350);
      const list = [['08:00','晨会'],['10:00','需求梳理'],['12:30','午饭 · 小馆'],['15:00','写周报'],['18:30','健身'],['21:00','读《设计中的设计》']];
      for (const [t, n] of list) { window.__aurora.calAdd(n, t, 'work'); await sleep(160); }
      await sleep(500);
      return JSON.stringify(window.__aurora.calState());
    })()`
  },
  {
    name: 'cal-off',
    theme: 'light',
    lang: 'zh-CN',
    settings: { calendar: false },
    eval: `(async () => {
      ${PRE}
      await sleep(300);
      const pill = document.getElementById('cal');
      return JSON.stringify({ hidden: pill.hidden, weatherHidden: document.getElementById('weather').hidden });
    })()`
  },
  {
    name: 'cal-outside',
    theme: 'light',
    lang: 'zh-CN',
    eval: `(async () => {
      ${PRE}
      window.__aurora.calOpen(true);
      await sleep(350);
      document.querySelector('#start-view').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      await sleep(300);
      return JSON.stringify(window.__aurora.calState());
    })()`
  }
,
{
    name: 'cal-menu',
    theme: 'light',
    lang: 'zh-CN',
    eval: `(async () => {
      ${PRE}
      document.getElementById('btn-menu').click();
      await sleep(350);
      const row = [...document.querySelectorAll('.menu-pop .ctx-item, .menu-pop .am-item')].find((r) => /日历|Calendar/.test(r.textContent));
      if (row) row.click();
      await sleep(450);
      return JSON.stringify({ found: !!row, open: window.__aurora.calState().open });
    })()`
  },
  {
    name: 'cal-toggle',
    theme: 'light',
    lang: 'zh-CN',
    eval: `(async () => {
      ${PRE}
      document.querySelector('#panel-tabs button[data-panel="settings"]').click();
      await sleep(400);
      const sw = document.getElementById('set-calendar');
      const pill = document.getElementById('cal');
      const before = pill.hidden;
      sw.click();
      await sleep(450);
      const off = pill.hidden;
      sw.click();
      await sleep(450);
      const on = pill.hidden;
      return JSON.stringify({ before, off, on });
    })()`
  }
,
{
    name: 'cal-no-weather',
    theme: 'light',
    lang: 'zh-CN',
    settings: { weather: false },
    eval: `(async () => { ${PRE} window.__aurora.calOpen(true); await sleep(400); return JSON.stringify({ w: document.getElementById('weather').hidden, c: !document.getElementById('cal').hidden, open: window.__aurora.calState().open }); })()`
  },
  {
    name: 'cal-ja',
    theme: 'light',
    lang: 'ja',
    eval: `(async () => { ${PRE} window.__aurora.calOpen(true); await sleep(450); return JSON.stringify(window.__aurora.calState()); })()`
  },
  {
    name: 'cal-ko',
    theme: 'dark',
    lang: 'ko',
    eval: `(async () => { ${PRE} window.__aurora.calOpen(true); await sleep(450); return JSON.stringify(window.__aurora.calState()); })()`
  },
  {
    name: 'cal-zh-tw',
    theme: 'light',
    lang: 'zh-TW',
    eval: `(async () => { ${PRE} window.__aurora.calOpen(true); await sleep(450); return JSON.stringify(window.__aurora.calState()); })()`
  }
,
{
    name: 'cal-flow',
    theme: 'light',
    lang: 'zh-CN',
    eval: `(async () => {
      ${PRE}
      const log = [];
      window.__aurora.calOpen(true); await sleep(300);
      window.__aurora.calAdd('流程测试', '07:15'); await sleep(600);
      log.push(['added', window.__aurora.calState().rows]);
      const lastRow = [...document.querySelectorAll('#cal-list .cal-ev')].pop();
      lastRow.click(); await sleep(300);
      log.push(['editing', window.__aurora.calState().editing]);
      document.getElementById('cal-input').value = '流程测试（改）';
      document.getElementById('cal-add').querySelector('button').click();
      await sleep(600);
      log.push(['edited', [...document.querySelectorAll('#cal-list .ev-title')].map((x) => x.textContent)]);
      const row2 = [...document.querySelectorAll('#cal-list .cal-ev')].find((r) => /改/.test(r.textContent));
      row2.querySelector('.ev-del').click(); await sleep(600);
      log.push(['afterDelete', window.__aurora.calState().rows]);
      document.getElementById('cal-cancel').click();
      document.getElementById('cal-next').click(); await sleep(250);
      document.getElementById('cal-today').click(); await sleep(250);
      log.push(['today', window.__aurora.calState().month, window.__aurora.calState().selected]);
      window.__aurora.calView('week'); await sleep(300);
      log.push(['week', document.querySelectorAll('#cal-week .cal-wrow').length]);
      window.__aurora.calView('month'); await sleep(300);
      window.__aurora.calOpen(false); await sleep(200);
      log.push(['closed', window.__aurora.calState().open]);
      return JSON.stringify(log);
    })()`
  }
,
  {
    name: 'cal-settings-en',
    theme: 'dark',
    lang: 'en',
    eval: `(async () => {
      ${PRE}
      document.querySelector('#panel-tabs button[data-panel="settings"]').click();
      await sleep(500);
      const h = [...document.querySelectorAll('.prefs-group h3')].find((x) => /Calendar/.test(x.textContent));
      if (h) h.closest('.prefs-group').scrollIntoView({ block: 'center' });
      await sleep(400);
      return JSON.stringify({ ok: 1, has: !!h });
    })()`
  }
];

function prepare(name, theme, lang, extraSettings) {
  let dir = path.join(root, '.film/prof-cal', name);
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
  data.settings = {
    ...data.settings,
    theme,
    language: lang,
    sidebar: false,
    weather: true,
    calendar: true,
    calendarView: 'month',
    ...(extraSettings || {})
  };
  delete data.session;
  data.notes = [];
  data.calendar = SEED.map((x) => ({ ...x }));
  fs.writeFileSync(path.join(dir, 'aurora-data.json'), JSON.stringify(data, null, 2), 'utf8');
  return dir;
}

function shoot(c) {
  return new Promise((resolve) => {
    const dir = prepare(c.name, c.theme, c.lang, c.settings);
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
      console.log(`${ok ? 'OK  ' : 'FAIL'} ${c.name.padEnd(16)} ${((Date.now() - t0) / 1000).toFixed(1)}s${err ? ' :: ' + String(stderr).slice(-200) : ''}`);
      const logFile = path.join(root, 'runtime.log');
      if (fs.existsSync(logFile)) {
        const lines = fs.readFileSync(logFile, 'utf8').trim().split('\n');
        const hit = lines.filter((l) => /eval |shot failed|Error|error/.test(l)).slice(-3);
        if (hit.length) console.log(hit.map((l) => '     ' + l.slice(0, 500)).join('\n'));
      }
      resolve(ok);
    });
  });
}

fs.mkdirSync(outDir, { recursive: true });
const only = process.argv.slice(2);
const list = only.length ? cases.filter((c) => only.includes(c.name)) : cases;
for (const c of list) await shoot(c);
