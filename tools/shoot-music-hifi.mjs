/**
 * 音乐播放器「高质感」展示截图（离线、独立素材，不改动 music-fixtures 测试夹具）
 * 用法：node tools/shoot-music-hifi.mjs [light|dark|imm]（默认全跑三组）
 * 输出：.film/viewshots/music-hifi-light.png / music-hifi-dark.png / music-hifi-imm.png
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = 'C:/qwuu/Aurora';
const electron = process.env.AURORA_EXE || path.join(root, 'node_modules/electron/dist/electron.exe');
const outDir = path.join(root, '.film/viewshots');
const profRoot = path.join(root, '.film/prof-music-hifi');
const fixDir = path.join(root, '.film/music-showcase');
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(fixDir, { recursive: true });

function makeWav(file, seconds = 180) {
  const sr = 22050, n = Math.floor(sr * seconds);
  const buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sr, 24); buf.writeUInt32LE(sr * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const env = 0.7 + 0.3 * Math.sin(t * 0.35);
    const v = (Math.sin(2 * Math.PI * 220 * t) * 0.5 + Math.sin(2 * Math.PI * 277.18 * t) * 0.3 + Math.sin(2 * Math.PI * 329.63 * t) * 0.2) * env * 0.16;
    buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(v * 32767))), 44 + i * 2);
  }
  fs.writeFileSync(file, buf);
}

function lrcText(lines) {
  return lines.map((s, i) => {
    const t = i * 9;
    return `[${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}.00]${s}`;
  }).join('\n');
}

const svgUrl = (svg) => 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64');
const covers = [
  svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6b26b"/><stop offset="1" stop-color="#c84630"/></linearGradient></defs><rect width="600" height="600" fill="url(#g)"/><circle cx="300" cy="255" r="118" fill="#fff3d6"/><path d="M0 370h600v230H0z" fill="#2a1a24"/><path d="M0 412h600" stroke="#e88d67" stroke-width="2" opacity=".5"/><path d="M0 446h600" stroke="#e88d67" stroke-width="2" opacity=".3"/><circle cx="300" cy="255" r="152" fill="none" stroke="#fff3d6" stroke-opacity=".35" stroke-width="1.5"/><circle cx="300" cy="255" r="182" fill="none" stroke="#fff3d6" stroke-opacity=".18" stroke-width="1.5"/></svg>`),
  svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><rect width="600" height="600" fill="#102a56"/><circle cx="390" cy="210" r="190" fill="#2e6fd8"/><circle cx="250" cy="360" r="150" fill="#7fb4f2" opacity=".9"/><circle cx="250" cy="360" r="96" fill="#102a56"/><path d="M0 470 Q150 420 300 470 T600 470 V600 H0z" fill="#0b1c3d"/><circle cx="140" cy="130" r="4" fill="#cfe4ff"/><circle cx="190" cy="92" r="2.5" fill="#cfe4ff"/></svg>`),
  svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><rect width="600" height="600" fill="#d9e2d0"/><circle cx="430" cy="160" r="62" fill="#d4a24e"/><path d="M0 430 190 220 370 430z" fill="#476e54"/><path d="M200 430 395 170 600 430z" fill="#2d4b39"/><path d="M0 430h600v170H0z" fill="#1d3327"/></svg>`),
  svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><rect width="600" height="600" fill="#f1ece1"/><circle cx="220" cy="230" r="135" fill="#1e1e22"/><rect x="275" y="210" width="180" height="250" rx="90" fill="#d4482c"/><path d="M110 480h380" stroke="#1e1e22" stroke-width="6"/><circle cx="395" cy="140" r="26" fill="#1e1e22"/></svg>`),
  svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><defs><radialGradient id="r" cx=".38" cy=".36" r=".7"><stop offset="0" stop-color="#e26d5c"/><stop offset="1" stop-color="#3b2459"/></radialGradient></defs><rect width="600" height="600" fill="url(#r)"/><circle cx="300" cy="300" r="190" fill="none" stroke="#f6d9c4" stroke-opacity=".45" stroke-width="2"/><circle cx="300" cy="300" r="135" fill="none" stroke="#f6d9c4" stroke-opacity=".3" stroke-width="2"/><circle cx="300" cy="300" r="80" fill="#f6d9c4"/></svg>`)
];

const meta = [
  { file: '01 - 黄昏电台.wav', title: '黄昏电台', artist: '林晚舟', album: '橘色信号', cover: covers[0], seek: 41 },
  { file: '02 - 深海来信.wav', title: '深海来信', artist: 'Blue Terrace', album: '蓝色地平线', cover: covers[1], seek: 47 },
  { file: '03 - 苔原漫步.wav', title: '苔原漫步', artist: '南山旅馆', album: '森林明信片', cover: covers[2], seek: 38 },
  { file: '04 - 白昼独白.wav', title: '白昼独白', artist: '几何乐队', album: '白昼几何', cover: covers[3], seek: 44 },
  { file: '05 - 暮紫信号.wav', title: '暮紫信号', artist: 'Violet Lab', album: '暮色回路', cover: covers[4], seek: 50 }
];
const lrcPool = [
  ['把黄昏调进收音机里', '电流里落下一粒橘色的星', '城市的天际线慢慢变软', '每一扇窗都亮起温柔的颜色'],
  ['风从很远的海面吹来', '带着蓝色地平线以外的回声', '浪花把时间折成纸船', '寄往没有名字的岛屿'],
  ['沿着长满青苔的小路向北', '松针上挂着昨夜的月光', '脚步声轻得像呼吸', '森林把秘密藏在年轮里'],
  ['阳光穿过白色的房间', '尘埃在光柱里缓缓旋转', '影子在墙上画了几何的图案', '这一刻安静得刚刚好'],
  ['暮色把信号染成紫色', '云层后面传来遥远的节拍', '我们在夜晚降临之前', '听见彼此心跳的频率'],
  ['时间在这一刻放慢了脚步', '所有的喧嚣都退成背景', '只剩下旋律在黑胶上旋转', '一圈又一圈，不肯停下']
];
meta.forEach((m, i) => {
  const p = path.join(fixDir, m.file);
  makeWav(p, 180);
  const pool = lrcPool[i % lrcPool.length];
  const lines = Array.from({ length: 16 }, (_, k) => pool[k % pool.length]);
  fs.writeFileSync(p.replace(/\.wav$/i, '.lrc'), lrcText(lines), 'utf8');
});

function freshProfile(name, settings = {}) {
  const dir = path.join(profRoot, name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const src = [path.join(root, '.dev/ud-mapbase/aurora-data.json'), path.join(root, '.dev/profile-dark/aurora-data.json')].find((p) => fs.existsSync(p));
  const data = JSON.parse(fs.readFileSync(src, 'utf8'));
  data.settings = { ...data.settings, theme: 'light', language: 'zh-CN', sidebar: false, weather: false, calendar: false, bookmarkBar: false, restoreSession: false, accent: 'aurora', ...settings };
  delete data.session;
  data.zoomBySite = {};
  data.notes = [];
  fs.writeFileSync(path.join(dir, 'aurora-data.json'), JSON.stringify(data, null, 2), 'utf8');
  return dir;
}

function runEval(profile, evalCode, opts = {}) {
  return new Promise((resolve) => {
    const shot = path.join(outDir, `${opts.shot}.png`);
    const env = { ...process.env, AURORA_USERDATA: profile, AURORA_SHOT: shot.replace(/\\/g, '/'), AURORA_SHOT_W: '1440', AURORA_SHOT_H: '900', AURORA_SHOT_EVAL: evalCode };
    delete env.ELECTRON_RUN_AS_NODE;
    const logFile = path.join(root, 'runtime.log');
    const before = fs.existsSync(logFile) ? fs.statSync(logFile).size : 0;
    const t0 = Date.now();
    execFile(electron, ['.', '--no-sandbox'], { cwd: root, env, timeout: 120000, maxBuffer: 1 << 25 }, (err) => {
      let errLines = [];
      try {
        const text = fs.existsSync(logFile) ? fs.readFileSync(logFile).slice(before).toString('utf8') : '';
        errLines = text.split('\n').filter((l) => /Uncaught|TypeError|ReferenceError|SyntaxError|shot failed/.test(l)).map((l) => l.slice(0, 220));
      } catch { /* ignore */ }
      console.log(`${fs.existsSync(shot) && !err ? 'OK  ' : 'FAIL'} ${opts.shot}  ${((Date.now() - t0) / 1000).toFixed(1)}s`);
      if (errLines.length) console.log(errLines.slice(-5).join('\n'));
      resolve(fs.existsSync(shot));
    });
  });
}

