import fs from 'node:fs';
import path from 'node:path';

const root = 'C:/qwuu/Aurora';
const locales = (await import('file:///C:/qwuu/Aurora/src/locales.js')).default;
const dict = locales.dict;
const menu = locales.menu;

const files = [
  'src/renderer/app.js',
  'src/renderer/settings/settings.js',
  'src/renderer/map/map.js',
  'src/renderer/index.html',
  'src/renderer/settings/index.html',
  'src/renderer/map/index.html'
];

const explicit = new Set(Object.keys(dict.en));
for (const rel of files) {
  const f = path.join(root, rel);
  if (!fs.existsSync(f)) continue;
  const s = fs.readFileSync(f, 'utf8');
  for (const m of s.matchAll(/\bt\(\s*'([^'\n]+)'/g)) explicit.add(m[1]);
  for (const m of s.matchAll(/\bt\(\s*`([^`\n]+)`/g)) explicit.add(m[1]);
  for (const m of s.matchAll(/data-t(?:t|p)?="([^"]+)"/g)) explicit.add(m[1]);
  // 菜单 / 提示 / 按钮等以对象字面量传入 t() 的中文字符串
  for (const line of s.split(/\r?\n/)) {
    const trim = line.trim();
    if (!trim || trim.startsWith('//') || trim.startsWith('*') || trim.startsWith('/*')) continue;
    for (const m of line.matchAll(/'([^'\n]*[\u4e00-\u9fff][^'\n]*)'/g)) {
      const k = m[1];
      if (!k || k.length > 80 || k.includes('|||')) continue;
      if (/[`$<>]|&&|\?|\\n|class=|http/.test(k)) continue;
      explicit.add(k);
    }
  }
}
const keys = [...explicit].filter((k) => k && !k.includes('|||'));
const missingExisting = keys.filter((k) => !(k in dict.en));
console.log('keys', keys.length, 'missing for existing locales', missingExisting.length);

const outDir = path.join(root, '.tmp/i18n');
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function placeholders(s) {
  return [...String(s).matchAll(/\{\w+\}|<br\s*\/?>|<\/?[a-z]+>/gi)].map((m) => m[0]).sort().join('|');
}

function chunks(list) {
  const out = [];
  let cur = [];
  let len = 0;
  for (const s of list) {
    const add = encodeURIComponent(s).length + 8;
    if (cur.length && (cur.length >= 24 || len + add > 1300)) {
      out.push(cur);
      cur = [];
      len = 0;
    }
    cur.push(s);
    len += add;
  }
  if (cur.length) out.push(cur);
  return out;
}

async function translateBatch(items, tl, sl = 'zh-CN') {
  const q = items.join(' ||| ');
  const url = 'https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=' + sl + '&tl=' + tl + '&q=' + encodeURIComponent(q);
  let lastErr = null;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const j = await r.json();
      const text = Array.isArray(j) ? j.join('') : (typeof j === 'string' ? j : '');
      const parts = text.split(/\s*\|\|\|\s*/);
      if (parts.length !== items.length) throw new Error('part count ' + parts.length + ' != ' + items.length);
      const ok = parts.every((p, i) => placeholders(p) === placeholders(items[i]));
      if (!ok) throw new Error('placeholder mismatch');
      return parts;
    } catch (e) {
      lastErr = e;
      await sleep(900 * (attempt + 1));
    }
  }
  const out = [];
  for (const item of items) {
    let done = false;
    for (let attempt = 0; attempt < 4 && !done; attempt++) {
      try {
        const u = 'https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=' + sl + '&tl=' + tl + '&q=' + encodeURIComponent(item);
        const r = await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0' } });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const j = await r.json();
        const text = Array.isArray(j) ? j.join('') : (typeof j === 'string' ? j : '');
        if (!text) throw new Error('empty');
        out.push(text);
        done = true;
        await sleep(120);
      } catch (e) {
        lastErr = e;
        await sleep(800 * (attempt + 1));
      }
    }
    if (!done) {
      console.warn('FAILED', tl, JSON.stringify(item), lastErr?.message);
      out.push(item);
    }
  }
  return out;
}

async function translateList(list, tl, label, sl = 'zh-CN') {
  const result = {};
  const cs = chunks(list);
  let i = 0;
  for (const c of cs) {
    i++;
    const parts = await translateBatch(c, tl, sl);
    c.forEach((k, idx) => { result[k] = parts[idx]; });
    if (i % 5 === 0 || i === cs.length) console.log(label, tl, `${i}/${cs.length}`);
    await sleep(180);
  }
  return result;
}

async function fillTo(file, list, tl, label, sl = 'zh-CN') {
  let data = {};
  if (fs.existsSync(file)) {
    try { data = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { data = {}; }
  }
  const need = list.filter((k) => !(k in data));
  if (need.length) {
    const out = await translateList(need, tl, label, sl);
    Object.assign(data, out);
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
  }
  return data;
}

const newLangs = ['fr', 'de', 'es', 'ru'];
const fillLangs = ['zh-TW', 'en', 'ja', 'ko'];

for (const tl of fillLangs) {
  await fillTo(path.join(outDir, `fill-${tl}.json`), missingExisting, tl, 'fill');
}

const menuKeys = Object.keys(menu.en);
for (const tl of newLangs) {
  await fillTo(path.join(outDir, `dict-${tl}.json`), keys, tl, 'full');
  const mfile = path.join(outDir, `menu-${tl}.json`);
  if (!fs.existsSync(mfile)) {
    const mout = await translateList(menuKeys.map((k) => menu.en[k]), tl, 'menu', 'en');
    const mapped = {};
    menuKeys.forEach((k, i) => { mapped[k] = mout[menu.en[k]]; });
    fs.writeFileSync(mfile, JSON.stringify(mapped, null, 2));
  }
}
console.log('done');