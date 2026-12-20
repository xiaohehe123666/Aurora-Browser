/** 真实站点图标探测：看哪些站点仍拿不到 favicon（临时排查用） */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = 'C:/qwuu/Aurora';
const electron = process.env.AURORA_EXE || path.join(root, 'node_modules/electron/dist/electron.exe');
const out = path.join(root, '.film/viewshots/fav-real.png');
const dir = path.join(root, '.film/prof-fav-real');
const sites = [
  ['爱奇艺', 'https://www.iqiyi.com/'],
  ['必应搜索', 'https://cn.bing.com/search?q=aiqiyi'],
  ['哔哩哔哩', 'https://www.bilibili.com/'],
  ['知乎', 'https://www.zhihu.com/'],
  ['百度', 'https://www.baidu.com/'],
  ['淘宝', 'https://www.taobao.com/'],
  ['京东', 'https://www.jd.com/'],
  ['微博', 'https://weibo.com/']
];

fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
const data = JSON.parse(fs.readFileSync(path.join(root, '.dev/profile-dark/aurora-data.json'), 'utf8'));
data.settings = { ...data.settings, theme: 'light', language: 'zh-CN', sidebar: false, weather: false, calendar: false, bookmarkBar: true };
delete data.session;
const now = Date.now();
data.bookmarks = sites.map(([title, url], i) => ({ id: 'fr' + i, title, url, addedAt: now - i }));
data.history = sites.map(([title, url], i) => ({ id: 'fr' + i, title, url, time: now - i * 1000, count: 1 }));
fs.writeFileSync(path.join(dir, 'aurora-data.json'), JSON.stringify(data, null, 2), 'utf8');

const EVAL = `(async () => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const A = window.__aurora;
  const urls = ${JSON.stringify(sites.map((s) => s[1]))};
  urls.forEach((u) => A.newTab(u));
  await sleep(14000);
  const pick = (el) => {
    const img = el.querySelector('img');
    return { cls: el.className, letter: el.classList.contains('mono') ? el.textContent : null, mg: el.style.getPropertyValue('--mg'), img: img ? img.getAttribute('src') : null };
  };
  return {
    tabs: [...document.querySelectorAll('#tabs .tab')].map((t) => ({ title: t.querySelector('.tab-title').textContent.slice(0, 14), ...pick(t.querySelector('.tab-fav')) })),
    quick: [...document.querySelectorAll('#quick-grid .qt-icon')].map((el, i) => ({ site: ${JSON.stringify(sites.map((s) => s[0]))}[i], ...pick(el) }))
  };
})()`;

const logFile = path.join(root, 'runtime.log');
const before = fs.existsSync(logFile) ? fs.statSync(logFile).size : 0;
const env = { ...process.env, AURORA_USERDATA: dir, AURORA_SHOT: out.replace(/\\/g, '/'), AURORA_SHOT_W: '1440', AURORA_SHOT_H: '900', AURORA_SHOT_EVAL: EVAL };
delete env.ELECTRON_RUN_AS_NODE;
execFile(electron, ['.', '--no-sandbox'], { cwd: root, env, timeout: 180000, maxBuffer: 1 << 24 }, (err, _o, stderr) => {
  console.log('done', err ? String(stderr).slice(-200) : '');
  const lines = fs.readFileSync(logFile).slice(before).toString('utf8').split('\n');
  const ev = lines.find((l) => /\] eval /.test(l));
  if (ev) {
    const raw = ev.replace(/^.*\] eval /, '');
    let r; try { r = JSON.parse(raw); } catch { r = raw; }
    if (typeof r === 'object') {
      console.log('tabs:'); (r.tabs || []).forEach((x) => console.log('  ', x.title, '|', x.cls, '|', x.letter, '|', x.mg, '|', x.img || ''));
      console.log('quick:'); (r.quick || []).forEach((x) => console.log('  ', x.site, '|', x.cls, '|', x.letter, '|', x.mg, '|', x.img || ''));
    } else console.log(raw.slice(0, 500));
  }
  const errs = lines.filter((l) => /renderer\[3\]|Uncaught|TypeError|ReferenceError|shot failed/.test(l)).slice(-5);
  if (errs.length) console.log(errs.map((l) => '  ' + l.slice(0, 300)).join('\n'));
});