'use strict';

/**
 * Aurora 音乐播放器 · 主进程部分
 *  - 本地音乐：文件选择 / 拖入 → 音乐库（存在 store.music）→ aurora://musicfile/<id> 带断点范围流式播放
 *  - 歌词：同名 .lrc 自动关联，也可手动指定；UTF-8 / GBK 自动识别
 *  - 在线音源：网易云音乐 + QQ 音乐
 *      · 网易云：免登录搜索；扫码登录后显示昵称，并可播放账号有权限的 VIP 曲目（weapi 接口）
 *      · QQ 音乐：免登录搜索 / 播放免费曲目 / 歌词（VIP 曲目需会员，匿名不可播）
 *    （在线音频统一经 aurora://musicsong/<token> 转发，避免来源校验与跨域问题）
 */
const { app, ipcMain, dialog, net } = require('electron');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { Readable } = require('stream');

const AUDIO_EXTS = new Set(['.mp3', '.flac', '.wav', '.ogg', '.oga', '.m4a', '.aac', '.opus', '.webm']);
const MIME = {
  '.mp3': 'audio/mpeg', '.flac': 'audio/flac', '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.oga': 'audio/ogg',
  '.m4a': 'audio/mp4', '.aac': 'audio/aac', '.opus': 'audio/ogg', '.webm': 'audio/webm', '.lrc': 'text/plain; charset=utf-8'
};
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const BASE_COOKIE = 'os=pc; appver=2.9.7';
const NETEASE_REFERER = 'https://music.163.com/';
const QQ_REFERER = 'https://y.qq.com/';
const REMOTE_TTL = 6 * 60 * 60 * 1000; // 在线播放地址有效期（在线地址本身有时效）
// QQ 互联网页登录（手机 QQ 扫码）：与 y.qq.com 官网登录同一套公开参数
const QQ_LOGIN = {
  host: 'https://xui.ptlogin2.qq.com',
  appId: '716027609',
  daid: '383',
  clientId: '100497308',
  jump: 'https://graph.qq.com/oauth2.0/login_jump',
  authorize: 'https://graph.qq.com/oauth2.0/authorize',
  redirect: 'https://y.qq.com/portal/wx_redirect.html',
  musicu: 'https://u.y.qq.com/cgi-bin/musicu.fcg'
};

/** QQ 登录页用的 hash33：ptqrtoken 初值 0，g_tk 初值 5381 */
function hash33(value, initial = 0) {
  let r = initial;
  for (const ch of String(value || '')) r += (r << 5) + ch.charCodeAt(0);
  return r & 0x7fffffff;
}

/** 从响应头 Set-Cookie 里取某个 Cookie 的值 */
function namedCookie(res, name, domain) {
  let list = [];
  try { list = res.headers.getSetCookie ? res.headers.getSetCookie() : []; } catch { /* ignore */ }
  let value = '';
  for (const entry of list) {
    const parts = String(entry).split(';').map((s) => s.trim());
    const eq = parts[0].indexOf('=');
    if (eq <= 0 || parts[0].slice(0, eq) !== name) continue;
    const dom = parts.slice(1).find((s) => /^domain=/i.test(s));
    if (domain && dom) {
      const d = dom.slice(7).replace(/^\./, '').toLowerCase();
      if (d !== domain && d !== `.${domain}`) continue;
    }
    value = parts[0].slice(eq + 1);
  }
  return value;
}

