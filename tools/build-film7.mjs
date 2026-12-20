// 把 .film/seq5 的逐帧序列编码成 1.16–1.20 功能片（无音轨）
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);

const CANDIDATES = [
  process.env.FFMPEG_PATH,
  path.join(process.env.USERPROFILE || '', '.workbuddy', 'binaries', 'python', 'envs', 'default',
    'Lib', 'site-packages', 'imageio_ffmpeg', 'binaries', 'ffmpeg-win-x86_64-v7.1.exe'),
  require('@ffmpeg-installer/ffmpeg').path
].filter(Boolean);

const ffmpeg = CANDIDATES.find((p) => fs.existsSync(p));
if (!ffmpeg) throw new Error('找不到 ffmpeg');

const ROOT = path.resolve('.');
const SEQ = path.join(ROOT, '.film', 'seq7');
const META = JSON.parse(fs.readFileSync(path.join(ROOT, '.film', 'frames7-meta.json'), 'utf8'));
const OUT = path.join(ROOT, process.env.FILM_OUT || 'Aurora-1.16-1.20-Features.mp4');

const frames = fs.readdirSync(SEQ).filter((f) => f.endsWith('.jpg')).sort();
const fps = META.fps;
const dur = frames.length / fps;

const vf = [
  `crop=${META.cropW}:${META.cropH}:0:0`,
  'scale=1920:1080:flags=lanczos:in_range=full:out_range=limited',
  'noise=alls=2.4:allf=t+u',
  'format=yuv420p',
  'fade=t=in:st=0:d=1.0',
  `fade=t=out:st=${(dur - 2.0).toFixed(2)}:d=2.0`
].join(',');

const args = ['-y', '-framerate', String(fps), '-i', path.join(SEQ, 'f%05d.jpg'),
  '-vf', vf, '-frames:v', String(frames.length), '-c:v', 'libx264', '-preset', 'slow',
  '-crf', '17', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-colorspace', 'bt709',
  '-color_primaries', 'bt709', '-color_trc', 'bt709', '-profile:v', 'high', '-level', '4.2',
  '-x264-params', 'aq-mode=3:deblock=1,1', '-an', '-movflags', '+faststart', OUT];

console.log(`ffmpeg -> ${path.basename(OUT)}  ${fps}fps  ${dur.toFixed(1)}s  ${frames.length} frames`);

const child = spawn(ffmpeg, args, { stdio: ['ignore', 'inherit', 'inherit'] });
child.on('close', (code) => {
  console.log('exit', code);
  if (code === 0) console.log(`size ${(fs.statSync(OUT).size / 1024 / 1024).toFixed(1)} MB`);
  process.exit(code);
});


