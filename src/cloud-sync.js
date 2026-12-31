'use strict';

/**
 * Aurora · 真云同步引擎（1.45.0）
 *
 * 修复旧版 sync:now 只写本机快照的问题：数据真正上传到远端存储并在多设备间合并。
 *
 * 支持后端：
 *  1. WebDAV（坚果云 / Nextcloud / 群晖 NAS 等，开箱即用）
 *  2. GitHub 私有 Gist（任意 GitHub Token（gist 权限）即可用）
 *  3. 本地 / 局域网共享文件夹（多电脑挂同一共享目录即可）
 *  4. OneDrive AppFolder（Microsoft Graph OAuth2 Authorization Code + PKCE S256；
 *     需要在设置中填入自己在 Azure 注册的公共客户端应用程序 Client ID）
 *
 * 加密与跨平台格式（与安卓 Java 端严格一致）：
 *  - 设置“加密口令”后：PBKDF2-HMAC-SHA256（120,000 次迭代，16 字节随机盐）派生 32 字节密钥；
 *  - AES-256-GCM（12 字节随机 IV，128-bit 认证标签附加在密文末尾）；
 *  - 开启“同步密码库”时必须设置口令，密码在远端永远是密文（绝不会明文上传）。
 */

const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');
const http = require('node:http');

const KDF_ITERATIONS = 120000;
const FORMAT = 'aurora-sync-v1';

const DEFAULT_CLOUD_CFG = {
  backend: 'webdav',           // webdav | gist | folder | onedrive
  deviceName: '',
  encryptPassEnabled: true,    // 是否启用端到端加密口令同步
  syncBookmarks: true,
  syncHistory: true,
  syncSettings: true,
  syncReadLater: true,
  syncNotes: false,
  syncPasswords: false,
  syncTabs: true,
  autoSync: false,
  webdavUrl: '',
  webdavUser: '',
  webdavPassEnc: '',           // safeStorage 加密后的 base64
  gistTokenEnc: '',
  gistId: '',
  folderPath: '',
  onedriveClientId: '',
  onedriveTenant: 'consumers',
  msTokensEnc: '',             // safeStorage 加密的 token JSON
  lastSync: 0,
  lastResult: null,            // { ok, at, message, counts }
  syncing: false,
  remoteDevices: {}            // 其他设备最近一次同步上报的标签现场
};

const SYNCABLE_SETTINGS = [
  'theme', 'accent', 'searchEngine', 'defaultZoom', 'bookmarkBar', 'translateTarget',
  'newTabBgType', 'newTabBgColor', 'newTabShowQuick', 'newTabShowRecent', 'newTabShowGreet',
  'weatherUnit', 'selectionTools', 'smoothScroll', 'mouseGestures', 'superDrag'
];

let ctx = null;
let running = false;
let autoTimer = null;

function encryptWithKey(pass, salt) {
  return crypto.pbkdf2Sync(Buffer.from(String(pass), 'utf8'), salt, KDF_ITERATIONS, 32, 'sha256');
}

/** 导出为与 Java/Android 互通的 JSON 信封 */
function sealEnvelope(payloadObj, passphrase) {
  if (passphrase) {
    const salt = crypto.randomBytes(16);
    const iv = crypto.randomBytes(12);
    const key = encryptWithKey(passphrase, salt);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    const enc = Buffer.concat([cipher.update(Buffer.from(JSON.stringify(payloadObj), 'utf8')), cipher.final()]);
    const tag = cipher.getAuthTag();
    return JSON.stringify({
      format: FORMAT,
      encrypted: true,
      kdf: 'PBKDF2-SHA256',
      iterations: KDF_ITERATIONS,
      salt: salt.toString('base64'),
      iv: iv.toString('base64'),
      data: Buffer.concat([enc, tag]).toString('base64')
    }, null, 2);
  }
  return JSON.stringify({
    format: FORMAT,
    encrypted: false,
    savedAt: Date.now(),
    data: payloadObj
  }, null, 2);
}

function openEnvelope(text, passphrase) {
  let env;
  try { env = JSON.parse(String(text || '')); } catch { throw new Error('云端文件不是有效的 JSON'); }
  if (!env || env.format !== FORMAT) throw new Error('云端文件格式不正确（不是 Aurora 同步档案）');
  if (!env.encrypted) return env.data || {};
  if (!passphrase) {
    const e = new Error('云端档案已加密，请填写正确的加密口令');
    e.code = 'need-passphrase';
    throw e;
  }
  try {
    const salt = Buffer.from(env.salt, 'base64');
    const iv = Buffer.from(env.iv, 'base64');
    const raw = Buffer.from(env.data, 'base64');
    const tag = raw.subarray(raw.length - 16);
    const body = raw.subarray(0, raw.length - 16);
    const key = crypto.pbkdf2Sync(Buffer.from(String(passphrase), 'utf8'), salt, Number(env.iterations) || KDF_ITERATIONS, 32, 'sha256');
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(tag);
    const plain = Buffer.concat([decipher.update(body), decipher.final()]);
    return JSON.parse(plain.toString('utf8'));
  } catch (e) {
    const err = new Error(e.code === 'need-passphrase' ? e.message : '解密失败：加密口令不正确，或云端文件已损坏');
    err.code = 'bad-passphrase';
    throw err;
  }
}