const files = meta.map((m) => path.join(fixDir, m.file).replace(/\\/g, '/'));
const PRE = `
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const A = window.__aurora;
  const me = async (code) => A.musicEval('(async () => (' + code + '))()');
  const waitPage = async (max = 20000) => {
    const t0 = Date.now();
    while (Date.now() - t0 < max) {
      const ok = await me('!!(window.__auroraMusicPage && window.auroraMusic && window.AuroraTags)').catch(() => false);
      if (ok === true) return true;
      await sleep(300);
    }
    return false;
  };
  const meta = ${JSON.stringify(meta)};
  const files = ${JSON.stringify(files)};
`;

const scenario = async (name, theme, playIdx, shotName, extra) => {
  const profile = freshProfile(name, { theme });
  await runEval(profile, `(async () => {
    ${PRE}
    await sleep(1200);
    A.openMusicTab();
    await waitPage();
    await sleep(1200);
    await me('window.__auroraMusicPage.addPaths(' + JSON.stringify(files) + ')');
    await sleep(1500);
    await me('window.__auroraMusicPage.openLocal(0)');
    await sleep(1200);
    await me(\`(() => {
      const meta = ${JSON.stringify(meta)};
      const st = window.__auroraMusicPage.state;
      st.tracks.forEach((t, i) => { const m = meta[i]; if (m) { t.title = m.title; t.artist = m.artist; t.album = m.album; t.cover = m.cover; t.duration = 180; } });
      st.queue.forEach((q) => {
        const ti = st.tracks.findIndex((t) => t.id === q.id);
        const m = meta[ti >= 0 ? ti : 0];
        if (m) { q.title = m.title; q.artist = m.artist; q.album = m.album; q.cover = m.cover; q.duration = 180; }
      });
      return st.queue.map((q) => q.title);
    })()\`);
    await me('window.__auroraMusicPage.openLocal(${playIdx})');
    await sleep(2400);
    await me('(document.getElementById("audio").currentTime = ${meta[playIdx].seek}, 1)');
    ${extra || ''}
    await sleep(1800);
    return document.title;
  })()`, { shot: shotName, label: shotName });
};

const mode = process.argv[2] || 'all';
if (mode === 'all' || mode === 'light') {
  await scenario('light', 'light', 0, 'music-hifi-light', `await me('(document.getElementById("toast").hidden = true, document.getElementById("toast").style.display = "none", 1)');`);
}
if (mode === 'all' || mode === 'dark') {
  await scenario('dark', 'dark', 1, 'music-hifi-dark', `await me('(() => { if (!document.getElementById("imm").hidden) document.getElementById("imm-exit").click(); document.getElementById("toast").hidden = true; document.getElementById("toast").style.display = "none"; return document.getElementById("imm").hidden; })()');`);
}
if (mode === 'all' || mode === 'imm') {
  await scenario('imm', 'dark', 0, 'music-hifi-imm', `await me('document.getElementById("imm-open").click()'); await sleep(1600);`);
}