/** 解析 ptuiCB('a','b',...) 这种 JSONP 回包里的字符串参数 */
function ptuiArgs(text) {
  const outer = /^\s*ptuiCB\((.*)\)\s*;?\s*$/s.exec(String(text || ''));
  if (!outer) return [];
  const out = [];
  const re = /'((?:[^'\\]|\\.)*)'/g;
  let m;
  while ((m = re.exec(outer[1]))) {
    out.push(m[1].replace(/\\(x[0-9a-fA-F]{2}|u[0-9a-fA-F]{4}|['\\])/g, (_x, e) => (e[0] === 'x' || e[0] === 'u' ? String.fromCharCode(parseInt(e.slice(1), 16)) : e)));
  }
  return out;
}

/** 在任意层级的资料 JSON 里找昵称 / 头像 / 账号 id（不同接口字段名不一样，尽量兜住） */
function pickAccountFromAny(data, fallbackUin) {
  const info = { nickname: '', avatar: '', userId: '' };
  const seen = new Set();
  const queue = [data];
  while (queue.length) {
    const v = queue.shift();
    if (!v || typeof v !== 'object' || seen.has(v)) continue;
    seen.add(v);
    if (!info.nickname && typeof v.nickname === 'string' && v.nickname.trim()) info.nickname = v.nickname.trim();
    if (!info.nickname && typeof v.nick === 'string' && v.nick.trim()) info.nickname = v.nick.trim();
    if (!info.avatar) {
      const a = [v.headurl, v.headUrl, v.avatarUrl, v.logo, v.avatar].find((x) => typeof x === 'string' && x.trim());
      if (a) info.avatar = a.trim().startsWith('//') ? `https:${a.trim()}` : a.trim();
    }
    if (!info.userId) {
      const u = [v.uin, v.musicid, v.str_musicid].find((x) => (typeof x === 'string' || typeof x === 'number') && /^\d+$/.test(String(x)) && String(x) !== '0');
      if (u !== undefined) info.userId = String(u);
    }
    for (const k of Object.keys(v)) if (v[k] && typeof v[k] === 'object') queue.push(v[k]);
  }
  if (!info.userId && fallbackUin) info.userId = String(fallbackUin).replace(/^o/, '');
  return info;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function idOf(p) {
  return crypto.createHash('sha1').update(String(p).toLowerCase()).digest('hex').slice(0, 12);
}

function emptyAccount() {
  return { nickname: '', userId: 0, avatar: '' };
}

function normalizeAccount(a) {
  if (!a || typeof a !== 'object') return emptyAccount();
  return { nickname: String(a.nickname || ''), userId: Number(a.userId) || 0, avatar: String(a.avatar || '') };
}

function normalizeLibrary(m) {
  const lib = m && typeof m === 'object' ? m : {};
  const tracks = Array.isArray(lib.tracks) ? lib.tracks.filter((t) => t && t.id && t.path).map((t) => ({
    id: String(t.id), path: String(t.path), title: String(t.title || ''), artist: String(t.artist || ''), album: String(t.album || ''),
    duration: Number(t.duration) || 0, lrc: t.lrc ? String(t.lrc) : '', neteaseId: Number(t.neteaseId) || 0, addedAt: Number(t.addedAt) || 0
  })) : [];
  const trackIds = new Set(tracks.map((t) => t.id));
  // 在线记录：旧数据只有 neteaseId（没有 source/sid），这里统一迁移成 { source, sid }
  const online = Array.isArray(lib.online) ? lib.online.filter((o) => o && o.id && o.url).map((o) => {
    const source = o.source === 'qq' ? 'qq' : 'netease';
    const sid = String(o.sid != null && o.sid !== '' ? o.sid : (o.neteaseId != null ? o.neteaseId : String(o.id).replace(/^[nq]/, '')));
    return {
      id: String(o.id), source, sid, neteaseId: source === 'netease' ? (Number(sid) || 0) : 0,
      url: String(o.url), title: String(o.title || ''), artist: String(o.artist || ''), album: String(o.album || ''),
      duration: Number(o.duration) || 0, cover: String(o.cover || ''), expiresAt: Number(o.expiresAt) || 0
    };
  }) : [];
  const onlineIds = new Set(online.map((o) => o.id));
  return {
    tracks,
    queue: (Array.isArray(lib.queue) ? lib.queue : []).map(String).filter((id) => trackIds.has(id) || onlineIds.has(id)),
    index: Number.isFinite(lib.index) ? lib.index : -1,
    mode: ['order', 'one', 'shuffle'].includes(lib.mode) ? lib.mode : 'order',
    volume: Number.isFinite(lib.volume) ? Math.min(1, Math.max(0, lib.volume)) : 0.8,
    online,
    netease: normalizeAccount(lib.netease),
    qq: normalizeAccount(lib.qq)
  };
}

function decodeText(buf) {
  try { return new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch { /* 非 UTF-8 */ }
  try { return new TextDecoder('gbk').decode(buf); } catch { /* ignore */ }
  return buf.toString('utf8');
}

function decodeEntities(s) {
  return String(s || '')
    .replace(/&#(\d+);/g, (_m, n) => { try { return String.fromCodePoint(Number(n)); } catch { return ''; } })
    .replace(/&#x([0-9a-f]+);/gi, (_m, h) => { try { return String.fromCodePoint(parseInt(h, 16)); } catch { return ''; } })
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#39;/g, "'");
}

/* ---------------------------- 网易云 weapi 加密 ---------------------------- */
const W_PRESET = Buffer.from('0CoJUm6Qyw8W8jud');
const W_IV = Buffer.from('0102030405060708');
const W_PUB = '-----BEGIN PUBLIC KEY-----\nMIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQDgtQn2JZ34ZC28NWYpAUd98iZ37BUrX/aKzmFbt7clFSs6sXqHauqKWqdtLkF2KexO40H1YTX8z2lSgBBOAxLsvaklV8k4cBFK9snQXE9/DDaFt6Rr7iVZMldczhC0JNgTz+SHXT6CBHuX3e9SdB1Ua44oncaTWz7OBGLbCiK45wIDAQAB\n-----END PUBLIC KEY-----';
const W_ALNUM = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

function aesCbc(text, key) {
  const c = crypto.createCipheriv('aes-128-cbc', key, W_IV);
  return Buffer.concat([c.update(text, 'utf8'), c.final()]).toString('base64');
}

function weapiEncrypt(data) {
  const text = JSON.stringify(data || {});
  const rnd = crypto.randomBytes(16);
  let secret = '';
  for (let i = 0; i < 16; i++) secret += W_ALNUM[rnd[i] % 62];
  const params = aesCbc(aesCbc(text, W_PRESET), Buffer.from(secret));
  const buf = Buffer.alloc(128);
  Buffer.from(secret.split('').reverse().join(''), 'utf8').copy(buf, 128 - 16);
  const encSecKey = crypto.publicEncrypt({ key: W_PUB, padding: crypto.constants.RSA_NO_PADDING }, buf).toString('hex');
  return `params=${encodeURIComponent(params)}&encSecKey=${encodeURIComponent(encSecKey)}`;
}

/* ---------------------------- 通用 HTTP（Node fetch） ---------------------------- */
/** 返回 { status, json, text, cookies(Set-Cookie 原文数组) }；2xx 之外不抛错，网络错误会抛错 */
async function requestJson(url, { method = 'GET', headers = {}, form, body, timeout = 15000 } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  try {
    const h = { 'User-Agent': UA, ...headers };
    let payload = body;
    if (form) {
      h['Content-Type'] = 'application/x-www-form-urlencoded';
      payload = new URLSearchParams(form).toString();
    }
    const r = await fetch(url, { method, headers: h, body: payload, signal: ctrl.signal });
    const text = await r.text();
    let json = null;
    try { json = JSON.parse(text); } catch { /* 非 JSON */ }
    let cookies = [];
    try { cookies = r.headers.getSetCookie ? r.headers.getSetCookie() : []; } catch { /* ignore */ }
    return { status: r.status, json, text, cookies };
  } finally {
    clearTimeout(timer);
  }
}

class MusicService {
  constructor({ store, saveStore, log }) {
    this.store = store;
    this.saveStore = saveStore;
    this.log = log;
    this.remote = new Map();
    this.saveTimer = null;
    // 始终做一次规范化：迁移旧版在线记录、补齐账号信息、保留上次队列
    this.store.data.music = normalizeLibrary(this.store.data.music);
  }

  get lib() { return this.store.data.music; }

  save() {
    clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => { try { this.saveStore(); } catch (err) { this.log('music save failed', err.message); } }, 300);
  }

  /* ---------------------------- 本地音乐库 ---------------------------- */

  makeTrack(filePath) {
    const stat = fs.existsSync(filePath) ? fs.statSync(filePath) : null;
    const base = path.basename(filePath);
    return {
      id: idOf(filePath), path: filePath, title: base.replace(/\.[^.]+$/, ''), artist: '', album: '',
      duration: 0, lrc: '', neteaseId: 0, addedAt: Date.now(), size: stat ? stat.size : 0
    };
  }

  addPaths(paths) {
    const added = [];
    for (const p of paths || []) {
      const ext = path.extname(p).toLowerCase();
      if (!fs.existsSync(p) || !fs.statSync(p).isFile()) continue;
      if (ext === '.lrc') {
        // 歌词文件：自动挂到同目录同名曲目上
        const stem = p.slice(0, -(ext.length)).toLowerCase();
        const hit = this.lib.tracks.find((t) => t.path.slice(0, -path.extname(t.path).length).toLowerCase() === stem);
        if (hit) hit.lrc = p;
        continue;
      }
      if (!AUDIO_EXTS.has(ext)) continue;
      let track = this.lib.tracks.find((t) => t.path === p);
      if (!track) {
        track = this.makeTrack(p);
        const lrc = track.path.slice(0, -ext.length) + '.lrc';
        if (fs.existsSync(lrc)) track.lrc = lrc;
        this.lib.tracks.push(track);
        added.push(track);
      }
    }
    if (added.length || this.lib.tracks.some((t) => t.lrc)) this.save();
    return added.map((t) => this.publicTrack(t));
  }

  publicTrack(t) {
    const size = (() => { try { return fs.statSync(t.path).size; } catch { return 0; } })();
    return { ...t, size, missing: size === 0, src: `aurora://musicfile/${t.id}` };
  }

  async pick() {
    const win = require('electron').BrowserWindow.getFocusedWindow();
    const r = await dialog.showOpenDialog(win || undefined, {
      title: '添加音乐',
      properties: ['openFile', 'multiSelections'],
      filters: [
        { name: '音乐文件', extensions: [...AUDIO_EXTS, '.lrc'].map((e) => e.slice(1)) }
      ]
    });
    if (r.canceled) return [];
    return this.addPaths(r.filePaths);
  }

  async pickLrc(id) {
    const track = this.lib.tracks.find((t) => t.id === String(id));
    if (!track) return { ok: false, error: 'NOT_FOUND' };
    const win = require('electron').BrowserWindow.getFocusedWindow();
    const r = await dialog.showOpenDialog(win || undefined, {
      title: '选择歌词文件',
      defaultPath: track.path,
      properties: ['openFile'],
      filters: [{ name: '歌词', extensions: ['lrc'] }]
    });
    if (r.canceled) return { ok: false, error: 'CANCELED' };
    track.lrc = r.filePaths[0];
    this.save();
    return { ok: true, text: this.readLyric(track) };
  }

  readLyric(track) {
    const candidates = [];
    if (track.lrc) candidates.push(track.lrc);
    const ext = path.extname(track.path);
    candidates.push(track.path.slice(0, -ext.length) + '.lrc');
    for (const p of candidates) {
      try {
        if (fs.statSync(p).isFile()) return decodeText(fs.readFileSync(p));
      } catch { /* 下一个 */ }
    }
    return '';
  }

  lyric(id) {
    const track = this.lib.tracks.find((t) => t.id === String(id));
    if (!track) return { ok: false, error: 'NOT_FOUND', text: '' };
    return { ok: true, text: this.readLyric(track), lrc: track.lrc || '' };
  }

  update(id, patch) {
    const track = this.lib.tracks.find((t) => t.id === String(id));
    if (!track || !patch || typeof patch !== 'object') return;
    for (const k of ['title', 'artist', 'album', 'lrc']) {
      if (typeof patch[k] === 'string' && patch[k].trim()) track[k] = patch[k].trim();
    }
    if (Number.isFinite(patch.duration) && patch.duration > 0) track.duration = Math.round(patch.duration);
    this.save();
  }

  remove(ids) {
    const set = new Set((ids || []).map(String));
    this.lib.tracks = this.lib.tracks.filter((t) => !set.has(t.id));
    this.lib.queue = this.lib.queue.filter((id) => !set.has(id));
    this.lib.online = this.lib.online.filter((o) => !set.has(o.id));
    if (this.lib.index >= this.lib.queue.length) this.lib.index = this.lib.queue.length - 1;
    this.save();
  }

  saveState({ queue, index, mode, volume }) {
    if (Array.isArray(queue)) this.lib.queue = queue.map(String);
    if (Number.isFinite(index)) this.lib.index = index;
    if (['order', 'one', 'shuffle'].includes(mode)) this.lib.mode = mode;
    if (Number.isFinite(volume)) this.lib.volume = Math.min(1, Math.max(0, volume));
    this.save();
    return { queue: this.lib.queue, index: this.lib.index, mode: this.lib.mode, volume: this.lib.volume };
  }

  /* ---------------------------- 音频流 ---------------------------- */

  streamLocal(request, id) {
    const track = this.lib.tracks.find((t) => t.id === String(id));
    if (!track) return new Response('not found', { status: 404 });
    let stat;
    try { stat = fs.statSync(track.path); } catch { return new Response('not found', { status: 404 }); }
    const type = MIME[path.extname(track.path).toLowerCase()] || 'application/octet-stream';
    const base = { 'content-type': type, 'accept-ranges': 'bytes' };
    const range = request.headers.get('range');
    let start = 0;
    let end = stat.size - 1;
    let partial = false;
    if (range) {
      const m = /^bytes=(\d*)-(\d*)$/i.exec(range.trim());
      if (m) {
        partial = true;
        if (m[1] === '') {
          const suffix = Math.min(Number(m[2]) || 0, stat.size);
          start = Math.max(0, stat.size - suffix);
        } else {
          start = Math.min(Number(m[1]), Math.max(0, stat.size - 1));
          if (m[2] !== '') end = Math.min(Number(m[2]), stat.size - 1);
        }
      }
    }
    if (end < start) end = start;
    const headers = { ...base, 'content-length': String(end - start + 1) };
    if (partial) headers['content-range'] = `bytes ${start}-${end}/${stat.size}`;
    if (request.method === 'HEAD') return new Response(null, { status: partial ? 206 : 200, headers });
    return new Response(Readable.toWeb(fs.createReadStream(track.path, { start, end })), { status: partial ? 206 : 200, headers });
  }

  registerRemote(url, meta) {
    const id = crypto.randomBytes(6).toString('hex');
    const m = meta && typeof meta === 'object' ? meta : {};
    this.remote.set(id, { url, meta: { source: m.source === 'qq' ? 'qq' : 'netease', sid: String(m.sid || '') }, expiresAt: Date.now() + REMOTE_TTL });
    return `aurora://musicsong/${id}`;
  }

  proxyRemote(request, id) {
    const entry = this.remote.get(id);
    if (!entry || entry.expiresAt < Date.now()) return Promise.resolve(new Response('not found', { status: 404 }));
    const source = entry.meta && entry.meta.source === 'qq' ? 'qq' : (/qqmusic\.qq\.com|tc\.qq\.com|y\.qq\.com/i.test(entry.url) ? 'qq' : 'netease');
    const buildHeaders = (u) => {
      const h = source === 'qq'
        ? { 'User-Agent': UA, Referer: QQ_REFERER, ...(this.hasQqLogin() ? { Cookie: this.readCookieFile('qq') } : {}) }
        : { 'User-Agent': UA, Referer: NETEASE_REFERER, Cookie: this.loadCookie('netease') };
      const range = request.headers.get('range');
      if (range) h.Range = range;
      return h;
    };
    const tryFetch = async (u) => {
      try { return await net.fetch(u, { headers: buildHeaders(u), redirect: 'follow' }); } catch { return null; }
    };
    return (async () => {
      let r = await tryFetch(entry.url);
      // QQ 音乐地址有时 HTTPS 节点握手失败，退回 HTTP 再试一次
      if ((!r || r.status >= 400) && /^https:\/\//i.test(entry.url)) {
        const alt = entry.url.replace(/^https:/i, 'http:');
        const r2 = await tryFetch(alt);
        if (r2 && r2.status < 400) r = r2;
      }
      if (!r) return new Response('upstream error', { status: 502 });
      const out = { 'content-type': r.headers.get('content-type') || 'audio/mpeg' };
      for (const k of ['content-range', 'content-length', 'accept-ranges', 'last-modified', 'etag']) {
        const v = r.headers.get(k);
        if (v) out[k] = v;
      }
      if (request.method === 'HEAD') {
        try { r.body && r.body.cancel(); } catch { /* ignore */ }
        return new Response(null, { status: r.status, headers: out });
      }
      return new Response(r.body, { status: r.status, headers: out });
    })();
  }

  /* ---------------------------- Cookie / 账号 ---------------------------- */

  cookieFile(source = 'netease') {
    return path.join(app.getPath('userData'), source === 'qq' ? 'qq-cookie.txt' : 'netease-cookie.txt');
  }

  readCookieFile(source = 'netease') {
    try { return fs.readFileSync(this.cookieFile(source), 'utf8').trim(); } catch { return ''; }
  }

  loadCookie(source = 'netease') {
    const extra = this.readCookieFile(source);
    if (source === 'qq') return extra;
    return extra ? `${BASE_COOKIE}; ${extra}` : BASE_COOKIE;
  }

  cookieValue(name, source = 'netease') {
    for (const kv of this.readCookieFile(source).split(';')) {
      const i = kv.indexOf('=');
      if (i > 0 && kv.slice(0, i).trim() === name) return kv.slice(i + 1).trim();
    }
    return '';
  }

  saveCookie(pairs, source = 'netease') {
    const map = new Map();
    (this.readCookieFile(source) || '').split(';').forEach((kv) => {
      const i = kv.indexOf('=');
      if (i > 0) map.set(kv.slice(0, i).trim(), kv.slice(i + 1).trim());
    });
    (pairs || []).forEach((kv) => {
      const i = String(kv).indexOf('=');
      if (i > 0) map.set(String(kv).slice(0, i).trim(), String(kv).slice(i + 1).trim());
    });
    map.delete('os');
    map.delete('appver');
    try { fs.writeFileSync(this.cookieFile(source), [...map].map(([k, v]) => `${k}=${v}`).join('; '), 'utf8'); } catch (err) { this.log('cookie save failed', err.message); }
  }

  clearCookie(source = 'netease') {
    try { fs.unlinkSync(this.cookieFile(source)); } catch { /* ignore */ }
  }

  hasNeteaseLogin() {
    return !!(this.cookieValue('MUSIC_U') || this.cookieValue('MUSIC_A'));
  }

  hasQqLogin() {
    return !!(this.cookieValue('qm_keyst', 'qq') && this.cookieValue('uin', 'qq'));
  }

  csrfToken() {
    return this.cookieValue('__csrf') || '';
  }

  /* ---------------------------- 网易云接口 ---------------------------- */

  async nfetch(url, { method = 'GET', form, weapiData } = {}) {
    const headers = { 'User-Agent': UA, Referer: NETEASE_REFERER, Cookie: this.loadCookie('netease') };
    let body;
    if (weapiData) {
      headers['Content-Type'] = 'application/x-www-form-urlencoded';
      body = weapiEncrypt(weapiData);
    } else if (form) {
      headers['Content-Type'] = 'application/x-www-form-urlencoded';
      body = new URLSearchParams(form).toString();
    }
    const r = await requestJson(url, { method, headers, body });
    // Set-Cookie 立刻并回 Cookie 文件（等价于浏览器 Cookie 罐），后续请求自动带上
    if (r.cookies && r.cookies.length) this.saveCookie(r.cookies.map((c) => c.split(';')[0]), 'netease');
    return r;
  }

  async weapiPost(pathname, data) {
    const csrf = this.csrfToken();
    const payload = { ...(data || {}), csrf_token: (data && data.csrf_token != null) ? data.csrf_token : csrf };
    const sep = pathname.includes('?') ? '&' : '?';
    return this.nfetch(`https://music.163.com${pathname}${sep}csrf_token=${encodeURIComponent(csrf)}`, { method: 'POST', weapiData: payload });
  }

  async neteaseSearch(keywords, limit = 30, offset = 0) {
    const { json } = await this.nfetch('https://music.163.com/api/search/get/web', {
      method: 'POST', form: { s: String(keywords || ''), type: 1, limit, offset }
    });
    const songs = json && json.result && Array.isArray(json.result.songs) ? json.result.songs : [];
    return {
      ok: !!json,
      code: json ? json.code : 0,
      total: json && json.result ? Number(json.result.songCount) || songs.length : songs.length,
      songs: songs.map((s) => ({
        id: s.id, title: s.name || '', artist: (s.artists || []).map((a) => a.name).join(' / '),
        album: s.album ? s.album.name || '' : '', duration: Math.round((s.duration || 0) / 1000),
        fee: s.fee, vip: s.fee === 1 || s.fee === 4
      }))
    };
  }

  async neteaseDetail(id) {
    const { json } = await this.nfetch(`https://music.163.com/api/song/detail?ids=${encodeURIComponent(`[${id}]`)}`);
    const s = json && Array.isArray(json.songs) ? json.songs[0] : null;
    if (!s) return null;
    return {
      title: s.name || '', artist: (s.artists || []).map((a) => a.name).join(' / '),
      album: s.album ? s.album.name || '' : '', pic: s.album ? s.album.picUrl || '' : '', duration: Math.round((s.duration || 0) / 1000)
    };
  }

  remoteOk(url, meta, br) {
    let remoteUrl = String(url || '');
    if (!remoteUrl) return null;
    if (/^http:\/\//i.test(remoteUrl)) remoteUrl = remoteUrl.replace(/^http:/i, 'https:');
    const src = this.registerRemote(remoteUrl, meta);
    return { ok: true, src, url: remoteUrl, br: br || 0 };
  }

  async neteaseSongUrl(id) {
    const sid = Number(id);
    const logged = this.hasNeteaseLogin();
    let last = null;
    const levels = logged ? ['exhigh', 'standard'] : ['standard'];
    for (const level of levels) {
      try {
        const { json } = await this.weapiPost('/weapi/song/enhance/player/url/v1', { ids: `[${sid}]`, level, encodeType: 'aac' });
        const d = json && Array.isArray(json.data) ? json.data[0] : null;
        if (d && d.url) return this.remoteOk(d.url, { source: 'netease', sid: String(sid) }, d.br);
        if (d && !last) last = d;
      } catch { /* 换下一个 */ }
    }
    // 旧接口兜底
    try {
      const { json } = await this.nfetch(`https://music.163.com/api/song/enhance/player/url?id=${sid}&ids=${encodeURIComponent(`[${sid}]`)}&br=320000`);
      const d = json && Array.isArray(json.data) ? json.data[0] : null;
      if (d && d.url) return this.remoteOk(d.url, { source: 'netease', sid: String(sid) }, d.br);
      if (d && !last) last = d;
    } catch { /* ignore */ }
    return { ok: false, reason: 'unavailable', code: last ? last.code : 0, needLogin: !logged, logged };
  }

  async neteaseLyric(id) {
    const { json } = await this.nfetch(`https://music.163.com/api/song/lyric?id=${Number(id)}&lv=1&kv=1&tv=-1`);
    const lrc = json && json.lrc ? json.lrc.lyric || '' : '';
    const t = json && json.tlyric ? json.tlyric.lyric || '' : '';
    return { ok: !!lrc, text: lrc, translation: t };
  }

  /* ---------- 登录统一入口（按音源分发：netease | qq） ---------- */

  async qrKey(source = 'netease') {
    if (source === 'qq') return this.qqQrKey();
    return this.neteaseQrKey();
  }

  async qrPoll(key, source = 'netease') {
    if (source === 'qq') return this.qqQrPoll(key);
    return this.neteaseQrPoll(key);
  }

  async loginStatus(source = 'netease') {
    if (source === 'qq') return this.qqLoginStatus();
    return this.neteaseLoginStatus();
  }

  /** 同时返回两个音源的登录账号（含昵称与头像） */
  async accounts() {
    const blank = () => ({ ok: false, nickname: '', userId: 0, avatar: '' });
    const pick = (r) => (r && r.ok ? { ok: true, nickname: r.nickname || '', userId: Number(r.userId) || 0, avatar: r.avatar || '', ...(r.cached ? { cached: true } : {}) } : blank());
    const [n, q] = await Promise.all([
      this.neteaseLoginStatus().catch(() => blank()),
      this.qqLoginStatus().catch(() => blank())
    ]);
    return { ok: true, netease: pick(n), qq: pick(q) };
  }

  logout(source = 'netease') {
    if (source === 'qq') {
      this.clearCookie('qq');
      this.lib.qq = emptyAccount();
      this.save();
      return { ok: true };
    }
    this.clearCookie('netease');
    this.lib.netease = emptyAccount();
    this.save();
    return { ok: true };
  }

  async neteaseQrKey() {
    const { json } = await this.nfetch('https://music.163.com/api/login/qrcode/unikey?type=1', { method: 'POST' });
    const key = json ? json.unikey || '' : '';
    if (!key) return { ok: false, key: '', loginUrl: '', qr: '' };
    const loginUrl = `https://music.163.com/login?codekey=${key}`;
    // 二维码图片在主进程里取好（data URL），避免页面加载第三方图床失败导致扫不了
    let qr = '';
    try {
      const r = await fetch(`https://api.qrserver.com/v1/create-qr-code/?size=340x340&margin=0&data=${encodeURIComponent(loginUrl)}`, { signal: AbortSignal.timeout(8000) });
      if (r.ok) {
        const buf = Buffer.from(await r.arrayBuffer());
        if (buf.length > 200) qr = `data:image/png;base64,${buf.toString('base64')}`;
      }
    } catch { /* 取不到就让页面直接加载 URL */ }
    return { ok: true, key, loginUrl, qr };
  }

  async neteaseQrPoll(key) {
    let r;
    try {
      // 注意：旧版 /api/login/qrcode/client/login 现在固定返回 400 参数错误，必须走 weapi
      r = await this.weapiPost('/weapi/login/qrcode/client/login', { key: String(key || ''), type: 1 });
    } catch (err) {
      return { code: 0, ok: false, message: String((err && err.message) || err) };
    }
    const json = r.json;
    const code = json ? Number(json.code) : 0;
    if (code === 803) {
      // 两种来源都收：响应头 Set-Cookie（nfetch 里已保存）+ 响应体里的 cookie 字段
      if (json.cookie) this.saveCookie(String(json.cookie).split(';'), 'netease');
      const st = await this.neteaseLoginStatus();
      if (!st.ok) return { code, ok: false, message: '登录成功但读取账号失败，请重试' };
      return { code, ok: true, message: json.message || '登录成功', nickname: st.nickname || '', userId: st.userId || 0, avatar: st.avatar || '' };
    }
    return { code, ok: false, message: json ? json.message || '' : '' };
  }

  async neteaseLoginStatus() {
    let reachable = false;
    try {
      const { json } = await this.weapiPost('/weapi/w/nuser/account/get', {});
      reachable = !!(json && (json.code === 200 || json.account || json.profile));
      const profile = json && json.profile;
      if (profile && (profile.userId || profile.nickname)) {
        const acc = { nickname: String(profile.nickname || ''), userId: Number(profile.userId) || 0, avatar: String(profile.avatarUrl || '') };
        this.lib.netease = acc;
        this.save();
        return { ok: true, ...acc };
      }
    } catch { /* 网络错误 */ }
    if (!reachable && this.hasNeteaseLogin() && this.lib.netease && this.lib.netease.nickname) {
      // 网络不通时沿用上次保存的昵称（Cookie 还在就算已登录）
      return { ok: true, ...this.lib.netease, cached: true };
    }
    if (reachable && this.lib.netease && (this.lib.netease.nickname || this.lib.netease.userId)) {
      this.lib.netease = emptyAccount();
      this.save();
    }
    return { ok: false, nickname: '', userId: 0, avatar: '' };
  }

  /* ---------------------------- QQ 音乐：扫码登录（手机 QQ 扫码） ---------------------------- */

  async qqQrKey() {
    const u = new URL(`${QQ_LOGIN.host}/ssl/ptqrshow`);
    u.search = new URLSearchParams({
      appid: QQ_LOGIN.appId, e: '2', l: 'M', s: '3', d: '72', v: '4', t: String(Math.random()),
      daid: QQ_LOGIN.daid, pt_3rd_aid: QQ_LOGIN.clientId, u1: QQ_LOGIN.jump
    }).toString();
    try {
      const r = await fetch(u, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(10000) });
      if (!r.ok) return { ok: false, key: '', loginUrl: '', qr: '' };
      const buf = Buffer.from(await r.arrayBuffer());
      const qrsig = namedCookie(r, 'qrsig');
      if (!qrsig || buf.length < 32 || buf[0] !== 0x89 || buf[1] !== 0x50) return { ok: false, key: '', loginUrl: '', qr: '' };
      return { ok: true, key: qrsig, loginUrl: '', qr: `data:image/png;base64,${buf.toString('base64')}` };
    } catch {
      return { ok: false, key: '', loginUrl: '', qr: '' };
    }
  }

  async qqQrPoll(key) {
    const qrsig = String(key || '');
    if (!qrsig) return { code: 800, ok: false, message: '二维码无效，请刷新重试' };
    let text = '';
    try {
      const u = new URL(`${QQ_LOGIN.host}/ssl/ptqrlogin`);
      u.search = new URLSearchParams({
        u1: QQ_LOGIN.jump, from_ui: '1', aid: QQ_LOGIN.appId, daid: QQ_LOGIN.daid, pt_3rd_aid: QQ_LOGIN.clientId,
        ptqrtoken: String(hash33(qrsig, 0))
      }).toString();
      const r = await fetch(u, { headers: { 'User-Agent': UA, Cookie: `qrsig=${qrsig}` }, signal: AbortSignal.timeout(10000) });
      text = await r.text();
    } catch (err) {
      return { code: 0, ok: false, message: String((err && err.message) || err) };
    }
    const args = ptuiArgs(text);
    const code = Number(args[0]);
    if (code === 66) return { code: 801, ok: false, message: '请用手机 QQ 扫码' };
    if (code === 67) return { code: 802, ok: false, message: '已扫码，请在手机上确认登录' };
    if (code === 65) return { code: 800, ok: false, message: '二维码已过期，请刷新重试' };
    if (code !== 0 || !args[2]) return { code: 0, ok: false, message: args[4] || 'QQ 登录状态异常，请重试' };
    try {
      const acc = await this.qqExchange(args[2], qrsig, args[5] || '');
      return { code: 803, ok: true, message: '登录成功', nickname: acc.nickname || '', userId: acc.userId || 0, avatar: acc.avatar || '' };
    } catch (err) {
      return { code: 803, ok: false, message: `登录失败：${String((err && err.message) || err)}` };
    }
  }

  /** 手机确认后：check_sig → login_jump → authorize 换 code → QQLogin 换音乐凭证 */
  async qqExchange(checkSigUrl, qrsig, ptuiNick) {
    let sig;
    try { sig = new URL(checkSigUrl); } catch { throw new Error('授权地址无效'); }
    if (sig.protocol !== 'https:' || !/\.ptlogin2\.graph\.qq\.com$/.test(sig.hostname)) throw new Error('授权地址无效');
    const checked = await fetch(sig, { headers: { 'User-Agent': UA, Cookie: `qrsig=${qrsig}` }, redirect: 'manual', signal: AbortSignal.timeout(10000) });
    const jump = checked.headers.get('location') || '';
    if (!/^https:\/\/graph\.qq\.com\/oauth2\.0\/login_jump/.test(jump)) throw new Error('QQ 授权跳转异常');
    const pUin = namedCookie(checked, 'p_uin', 'graph.qq.com');
    const pSkey = namedCookie(checked, 'p_skey', 'graph.qq.com');
    const ptOauth = namedCookie(checked, 'pt_oauth_token', 'graph.qq.com');
    if (!pUin || !pSkey || !ptOauth) throw new Error('未获取到 QQ 授权凭证');
    const graphCookie = `p_uin=${pUin}; p_skey=${pSkey}; pt_oauth_token=${ptOauth}`;
    try { await fetch(jump, { headers: { 'User-Agent': UA, Cookie: graphCookie }, redirect: 'follow', signal: AbortSignal.timeout(10000) }); } catch { /* 下一步才是关键 */ }
    const state = crypto.randomBytes(16).toString('hex');
    const redirectUri = `${QQ_LOGIN.redirect}?login_type=1&surl=${encodeURIComponent('https://y.qq.com/')}`;
    const form = new URLSearchParams({
      response_type: 'code', client_id: QQ_LOGIN.clientId, redirect_uri: redirectUri,
      scope: 'get_user_info,get_app_friends', state, switch: '', from_ptlogin: '1', src: '1',
      update_auth: '1', openapi: '1010_1030', g_tk: String(hash33(pSkey, 5381)),
      auth_time: String(Date.now()), ui: crypto.randomUUID()
    });
    const auth = await fetch(QQ_LOGIN.authorize, {
      method: 'POST',
      headers: { 'User-Agent': UA, Cookie: graphCookie, 'Content-Type': 'application/x-www-form-urlencoded', Origin: 'https://graph.qq.com', Referer: 'https://graph.qq.com/' },
      body: form.toString(), redirect: 'manual', signal: AbortSignal.timeout(10000)
    });
    let back;
    try { back = new URL(auth.headers.get('location') || ''); } catch { throw new Error('QQ 授权未返回跳转'); }
    if (back.hostname !== 'y.qq.com') throw new Error('QQ 授权跳转异常');
    const code = back.searchParams.get('code') || '';
    if (!code || !/^[A-Fa-f0-9]{16,64}$/.test(code) || back.searchParams.get('state') !== state) throw new Error('QQ 授权码缺失');
    const r = await requestJson(QQ_LOGIN.musicu, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Referer: QQ_REFERER, Origin: 'https://y.qq.com', 'User-Agent': UA },
      body: JSON.stringify({ comm: { g_tk: 5381, platform: 'yqq', ct: 24, cv: 0 }, req: { module: 'QQConnectLogin.LoginServer', method: 'QQLogin', param: { code } } })
    });
    const j = r.json;
    const data = j && j.req && j.req.data ? j.req.data : null;
    if (!j || (j.code !== undefined && j.code !== 0) || (j.req && j.req.code !== 0) || !data || !data.musickey) throw new Error('QQ 音乐凭证换取失败');
    const musicid = String(data.str_musicid || data.musicid || '').replace(/^o/, '');
    if (!/^\d+$/.test(musicid)) throw new Error('QQ 音乐账号信息缺失');
    const credAcc = pickAccountFromAny(data, musicid);
    const fallbackAcc = {
      nickname: credAcc.nickname || ptuiNick || '',
      userId: Number(musicid) || 0,
      avatar: credAcc.avatar || `https://q.qlogo.cn/headimg_dl?dst_uin=${musicid}&spec=100`
    };
    this.saveCookie([`uin=${musicid}`, `qqmusic_uin=${musicid}`, `qm_keyst=${data.musickey}`, `qqmusic_key=${data.musickey}`], 'qq');
    this.lib.qq = { ...fallbackAcc };
    this.save();
    const st = await this.qqLoginStatus().catch(() => null);
    if (st && st.ok) return st;
    // 资料接口暂时取不到：用凭证 / qlogo 兜底，保证昵称头像都有
    this.lib.qq = { ...fallbackAcc };
    this.save();
    return { ok: true, ...fallbackAcc };
  }

  async qqMusicu(module, method, param) {
    const uin = (this.cookieValue('uin', 'qq') || '').replace(/^o/, '');
    const key = this.cookieValue('qm_keyst', 'qq');
    const gtk = key ? hash33(key, 5381) : 5381;
    const comm = { ct: 24, cv: 4747474, platform: 'yqq.json', format: 'json', inCharset: 'utf-8', outCharset: 'utf-8', notice: 0, needNewCode: 1 };
    if (uin) comm.uin = uin;
    if (key) { comm.g_tk = gtk; comm.g_tk_new_20200303 = gtk; }
    const headers = { 'Content-Type': 'application/json', Referer: QQ_REFERER, Origin: 'https://y.qq.com', 'User-Agent': UA };
    if (key) headers.Cookie = this.readCookieFile('qq');
    const r = await requestJson(QQ_LOGIN.musicu, { method: 'POST', headers, body: JSON.stringify({ comm, req_0: { module, method, param } }) });
    return r.json;
  }

  async qqLoginStatus() {
    const key = this.cookieValue('qm_keyst', 'qq');
    const uin = (this.cookieValue('uin', 'qq') || '').replace(/^o/, '');
    if (!key || !uin) return { ok: false, nickname: '', userId: 0, avatar: '' };
    let reachable = false;
    let rejected = false;
    try {
      const j = await this.qqMusicu('music.UserInfo.userInfoServer', 'GetLoginUserInfo', {});
      if (j) {
        reachable = true;
        const rc = j.req_0 ? j.req_0.code : (j.req ? j.req.code : undefined);
        const gcode = j.code === undefined ? 0 : j.code;
        const d = j.req_0 && j.req_0.data ? j.req_0.data : (j.req && j.req.data ? j.req.data : null);
        if (gcode === 0 && (rc === 0 || rc === undefined) && d) {
          const acc = pickAccountFromAny(d, uin);
          const saved = {
            nickname: acc.nickname || (this.lib.qq && this.lib.qq.nickname) || '',
            userId: Number(uin) || 0,
            avatar: acc.avatar || (this.lib.qq && this.lib.qq.avatar) || `https://q.qlogo.cn/headimg_dl?dst_uin=${uin}&spec=100`
          };
          if (saved.nickname || saved.avatar) {
            this.lib.qq = saved;
            this.save();
            return { ok: true, ...saved };
          }
        }
        // 1000 / 104400 / 104401 是上游明确表示凭证不被认可
        if ([1000, 104400, 104401].includes(Number(rc)) || [1000, 104400, 104401].includes(Number(gcode))) rejected = true;
      }
    } catch { /* 网络错误 */ }
    if (!reachable && this.lib.qq && this.lib.qq.nickname) {
      return { ok: true, ...this.lib.qq, cached: true };
    }
    if (reachable && rejected) {
      this.lib.qq = emptyAccount();
      this.save();
    }
    if (reachable && this.lib.qq && (this.lib.qq.nickname || this.lib.qq.userId) && !rejected) {
      // 接口通了但资料字段没拿到（接口调整等）时沿用已有账号信息
      return { ok: true, ...this.lib.qq, cached: true };
    }
    return { ok: false, nickname: '', userId: 0, avatar: '' };
  }

  /* ---------------------------- QQ 音乐接口 ---------------------------- */

  async qqSearch(keywords, limit = 30, offset = 0) {
    const num = Math.min(50, Math.max(1, Number(limit) || 30));
    const page = Math.max(1, Math.floor((Number(offset) || 0) / num) + 1);
    const payload = {
      comm: { ct: '19', cv: '1859', uin: '0' },
      req: { module: 'music.search.SearchCgiService', method: 'DoSearchForQQMusicDesktop', param: { grp: 1, num_per_page: num, page_num: page, query: String(keywords || ''), search_type: 0 } }
    };
    let j = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const r = await requestJson('https://u.y.qq.com/cgi-bin/musicu.fcg', {
          method: 'POST', headers: { Referer: QQ_REFERER, Origin: 'https://y.qq.com', 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
        });
        j = r.json;
      } catch { j = null; }
      const b = j && j.req && j.req.data ? j.req.data.body : null;
      const got = b && b.song && Array.isArray(b.song.list) ? b.song.list.length : 0;
      // QQ 偶尔会返回 code=0 但列表为空（软限流），空列表再多试两次
      if (j && j.req && j.req.code === 0 && got > 0) break;
      if (attempt < 2) await sleep(450);
    }
    const body = j && j.req && j.req.data ? j.req.data.body : null;
    let list = body && body.song && Array.isArray(body.song.list) ? body.song.list : [];
    let total = Number(body && body.meta ? (body.meta.estimate_sum || body.meta.sum) : 0) || list.length;
    // 新版 musicu 搜索偶尔软限流（req.code=2001 / 空列表）：退回老 soso 搜索接口
    if (!list.length) {
      const legacy = await this.qqSearchLegacy(keywords, num, page);
      if (legacy.list.length) { list = legacy.list; total = legacy.total; }
    }
    if (!j || !j.req || (j.req.code !== 0 && !list.length)) return { ok: false, code: j && j.req ? j.req.code : -1, total: 0, songs: [] };
    return {
      ok: true,
      code: 0,
      total,
      songs: list.map((s) => {
        const albumMid = s.album && s.album.mid ? String(s.album.mid) : '';
        const payPlay = s.pay && Number(s.pay.pay_play) === 1;
        return {
          id: String(s.mid || ''), title: decodeEntities(s.title || s.name || ''), artist: (s.singer || []).map((a) => a.name).join(' / '),
          album: s.album && s.album.name ? decodeEntities(s.album.name) : '', duration: Number(s.interval) || 0,
          cover: albumMid ? `https://y.qq.com/music/photo_new/T002R300x300M000${albumMid}.jpg` : '',
          fee: s.pay ? Number(s.pay.pay_play) || 0 : 0, vip: payPlay
        };
      }).filter((s) => s.id)
    };
  }

  async qqSearchLegacy(keywords, num, page) {
    try {
      const url = `https://c.y.qq.com/soso/fcgi-bin/client_search_cp?w=${encodeURIComponent(String(keywords || ''))}&format=json&p=${page}&n=${num}&cr=1&new_json=1&t=0&aggr=1&lossless=0&flag_qc=0`;
      const r = await requestJson(url, { headers: { Referer: QQ_REFERER, Origin: 'https://y.qq.com', 'User-Agent': UA } });
      const song = r.json && r.json.data && r.json.data.song ? r.json.data.song : null;
      return { list: song && Array.isArray(song.list) ? song.list : [], total: Number(song && song.totalnum) || 0 };
    } catch {
      return { list: [], total: 0 };
    }
  }

  async qqSongUrl(mid) {
    const key = this.cookieValue('qm_keyst', 'qq');
    const uin = (this.cookieValue('uin', 'qq') || '').replace(/^o/, '');
    // 已登录先按账号身份取（会员可播 VIP），失败或没权限再退回匿名
    const attempts = [];
    if (key && uin) attempts.push({ uin, key });
    attempts.push({ uin: '', key: '' });
    let info = null;
    for (const at of attempts) {
      const payload = {
        req_0: { module: 'vkey.GetVkeyServer', method: 'CgiGetVkey', param: { guid: '10000', songmid: [String(mid)], songtype: [0], uin: at.uin || '0', loginflag: 1, platform: '20' } },
        comm: at.key ? { uin: at.uin, authst: at.key, tmeAppID: 'qqmusic', format: 'json', ct: 24, cv: 0 } : { uin: 0, format: 'json', ct: 24, cv: 0 }
      };
      const headers = { Referer: QQ_REFERER, Origin: 'https://y.qq.com', 'Content-Type': 'application/json' };
      if (at.key) headers.Cookie = this.readCookieFile('qq');
      let r = null;
      try {
        r = await requestJson(QQ_LOGIN.musicu, { method: 'POST', headers, body: JSON.stringify(payload) });
      } catch { /* 网络错误 */ }
      const data = r && r.json && r.json.req_0 && r.json.req_0.data ? r.json.req_0.data : null;
      const cur = data && Array.isArray(data.midurlinfo) ? data.midurlinfo[0] : null;
      const purl = cur && cur.purl ? String(cur.purl) : '';
      if (purl) {
        const sips = Array.isArray(data.sip) ? data.sip.filter((s) => typeof s === 'string' && s) : [];
        const base = sips.find((s) => /^https:\/\//i.test(s)) || sips[0] || 'https://dl.stream.qqmusic.qq.com/';
        return this.remoteOk(base + purl, { source: 'qq', sid: String(mid) }, 0);
      }
      if (cur) info = cur;
    }
    return { ok: false, reason: 'unavailable', code: info ? info.result : 0, needLogin: false, logged: false };
  }

  async qqLyric(mid) {
    const url = `https://c.y.qq.com/lyric/fcgi-bin/fcg_query_lyric_new.fcg?songmid=${encodeURIComponent(String(mid))}&format=json&nobase64=1&g_tk=5381`;
    const r = await requestJson(url, { headers: { Referer: 'https://y.qq.com/portal/player.html', Origin: 'https://y.qq.com' } });
    const j = r.json || {};
    const text = decodeEntities(j.lyric || '');
    const trans = decodeEntities(j.trans || '');
    return { ok: !!text, text, translation: trans };
  }

  /* ---------------------------- 统一在线接口（按音源分发） ---------------------------- */

  async search(source, keywords, limit = 30, offset = 0) {
    const src = source === 'qq' ? 'qq' : 'netease';
    const r = src === 'qq' ? await this.qqSearch(keywords, limit, offset) : await this.neteaseSearch(keywords, limit, offset);
    return { ...r, source: src };
  }

  async songDetail(source, sid) {
    if (source === 'qq') return null;
    return this.neteaseDetail(sid);
  }

  async songUrl(source, sid) {
    if (source === 'qq') return this.qqSongUrl(sid);
    return this.neteaseSongUrl(sid);
  }

  async onlineLyric(source, sid) {
    if (source === 'qq') return this.qqLyric(sid);
    return this.neteaseLyric(sid);
  }

  /* ---------------------------- 在线播放记录（可重播） ---------------------------- */

  addOnline(entry) {
    entry = entry && typeof entry === 'object' ? entry : {};
    const source = entry.source === 'qq' ? 'qq' : 'netease';
    const sid = String(entry.sid != null && entry.sid !== '' ? entry.sid : (entry.neteaseId != null ? entry.neteaseId : (entry.id != null ? String(entry.id).replace(/^[nq]/, '') : '')));
    if (!sid || !entry.url) return null;
    const id = `${source === 'qq' ? 'q' : 'n'}${sid}`;
    const rec = {
      id, source, sid, neteaseId: source === 'netease' ? Number(sid) || 0 : 0,
      title: String(entry.title || ''), artist: String(entry.artist || ''), album: String(entry.album || ''),
      duration: Number(entry.duration) || 0, cover: String(entry.cover || ''), url: String(entry.url),
      expiresAt: Date.now() + REMOTE_TTL
    };
    const i = this.lib.online.findIndex((o) => o.id === id);
    if (i >= 0) this.lib.online[i] = { ...this.lib.online[i], ...rec };
    else this.lib.online.push(rec);
    if (this.lib.online.length > 200) this.lib.online = this.lib.online.slice(-200);
    this.save();
    return i >= 0 ? this.lib.online[i] : this.lib.online[this.lib.online.length - 1];
  }

  onlineList() {
    return this.lib.online.map((o) => ({
      id: o.id, source: o.source, sid: o.sid, neteaseId: o.neteaseId, title: o.title, artist: o.artist, album: o.album,
      duration: o.duration, cover: o.cover || '',
      src: o.expiresAt > Date.now() ? this.registerRemote(o.url, { source: o.source, sid: o.sid }) : ''
    }));
  }
}

/* 协议层：aurora://musicfile/<id> 与 aurora://musicsong/<token> */
function handleStream(service, request) {
  const u = new URL(request.url);
  const id = decodeURIComponent(u.pathname.replace(/^\/+/, '')).split('/')[0];
  if (u.hostname === 'musicfile') return service.streamLocal(request, id);
  return service.proxyRemote(request, id);
}

function register({ store, saveStore, log }) {
  const service = new MusicService({ store, saveStore, log });
  const pickArg = (payload) => (payload && typeof payload === 'object' ? { source: payload.source === 'qq' ? 'qq' : 'netease', sid: String(payload.sid != null ? payload.sid : payload.id != null ? payload.id : '') } : { source: 'netease', sid: String(payload != null ? payload : '') });
  ipcMain.handle('music:library', () => ({
    tracks: service.lib.tracks.map((t) => service.publicTrack(t)),
    queue: service.lib.queue, index: service.lib.index, mode: service.lib.mode, volume: service.lib.volume,
    online: service.onlineList()
  }));
  ipcMain.handle('music:pick', () => service.pick());
  ipcMain.handle('music:add-paths', (_e, paths) => service.addPaths(paths));
  ipcMain.handle('music:update', (_e, { id, patch }) => { service.update(id, patch); return { ok: true }; });
  ipcMain.handle('music:remove', (_e, ids) => { service.remove(ids); return { ok: true }; });
  ipcMain.handle('music:state', (_e, state) => service.saveState(state || {}));
  ipcMain.handle('music:lyric', (_e, id) => service.lyric(id));
  ipcMain.handle('music:pick-lrc', (_e, id) => service.pickLrc(id));
  ipcMain.handle('music:search', (_e, payload = {}) => service.search(payload.source, payload.keywords, payload.limit, payload.offset));
  ipcMain.handle('music:song-url', (_e, payload) => { const a = pickArg(payload); return service.songUrl(a.source, a.sid); });
  ipcMain.handle('music:song-detail', (_e, payload) => { const a = pickArg(payload); return service.songDetail(a.source, a.sid); });
  ipcMain.handle('music:online-lyric', (_e, payload) => { const a = pickArg(payload); return service.onlineLyric(a.source, a.sid); });
  ipcMain.handle('music:online-add', (_e, entry) => service.addOnline(entry || {}));
  ipcMain.handle('music:qr-key', (_e, source) => service.qrKey(source === 'qq' ? 'qq' : 'netease'));
  ipcMain.handle('music:qr-poll', (_e, payload) => {
    const a = payload && typeof payload === 'object' ? payload : { key: payload };
    return service.qrPoll(a.key, a.source === 'qq' ? 'qq' : 'netease');
  });
  ipcMain.handle('music:login-status', (_e, source) => service.loginStatus(source === 'qq' ? 'qq' : 'netease'));
  ipcMain.handle('music:accounts', () => service.accounts());
  ipcMain.handle('music:logout', (_e, source) => service.logout(source === 'qq' ? 'qq' : 'netease'));
  return { service, handleStream: (request) => handleStream(service, request) };
}

module.exports = { register, AUDIO_EXTS, MIME };