/* ------------------------------ 纯函数合并引擎 ------------------------------ */

function normUrlKey(u) {
  const s = String(u || '').trim();
  try {
    const p = new URL(s);
    p.hash = '';
    const host = p.hostname.toLowerCase();
    const port = p.port ? ':' + p.port : '';
    let pathName = p.pathname || '/';
    if (pathName.length > 1 && pathName.endsWith('/')) pathName = pathName.slice(0, -1);
    return p.protocol.toLowerCase() + '//' + host + port + pathName + p.search;
  } catch {
    return s.toLowerCase();
  }
}

function mergeByLww(localArr, remoteArr, keyFn, tsFn, tombPrefix, tombstones) {
  const out = new Map();
  const tomb = tombstones || {};
  const now = Date.now();
  const put = (item, side) => {
    if (!item || typeof item !== 'object') return;
    const k = keyFn(item);
    if (!k) return;
    const deadAt = tomb[tombPrefix + k] || 0;
    if (deadAt && now - deadAt < 60 * 86400000) {
      // 远端墓碑比本项新则视为已删除
      if ((tsFn(item) || 0) <= deadAt) return;
    }
    const prev = out.get(k);
    if (!prev || tsFn(item) >= tsFn(prev)) out.set(k, { ...prev, ...item });
  };
  (localArr || []).forEach((x) => put(x, 'local'));
  (remoteArr || []).forEach((x) => put(x, 'remote'));
  return Array.from(out.values());
}

