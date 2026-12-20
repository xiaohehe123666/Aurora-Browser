/**
 * 新标签页设置（右上角齿轮）截图：验证入口位置、面板布局、各项开关与显隐
 * 输出 .film/ntshots/<name>.png
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = 'C:/qwuu/Aurora';
const electron = path.join(root, 'node_modules/electron/dist/electron.exe');
const base = path.join(root, '.dev/ud-mapbase');
const outDir = path.join(root, '.film/ntshots');

const OPEN = `(async () => {
  await new Promise(r => setTimeout(r, 1600));
  return 'ok';
})()`;

const OPEN_POP = `(async () => {
  await new Promise(r => setTimeout(r, 1600));
  document.getElementById('nt-gear').click();
  await new Promise(r => setTimeout(r, 400));
  return 'open=' + document.getElementById('nt-pop').hidden;
})()`;

const cases = [
  { name: 'nt-gear-light', settings: { theme: 'light', language: 'zh-CN' } },
  { name: 'nt-gear-dark', settings: { theme: 'dark', language: 'zh-CN' } },
  { name: 'nt-open-light', settings: { theme: 'light', language: 'zh-CN' }, eval: OPEN_POP },
  { name: 'nt-open-dark', settings: { theme: 'dark', language: 'zh-CN' }, eval: OPEN_POP },
  { name: 'nt-open-en', settings: { theme: 'light', language: 'en' }, eval: OPEN_POP },
  {
    name: 'nt-color',
    settings: { theme: 'light', language: 'zh-CN', newTabBgType: 'color', newTabBgColor: '#e3e0f7' },
    eval: OPEN_POP
  },
  {
    name: 'nt-image',
    settings: {
      theme: 'light', language: 'zh-CN',
      newTabBgType: 'image',
      newTabBgImage: 'C:/qwuu/Aurora/assets/mascot/aurora-mascot-light.png'
    },
    eval: OPEN_POP
  },
  {
    name: 'nt-short',
    w: 900, h: 620,
    settings: { theme: 'light', language: 'zh-CN' },
    eval: OPEN_POP
  },
  {
    name: 'nt-dismiss',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      await new Promise(r => setTimeout(r, 1600));
      const gear = document.getElementById('nt-gear');
      const pop = document.getElementById('nt-pop');
      gear.click();
      await new Promise(r => setTimeout(r, 300));
      const a = pop.hidden;
      document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      await new Promise(r => setTimeout(r, 300));
      const b = pop.hidden;
      gear.click();
      await new Promise(r => setTimeout(r, 300));
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await new Promise(r => setTimeout(r, 300));
      const c = pop.hidden;
      return 'open=' + a + ' afterOutside=' + b + ' afterEsc=' + c + ' aria=' + gear.getAttribute('aria-expanded');
    })()`
  },
  {
    name: 'nt-i18n',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      await new Promise(r => setTimeout(r, 1600));
      document.getElementById('nt-gear').click();
      await new Promise(r => setTimeout(r, 300));
      document.querySelector('#panel-tabs button[data-panel="settings"]').click();
      await new Promise(r => setTimeout(r, 500));
      const sel = document.getElementById('set-lang');
      sel.value = 'en';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      await new Promise(r => setTimeout(r, 900));
      const title = document.querySelector('.ntp-head span').textContent;
      const labels = [...document.querySelectorAll('.ntp-label')].map(x => x.textContent.trim()).join('/');
      const full = document.getElementById('ntp-full').textContent;
      document.getElementById('ntp-full').click();
      await new Promise(r => setTimeout(r, 500));
      const tab = document.querySelector('#panel-tabs button.active').textContent;
      return title + ' | ' + labels + ' | ' + full + ' | panel=' + tab + ' popHidden=' + document.getElementById('nt-pop').hidden;
    })()`
  },
  {
    name: 'nt-settings',
    settings: { theme: 'light', language: 'zh-CN', newTabShowQuick: false },
    eval: `(async () => {
      await new Promise(r => setTimeout(r, 1600));
      document.querySelector('#panel-tabs button[data-panel="settings"]').click();
      await new Promise(r => setTimeout(r, 700));
      const g = [...document.querySelectorAll('.prefs-group h3')].find(h => h.textContent.trim() === '新标签页');
      if (g) g.parentElement.scrollIntoView({ block: 'center' });
      await new Promise(r => setTimeout(r, 400));
      const q = document.getElementById('set-nt-quick').checked;
      const r = document.getElementById('set-nt-recent').checked;
      return 'quick=' + q + ' recent=' + r;
    })()`
  },
  {
    name: 'nt-scroll',
    w: 900, h: 520,
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      await new Promise(r => setTimeout(r, 1600));
      const v = document.getElementById('start-view');
      v.scrollTop = 260;
      await new Promise(r => setTimeout(r, 300));
      document.getElementById('nt-gear').click();
      await new Promise(r => setTimeout(r, 400));
      return 'scroll=' + v.scrollTop;
    })()`
  },
  {
    name: 'nt-hidden',
    settings: {
      theme: 'light', language: 'zh-CN',
      newTabShowQuick: false, newTabShowRecent: false, newTabShowGreet: false
    }
  },
  {
    name: 'nt-toggle',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      await new Promise(r => setTimeout(r, 1600));
      document.getElementById('nt-gear').click();
      await new Promise(r => setTimeout(r, 300));
      const before = document.getElementById('quick-section').hidden;
      const box = document.getElementById('ntp-quick');
      box.click();
      await new Promise(r => setTimeout(r, 900));
      const after = document.getElementById('quick-section').hidden;
      const recentBox = document.getElementById('ntp-recent');
      recentBox.click();
      await new Promise(r => setTimeout(r, 900));
      // 打开完整设置，确认双向同步
      document.querySelector('#panel-tabs button[data-panel="settings"]').click();
      await new Promise(r => setTimeout(r, 700));
      const g = [...document.querySelectorAll('.prefs-group h3')].find(h => h.textContent.trim() === '新标签页');
      if (g) g.parentElement.scrollIntoView({ block: 'center' });
      await new Promise(r => setTimeout(r, 400));
      const typeActive = document.querySelector('#set-nt-type button.active');
      return 'quick ' + before + '->' + after + ' | type=' + (typeActive && typeActive.dataset.value);
    })()`
  },
  {
    name: 'nt-search-engine',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      await new Promise(r => setTimeout(r, 1600));
      document.getElementById('nt-gear').click();
      await new Promise(r => setTimeout(r, 300));
      const sel = document.getElementById('ntp-search');
      sel.value = 'baidu';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      await new Promise(r => setTimeout(r, 900));
      return 'engine=' + document.getElementById('start-engine').textContent;
    })()`
  }
];

function prepare(name, settings) {
  const dir = path.join(root, '.film/prof-nt', name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const src = fs.existsSync(path.join(base, 'aurora-data.json'))
    ? path.join(base, 'aurora-data.json')
    : path.join(root, '.dev/profile/aurora-data.json');
  const data = JSON.parse(fs.readFileSync(src, 'utf8'));
  data.settings = { ...data.settings, theme: 'light', language: 'zh-CN', sidebar: false, ...settings };
  data.settings = { ...data.settings };
  delete data.session;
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
      AURORA_SHOT_W: String(c.w || 1440),
      AURORA_SHOT_H: String(c.h || 900),
      AURORA_SHOT_EVAL: c.eval || OPEN
    };
    const t0 = Date.now();
    execFile(electron, ['.', '--no-sandbox'], { cwd: root, env, timeout: 90000 }, (err, stdout, stderr) => {
      const ok = fs.existsSync(out);
      const size = ok ? fs.statSync(out).size : 0;
      console.log(`${ok ? 'OK  ' : 'FAIL'} ${c.name.padEnd(16)} ${((Date.now() - t0) / 1000).toFixed(1)}s ${(size / 1024).toFixed(0)}KB${err ? ' :: ' + String(stderr).slice(-300) : ''}`);
      resolve(ok);
    });
  });
}

fs.mkdirSync(outDir, { recursive: true });
const only = process.argv.slice(2);
const list = only.length ? cases.filter((c) => only.includes(c.name)) : cases;
for (const c of list) await shoot(c);
