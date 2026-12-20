/**
 * Aurora 1.4.0 宣传片 · 界面截图
 * 用 app 自带的 AURORA_SHOT 截图模式，为每个变体准备独立临时 profile
 * 输出：.film/shots14/<name>.png （1920×1233）
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = 'C:/qwuu/Aurora';
const electron = path.join(root, 'node_modules/electron/dist/electron.exe');
const base = path.join(root, '.dev/profile-dark/aurora-data.json');
const wallSrc = path.join(root, '.film/wall');
const outDir = path.join(root, '.film/shots14');
const profRoot = path.join(root, '.film/prof');
const W = 1920;
const H = 1233;

const TABS = `(async () => {
  const btn = document.getElementById('btn-new-tab');
  for (let i = 0; i < 3; i++) { btn.click(); await new Promise(r => setTimeout(r, 260)); }
  await new Promise(r => setTimeout(r, 1500));
  const titles = ['新标签页', 'stripe.com — 互联网基础设施', 'GitHub · Let\\'s build from here', 'MDN Web Docs'];
  const tabs = [...document.querySelectorAll('.tab')];
  tabs.forEach((t, i) => {
    const el = t.querySelector('.tab-title');
    if (el && titles[i]) el.textContent = titles[i];
  });
  return tabs.length;
})()`;

const variants = [
  {
    name: 'sidebar',
    settings: { theme: 'dark', sidebar: true, sidebarWidth: 268, accent: 'aurora', language: 'zh-CN' },
    eval: TABS
  },
  {
    name: 'accent-violet',
    settings: { theme: 'dark', sidebar: false, accent: 'violet', newTabBgType: 'default', language: 'zh-CN' }
  },
  {
    name: 'accent-forest-light',
    settings: { theme: 'light', sidebar: false, accent: 'forest', newTabBgType: 'default', language: 'zh-CN' }
  },
  {
    name: 'nt-color',
    settings: { theme: 'dark', accent: 'violet', newTabBgType: 'color', newTabBgColor: '#1b2340', language: 'zh-CN' }
  },
  {
    name: 'nt-wall-dark',
    settings: { theme: 'dark', accent: 'aurora', newTabBgType: 'image', newTabBgImage: 'aurora.jpg', language: 'zh-CN' }
  },
  {
    name: 'nt-wall-light',
    settings: { theme: 'light', accent: 'amber', newTabBgType: 'image', newTabBgImage: 'dawn.jpg', language: 'zh-CN' }
  },
  {
    name: 'lang-en',
    settings: { theme: 'dark', accent: 'indigo', newTabBgType: 'default', language: 'en' }
  },
  {
    name: 'lang-ja',
    settings: { theme: 'light', accent: 'rose', newTabBgType: 'default', language: 'ja' }
  },
  {
    name: 'settings-accent',
    settings: { theme: 'dark', accent: 'violet', newTabBgType: 'default', language: 'zh-CN' },
    eval: `(async () => {
      document.querySelector('#panel-tabs button[data-panel="settings"]').click();
      await new Promise(r => setTimeout(r, 400));
      document.getElementById('set-accent').scrollIntoView({ block: 'center' });
      const p = document.getElementById('about-path'); if (p) p.style.display = 'none';
      await new Promise(r => setTimeout(r, 350));
      return document.getElementById('panel').className;
    })()`
  },
  {
    name: 'settings-nt',
    settings: { theme: 'dark', accent: 'violet', newTabBgType: 'image', newTabBgImage: 'aurora.jpg', language: 'zh-CN' },
    eval: `(async () => {
      document.querySelector('#panel-tabs button[data-panel="settings"]').click();
      await new Promise(r => setTimeout(r, 400));
      document.getElementById('set-nt-type').scrollIntoView({ block: 'center' });
      const p = document.getElementById('about-path'); if (p) p.style.display = 'none';
      await new Promise(r => setTimeout(r, 350));
      return document.getElementById('panel').className;
    })()`
  }
];

function prepare(v) {
  const dir = path.join(profRoot, v.name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(path.join(dir, 'wallpapers'), { recursive: true });
  const data = JSON.parse(fs.readFileSync(base, 'utf8'));
  // 壁纸：复制进该 profile 的 wallpapers/
  for (const f of fs.readdirSync(wallSrc)) {
    fs.copyFileSync(path.join(wallSrc, f), path.join(dir, 'wallpapers', f));
  }
  const s = { ...data.settings, ...v.settings };
  if (s.newTabBgImage) s.newTabBgImage = path.join(dir, 'wallpapers', s.newTabBgImage).replace(/\\/g, '/');
  data.settings = s;
  fs.writeFileSync(path.join(dir, 'aurora-data.json'), JSON.stringify(data, null, 2), 'utf8');
  return dir;
}

function shoot(v) {
  return new Promise((resolve) => {
    const dir = prepare(v);
    const out = path.join(outDir, `${v.name}.png`);
    const env = {
      ...process.env,
      AURORA_USERDATA: dir,
      AURORA_SHOT: out.replace(/\\/g, '/'),
      AURORA_SHOT_W: String(W),
      AURORA_SHOT_H: String(H)
    };
    if (v.eval) env.AURORA_SHOT_EVAL = v.eval;
    const t0 = Date.now();
    execFile(electron, ['.', '--no-sandbox'], { cwd: root, env, timeout: 60000 }, (err, stdout, stderr) => {
      const ok = fs.existsSync(out);
      const size = ok ? fs.statSync(out).size : 0;
      console.log(`${ok ? 'OK  ' : 'FAIL'} ${v.name.padEnd(20)} ${((Date.now() - t0) / 1000).toFixed(1)}s ${(size / 1024).toFixed(0)}KB${err ? ' :: ' + String(stderr).slice(-300) : ''}`);
      resolve(ok);
    });
  });
}

fs.mkdirSync(outDir, { recursive: true });
const only = process.argv.slice(2);
const list = only.length ? variants.filter((v) => only.includes(v.name)) : variants;
for (const v of list) await shoot(v);