function mergePayloads(local, remote, opt) {
  const counts = { bookmarks: 0, history: 0, settings: 0, passwords: 0, readLater: 0, notes: 0, addedBookmarks: 0, addedHistory: 0, addedPasswords: 0 };
  const o = opt || {};
  const tomb = (local.meta && local.meta.tombstones) || {};
  const merged = {
    v: 1,
    updatedAt: Date.now(),
    deviceId: local.deviceId || '',
    meta: { tombstones: tomb }
  };

  if (o.syncBookmarks !== false) {
    const localUrls = new Set((local.bookmarks || []).map((b) => normUrlKey(b.url)));
    const map = new Map();
    const put = (b) => {
      if (!b || !b.url || !/^https?:\/\//i.test(b.url)) return;
      const k = normUrlKey(b.url);
      const prev = map.get(k);
      if (!prev) {
        map.set(k, { ...b });
        if (!localUrls.has(k)) counts.addedBookmarks += 1;
      } else {
        // 保留非空标题与文件夹信息，时间取更早收藏时间
        const betterTitle = (b.title && String(b.title).length > String(prev.title || '').length && String(b.title).length < 160)
          ? String(b.title) : (prev.title || String(b.title || ''));
        const tsA = Number(prev.addedAt) || Date.now();
        const tsB = Number(b.addedAt) || tsA;
        map.set(k, {
          ...prev,
          title: prev.title || betterTitle,
          folder: prev.folder || b.folder || '',
          addedAt: Math.min(tsA, tsB)
        });
      }
    };
    (local.bookmarks || []).forEach(put);
    (remote.bookmarks || []).forEach(put);
    merged.bookmarks = Array.from(map.values()).slice(0, 6000);
    counts.bookmarks = merged.bookmarks.length;
  } else if (local.bookmarks) merged.bookmarks = local.bookmarks;

  if (o.syncHistory !== false) {
    const localHUrls = new Set((local.history || []).map((h) => normUrlKey(h.url)));
    const map = new Map();
    const put = (h) => {
      if (!h || !h.url || !/^https?:\/\//i.test(h.url)) return;
      const k = normUrlKey(h.url);
      const prev = map.get(k);
      const t = Number(h.time || h.at) || 0;
      if (!prev) {
        map.set(k, { url: h.url, title: h.title || h.url, time: t || Date.now(), count: Number(h.count) || 1 });
        if (!localHUrls.has(k)) counts.addedHistory += 1;
      } else {
        prev.time = Math.max(prev.time || 0, t || 0);
        prev.count = Math.max(Number(prev.count) || 1, Number(h.count) || 1);
        if (h.title && (!prev.title || h.title.length > prev.title.length)) prev.title = h.title;
      }
    };
    (local.history || []).forEach(put);
    (remote.history || []).forEach(put);
    merged.history = Array.from(map.values()).sort((a, b) => (b.time || 0) - (a.time || 0)).slice(0, 800);
    counts.history = merged.history.length;
  } else if (local.history) merged.history = local.history;

  if (o.syncReadLater !== false) {
    merged.readLater = mergeByLww(local.readLater, remote.readLater, (x) => String(x.id || x.url || ''), (x) => Number(x.updatedAt || x.createdAt || x.at) || 0, 'rl:', tomb).slice(0, 1000);
    counts.readLater = merged.readLater.length;
  }

  if (o.syncNotes && remote.notes) {
    merged.notes = mergeByLww(local.notes, remote.notes, (x) => String(x.id || ''), (x) => Number(x.updatedAt || x.createdAt || x.time) || 0, 'nt:', tomb).slice(0, 1000);
    counts.notes = merged.notes.length;
  } else if (local.notes) merged.notes = local.notes;

  if (o.syncSettings !== false) {
    merged.settings = { ...(local.settings || {}) };
    const rs = remote.settings || {};
    for (const k of SYNCABLE_SETTINGS) {
      if (Object.prototype.hasOwnProperty.call(rs, k) && rs[k] !== undefined) {
        merged.settings[k] = rs[k];
        counts.settings += 1;
      }
    }
  }

  if (o.syncPasswords) {
    const before = new Set((local.passwords || []).map((p) => (p.origin || '') + '|' + (p.username || '')));
    merged.passwords = mergeByLww(
      local.passwords, remote.passwords,
      (p) => String(p.origin || '') + '|' + String(p.username || ''),
      (p) => Number(p.updatedAt || p.createdAt) || 0,
      'pw:', tomb
    ).filter((p) => p.origin && p.password).map((p) => ({
      origin: String(p.origin),
      username: String(p.username || ''),
      password: String(p.password),
      createdAt: Number(p.createdAt) || Date.now(),
      updatedAt: Number(p.updatedAt) || Date.now()
    }));
    for (const p of merged.passwords) {
      if (!before.has(p.origin + '|' + p.username)) counts.addedPasswords += 1;
    }
    counts.passwords = merged.passwords.length;
  }

  merged.sessions = { ...((remote && remote.sessions) || {}), ...((local && local.sessions) || {}) };
  return { payload: merged, counts };
}

/* ------------------------------ 加密配置存取 ------------------------------ */

function getCfg() {
  if (!ctx.store.data.syncCloud || typeof ctx.store.data.syncCloud !== 'object') {
    ctx.store.data.syncCloud = { ...DEFAULT_CLOUD_CFG };
  }
  const cur = ctx.store.data.syncCloud;
  for (const [k, v] of Object.entries(DEFAULT_CLOUD_CFG)) {
    if (cur[k] === undefined) cur[k] = v;
  }
  if (!cur.deviceName) cur.deviceName = os.hostname() || 'Aurora';
  if (!cur.deviceId) cur.deviceId = crypto.randomBytes(8).toString('hex');
  return cur;
}

function saveCfg() { ctx.saveStore(); }

function encStr(plain) {
  const s = String(plain || '');
  if (!s) return '';
  try {
    const { safeStorage } = require('electron');
    if (safeStorage.isEncryptionAvailable()) return 's:' + safeStorage.encryptString(s).toString('base64');
  } catch { /* ignore */ }
  return 'b:' + Buffer.from(s, 'utf8').toString('base64');
}

function decStr(encVal) {
  const s = String(encVal || '');
  if (!s) return '';
  try {
    if (s.startsWith('s:')) {
      const { safeStorage } = require('electron');
      return safeStorage.decryptString(Buffer.from(s.slice(2), 'base64'));
    }
    if (s.startsWith('b:')) return Buffer.from(s.slice(2), 'base64').toString('utf8');
  } catch { return ''; }
  return '';
}

/** 对外返回的设置页可见状态（绝不回传明文密码或 Token） */
function publicStatus() {
  const c = getCfg();
  return {
    backend: c.backend,
    deviceId: c.deviceId,
    deviceName: c.deviceName,
    hasEncryptPass: !!c.syncPassEnc,
    hasSavedPass: !!c.syncPassEnc,
    encryptPassEnabled: c.encryptPassEnabled !== false,
    syncBookmarks: c.syncBookmarks !== false,
    syncHistory: c.syncHistory !== false,
    syncSettings: c.syncSettings !== false,
    syncReadLater: c.syncReadLater !== false,
    syncNotes: !!c.syncNotes,
    syncPasswords: !!c.syncPasswords,
    syncTabs: c.syncTabs !== false,
    autoSync: !!c.autoSync,
    webdavUrl: c.webdavUrl || '',
    webdavUser: c.webdavUser || '',
    hasWebdavPass: !!c.webdavPassEnc,
    gistId: c.gistId || '',
    hasGistToken: !!c.gistTokenEnc,
    folderPath: c.folderPath || '',
    onedriveClientId: c.onedriveClientId || '',
    onedriveTenant: c.onedriveTenant || 'consumers',
    hasOneDriveToken: !!c.msTokensEnc,
    lastSync: Number(c.lastSync) || 0,
    lastResult: c.lastResult || null,
    syncing: running,
    remoteDevices: c.remoteDevices || {}
  };
}

function effectivePass(rememberPass, explicitPass) {
  const c = getCfg();
  if (explicitPass !== undefined && explicitPass !== null && String(explicitPass) !== '') {
    if (rememberPass !== false) {
      c.syncPassEnc = encStr(String(explicitPass));
      saveCfg();
    }
    return String(explicitPass);
  }
  return decStr(c.syncPassEnc);
}

/* ------------------------------ 远端后端实现 ------------------------------ */

async function httpFetch(url, options = {}, timeoutMs = 40000) {
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: ac.signal });
  } finally {
    clearTimeout(t);
  }
}

