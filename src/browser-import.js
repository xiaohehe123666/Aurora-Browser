'use strict';

/**
 * Aurora · 浏览器数据导入与密码 CSV（1.45.0）
 *
 * - 自动检测本机 Chrome / Edge / Brave / Chromium 的配置档案（个人资料夹）及可读数据量
 * - 导入书签（解析 Chromium Bookmarks JSON，保留“个人资料 / 文件夹”路径层级到 folder 字段）
 * - 导入历史（复制临时副本后用 node:sqlite 读取 urls 表，避免占用运行中的浏览器数据库）
 * - 密码 CSV 导入（兼容 Chrome/Edge 导出的 name,url,username,password 格式及 UTF-8 BOM）
 * - 密码 CSV 导出（同样格式，可直接导入其他 Chromium 浏览器；导出内容需用户显式确认）
 */

const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');

const BROWSERS = [
  { id: 'chrome', name: 'Google Chrome', rel: ['Google', 'Chrome', 'User Data'] },
  { id: 'edge', name: 'Microsoft Edge', rel: ['Microsoft', 'Edge', 'User Data'] },
  { id: 'brave', name: 'Brave', rel: ['BraveSoftware', 'Brave-Browser', 'User Data'] }
];

function baseDir() {
  return process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
}

function chromeTimeToMs(val) {
  const n = Number(val);
  if (!n || !Number.isFinite(n)) return Date.now();
  return Math.round(n / 1000 - 11644473600000);
}

function countBookmarksFile(file) {
  try {
    const j = JSON.parse(fs.readFileSync(file, 'utf8'));
    let count = 0;
    const walk = (node) => {
      if (!node) return;
      if (node.type === 'url') count += 1;
      if (Array.isArray(node.children)) node.children.forEach(walk);
    };
    if (j.roots) Object.values(j.roots).forEach((r) => { if (r && typeof r === 'object' && Array.isArray(r.children)) walk(r); });
    return count;
  } catch { return 0; }
}

function listProfilesInRoot(rootDir, browserId, browserName) {
  const out = [];
  let dirs = [];
  try { dirs = fs.readdirSync(rootDir, { withFileTypes: true }).map((d) => d.name); } catch { return out; }
  let infoCache = {};
  try {
    const ls = JSON.parse(fs.readFileSync(path.join(rootDir, 'Local State'), 'utf8'));
    infoCache = (ls.profile && ls.profile.info_cache) || {};
  } catch { infoCache = {}; }

  const candidates = dirs.filter((d) => d === 'Default' || /^Profile \d+$/i.test(d) || infoCache[d]);
  for (const dirName of candidates) {
    const dir = path.join(rootDir, dirName);
    if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) continue;
    const bmFile = path.join(dir, 'Bookmarks');
    const hiFile = path.join(dir, 'History');
    const hasBookmarks = fs.existsSync(bmFile);
    const hasHistory = fs.existsSync(hiFile);
    if (!hasBookmarks && !hasHistory) continue;
    const info = infoCache[dirName] || {};
    out.push({
      browser: browserId,
      browserName,
      profile: dirName,
      profileLabel: info.name || info.gaia_name || dirName,
      account: info.user_name || '',
      dir,
      hasBookmarks,
      hasHistory,
      bookmarkCount: hasBookmarks ? countBookmarksFile(bmFile) : 0
    });
  }
  return out;
}

function detectBrowsers() {
  const list = [];
  const seen = new Set();
  for (const b of BROWSERS) {
    const root = path.join(baseDir(), ...b.rel);
    listProfilesInRoot(root, b.id, b.name).forEach((p) => {
      const k = p.dir.toLowerCase();
      if (!seen.has(k)) { seen.add(k); list.push(p); }
    });
  }
  // 扫描自定义导入目录（例如用户手动选择了便携版 Chromium 的 User Data 或 Profile 目录）
  return list.map(({ dir, ...pub }) => ({ ...pub, key: encodeKey(dir) }));
}

function encodeKey(dir) {
  return Buffer.from(String(dir), 'utf8').toString('base64');
}

function decodeKey(key) {
  const dir = Buffer.from(String(key || ''), 'base64').toString('utf8');
  if (!dir || !path.isAbsolute(dir)) throw new Error('无效的浏览器档案路径');
  // 安全校验：目录下必须存在 Bookmarks 或 History，防止任意路径读取
  if (!fs.existsSync(path.join(dir, 'Bookmarks')) && !fs.existsSync(path.join(dir, 'History'))) {
    throw new Error('所选目录不是有效的浏览器个人资料目录');
  }
  return dir;
}

