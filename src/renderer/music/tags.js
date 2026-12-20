/* Aurora 音乐 · 音频标签与封面解析（ID3v1 / ID3v2 / FLAC / M4A），按需分段读取文件头部 */
(function () {
  'use strict';

  const td = (label) => { try { return new TextDecoder(label); } catch { return null; } };

  function decode(bytes, enc) {
    const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    if (enc === 0) {
      // Latin-1；很多国内 MP3 的 ID3v1 实际是 GBK，先按 UTF-8 严格试，失败再按 GBK
      const utf8 = td('utf-8');
      try { return new TextDecoder('utf-8', { fatal: true }).decode(u8).replace(/\0+$/g, '').trim(); } catch { /* fallthrough */ }
      const gbk = td('gbk');
      return (gbk ? gbk.decode(u8) : utf8.decode(u8)).replace(/\0+$/g, '').trim();
    }
    if (enc === 1 || enc === 2) {
      // UTF-16（带 BOM / 大端）
      let label = 'utf-16be';
      if (u8.length >= 2 && u8[0] === 0xff && u8[1] === 0xfe) label = 'utf-16le';
      if (u8.length >= 2 && u8[0] === 0xfe && u8[1] === 0xff) label = 'utf-16be';
      const d = td(label) || td('utf-16le');
      return d.decode(u8).replace(/^\uFEFF/, '').replace(/\0+$/g, '').trim();
    }
    return td('utf-8').decode(u8).replace(/\0+$/g, '').trim();
  }

  function readU32(b, o, be) {
    return be ? ((b[o] << 24) >>> 0) + (b[o + 1] << 16) + (b[o + 2] << 8) + b[o + 3]
      : ((b[o + 3] << 24) >>> 0) + (b[o + 2] << 16) + (b[o + 1] << 8) + b[o];
  }
  function readU24(b, o) { return (b[o] << 16) | (b[o + 1] << 8) | b[o + 2]; }
  function syncsafe(b, o) { return ((b[o] & 0x7f) << 21) | ((b[o + 1] & 0x7f) << 14) | ((b[o + 2] & 0x7f) << 7) | (b[o + 3] & 0x7f); }

  function toDataUrl(bytes, mime) {
    let s = '';
    const CH = 0x8000;
    for (let i = 0; i < bytes.length; i += CH) s += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
    return `data:${mime};base64,${btoa(s)}`;
  }

  /** 终止符位置（按编码宽度） */
  function termIndex(bytes, start, wide) {
    if (!wide) { for (let i = start; i < bytes.length; i++) if (bytes[i] === 0) return i; return -1; }
    for (let i = start; i + 1 < bytes.length; i += 2) if (bytes[i] === 0 && bytes[i + 1] === 0) return i;
    return -1;
  }

  async function parseId3v2(buf, fileSize, refetch) {
    if (buf.length < 10 || buf[0] !== 0x49 || buf[1] !== 0x44 || buf[2] !== 0x33) return null;
    const ver = buf[3];
    const flags = buf[5];
    const size = syncsafe(buf, 6);
    const total = 10 + size;
    if (total > buf.length && refetch) {
      const more = await refetch(0, total - 1);
      if (more && more.length >= Math.min(total, 10)) return parseId3v2(more, fileSize, null);
    }
    const out = { title: '', artist: '', album: '', picture: '', mime: '' };
    let p = 10;
    if (flags & 0x40) { // 扩展头
      const esz = ver === 4 ? syncsafe(buf, p) : readU32(buf, p, true);
      p += ver === 4 ? esz : 4 + esz;
    }
    const end = Math.min(buf.length, total);
    while (p + (ver === 2 ? 6 : 10) <= end) {
      let id;
      let flen;
      if (ver === 2) {
        id = String.fromCharCode(buf[p], buf[p + 1], buf[p + 2]);
        flen = readU24(buf, p + 3);
        p += 6;
      } else {
        id = String.fromCharCode(buf[p], buf[p + 1], buf[p + 2], buf[p + 3]);
        if (!/^[A-Z0-9]{4}$/.test(id)) break;
        flen = ver === 4 ? syncsafe(buf, p + 4) : readU32(buf, p + 4, true);
        p += 10;
      }
      if (flen <= 0 || p + flen > end) break;
      const frame = buf.subarray(p, p + flen);
      p += flen;
      try {
        if (id === 'TIT2' || id === 'TT2') out.title = decode(frame.subarray(1), frame[0]);
        else if (id === 'TPE1' || id === 'TP1') out.artist = decode(frame.subarray(1), frame[0]);
        else if (id === 'TALB' || id === 'TAL') out.album = decode(frame.subarray(1), frame[0]);
        else if (id === 'APIC' || id === 'PIC') {
          const enc = frame[0];
          let q = 1;
          let mime = '';
          if (id === 'PIC') { mime = 'image/' + String.fromCharCode(frame[1], frame[2], frame[3]).toLowerCase().replace('--', '/'); q = 4; }
          else {
            const t = termIndex(frame, q, false);
            mime = String.fromCharCode.apply(null, frame.subarray(q, t)).toLowerCase();
            q = t + 1;
          }
          if (mime === 'image/jpg') mime = 'image/jpeg';
          q += 1; // 图片类型
          const wide = enc === 1 || enc === 2;
          const dt = termIndex(frame, q, wide);
          q = dt < 0 ? q : dt + (wide ? 2 : 1);
          const data = frame.subarray(q);
          if (data.length > 64 && !out.picture) { out.picture = toDataUrl(data, mime || 'image/jpeg'); out.mime = mime; }
        }
      } catch { /* 单个帧失败不影响其它 */ }
      if (out.title && out.artist && out.album && out.picture) break;
    }
    return out;
  }

  function parseId3v1(buf) {
    if (buf.length < 128 || buf[0] !== 0x54 || buf[1] !== 0x41 || buf[2] !== 0x47) return null;
    const cut = (s, e) => { const u = buf.subarray(s, e); let i = 0; while (i < u.length && u[i] !== 0) i++; return decode(u.subarray(0, i), 0); };
    return { title: cut(3, 33), artist: cut(33, 63), album: cut(63, 93), picture: '', mime: '' };
  }

  async function parseFlac(buf, refetch) {
    if (buf.length < 4 || buf[0] !== 0x66 || buf[1] !== 0x4c || buf[2] !== 0x61 || buf[3] !== 0x43) return null;
    const out = { title: '', artist: '', album: '', picture: '', mime: '' };
    let p = 4;
    let guard = 0;
    while (p + 4 <= buf.length && guard++ < 64) {
      const last = buf[p] & 0x80;
      const type = buf[p] & 0x7f;
      const len = readU24(buf, p + 1);
      const start = p + 4;
      if (start + len > buf.length) {
        if (refetch && (type === 4 || type === 6)) {
          const part = await refetch(start, start + len - 1);
          if (part && part.length >= len) { buf = concat(buf, part, start, len); }
        }
        if (start + len > buf.length) break;
      }
      const block = buf.subarray(start, start + len);
      if (type === 4) {
        let q = 0;
        const vlen = readU32(block, q, false); q += 4 + vlen;
        const count = readU32(block, q, false); q += 4;
        const map = {};
        for (let i = 0; i < count && q + 4 <= block.length; i++) {
          const l = readU32(block, q, false); q += 4;
          const kv = td('utf-8').decode(block.subarray(q, q + l)); q += l;
          const eq = kv.indexOf('=');
          if (eq > 0) { const k = kv.slice(0, eq).toUpperCase(); if (!(k in map)) map[k] = kv.slice(eq + 1); }
        }
        out.title = map.TITLE || ''; out.artist = map.ARTIST || ''; out.album = map.ALBUM || '';
      } else if (type === 6 && !out.picture) {
        const mlen = readU32(block, 4, true);
        const mime = String.fromCharCode.apply(null, block.subarray(8, 8 + mlen)).toLowerCase();
        const dlen = readU32(block, 8 + mlen, true);
        const dataStart = 8 + mlen + dlen + 16;
        const plen = readU32(block, dataStart, true);
        out.picture = toDataUrl(block.subarray(dataStart + 4, dataStart + 4 + plen), mime || 'image/jpeg');
        out.mime = mime;
      }
      p = start + len;
      if (last) break;
    }
    return out;
  }

  function concat(base, part, at, len) {
    const need = at + len;
    const out = new Uint8Array(Math.max(base.length, need));
    out.set(base.subarray(0, Math.min(base.length, need)), 0);
    out.set(part.subarray(0, len), at);
    return out;
  }

  async function parseMp4(buf, refetch, fileSize) {
    const out = { title: '', artist: '', album: '', picture: '', mime: '' };
    function atoms(start, end, depth, visit) {
      let p = start;
      while (p + 8 <= end) {
        let size = readU32(buf, p, true);
        const type = String.fromCharCode(buf[p + 4], buf[p + 5], buf[p + 6], buf[p + 7]);
        let hdr = 8;
        if (size === 1 && p + 16 <= end) {
          size = readU32(buf, p + 12, true); hdr = 16;
        } else if (size === 0) size = end - p;
        if (size < hdr) return;
        if (visit(type, p + hdr, p + size, depth)) return true;
        p += size;
      }
      return false;
    }
    let moov = null;
    const scan = () => atoms(0, buf.length, 0, (t, s, e) => { if (t === 'moov') { moov = [s, e]; return true; } return false; })();
    if (!scan && !moov && refetch && fileSize > buf.length) {
      const tail = await refetch(Math.max(0, fileSize - 2 * 1024 * 1024), fileSize - 1);
      if (tail) { buf = concat(buf, tail, Math.max(0, fileSize - 2 * 1024 * 1024), tail.length); }
      atoms(0, buf.length, 0, (t, s, e) => { if (t === 'moov') { moov = [s, e]; return true; } return false; });
    }
    if (!moov) return out;
    let ilst = null;
    atoms(moov[0], moov[1], 1, (t, s, e) => {
      if (t !== 'udta') return false;
      return atoms(s, e, 2, (t2, s2, e2) => {
        if (t2 !== 'meta') return false;
        return atoms(s2 + 4, e2, 3, (t3, s3, e3) => { if (t3 === 'ilst') { ilst = [s3, e3]; return true; } return false; });
      });
    });
    if (!ilst) return out;
    const keys = { '\u00A9nam': 'title', '\u00A9ART': 'artist', '\u00A9alb': 'album', 'covr': 'picture' };
    atoms(ilst[0], ilst[1], 4, (t, s, e) => {
      const k = keys[t];
      if (!k) return false;
      atoms(s, e, 5, (t2, s2, e2) => {
        if (t2 !== 'data') return false;
        const type = readU32(buf, s2, true) & 0xffffff;
        const payload = buf.subarray(s2 + 8, e2);
        if (k === 'picture') {
          if (!out.picture && payload.length > 64) {
            out.mime = type === 14 ? 'image/png' : 'image/jpeg';
            out.picture = toDataUrl(payload, out.mime);
          }
        } else if (payload.length) out[k] = td('utf-8').decode(payload).trim();
        return true;
      });
      return false;
    });
    return out;
  }

  /**
   * 读取标签：src 支持 Range 的地址，size 文件大小
   */
  async function readTags(src, size, ext) {
    const get = async (s, e) => {
      const r = await fetch(src, { headers: { Range: `bytes=${s}-${e}` } });
      if (!r.ok && r.status !== 206) throw new Error('range ' + r.status);
      return new Uint8Array(await r.arrayBuffer());
    };
    let head = await get(0, Math.min(size, 1024 * 1024) - 1);
    let out = null;
    if (ext === '.flac') out = await parseFlac(head, get);
    else if (ext === '.m4a' || ext === '.mp4') out = await parseMp4(head, get, size);
    else if (ext === '.mp3' || ext === '.aac' || ext === '.wav' || ext === '.ogg' || ext === '.oga' || ext === '.opus' || ext === '.webm') {
      out = await parseId3v2(head, size, get);
      if ((!out || !out.title) && size > 128) {
        const tail = await get(size - 128, size - 1);
        const v1 = parseId3v1(tail);
        if (v1) out = Object.assign(v1, out || {});
      }
    }
    return out || { title: '', artist: '', album: '', picture: '', mime: '' };
  }

  window.AuroraTags = { readTags };
})();