function basicAuth(user, pass) {
  return 'Basic ' + Buffer.from(String(user || '') + ':' + String(pass || ''), 'utf8').toString('base64');
}

function webdavFileUrl(rawUrl) {
  let u = String(rawUrl || '').trim();
  if (!u) throw new Error('请填写 WebDAV 地址');
  if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
  if (!/\.json($|\?)/i.test(u)) {
    if (!u.endsWith('/')) u += '/';
    u += 'aurora-sync.json';
  }
  return u;
}

const webdavBackend = {
  name: 'WebDAV',
  async read(c) {
    const fileUrl = webdavFileUrl(c.webdavUrl);
    const dirUrl = fileUrl.slice(0, fileUrl.lastIndexOf('/') + 1);
    const auth = basicAuth(c.webdavUser, decStr(c.webdavPassEnc));
    // 若目录不存在，尽力 MKCOL 一次（首次使用时自动建 Aurora 文件夹）
    try {
      await httpFetch(dirUrl, { method: 'MKCOL', headers: { Authorization: auth } }, 15000);
    } catch { /* 已存在或不支持 MKCOL 时忽略 */ }
    const res = await httpFetch(fileUrl, { method: 'GET', headers: { Authorization: auth, 'Cache-Control': 'no-cache' } });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error('WebDAV 读取失败：HTTP ' + res.status);
    return await res.text();
  },
  async write(c, content) {
    const fileUrl = webdavFileUrl(c.webdavUrl);
    const dirUrl = fileUrl.slice(0, fileUrl.lastIndexOf('/') + 1);
    const auth = basicAuth(c.webdavUser, decStr(c.webdavPassEnc));
    try { await httpFetch(dirUrl, { method: 'MKCOL', headers: { Authorization: auth } }, 12000); } catch { /* ignore */ }
    let res = await httpFetch(fileUrl, {
      method: 'PUT',
      headers: { Authorization: auth, 'Content-Type': 'application/json; charset=utf-8' },
      body: content
    });
    if (res.status === 409) {
      // 409 Conflict：父目录尚不存在，尝试逐级创建目录后再上传
      try {
        const u = new URL(dirUrl);
        const segs = u.pathname.split('/').filter(Boolean);
        let build = u.origin;
        for (const seg of segs) {
          build += '/' + seg;
          try { await httpFetch(build + '/', { method: 'MKCOL', headers: { Authorization: auth } }, 10000); } catch { /* ignore */ }
        }
      } catch { /* ignore */ }
      res = await httpFetch(fileUrl, {
        method: 'PUT',
        headers: { Authorization: auth, 'Content-Type': 'application/json; charset=utf-8' },
        body: content
      });
    }
    if (!res.ok && res.status !== 201 && res.status !== 204) {
      throw new Error('WebDAV 上传失败：HTTP ' + res.status + (res.status === 401 || res.status === 403 ? '（账号或应用密码错误，坚果云需使用应用授权密码）' : ''));
    }
  }
};

const gistBackend = {
  name: 'GitHub Gist',
  async read(c) {
    const token = decStr(c.gistTokenEnc);
    if (!token) throw new Error('请填写 GitHub Token（需勾选 gist 权限）');
    if (!c.gistId) return null;
    const headers = { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'User-Agent': 'Aurora-Browser' };
    const res = await httpFetch('https://api.github.com/gists/' + encodeURIComponent(c.gistId), { headers });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error('GitHub Gist 读取失败：HTTP ' + res.status);
    const j = await res.json();
    const f = j.files && j.files['aurora-sync.json'];
    if (!f) return null;
    if (f.truncated || f.content === undefined) {
      const r2 = await httpFetch(f.raw_url, { headers: { 'User-Agent': 'Aurora-Browser' } });
      if (!r2.ok) throw new Error('读取 Gist 原始内容失败：HTTP ' + r2.status);
      return await r2.text();
    }
    return f.content || null;
  },
  async write(c, content) {
    const token = decStr(c.gistTokenEnc);
    if (!token) throw new Error('请填写 GitHub Token（需勾选 gist 权限）');
    const headers = {
      Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json', 'User-Agent': 'Aurora-Browser'
    };
    let res;
    if (c.gistId) {
      res = await httpFetch('https://api.github.com/gists/' + encodeURIComponent(c.gistId), {
        method: 'PATCH', headers,
        body: JSON.stringify({ files: { 'aurora-sync.json': { content } } })
      });
      if (res.status === 404) {
        c.gistId = ''; // 远端 gist 被删了则重建
      } else if (!res.ok) throw new Error('Gist 更新失败：HTTP ' + res.status);
      else return;
    }
    if (!c.gistId) {
      res = await httpFetch('https://api.github.com/gists', {
        method: 'POST', headers,
        body: JSON.stringify({
          description: 'Aurora Browser Sync（自动同步档案，请勿手动修改）',
          public: false,
          files: { 'aurora-sync.json': { content } }
        })
      });
      if (!res.ok) throw new Error('创建私有 Gist 失败：HTTP ' + res.status + '（请确认 Token 已勾选 gist 权限）');
      const j = await res.json();
      c.gistId = j.id;
      saveCfg();
    }
  }
};

