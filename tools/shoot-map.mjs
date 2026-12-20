/**
 * 地图页截图：验证内置图源、搜索、图层面板
 * 输出 .film/mapshots/<name>.png
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = 'C:/qwuu/Aurora';
const electron = path.join(root, 'node_modules/electron/dist/electron.exe');
const base = path.join(root, '.dev/ud-mapbase');
const outDir = path.join(root, '.film/mapshots');

const OPEN = `(async () => {
  document.getElementById('btn-map').click();
  await new Promise(r => setTimeout(r, 6000));
  return 'ok';
})()`;

const cases = [
  { name: 'map-amap-light', settings: { theme: 'light', mapProvider: 'amap', mapCenter: { lat: 39.9087, lng: 116.3975 }, mapZoom: 13 } },
  { name: 'map-amap-dark', settings: { theme: 'dark', mapProvider: 'amap', mapCenter: { lat: 39.9087, lng: 116.3975 }, mapZoom: 13 } },
  { name: 'map-amap-sat', settings: { theme: 'light', mapProvider: 'amap-sat', mapCenter: { lat: 39.9087, lng: 116.3975 }, mapZoom: 14 } },
  { name: 'map-tencent', settings: { theme: 'light', mapProvider: 'tencent', mapCenter: { lat: 31.2304, lng: 121.4737 }, mapZoom: 13 } },
  {
    name: 'map-layers',
    settings: { theme: 'light', mapProvider: 'amap', mapCenter: { lat: 39.9087, lng: 116.3975 }, mapZoom: 13 },
    eval: `(async () => {
      document.getElementById('btn-map').click();
      await new Promise(r => setTimeout(r, 5000));
      const wv = document.querySelector('webview.map-view');
      await wv.executeJavaScript("document.getElementById('layer-btn').click(); 'ok'");
      await new Promise(r => setTimeout(r, 500));
      return 'layers';
    })()`
  },
  {
    name: 'map-search',
    settings: { theme: 'light', mapProvider: 'amap', mapCenter: { lat: 39.9087, lng: 116.3975 }, mapZoom: 13 },
    eval: `(async () => {
      document.getElementById('btn-map').click();
      await new Promise(r => setTimeout(r, 5000));
      const wv = document.querySelector('webview.map-view');
      await wv.executeJavaScript(\`(async () => {
        const q = document.getElementById('q');
        q.value = '西湖';
        q.dispatchEvent(new Event('input', { bubbles: true }));
        await new Promise(r => setTimeout(r, 2600));
        return document.getElementById('results').innerHTML.length;
      })()\`);
      await new Promise(r => setTimeout(r, 500));
      return 'search';
    })()`
  },
  {
    name: 'map-settings',
    settings: { theme: 'light', mapProvider: 'amap' },
    eval: `(async () => {
      document.querySelector('#panel-tabs button[data-panel="settings"]').click();
      await new Promise(r => setTimeout(r, 500));
      document.getElementById('set-map-provider').scrollIntoView({ block: 'center' });
      await new Promise(r => setTimeout(r, 400));
      return 'settings';
    })()`
  },
  {
    name: 'map-bing',
    settings: { theme: 'light', mapProvider: 'bing', mapCenter: { lat: 39.9087, lng: 116.3975 }, mapZoom: 14 }
  },
  {
    name: 'map-sat-dark',
    settings: { theme: 'dark', mapProvider: 'amap-sat', mapCenter: { lat: 39.9087, lng: 116.3975 }, mapZoom: 14 }
  },
  {
    name: 'map-pick',
    settings: { theme: 'light', mapProvider: 'amap', mapCenter: { lat: 31.2304, lng: 121.4737 }, mapZoom: 15 },
    eval: `(async () => {
      document.getElementById('btn-map').click();
      await new Promise(r => setTimeout(r, 5500));
      const wv = document.querySelector('webview.map-view');
      await wv.executeJavaScript(\`(async () => {
        const t = document.getElementById('tiles');
        const opt = { clientX: 520, clientY: 420, button: 0, pointerId: 1, bubbles: true, isPrimary: true };
        t.dispatchEvent(new PointerEvent('pointerdown', opt));
        t.dispatchEvent(new PointerEvent('pointerup', opt));
        await new Promise(r => setTimeout(r, 2600));
        return document.getElementById('place').hidden;
      })()\`);
      await new Promise(r => setTimeout(r, 500));
      return 'pick';
    })()`
  },
  {
    name: 'map-google-try',
    settings: { theme: 'light', mapProvider: 'amap', mapCenter: { lat: 39.9087, lng: 116.3975 }, mapZoom: 12 },
    eval: `(async () => {
      document.getElementById('btn-map').click();
      await new Promise(r => setTimeout(r, 4500));
      const wv = document.querySelector('webview.map-view');
      const a = await wv.executeJavaScript("document.getElementById('layer-btn').click(); document.getElementById('layers').hidden");
      await new Promise(r => setTimeout(r, 300));
      const b = await wv.executeJavaScript("const rows=[...document.querySelectorAll('.ly')]; rows[3].click(); rows.length + ':' + rows[3].textContent");
      await new Promise(r => setTimeout(r, 200));
      const c = await wv.executeJavaScript("JSON.stringify({credit: document.getElementById('credit').textContent, place: document.getElementById('place').hidden, toast: document.getElementById('toast').textContent})");
      await new Promise(r => setTimeout(r, 8000));
      const d = await wv.executeJavaScript("JSON.stringify({credit: document.getElementById('credit').textContent, place: document.getElementById('place').hidden, name: document.getElementById('place-name').textContent, toast: document.getElementById('toast').textContent})");
      return [a,b,c,d].join(' | ');
    })()`
  },
  {
    name: 'map-en',
    settings: { theme: 'dark', language: 'en', mapProvider: 'amap', mapCenter: { lat: 31.2304, lng: 121.4737 }, mapZoom: 14 },
    eval: `(async () => {
      document.getElementById('btn-map').click();
      await new Promise(r => setTimeout(r, 5500));
      const wv = document.querySelector('webview.map-view');
      await wv.executeJavaScript("document.getElementById('layer-btn').click(); 'ok'");
      await new Promise(r => setTimeout(r, 500));
      return 'en';
    })()`
  }
];

function prepare(name, settings) {
  const dir = path.join(root, '.film/prof-map', name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const src = fs.existsSync(path.join(base, 'aurora-data.json'))
    ? path.join(base, 'aurora-data.json')
    : path.join(root, '.dev/profile-dark/aurora-data.json');
  const data = JSON.parse(fs.readFileSync(src, 'utf8'));
  data.settings = { ...data.settings, theme: 'light', language: 'zh-CN', sidebar: false, ...settings };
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
    const t0 = Date.now();
    execFile(electron, ['.', '--no-sandbox'], { cwd: root, env, timeout: 90000 }, (err, stdout, stderr) => {
      const ok = fs.existsSync(out);
      const size = ok ? fs.statSync(out).size : 0;
      console.log(`${ok ? 'OK  ' : 'FAIL'} ${c.name.padEnd(18)} ${((Date.now() - t0) / 1000).toFixed(1)}s ${(size / 1024).toFixed(0)}KB${err ? ' :: ' + String(stderr).slice(-300) : ''}`);
      resolve(ok);
    });
  });
}

fs.mkdirSync(outDir, { recursive: true });
const only = process.argv.slice(2);
const list = only.length ? cases.filter((c) => only.includes(c.name)) : cases;
for (const c of list) await shoot(c);