function addCustomDir(dir) {
  const abs = path.resolve(String(dir || ''));
  // 允许用户选到 User Data（自动遍历其中 Profile），或直接选到 Profile 目录
  if (fs.existsSync(path.join(abs, 'Bookmarks')) || fs.existsSync(path.join(abs, 'History'))) {
    const parentName = path.basename(path.dirname(abs));
    const list = listProfilesInRoot(path.dirname(abs), 'chromium', 'Chromium');
    const found = list.find((x) => path.resolve(x.dir) === abs);
    if (found) return { ok: true, profiles: [{ ...stripDir(found), key: encodeKey(found.dir) }] };
    const fallback = {
      browser: 'chromium', browserName: 'Chromium 数据目录', profile: path.basename(abs),
      profileLabel: parentName || path.basename(abs), account: '', hasBookmarks: fs.existsSync(path.join(abs, 'Bookmarks')),
      hasHistory: fs.existsSync(path.join(abs, 'History')),
      bookmarkCount: fs.existsSync(path.join(abs, 'Bookmarks')) ? countBookmarksFile(path.join(abs, 'Bookmarks')) : 0
    };
    return { ok: true, profiles: [{ ...fallback, key: encodeKey(abs) }] };
  }
  const profiles = [];
  try {
    const names = fs.readdirSync(abs);
    for (const name of names) {
      if (name !== 'Default' && !/^Profile \d+$/i.test(name)) continue;
      const sub = path.join(abs, name);
      const bm = path.join(sub, 'Bookmarks');
      const hi = path.join(sub, 'History');
      if (fs.existsSync(bm) || fs.existsSync(hi)) {
        profiles.push({
          browser: 'chromium', browserName: path.basename(abs), profile: name,
          profileLabel: name, account: '',
          hasBookmarks: fs.existsSync(bm), hasHistory: fs.existsSync(hi),
          bookmarkCount: fs.existsSync(bm) ? countBookmarksFile(bm) : 0,
          key: encodeKey(sub)
        });
      }
    }
  } catch (e) {
    return { ok: false, error: '读取目录失败：' + (e.message || e) };
  }
  if (!profiles.length) return { ok: false, error: '在该目录下没有找到浏览器个人资料（Bookmarks / History 文件）' };
  return { ok: true, profiles };
}

function stripDir(o) { const { dir, ...rest } = o; return rest; }

function parseBookmarksFromDir(dir) {
  const bmPath = path.join(dir, 'Bookmarks');
  if (!fs.existsSync(bmPath)) return [];
  const j = JSON.parse(fs.readFileSync(bmPath, 'utf8'));
  const out = [];
  const roots = j.roots || {};
  const walk = (node, folderParts) => {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'url' && node.url) {
      const u = String(node.url);
      if (!/^https?:\/\//i.test(u)) return; // 只收网页书签（自动跳过 javascript: / place: 等内部协议）
      out.push({
        title: String(node.name || u).slice(0, 300),
        url: u,
        folder: folderParts.filter(Boolean).join(' / '),
        addedAt: chromeTimeToMs(node.date_added)
      });
      return;
    }
    if (Array.isArray(node.children)) {
      const nextParts = node.name ? folderParts.concat([String(node.name)]) : folderParts;
      node.children.forEach((c) => walk(c, nextParts));
    }
  };
  const rootNames = {
    bookmark_bar: '书签栏', other: '其他书签', synced: '移动设备书签'
  };
  for (const [key, root] of Object.entries(roots)) {
    if (!root || !Array.isArray(root.children)) continue;
    const label = rootNames[key] || (root.name && root.name !== 'Bookmarks' ? String(root.name) : '书签');
    root.children.forEach((c) => walk(c, [label]));
  }
  return out;
}

