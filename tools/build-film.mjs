// 把 .film/seq 的逐帧序列编码成成片：裁掉多余边、缩到 1080p、轻微颗粒、首尾淡入淡出
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);

// 旧版 @ffmpeg-installer 的 4.x 太老，优先用新版二进制
const CANDIDATES = [
  process.env.FFMPEG_PATH,
  path.join(process.env.USERPROFILE || '', '.workbuddy', 'binaries', 'python', 'envs', 'default',
    'Lib', 'site-packages', 'imageio_ffmpeg', 'binaries', 'ffmpeg-win-x86_64-v7.1.exe'),
  require('@ffmpeg-installer/ffmpeg').path
].filter(Boolean);

const ffmpeg = CANDIDATES.find((p) => fs.existsSync(p));
if (!ffmpeg) throw new Error('找不到 ffmpeg');

const ROOT = path.resolve('.');
const SEQ = path.join(ROOT, '.film', 'seq');
const META = JSON.parse(fs.readFileSync(path.join(ROOT, '.film', 'frames-meta.json'), 'utf8'));
const OUT = path.join(ROOT, 'Aurora-Promo.mp4');

const first = fs.readdirSync(SEQ).filter((f) => f.endsWith('.jpg')).sort()[0];
const fps = META.fps;
const total = Number(process.env.FILM_TOTAL || META.total);
const dur = total;

const vf = [
  `crop=${META.cropW}:${META.cropH}:0:0`,
  'scale=1920:1080:flags=lanczos:in_range=full:out_range=limited',
  'noise=alls=3:allf=t+u',
  'format=yuv420p',
  'fade=t=in:st=0:d=1.0',
  `fade=t=out:st=${(dur - 2.2).toFixed(2)}:d=2.2`
].join(',');

const args = [
  '-y',
  '-framerate', String(fps),
  '-i', path.join(SEQ, first.replace(/\d+\.jpg$/, '%05d.jpg')),
  '-vf', vf,
  '-frames:v', String(Math.round(dur * fps)),
  '-c:v', 'libx264',
  '-preset', 'slow',
  '-crf', '17',
  '-pix_fmt', 'yuv420p',
  '-color_range', 'tv',
  '-colorspace', 'bt709',
  '-color_primaries', 'bt709',
  '-color_trc', 'bt709',
  '-profile:v', 'high',
  '-level', '4.2',
  '-x264-params', 'aq-mode=3:deblock=1,1',
  '-movflags', '+faststart',
  '-an',
  OUT
];

console.log(`ffmpeg -> ${path.basename(OUT)}  ${fps}fps  ${dur}s  from ${first}`);

const child = spawn(ffmpeg, args, { stdio: ['ignore', 'inherit', 'inherit'] });
child.on('close', (code) => {
  console.log('exit', code);
  if (code === 0) {
    console.log(`size ${(fs.statSync(OUT).size / 1024 / 1024).toFixed(1)} MB`);
  }
  process.exit(code);
});
