/**
 * 天气胶囊截图：验证标签栏右上角的图标/温度与展开面板
 * 输出 .film/wxshots/<name>.png
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = 'C:/qwuu/Aurora';
const electron = process.env.AURORA_EXE || path.join(root, 'node_modules/electron/dist/electron.exe');
const base = path.join(root, '.dev/ud-mapbase');
const outDir = path.join(root, '.film/wxshots');

const OPEN = `(async () => {
  await new Promise(r => setTimeout(r, 6500));
  return 'ok';
})()`;

const cases = [
  { name: 'wx-pill-light', settings: { theme: 'light', language: 'zh-CN' } },
  { name: 'wx-pill-dark', settings: { theme: 'dark', language: 'zh-CN' } },
  {
    name: 'wx-pop-light',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      await new Promise(r => setTimeout(r, 6500));
      const pill = document.getElementById('wx-pill');
      const r1 = pill ? 'pill' : 'no-pill';
      pill.click();
      await new Promise(r => setTimeout(r, 600));
      return r1 + '|open=' + document.getElementById('wx-pop').hidden + '|aria=' + pill.getAttribute('aria-expanded') + '|html=' + (document.getElementById('wx-hours').innerHTML.length);
    })()`
  },
  {
    name: 'wx-pop-dark',
    settings: { theme: 'dark', language: 'zh-CN' },
    eval: `(async () => {
      await new Promise(r => setTimeout(r, 6500));
      const pill = document.getElementById('wx-pill');
      const r1 = pill ? 'pill' : 'no-pill';
      pill.click();
      await new Promise(r => setTimeout(r, 600));
      return r1 + '|open=' + document.getElementById('wx-pop').hidden + '|aria=' + pill.getAttribute('aria-expanded') + '|html=' + (document.getElementById('wx-hours').innerHTML.length);
    })()`
  },
  {
    name: 'wx-pop-en',
    settings: { theme: 'dark', language: 'en' },
    eval: `(async () => {
      await new Promise(r => setTimeout(r, 6500));
      document.getElementById('wx-pill').click();
      await new Promise(r => setTimeout(r, 600));
      return 'pop';
    })()`
  },
  {
    name: 'wx-find-tw',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      await new Promise(r => setTimeout(r, 6500));
      document.getElementById('wx-pill').click();
      await new Promise(r => setTimeout(r, 400));
      document.getElementById('wx-city').click();
      await new Promise(r => setTimeout(r, 300));
      const q = document.getElementById('wx-q');
      q.value = '台湾';
      q.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise(r => setTimeout(r, 2600));
      const rows = [...document.querySelectorAll('#wx-find-list .wx-find-row')].map(x => x.textContent.trim());
      return JSON.stringify(rows);
    })()`
  },
  {
    name: 'wx-pick-tw',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      await new Promise(r => setTimeout(r, 6500));
      document.getElementById('wx-pill').click();
      await new Promise(r => setTimeout(r, 400));
      document.getElementById('wx-city').click();
      await new Promise(r => setTimeout(r, 300));
      const q = document.getElementById('wx-q');
      q.value = '台湾';
      q.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise(r => setTimeout(r, 2600));
      const first = document.querySelector('#wx-find-list .wx-find-row');
      first.click();
      await new Promise(r => setTimeout(r, 4200));
      return 'place=' + document.getElementById('wx-place').textContent.trim();
    })()`
  },
  {
    name: 'wx-find-tp',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      await new Promise(r => setTimeout(r, 6500));
      document.getElementById('wx-pill').click();
      await new Promise(r => setTimeout(r, 400));
      document.getElementById('wx-city').click();
      await new Promise(r => setTimeout(r, 300));
      const q = document.getElementById('wx-q');
      q.value = '台北';
      q.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise(r => setTimeout(r, 2600));
      return [...document.querySelectorAll('#wx-find-list .wx-find-row')].map(x => x.textContent.trim()).join(' | ');
    })()`
  },
  {
    name: 'wx-find-hk',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      await new Promise(r => setTimeout(r, 6500));
      document.getElementById('wx-pill').click();
      await new Promise(r => setTimeout(r, 400));
      document.getElementById('wx-city').click();
      await new Promise(r => setTimeout(r, 300));
      const q = document.getElementById('wx-q');
      q.value = '香港';
      q.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise(r => setTimeout(r, 2600));
      return [...document.querySelectorAll('#wx-find-list .wx-find-row')].map(x => x.textContent.trim()).join(' | ');
    })()`
  },
  {
    name: 'wx-find-tw-en',
    settings: { theme: 'dark', language: 'en' },
    eval: `(async () => {
      await new Promise(r => setTimeout(r, 6500));
      document.getElementById('wx-pill').click();
      await new Promise(r => setTimeout(r, 400));
      document.getElementById('wx-city').click();
      await new Promise(r => setTimeout(r, 300));
      const q = document.getElementById('wx-q');
      q.value = 'Taiwan';
      q.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise(r => setTimeout(r, 2600));
      return [...document.querySelectorAll('#wx-find-list .wx-find-row')].map(x => x.textContent.trim()).join(' | ');
    })()`
  },
  {
    name: 'wx-model-open',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      await new Promise(r => setTimeout(r, 6500));
      document.getElementById('wx-pill').click();
      await new Promise(r => setTimeout(r, 450));
      document.getElementById('wx-model').click();
      await new Promise(r => setTimeout(r, 500));
      return 'models=' + (document.getElementById('wx-models').hidden ? 'hidden' : 'open') + '|rows=' + document.querySelectorAll('.wx-model-row').length;
    })()`
  },
  {
    name: 'wx-model-dark',
    settings: { theme: 'dark', language: 'zh-CN' },
    eval: `(async () => {
      await new Promise(r => setTimeout(r, 6500));
      document.getElementById('wx-pill').click();
      await new Promise(r => setTimeout(r, 450));
      document.getElementById('wx-model').click();
      await new Promise(r => setTimeout(r, 500));
      return 'dark';
    })()`
  },
  {
    name: 'wx-model-en',
    settings: { theme: 'dark', language: 'en' },
    eval: `(async () => {
      await new Promise(r => setTimeout(r, 6500));
      document.getElementById('wx-pill').click();
      await new Promise(r => setTimeout(r, 450));
      document.getElementById('wx-model').click();
      await new Promise(r => setTimeout(r, 500));
      return [...document.querySelectorAll('.wx-model-row')].map(x => x.textContent.trim()).join(' | ');
    })()`
  },
  {
    name: 'wx-model-pick',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      await new Promise(r => setTimeout(r, 6500));
      const before = 'credit=' + document.getElementById('wx-credit').textContent;
      document.getElementById('wx-pill').click();
      await new Promise(r => setTimeout(r, 450));
      document.getElementById('wx-model').click();
      await new Promise(r => setTimeout(r, 450));
      document.querySelector('.wx-model-row[data-id="ecmwf_ifs025"]').click();
      await new Promise(r => setTimeout(r, 4200));
      return before + '|after=' + document.getElementById('wx-credit').textContent + '|temp=' + document.getElementById('wx-temp').textContent;
    })()`
  },
  {
    name: 'wx-model-cma',
    settings: { theme: 'light', language: 'zh-CN', weatherModel: 'cma_grapes_global' },
    eval: `(async () => {
      await new Promise(r => setTimeout(r, 6500));
      document.getElementById('wx-pill').click();
      await new Promise(r => setTimeout(r, 600));
      return 'credit=' + document.getElementById('wx-credit').textContent + '|temp=' + document.getElementById('wx-temp').textContent;
    })()`
  },
  {
    name: 'wx-model-settings',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      await new Promise(r => setTimeout(r, 2000));
      document.querySelector('#panel-tabs button[data-panel="settings"]').click();
      await new Promise(r => setTimeout(r, 700));
      const g = [...document.querySelectorAll('.prefs-group h3')].find(h => h.textContent.trim() === '天气');
      if (g) g.parentElement.scrollIntoView({ block: 'center' });
      await new Promise(r => setTimeout(r, 500));
      return 'model=' + document.getElementById('set-wx-model').value + '|options=' + document.getElementById('set-wx-model').options.length;
    })()`
  },
  {
    name: 'wx-model-settings-pick',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      await new Promise(r => setTimeout(r, 6500));
      document.querySelector('#panel-tabs button[data-panel="settings"]').click();
      await new Promise(r => setTimeout(r, 600));
      const sel = document.getElementById('set-wx-model');
      sel.value = 'jma_seamless';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      await new Promise(r => setTimeout(r, 3800));
      document.querySelector('#panel-tabs button[data-panel="settings"]').click();
      await new Promise(r => setTimeout(r, 400));
      document.getElementById('wx-pill').click();
      await new Promise(r => setTimeout(r, 500));
      return 'credit=' + document.getElementById('wx-credit').textContent;
    })()`
  },
  {
    name: 'wx-model-persist',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      await new Promise(r => setTimeout(r, 6500));
      return 'saved=' + (await window.aurora.store.getSettings()).weatherModel;
    })()`
  },
  {
    name: 'wx-manual-tw',
    settings: {
      theme: 'light',
      language: 'zh-CN',
      weatherPlace: { name: '臺灣', lat: 25.033, lon: 121.5654 }
    },
    eval: `(async () => {
      await new Promise(r => setTimeout(r, 7000));
      document.getElementById('wx-pill').click();
      await new Promise(r => setTimeout(r, 600));
      return 'place=' + document.getElementById('wx-place').textContent.trim();
    })()`
  },
  {
    name: 'wx-find',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      await new Promise(r => setTimeout(r, 6500));
      document.getElementById('wx-pill').click();
      await new Promise(r => setTimeout(r, 400));
      document.getElementById('wx-city').click();
      await new Promise(r => setTimeout(r, 300));
      const q = document.getElementById('wx-q');
      q.value = '杭州';
      q.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise(r => setTimeout(r, 2600));
      return 'find';
    })()`
  },
  {
    name: 'wx-manual',
    settings: {
      theme: 'light',
      language: 'zh-CN',
      weatherPlace: { name: '杭州市', lat: 30.2741, lon: 120.1551 }
    },
    eval: `(async () => {
      await new Promise(r => setTimeout(r, 6500));
      document.getElementById('wx-pill').click();
      await new Promise(r => setTimeout(r, 600));
      return 'pop';
    })()`
  },
  {
    name: 'wx-unit-f',
    settings: { theme: 'light', language: 'zh-CN', weatherUnit: 'f' },
    eval: `(async () => {
      await new Promise(r => setTimeout(r, 6500));
      document.getElementById('wx-pill').click();
      await new Promise(r => setTimeout(r, 600));
      return 'f';
    })()`
  },
  {
    name: 'wx-off',
    settings: { theme: 'light', language: 'zh-CN', weather: false }
  },
  {
    name: 'wx-toggle',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      await new Promise(r => setTimeout(r, 6500));
      const before = document.getElementById('weather').hidden;
      document.querySelector('#panel-tabs button[data-panel="settings"]').click();
      await new Promise(r => setTimeout(r, 500));
      document.getElementById('set-weather').click();
      await new Promise(r => setTimeout(r, 1000));
      const off = document.getElementById('weather').hidden;
      document.getElementById('set-weather').click();
      await new Promise(r => setTimeout(r, 1400));
      const on = document.getElementById('weather').hidden;
      return 'before=' + before + ' off=' + off + ' on=' + on;
    })()`
  },
  {
    name: 'wx-settings',
    settings: { theme: 'light', language: 'zh-CN' },
    eval: `(async () => {
      document.querySelector('#panel-tabs button[data-panel="settings"]').click();
      await new Promise(r => setTimeout(r, 600));
      const g = [...document.querySelectorAll('.prefs-group h3')].find(h => h.textContent.trim() === '天气');
      if (g) g.parentElement.scrollIntoView({ block: 'center' });
      await new Promise(r => setTimeout(r, 500));
      return 'settings';
    })()`
  }
];

function prepare(name, settings) {
  const dir = path.join(root, '.film/prof-wx', name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const src = fs.existsSync(path.join(base, 'aurora-data.json'))
    ? path.join(base, 'aurora-data.json')
    : path.join(root, '.dev/profile-dark/aurora-data.json');
  const data = JSON.parse(fs.readFileSync(src, 'utf8'));
  data.settings = { ...data.settings, theme: 'light', language: 'zh-CN', sidebar: false, weather: true, ...settings };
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
      AURORA_SHOT_W: '1440',
      AURORA_SHOT_H: '900',
      AURORA_SHOT_EVAL: c.eval || OPEN
    };
    delete env.ELECTRON_RUN_AS_NODE;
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