const folderBackend = {
  name: '本地文件夹',
  fileOf(c) {
    if (!c.folderPath || !String(c.folderPath).trim()) throw new Error('请选择同步文件夹路径');
    return path.join(path.resolve(String(c.folderPath).trim()), 'aurora-sync.json');
  },
  async read(c) {
    const f = this.fileOf(c);
    try { return fs.readFileSync(f, 'utf8'); } catch (e) { if (e.code === 'ENOENT') return null; throw e; }
  },
  async write(c, content) {
    const f = this.fileOf(c);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    const tmp = f + '.tmp-' + process.pid;
    fs.writeFileSync(tmp, content, 'utf8');
    fs.renameSync(tmp, f);
  }
};

/* OneDrive（Microsoft Graph OAuth2 PKCE） */
function base64url(buf) {
  return Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function tokenRequest(c, params) {
  const tenant = c.onedriveTenant === 'common' ? 'common' : 'consumers';
  const body = new URLSearchParams({ client_id: String(c.onedriveClientId || '').trim(), ...params });
  const res = await httpFetch('https://login.microsoftonline.com/' + tenant + '/oauth2/v2.0/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString()
  }, 30000);
  const j = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = j.error_description || j.error || ('HTTP ' + res.status);
    const err = new Error(String(msg).split('\n')[0]);
    err.code = j.error || 'token-error';
    throw err;
  }
  c.msTokensEnc = encStr(JSON.stringify({
    access_token: j.access_token,
    refresh_token: j.refresh_token,
    expires_at: Date.now() + (Number(j.expires_in) || 3600) * 1000 - 60000
  }));
  saveCfg();
  return j;
}

async function getOneDriveAccessToken(c) {
  let tok = null;
  try { tok = JSON.parse(decStr(c.msTokensEnc) || 'null'); } catch { tok = null; }
  if (!tok) throw new Error('尚未连接 OneDrive，请先点击「连接 OneDrive」完成授权');
  if (tok.access_token && Date.now() < (tok.expires_at || 0)) return tok.access_token;
  if (!tok.refresh_token) throw new Error('OneDrive 授权已过期，请重新点击「连接 OneDrive」');
  try {
    const j = await tokenRequest(c, { grant_type: 'refresh_token', refresh_token: tok.refresh_token });
    return j.access_token;
  } catch (e) {
    throw new Error('OneDrive 登录续期失败，请重新连接 OneDrive：' + (e.message || e));
  }
}

