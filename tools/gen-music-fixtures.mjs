// 生成音乐播放器回归测试用的素材：带 ID3v2 标签+封面的 WAV（.mp3 扩展名）、同名 .lrc、无标签 WAV
import fs from 'node:fs';
import path from 'node:path';

const dir = 'C:/qwuu/Aurora/.film/music-fixtures';
fs.mkdirSync(dir, { recursive: true });

// 16-bit 单声道 44.1k 正弦 WAV
function wav(seconds, freq) {
  const sr = 44100;
  const n = Math.floor(sr * seconds);
  const buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sr, 24); buf.writeUInt32LE(sr * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.round(Math.sin((2 * Math.PI * freq * i) / sr) * 6000), 44 + i * 2);
  return buf;
}

// 16x16 蓝色 PNG（用 zlib 正确生成，保证是合法图片）
import zlib from 'node:zlib';
function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}
function makePng(size, r, g, b) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 2;
  const raw = Buffer.alloc((size * 3 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 3 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      const o = y * (size * 3 + 1) + 1 + x * 3;
      raw[o] = r; raw[o + 1] = g; raw[o + 2] = b;
    }
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))
  ]);
}
const png = makePng(16, 0, 96, 223);
fs.writeFileSync(path.join(dir, '_cover.png'), png);

function frame(id, payload) {
  const b = Buffer.alloc(10);
  b.write(id, 0); b.writeUInt32BE(payload.length, 4);
  return Buffer.concat([b, payload]);
}
function textFrame(id, text) {
  const body = Buffer.concat([Buffer.from([1]), Buffer.from('\uFEFF' + text, 'utf16le')]);
  return frame(id, body);
}
function apic(data) {
  const mime = Buffer.from('image/png\0', 'latin1');
  const desc = Buffer.from([0xff, 0xfe, 0, 0]); // UTF-16 BOM + 空
  return frame('APIC', Buffer.concat([Buffer.from([1]), mime, Buffer.from([3]), desc, data]));
}
function id3(frames) {
  const body = Buffer.concat(frames);
  const size = body.length;
  const h = Buffer.alloc(10);
  h.write('ID3'); h[3] = 3; h[4] = 0; h[5] = 0;
  h[6] = (size >> 21) & 0x7f; h[7] = (size >> 14) & 0x7f; h[8] = (size >> 7) & 0x7f; h[9] = size & 0x7f;
  return Buffer.concat([h, body]);
}

const audio = wav(4, 440);
fs.writeFileSync(path.join(dir, '01 - 测试曲目.mp3'), Buffer.concat([
  id3([textFrame('TIT2', '测试曲目'), textFrame('TPE1', 'Aurora 测试'), textFrame('TALB', '回归测试专辑'), apic(png)]), audio
]));
fs.writeFileSync(path.join(dir, '01 - 测试曲目.lrc'), '[00:00.00]测试曲目 第一行\n[00:01.00]第二行歌词\n[00:02.50]第三行歌词\n[00:03.50]结束\n', 'utf8');
fs.writeFileSync(path.join(dir, '02 - 无标签.wav'), wav(3, 660));
console.log('fixtures written to', dir);
