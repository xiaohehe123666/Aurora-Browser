/** 1.26 真实 favicon（深色）截图：标签页 / 书签栏 / 新标签页 / 历史 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = 'C:/qwuu/Aurora';
const electron = process.env.AURORA_EXE || path.join(root, 'node_modules/electron/dist/electron.exe');
const outDir = path.join(root, '.film/viewshots');

const sites = [
  ['爱奇艺', 'https://www.iqiyi.com/'],
  ['哔哩哔哩', 'https://www.bilibili.com/'],
  ['知乎', 'https://www.zhihu.com/'],
  ['百度', 'https://www.baidu.com/'],
  ['淘宝', 'https://www.taobao.com/'],
  ['京东', 'https://www.jd.com/'],
  ['微博', 'https://weibo.com/'],
  ['GitHub', 'https://github.com/']
];

function prepare(name) {
  const dir = path.join(root, '.film/prof-130', name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const data = JSON.parse(fs.readFileSync(path.join(root, '.dev/profile-dark/aurora-data.json'), 'utf8'));
  data.settings = { ...data.settings, theme: 'dark', language: 'zh-CN', sidebar: false, weather: false, calendar: false, bookmarkBar: true };
  delete data.session;
  const now = Date.now();
  data.bookmarks = sites.map(([title, url], i) => ({ id: 'fr' + i, title, url, addedAt: now - i }));
  data.history = sites.map(([title, url], i) => ({ id: 'fr' + i, title, url, time: now - i * 1000, count: 1 }));
  fs.writeFileSync(path.join(dir, 'aurora-data.json'), JSON.stringify(data, null, 2), 'utf8');
  return dir;
}

const OPEN = `
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const A = window.__aurora;
  ${JSON.stringify(sites.map((s) => s[1]))}.forEach((u) => A.newTab(u));
  await sleep(16000);
`;

const cases = [
  {
    name: 'f30-fav-home',
    eval: `(async () => {
      ${OPEN}
      document.getElementById('btn-new-tab').click();
      await sleep(4500);
      return JSON.stringify({ tabs: document.querySelectorAll('#tabs .tab').length });
    })()`
  },
  {
    name: 'f30-fav-hist',
    eval: `(async () => {
      ${OPEN}
      document.getElementById('btn-new-tab').click();
      await sleep(4200);
      document.querySelector('#panel-tabs button[data-panel="history"]').click();
      await sleep(900);
      return JSON.stringify({ rows: document.querySelectorAll('#hist-list .row, #panel-history .row').length });
    })()`
  }
];

function shoot(c) {
  return new Promise((resolve) => {
    const dir = prepare(c.name);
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
    execFile(electron, ['.', '--no-sandbox'], { cwd: root, env, timeout: 180000, maxBuffer: 1 << 24 }, (err, _o, stderr) => {
      const ok = fs.existsSync(out);
      console.log(`${ok ? 'OK  ' : 'FAIL'} ${c.name} ${((Date.now() - t0) / 1000).toFixed(1)}s${err ? ' :: ' + String(stderr).slice(-200) : ''}`);
      resolve(ok);
    });
  });
}

fs.mkdirSync(outDir, { recursive: true });
const only = process.argv.slice(2);
const list = only.length ? cases.filter((c) => only.includes(c.name)) : cases;
for (const c of list) await shoot(c);