async function connectOneDrive(parentWin) {
  const c = getCfg();
  if (!c.onedriveClientId || !String(c.onedriveClientId).trim()) {
    return { ok: false, error: '请先填写 OneDrive / Azure 应用的 Client ID（应用程序(客户端) ID）' };
  }
  const { BrowserWindow, session } = require('electron');
  const verifier = base64url(crypto.randomBytes(32));
  const challenge = base64url(crypto.createHash('sha256').update(verifier).digest());
  const state = base64url(crypto.randomBytes(16));
  const tenant = c.onedriveTenant === 'common' ? 'common' : 'consumers';
  const scope = 'offline_access Files.ReadWrite.AppFolder';

  return new Promise((resolve) => {
    let server = null;
    let authWin = null;
    let finished = false;
    let redirectUri = '';
    const cleanup = () => {
      if (server) { try { server.close(); } catch { /* ignore */ } server = null; }
      if (authWin && !authWin.isDestroyed()) { try { authWin.destroy(); } catch { /* ignore */ } }
      authWin = null;
    };
    const finish = (res) => {
      if (finished) return;
      finished = true;
      cleanup();
      resolve(res);
    };
    const timer = setTimeout(() => finish({ ok: false, error: 'OneDrive 登录超时，请重试' }), 180000);

    server = http.createServer(async (req, res) => {
      try {
        const u = new URL(req.url, redirectUri || 'http://127.0.0.1');
        if (u.pathname !== '/callback') {
          res.writeHead(404); res.end('not found'); return;
        }
        const code = u.searchParams.get('code');
        const st = u.searchParams.get('state');
        const errMsg = u.searchParams.get('error_description') || u.searchParams.get('error');
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end('<!doctype html><meta charset="utf-8"><title>Aurora</title><body style="font-family:sans-serif;background:#18181b;color:#eee;display:flex;align-items:center;justify-content:center;height:100vh;margin:0"><div style="border:1px solid #333;padding:32px;border-radius:12px"><h2 style="margin:0 0 10px;font-weight:500">Aurora 同步授权</h2><p style="color:#aaa;margin:0">' +
          (code && st === state ? 'OneDrive 授权成功，本窗口可关闭。' : ('授权未完成：' + String(errMsg || '状态校验失败'))) + '</p></div></body>');
        clearTimeout(timer);
        if (!code || st !== state) {
          setTimeout(() => finish({ ok: false, error: errMsg || '授权回调状态校验失败' }), 400);
          return;
        }
        try {
          await tokenRequest(getCfg(), {
            grant_type: 'authorization_code', code, redirect_uri: redirectUri, code_verifier: verifier, scope
          });
          setTimeout(() => finish({ ok: true, status: publicStatus() }), 400);
        } catch (e) {
          setTimeout(() => finish({ ok: false, error: '换取访问令牌失败：' + (e.message || e) }), 400);
        }
      } catch (e) {
        clearTimeout(timer);
        finish({ ok: false, error: String(e && e.message || e) });
      }
    });

    server.listen(0, '127.0.0.1', () => {
      const port = server.address().port;
      redirectUri = 'http://127.0.0.1:' + port + '/callback';
      const q = new URLSearchParams({
        client_id: String(c.onedriveClientId).trim(),
        response_type: 'code',
        redirect_uri: redirectUri,
        response_mode: 'query',
        scope,
        code_challenge: challenge,
        code_challenge_method: 'S256',
        state
      });
      const authUrl = 'https://login.microsoftonline.com/' + tenant + '/oauth2/v2.0/authorize?' + q.toString();
      authWin = new BrowserWindow({
        width: 520, height: 720, parent: parentWin && !parentWin.isDestroyed() ? parentWin : undefined,
        title: '登录 Microsoft · OneDrive 同步',
        autoHideMenuBar: true,
        webPreferences: { session: session.fromPartition('persist:aurora-onedrive-oauth'), contextIsolation: true, nodeIntegration: false }
      });
      authWin.on('closed', () => {
        if (!finished) { clearTimeout(timer); finish({ ok: false, canceled: true, error: '已取消 OneDrive 登录' }); }
      });
      authWin.loadURL(authUrl).catch((e) => {
        clearTimeout(timer);
        finish({ ok: false, error: '打开登录页失败：' + (e.message || e) });
      });
    });
    server.on('error', (e) => { clearTimeout(timer); finish({ ok: false, error: '本地授权回调端口启动失败：' + (e.message || e) }); });
  });
}

const onedriveBackend = {
  name: 'OneDrive',
  async read(c) {
    const token = await getOneDriveAccessToken(c);
    const url = 'https://graph.microsoft.com/v1.0/me/drive/special/approot:/aurora-sync.json:/content';
    const res = await httpFetch(url, { headers: { Authorization: 'Bearer ' + token }, redirect: 'follow' });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error('OneDrive 读取失败：HTTP ' + res.status);
    return await res.text();
  },
  async write(c, content) {
    const token = await getOneDriveAccessToken(c);
    const url = 'https://graph.microsoft.com/v1.0/me/drive/special/approot:/aurora-sync.json:/content';
    const res = await httpFetch(url, {
      method: 'PUT',
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json; charset=utf-8' },
      body: content
    });
    if (!res.ok) throw new Error('OneDrive 上传失败：HTTP ' + res.status);
  }
};

function backendFor(c) {
  switch (c.backend) {
    case 'webdav': return webdavBackend;
    case 'gist': return gistBackend;
    case 'folder': return folderBackend;
    case 'onedrive': return onedriveBackend;
    default: return webdavBackend;
  }
}

/* ------------------------------ 本机载荷组装 / 写回 ------------------------------ */