function readHistoryFromDir(dir, limit = 2500) {
  const hiPath = path.join(dir, 'History');
  if (!fs.existsSync(hiPath)) return [];
  let DatabaseSync;
  try {
    ({ DatabaseSync } = require('node:sqlite'));
  } catch {
    const e = new Error('当前运行时缺少 SQLite 模块，无法读取浏览器历史数据库');
    e.code = 'no-sqlite';
    throw e;
  }
  const tmpDir = path.join(os.tmpdir(), 'aurora-hi-' + process.pid + '-' + Date.now());
  fs.mkdirSync(tmpDir, { recursive: true });
  const tmpDb = path.join(tmpDir, 'History');
  let db = null;
  try {
    fs.copyFileSync(hiPath, tmpDb);
    for (const ext of ['-wal', '-shm']) {
      if (fs.existsSync(hiPath + ext)) {
        try { fs.copyFileSync(hiPath + ext, tmpDb + ext); } catch { /* ignore */ }
      }
    }
    db = new DatabaseSync(tmpDb); // 在临时副本上正常打开（可读 WAL）
    const rows = db.prepare(
      'SELECT url, title, visit_count, CAST(last_visit_time / 1000 AS INTEGER) AS ms FROM urls WHERE hidden = 0 AND last_visit_time > 0 ORDER BY last_visit_time DESC LIMIT ?'
    ).all(Math.min(Math.max(Number(limit) || 2500, 100), 8000));
    return rows.map((r) => ({
      url: String(r.url || ''),
      title: String(r.title || r.url || ''),
      time: Math.max(946684800000, Number(r.ms || 0) - 11644473600000), // >= 2000-01-01 兜底异常时间戳
      count: Number(r.visit_count || 1)
    })).filter((r) => /^https?:\/\//i.test(r.url));
  } finally {
    try { if (db) db.close(); } catch { /* ignore */ }
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch { /* ignore */ }
  }
}

/* ------------------------------ 密码 CSV 解析与导出 ------------------------------ */

/** RFC4180 状态机 CSV 分词（支持引号转义、字段内换行、UTF-8 BOM） */
function parseCsv(text) {
  const src = String(text || '').replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (inQuotes) {
      if (ch === '"') {
        if (src[i + 1] === '"') { field += '"'; i += 1; }
        else inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field); field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i += 1;
      row.push(field); field = '';
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
    } else {
      field += ch;
    }
  }
  if (field !== '' || row.length) {
    row.push(field);
    if (row.some((c) => c !== '')) rows.push(row);
  }
  return rows;
}

function csvEscape(val) {
  const s = String(val === undefined || val === null ? '' : val);
  if (/[",\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
  return s;
}

function normHost(url) {
  return String(url || '').trim().toLowerCase()
    .replace(/^[a-z][a-z0-9+.-]*:\/\//, '')
    .split(/[/?#]/)[0]
    .replace(/:\d+$/, '')
    .replace(/\.$/, '')
    .slice(0, 180);
}

function parsePasswordCsv(text) {
  const rows = parseCsv(text);
  if (!rows.length) return { entries: [], skipped: 0, error: 'CSV 文件为空' };
  const header = rows[0].map((h) => String(h || '').trim().toLowerCase());
  const findCol = (names) => header.findIndex((h) => names.includes(h));
  let nameIdx = findCol(['name', 'title', '名称']);
  let urlIdx = findCol(['url', 'origin', 'website', '网址', '网址链接']);
  let userIdx = findCol(['username', 'user', 'login', 'email', '用户名']);
  let passIdx = findCol(['password', 'pass', '密码']);

  const hasHeader = passIdx >= 0 || urlIdx >= 0 || userIdx >= 0;
  if (!hasHeader) {
    // 兼容无表头四列格式 name,url,username,password
    if (rows[0].length < 4) return { entries: [], skipped: rows.length, error: '未识别到表头（需要包含 url/username/password 列，或标准四列 name,url,username,password）' };
    nameIdx = 0; urlIdx = 1; userIdx = 2; passIdx = 3;
  } else {
    if (nameIdx < 0) nameIdx = 0;
    if (urlIdx < 0 || passIdx < 0) return { entries: [], skipped: rows.length, error: 'CSV 缺少 url 或 password 列' };
  }

  const start = hasHeader ? 1 : 0;
  const entries = [];
  let skipped = 0;
  for (let i = start; i < rows.length; i++) {
    const r = rows[i];
    const rawUrl = String(r[urlIdx] || '').trim();
    const username = String(r[userIdx] !== undefined ? r[userIdx] : '').trim();
    const password = String(r[passIdx] !== undefined ? r[passIdx] : '');
    const name = String(r[nameIdx] !== undefined ? r[nameIdx] : '').trim();
    if (!rawUrl || !password) { skipped += 1; continue; }
    const fullUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : ('https://' + rawUrl.replace(/^\/+/, ''));
    const host = normHost(fullUrl);
    if (!host || !host.includes('.')) { skipped += 1; continue; }
    entries.push({
      name: (name || host).slice(0, 200),
      url: fullUrl.slice(0, 500),
      origin: host,
      username: username.slice(0, 200),
      password: password.slice(0, 300)
    });
  }
  return { entries, skipped };
}

function buildPasswordCsv(items) {
  const lines = ['name,url,username,password'];
  for (const p of items || []) {
    const origin = String(p.origin || '');
    const url = /^https?:\/\//i.test(origin) ? origin : ('https://' + origin);
    lines.push([csvEscape(origin || url), csvEscape(url), csvEscape(p.username || ''), csvEscape(p.password || '')].join(','));
  }
  return '\uFEFF' + lines.join('\r\n') + '\r\n'; // 带 BOM，Excel/Chrome 中文不乱码
}

module.exports = {
  detectBrowsers,
  addCustomDir,
  decodeKey,
  parseBookmarksFromDir,
  readHistoryFromDir,
  parsePasswordCsv,
  buildPasswordCsv
};