function buildLocalPayload(opt) {
  const d = ctx.store.data;
  const c = getCfg();
  const st = d.settings || {};
  const sels = Array.isArray(opt.sessionTabs) ? opt.sessionTabs : ((d.session && d.session.tabs) || []);
  const sessEntry = c.syncTabs !== false ? {
    [c.deviceId]: {
      deviceName: c.deviceName || 'Aurora',
      updatedAt: Date.now(),
      tabs: sels.slice(0, 40).map((t) => ({ url: t.url, title: t.title || t.url, pinned: !!t.pinned })),
      active: 0
    }
  } : undefined;

  return {
    v: 1,
    deviceId: c.deviceId,
    settings: {
      theme: st.theme, accent: st.accent, searchEngine: st.searchEngine, defaultZoom: st.defaultZoom,
      bookmarkBar: st.bookmarkBar, translateTarget: st.translateTarget,
      newTabBgType: st.newTabBgType, newTabBgColor: st.newTabBgColor,
      newTabShowQuick: st.newTabShowQuick, newTabShowRecent: st.newTabShowRecent, newTabShowGreet: st.newTabShowGreet,
      weatherUnit: st.weatherUnit, selectionTools: st.selectionTools, smoothScroll: st.smoothScroll,
      mouseGestures: st.mouseGestures, superDrag: st.superDrag
    },
    bookmarks: (d.bookmarks || []).map((b) => ({ id: b.id, title: b.title || b.url, url: b.url, folder: b.folder || '', addedAt: b.addedAt || Date.now() })),
    history: (d.history || []).map((h) => ({ url: h.url, title: h.title || h.url, time: Number(h.time || h.at) || 0, count: Number(h.count) || 1 })),
    readLater: (d.readLater || []).map((r) => ({ ...r })),
    notes: (d.notes || []).map((n) => ({ ...n, content: n.content || n.text || '' })),
    passwords: (d.passwords || []).map((p) => ({
      origin: p.origin, username: p.username || '', password: ctx.decryptSecret(p),
      createdAt: p.createdAt || Date.now(), updatedAt: p.updatedAt || p.createdAt || Date.now()
    })).filter((p) => p.password),
    sessions: sessEntry || undefined
  };
}

function applyMergedPayload(merged) {
  const d = ctx.store.data;
  const c = getCfg();
  const savedCount = { passwords: 0 };

  if (merged.bookmarks) d.bookmarks = merged.bookmarks.map((b) => ({ ...b, id: b.id || crypto.randomBytes(6).toString('hex') }));
  if (merged.history) {
    d.history = merged.history.map((h, i) => ({ id: h.id || ('h' + (h.time || 0).toString(36) + i), url: h.url, title: h.title || h.url, time: h.time || Date.now(), at: h.time || Date.now(), count: h.count || 1 }));
  }
  if (merged.readLater) d.readLater = merged.readLater;
  if (merged.notes && c.syncNotes) {
    d.notes = merged.notes.map((n) => ({ ...n, text: n.text || n.content || '', content: n.content || n.text || '' }));
  }

  // 设置合并：仅同步白名单键，并保留本机语言、窗口相关设置
  if (merged.settings) {
    const allowed = {};
    for (const k of SYNCABLE_SETTINGS) {
      if (merged.settings[k] !== undefined && merged.settings[k] !== null) allowed[k] = merged.settings[k];
    }
    d.settings = { ...d.settings, ...allowed };
    try { ctx.broadcastSettings(); } catch { /* ignore */ }
  }

  // 密码合并写回（重新用本机 safeStorage 加密）
  if (merged.passwords && c.syncPasswords) {
    d.passwords = merged.passwords.map((p) => ({
      id: crypto.randomBytes(8).toString('hex'),
      origin: p.origin, username: p.username || '',
      ...ctx.encryptSecret(p.password),
      createdAt: p.createdAt || Date.now(), updatedAt: p.updatedAt || Date.now()
    }));
    savedCount.passwords = d.passwords.length;
  }

  ctx.saveStore();
  try { ctx.notifyDataChanged({ bookmarks: true, history: true, passwords: !!c.syncPasswords, settings: true, notes: true, readLater: true }); } catch { /* ignore */ }
  return savedCount;
}

/** 检查当前后端连接并同步一次 */
async function runSync(opts = {}) {
  if (running) return { ok: false, error: '上一次同步尚未完成，请稍候' };
  const c = getCfg();
  const pass = effectivePass(opts.rememberPass, opts.passphrase);
  if (c.syncPasswords && !pass) {
    return { ok: false, error: '已开启“同步密码库”，请填写加密口令（端到端加密保护密码安全）' };
  }
  if (!c.syncPassEnc && pass) {
    c.syncPassEnc = encStr(pass);
    saveCfg();
  }
  running = true;
  const startedAt = Date.now();
  ctx.notifyStatus();
  try {
    const backend = backendFor(c);
    // 先预检配置必填项
    if (c.backend === 'webdav' && (!c.webdavUrl || !c.webdavUser || !c.webdavPassEnc)) {
      throw new Error('请完整填写 WebDAV 服务器地址、账号和应用密码');
    }
    if (c.backend === 'gist' && !c.gistTokenEnc) {
      throw new Error('请填写 GitHub Personal Access Token（勾选 gist 权限）');
    }
    if (c.backend === 'folder' && (!c.folderPath || !String(c.folderPath).trim())) {
      throw new Error('请选择用于同步的文件夹路径');
    }

    const remoteText = await backend.read(c);
    let remote = { bookmarks: [], history: [], readLater: [], notes: [], settings: {}, sessions: {} };
    if (remoteText) {
      remote = openEnvelope(remoteText, pass);
      if (!pass && c.syncPasswords && !c.encryptPassEnabled) {
        throw new Error('安全限制：远端同步档案未加密，已中止写入。请设置加密口令后重试。');
      }
    }

    const local = buildLocalPayload(opts);
    if (c.syncPasswords) {
      // 远端若含加密口令的密码条目则已在上一步 openEnvelope 解密到内存
    }

    const { payload: merged, counts } = mergePayloads(local, remote, {
      syncBookmarks: c.syncBookmarks !== false,
      syncHistory: c.syncHistory !== false,
      syncSettings: c.syncSettings !== false,
      syncReadLater: c.syncReadLater !== false,
      syncNotes: !!c.syncNotes,
      syncPasswords: !!c.syncPasswords
    });
    merged.sessions = { ...(remote.sessions || {}), ...((local.sessions) || {}) };

    // 其他设备的标签现场存到本机，方便设置页一键打开
    const otherDevs = {};
    const allSessions = merged.sessions || {};
    for (const [devId, info] of Object.entries(allSessions)) {
      if (devId !== c.deviceId && info && Array.isArray(info.tabs)) otherDevs[devId] = info;
    }
    c.remoteDevices = otherDevs;

    // 只有当本地合并结果确实变化或远端不存在时才上传，减少无谓写入
    const outJson = sealEnvelope(merged, pass);
    const outRawHash = crypto.createHash('sha256').update(outJson).digest('hex');
    const remoteRawHash = crypto.createHash('sha256').update(String(remoteText || '')).digest('hex');
    const mergedHash = crypto.createHash('sha256').update(JSON.stringify(merged)).digest('hex');
    const unchanged = c.lastMergedHash === mergedHash && c.lastUploadedRawHash === remoteRawHash;
    if (!unchanged) {
      await backend.write(c, outJson);
      c.lastUploadedRawHash = outRawHash;
    }
    c.lastMergedHash = mergedHash;

    applyMergedPayload(merged);
    c.lastSync = Date.now();
    c.lastResult = {
      ok: true,
      at: c.lastSync,
      backend: backend.name,
      encrypted: !!pass,
      message: '已同步到 ' + backend.name + (pass ? '（端到端加密）' : ''),
      counts
    };
    saveCfg();
    ctx.notifyStatus();
    return { ok: true, status: publicStatus() };
  } catch (err) {
    const msg = String((err && err.message) || err);
    c.lastResult = { ok: false, at: Date.now(), message: msg };
    saveCfg();
    ctx.notifyStatus();
    return { ok: false, error: msg, status: publicStatus() };
  } finally {
    running = false;
    ctx.notifyStatus();
  }
}

/** 仅测试连接并读取一次远端元信息（不上传、不合并） */
async function testConnection() {
  const c = getCfg();
  try {
    if (c.backend === 'webdav' && !c.webdavUrl) return { ok: false, error: '请填写 WebDAV 地址' };
    const backend = backendFor(c);
    const text = await backend.read(c);
    return { ok: true, hasRemote: !!text, bytes: text ? text.length : 0, message: text ? ('连接成功，已读取云端档案（' + (text.length / 1024).toFixed(1) + ' KB）') : '连接成功，云端尚无同步档案（首次同步将自动创建）' };
  } catch (e) {
    return { ok: false, error: String((e && e.message) || e) };
  }
}

function scheduleAutoSync() {
  if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
  autoTimer = setInterval(() => {
    try {
      const c = getCfg();
      if (c.autoSync && !running) {
        if (c.backend === 'webdav' && !c.webdavUrl) return;
        if (c.backend === 'folder' && !c.folderPath) return;
        if (c.backend === 'gist' && !c.gistTokenEnc) return;
        if (c.backend === 'onedrive' && !c.msTokensEnc) return;
        if (c.syncPasswords && !c.syncPassEnc) return;
        runSync({}).catch(() => {});
      }
    } catch { /* ignore */ }
  }, 15 * 60 * 1000);
  if (autoTimer.unref) autoTimer.unref();

  // 启动 25 秒后静默做一次（若开启自动同步）
  setTimeout(() => {
    try {
      const c = getCfg();
      if (c.autoSync && c.backend && !running) runSync({}).catch(() => {});
    } catch { /* ignore */ }
  }, 25000).unref?.();
}

function init(options) {
  ctx = options || {};
  getCfg();
  scheduleAutoSync();
  return {
    getCfg, publicStatus, runSync, testConnection, connectOneDrive,
    sealEnvelope, openEnvelope, mergePayloads
  };
}

module.exports = {
  DEFAULT_CLOUD_CFG,
  init,
  sealEnvelope,
  openEnvelope,
  mergePayloads
};
