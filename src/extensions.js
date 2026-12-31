'use strict';

/**
 * Aurora 插件引擎
 * ---------------------------------------------------------------
 * 插件即标准 Chrome 扩展（Manifest V3 的 content_scripts / CSS）。
 * 目录结构：
 *   userData/extensions/<插件 id>/manifest.json + 脚本
 * 状态文件：userData/extensions.json
 *
 * 除标准字段外，还支持宿主自定义动作：
 *   "aurora_action": { "title": "进入阅读模式", "script": "action.js" }
 * 面板里点「运行」时，主进程把该脚本注入当前页面。
 */

const fs = require('fs');
const path = require('path');
const { app, dialog, shell } = require('electron');

const EXT_DIR = () => path.join(app.getPath('userData'), 'extensions');
const STATE_FILE = () => path.join(app.getPath('userData'), 'extensions.json');
const BUILTIN_DIR = () => path.join(__dirname, '..', 'assets', 'extensions');

let ses = null;
let state = { extensions: {} };
/** 自家 id -> 已加载的 Chrome 扩展对象 */
const loaded = new Map();
/** 自家 id -> 错误信息 */
const errors = new Map();

/* ------------------------------------------------------------------ */
/* 状态存取                                                            */
/* ------------------------------------------------------------------ */

function ensureDirs() {
  try { fs.mkdirSync(EXT_DIR(), { recursive: true }); } catch { /* ignore */ }
}

function readState() {
  try {
    const raw = JSON.parse(fs.readFileSync(STATE_FILE(), 'utf8'));
    if (raw && typeof raw === 'object' && raw.extensions) state = raw;
  } catch { /* 首次运行没有状态文件 */ }
  if (!state.extensions || typeof state.extensions !== 'object') state.extensions = {};
}

function saveState() {
  try {
    fs.writeFileSync(STATE_FILE(), JSON.stringify(state, null, 2));
  } catch (err) {
    console.error('[ext] save state failed', err.message);
  }
}

/* ------------------------------------------------------------------ */
/* 清单读取                                                            */
/* ------------------------------------------------------------------ */

function readManifest(dir) {
  const file = path.join(dir, 'manifest.json');
  const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!raw || !raw.name || !raw.version) throw new Error('manifest.json 缺少 name / version');
  return raw;
}

/** 解析 manifest 里的 __MSG_key__ 占位符（真实扩展大量使用） */
function localizeManifest(manifest, dir) {
  const out = { ...manifest };
  const locale = manifest.default_locale;
  if (!locale) return out;
  let msgs = null;
  try {
    msgs = JSON.parse(fs.readFileSync(path.join(dir, '_locales', locale, 'messages.json'), 'utf8'));
  } catch {
    return out;
  }
  const sub = (v) => (typeof v === 'string'
    ? v.replace(/__MSG_([A-Za-z0-9_@]+)__/g, (whole, key) => {
      const hit = msgs[key] || msgs[key.toLowerCase()];
      return hit && hit.message ? hit.message : whole;
    })
    : v);
  ['name', 'short_name', 'description'].forEach((k) => {
    if (out[k]) out[k] = sub(out[k]);
  });
  return out;
}

/** manifest 里跟界面有关的路径：弹出窗 / 设置页 */
function uiPaths(manifest) {
  const act = (manifest && (manifest.action || manifest.browser_action)) || {};
  const popup = typeof act.default_popup === 'string' ? act.default_popup.trim() : '';
  const options = (manifest && manifest.options_ui && manifest.options_ui.page)
    || (manifest && typeof manifest.options_page === 'string' && manifest.options_page)
    || '';
  return { popup, options };
}

/**
 * 一个插件能点开什么：
 *   popup   —— toolbar 图标弹出的小窗（chrome.action.default_popup）
 *   options —— 只有设置页
 *   none    —— 什么都不给（纯注入型）
 */
function ui(id) {
  const base = { id, type: 'none', extId: null, name: id, popup: '', options: '', title: '' };
  if (!exists(id)) return base;
  let manifest = {};
  try { manifest = localizeManifest(readManifest(dirOf(id)), dirOf(id)); } catch { /* ignore */ }
  const { popup, options } = uiPaths(manifest);
  const ext = loaded.get(id);
  const act = manifest.action || manifest.browser_action || {};
  return {
    ...base,
    extId: (ext && ext.id) || null,
    name: manifest.name || id,
    popup,
    options,
    title: typeof act.default_title === 'string' ? act.default_title : '',
    type: popup ? 'popup' : (options ? 'options' : 'none')
  };
}

/** chrome-extension:// 下的资源地址 */
function urlOf(id, rel) {
  const info = ui(id);
  if (!info.extId || !rel) return null;
  return `chrome-extension://${info.extId}/${String(rel).replace(/^[/\\]+/, '')}`;
}

/** 哪个插件接管了新标签页（chrome_url_overrides.newtab） */
function newTabOverride() {
  const items = list();
  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    if (!item.enabled || item.error) continue;
    let manifest;
    try {
      manifest = JSON.parse(fs.readFileSync(path.join(dirOf(item.id), 'manifest.json'), 'utf8'));
    } catch {
      continue;
    }
    const rel = manifest.chrome_url_overrides && manifest.chrome_url_overrides.newtab;
    if (!rel) continue;
    const url = urlOf(item.id, rel);
    if (!url) continue;
    return { id: item.id, url, name: item.name };
  }
  return null;
}

function safeId(input) {
  return String(input || '')
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function dirOf(id) {
  return path.join(EXT_DIR(), id);
}

function builtinDirOf(id) {
  return path.join(BUILTIN_DIR(), id);
}

function hasBuiltin(id) {
  try {
    return fs.existsSync(path.join(builtinDirOf(id), 'manifest.json'));
  } catch {
    return false;
  }
}

function exists(id) {
  try {
    return fs.existsSync(path.join(dirOf(id), 'manifest.json'));
  } catch {
    return false;
  }
}

/* ------------------------------------------------------------------ */
/* 加载 / 卸载                                                         */
/* ------------------------------------------------------------------ */

function loader() {
  if (!ses) return null;
  return (ses.extensions && ses.extensions.loadExtension)
    ? ses.extensions.loadExtension.bind(ses.extensions)
    : ses.loadExtension.bind(ses);
}

function remover() {
  if (!ses) return null;
  return (ses.extensions && ses.extensions.removeExtension)
    ? ses.extensions.removeExtension.bind(ses.extensions)
    : ses.removeExtension.bind(ses);
}

async function loadOne(id) {
  const load = loader();
  if (!load) return false;
  if (loaded.has(id)) return true;
  const dir = dirOf(id);
  if (!fs.existsSync(path.join(dir, 'manifest.json'))) return false;
  // 每次加载前刷新 aurora-compat.js 副本，确保已安装插件用上最新兼容层（旧逻辑只在首次包装时写入）
  try {
    const src = compatSource();
    if (src) {
      const dst = path.join(dir, COMPAT_FILE);
      if (!fs.existsSync(dst) || fs.readFileSync(dst, 'utf8') !== src) fs.writeFileSync(dst, src, 'utf8');
      applyBackgroundCompat(dir);
    }
  } catch { /* ignore */ }
  try {
    const ext = await load(dir, { allowFileAccess: true });
    loaded.set(id, ext);
    errors.delete(id);
    return true;
  } catch (err) {
    errors.set(id, err.message || String(err));
    return false;
  }
}

function unloadOne(id) {
  const ext = loaded.get(id);
  const remove = remover();
  if (!ext || !remove) { loaded.delete(id); return; }
  try { remove(ext.id); } catch { /* 已卸载 */ }
  loaded.delete(id);
}

/* ------------------------------------------------------------------ */
/* 对外：列表                                                          */
/* ------------------------------------------------------------------ */

/** 根据 manifest 声明的权限/能力评估在 Aurora 下的真实兼容情况 */
function compatReport(manifest) {
  const perms = []
    .concat(Array.isArray(manifest.permissions) ? manifest.permissions : [])
    .concat(Array.isArray(manifest.host_permissions) ? manifest.host_permissions : []);
  const permSet = new Set(perms.map((p) => String(p)));
  const mv = manifest.manifest_version || 2;
  const notes = [];
  let score = 95;

  if (mv === 2) {
    score = 45;
    notes.push('MV2 旧版后台在内核中受限，建议换用 MV3 版本');
  }
  // MV3 核心接口（内核原生支持）：DNR、scripting、storage、tabs、alarms、offscreen
  if (permSet.has('declarativeNetRequest') || permSet.has('declarativeNetRequestWithHostAccess')) {
    notes.push('网络拦截规则（DNR）由浏览器内核原生执行');
  }
  const partialPerms = [
    ['cookies', 'Cookie 读取接口为兼容模式，部分依赖 Cookie 同步的功能受限', 12],
    ['webRequestBlocking', '阻塞型 webRequest 受内核限制，请改用带 DNR 规则的版本', 15],
    ['nativeMessaging', '不支持与本地桌面程序的 Native Messaging 通信', 20],
    ['sidePanel', '浏览器没有 Chrome 侧边栏容器，扩展界面请通过工具栏按钮打开', 8],
    ['identity', '第三方 OAuth 登录接口为兼容实现，部分登录流程可能无法完成', 12],
    ['webNavigation', 'webNavigation 事件支持有限', 6]
  ];
  for (const [p, msg, penalty] of partialPerms) {
    const hasIt = permSet.has(p) || (p === 'sidePanel' && !!manifest.side_panel);
    if (hasIt) {
      score -= penalty;
      if (notes.length < 2) notes.push(msg);
    }
  }
  if (manifest.side_panel && notes.length < 2 && !permSet.has('sidePanel')) {
    notes.push('插件声明了侧边栏面板，可通过工具栏弹窗使用主要功能');
  }
  score = Math.max(20, Math.min(100, score));
  const level = score >= 85 ? 'good' : (score >= 60 ? 'fair' : 'low');
  return { score, level, notes: notes.slice(0, 2), dnr: permSet.has('declarativeNetRequest') || permSet.has('declarativeNetRequestWithHostAccess') };
}

function list() {
  const out = [];
  const seen = new Set();

  const push = (id, dir, builtin) => {
    if (seen.has(id)) return;
    seen.add(id);
    let manifest = null;
    try { manifest = localizeManifest(readManifest(dir), dir); } catch { /* 损坏的插件仍列出来，方便卸载 */ }
    const enabled = state.extensions[id] ? state.extensions[id].enabled !== false : true;
    const paths = uiPaths(manifest || {});
    out.push({
      id,
      name: (manifest && manifest.name) || id,
      version: (manifest && manifest.version) || '—',
      description: (manifest && manifest.description) || '',
      action: (manifest && manifest.aurora_action) || null,
      ui: paths.popup ? 'popup' : (paths.options ? 'options' : 'none'),
      hasOptions: !!paths.options,
      mv: (manifest && manifest.manifest_version) || 0,
      legacy: !!manifest && manifest.manifest_version === 2,
      enabled,
      loaded: loaded.has(id),
      error: errors.get(id) || null,
      builtin,
      dir,
      icon: manifest ? iconData(dir, manifest) : null,
      compat: manifest ? compatReport(manifest) : null,
      installedAt: (state.extensions[id] && state.extensions[id].installedAt) || 0,
      size: folderSize(dir)
    });
  };

  Object.keys(state.extensions).forEach((id) => {
    if (exists(id)) push(id, dirOf(id), hasBuiltin(id));
  });
  // 手工放进目录但没登记过的插件也认
  try {
    fs.readdirSync(EXT_DIR(), { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .forEach((d) => {
        if (!seen.has(d.name) && fs.existsSync(path.join(EXT_DIR(), d.name, 'manifest.json'))) {
          push(d.name, path.join(EXT_DIR(), d.name), hasBuiltin(d.name));
        }
      });
  } catch { /* ignore */ }

  return out.sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
}

/** 从 manifest 的 icons 里取最大一张，转成 data URL 给界面用 */
function iconData(dir, manifest) {
  try {
    const icons = (manifest && manifest.icons) || {};
    const sizes = Object.keys(icons).map(Number).filter((n) => Number.isFinite(n)).sort((a, b) => b - a);
    const rel = sizes.length ? icons[String(sizes[0])] : null;
    if (!rel || /^https?:/i.test(rel)) return null;
    const file = path.join(dir, String(rel).replace(/^[/\\]+/, ''));
    if (fs.statSync(file).size > 512 * 1024) return null;
    const ext = path.extname(file).slice(1).toLowerCase();
    const mime = ext === 'svg' ? 'image/svg+xml'
      : (ext === 'jpg' || ext === 'jpeg') ? 'image/jpeg'
        : ext === 'webp' ? 'image/webp' : 'image/png';
    return `data:${mime};base64,${fs.readFileSync(file).toString('base64')}`;
  } catch {
    return null;
  }
}

function folderSize(dir) {  let total = 0;
  const walk = (p) => {
    let entries = [];
    try { entries = fs.readdirSync(p, { withFileTypes: true }); } catch { return; }
    entries.forEach((e) => {
      const full = path.join(p, e.name);
      if (e.isDirectory()) walk(full);
      else {
        try { total += fs.statSync(full).size; } catch { /* ignore */ }
      }
    });
  };
  walk(dir);
  return total;
}

/* ------------------------------------------------------------------ */
/* 对外：安装 / 卸载 / 启停                                            */
/* ------------------------------------------------------------------ */

function isEmptyDir(dir) {
  try {
    return fs.readdirSync(dir).length === 0;
  } catch {
    return false;
  }
}

/** 逐文件复制：asar 里的文件只能用 readFile 读出来再写，cpSync 会失败 */
function copyTree(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  fs.readdirSync(src, { withFileTypes: true }).forEach((entry) => {
    const from = path.join(src, entry.name);
    const to = path.join(dst, entry.name);
    if (entry.isDirectory()) copyTree(from, to);
    else if (entry.isFile()) fs.writeFileSync(to, fs.readFileSync(from));
  });
}

/* ------------------------------------------------------------------ */
/* 后台脚本兼容层                                                      */
/* ------------------------------------------------------------------ */

const COMPAT_FILE = 'aurora-compat.js';
const COMPAT_SW = 'aurora-sw.js';

function compatSource() {
  try {
    return fs.readFileSync(path.join(__dirname, '..', 'assets', 'ext-compat.js'));
  } catch {
    return null;
  }
}

/**
 * Electron 缺了一批 chrome.* 接口（extension.isAllowedFileSchemeAccess、windows、
 * fontSettings…），插件后台一进来就抛错，popup 便永远停在 Loading。
 * 这里给后台脚本外面套一层兼容脚本：MV2 直接插到 scripts 最前面，
 * MV3 把 service_worker 换成 wrapper，先 import 兼容层再 import 原脚本。
 */
function applyBackgroundCompat(dir) {
  const file = path.join(dir, 'manifest.json');
  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return false;
  }
  const bg = manifest.background;
  if (!bg || typeof bg !== 'object') return false;
  const src = compatSource();
  if (!src) return false;

  let changed = false;
  if (Array.isArray(bg.scripts) && bg.scripts.length && !bg.scripts.includes(COMPAT_FILE)) {
    fs.writeFileSync(path.join(dir, COMPAT_FILE), src);
    bg.scripts.unshift(COMPAT_FILE);
    changed = true;
  } else if (typeof bg.service_worker === 'string' && bg.service_worker !== COMPAT_SW) {
    const orig = bg.service_worker.replace(/^\.?\//, '');
    fs.writeFileSync(path.join(dir, COMPAT_FILE), src);
    const wrapper = bg.type === 'module'
      ? `import './${COMPAT_FILE}';\nimport './${orig}';\n`
      : `importScripts('./${COMPAT_FILE}', './${orig}');\n`;
    fs.writeFileSync(path.join(dir, COMPAT_SW), wrapper);
    bg.service_worker = COMPAT_SW;
    changed = true;
  }

  if (!changed) return false;
  try {
    fs.writeFileSync(file, JSON.stringify(manifest, null, 2));
  } catch {
    return false;
  }
  return true;
}

/** 从任意目录安装（复制到 userData/extensions） */
async function installFromDir(srcDir, opts = {}) {
  const manifest = readManifest(srcDir);
  let id = safeId(opts.id || path.basename(srcDir));
  if (!id) id = safeId(manifest.name);

  ensureDirs();
  const target = dirOf(id);

  // 覆盖安装：先卸掉旧的再复制
  if (fs.existsSync(target)) {
    unloadOne(id);
    fs.rmSync(target, { recursive: true, force: true });
  }
  copyTree(srcDir, target);
  try { applyBackgroundCompat(target); } catch (err) { console.error('[ext] compat failed', err.message); }

  if (!isEmptyDir(target)) {
    state.extensions[id] = {
      enabled: true,
      installedAt: Date.now(),
      builtin: !!opts.builtin,
      name: manifest.name,
      version: manifest.version
    };
    saveState();
  }

  const ok = await loadOne(id);
  if (!ok && errors.get(id)) throw new Error(errors.get(id));
  return { id, name: manifest.name, version: manifest.version };
}

/** 从 .zip / .crx 安装 */
async function installFromFile(filePath, opts = {}) {
  const tmp = path.join(app.getPath('temp'), `aurora-ext-${Date.now()}`);
  fs.mkdirSync(tmp, { recursive: true });
  try {
    let zipPath = filePath;
    if (/\.crx$/i.test(filePath)) {
      const buf = fs.readFileSync(filePath);
      const idx = buf.indexOf(Buffer.from([0x50, 0x4b, 0x03, 0x04]));
      if (idx < 0) throw new Error('这个 .crx 文件不完整');
      zipPath = path.join(tmp, 'package.zip');
      fs.writeFileSync(zipPath, buf.subarray(idx));
    }
    const unzipDir = path.join(tmp, 'unpacked');
    await new Promise((resolve, reject) => {
      const { execFile } = require('child_process');
      const script = `Expand-Archive -LiteralPath '${zipPath.replace(/'/g, "''")}' -DestinationPath '${unzipDir.replace(/'/g, "''")}' -Force`;
      execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', script], { windowsHide: true }, (err, _out, stderr) => {
        if (err) reject(new Error(stderr || err.message));
        else resolve();
      });
    });

    // 压缩包里可能套了一层文件夹
    let root = unzipDir;
    if (!fs.existsSync(path.join(root, 'manifest.json'))) {
      const subs = fs.readdirSync(unzipDir, { withFileTypes: true }).filter((d) => d.isDirectory());
      const hit = subs.find((d) => fs.existsSync(path.join(unzipDir, d.name, 'manifest.json')));
      if (hit) root = path.join(unzipDir, hit.name);
    }
    return await installFromDir(root, opts);
  } finally {
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { /* ignore */ }
  }
}

/* ------------------------------------------------------------------ */
/* 从 Edge 插件商店安装                                                */
/* ------------------------------------------------------------------ */

const STORE_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

function storeUrl(crxId) {
  return 'https://edge.microsoft.com/extensionwebstorebase/v1/crx'
    + `?response=redirect&prod=chromiumcrx&prodchannel=&prodversion=all&acceptformat=crx3`
    + `&x=id%3D${crxId}%26installsource%3Dondemand%26uc`;
}

function downloadFile(url, dest, redirects = 6) {
  return new Promise((resolve, reject) => {
    const go = (u, left) => {
      let parsed;
      try { parsed = new URL(u); } catch { return reject(new Error('下载地址无效')); }
      const mod = parsed.protocol === 'http:' ? require('http') : require('https');
      const req = mod.get(u, { headers: { 'User-Agent': STORE_UA, Accept: '*/*' } }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          res.resume();
          if (left <= 0) return reject(new Error('下载重定向次数过多'));
          let next;
          try { next = new URL(res.headers.location, u).toString(); } catch { return reject(new Error('下载跳转异常')); }
          return go(next, left - 1);
        }
        if (res.statusCode !== 200) {
          res.resume();
          return reject(new Error(res.statusCode === 404
            ? '商店没有这个扩展'
            : `下载失败（HTTP ${res.statusCode}）`));
        }
        const out = fs.createWriteStream(dest);
        res.pipe(out);
        out.on('finish', () => out.close(() => resolve(dest)));
        out.on('error', reject);
      });
      req.on('error', reject);
      req.setTimeout(90000, () => req.destroy(new Error('下载超时')));
    };
    go(url, redirects);
  });
}

/** 按商店扩展 ID 下载并安装 */
async function installFromStore(crxId) {
  const id = String(crxId || '').trim().toLowerCase();
  if (!/^[a-p]{32}$/.test(id)) throw new Error('扩展 ID 无效');
  if (exists(id)) await remove(id);

  fs.mkdirSync(app.getPath('temp'), { recursive: true });
  const tmp = path.join(app.getPath('temp'), `aurora-store-${id}-${Date.now()}.crx`);
  try {
    await downloadFile(storeUrl(id), tmp);
    const size = fs.statSync(tmp).size;
    if (size < 4096) throw new Error('安装包不完整');
    const magic = fs.readFileSync(tmp).subarray(0, 4).toString('latin1');
    if (magic !== 'Cr24') throw new Error('商店返回的不是扩展安装包');
    return await installFromFile(tmp, { id, store: true });
  } finally {
    try { fs.rmSync(tmp, { force: true }); } catch { /* ignore */ }
  }
}

function openStorePage(crxId) {
  const id = String(crxId || '').trim().toLowerCase();
  if (!/^[a-p]{32}$/.test(id)) return false;
  shell.openExternal(`https://microsoftedge.microsoft.com/addons/detail/${id}`);
  return true;
}

async function installBuiltin(id) {
  const src = builtinDirOf(id);
  if (!fs.existsSync(path.join(src, 'manifest.json'))) throw new Error(`找不到内置插件 ${id}`);
  return installFromDir(src, { id, builtin: true });
}

async function setEnabled(id, enabled) {
  if (!state.extensions[id]) state.extensions[id] = { installedAt: Date.now() };
  state.extensions[id].enabled = !!enabled;
  saveState();
  if (enabled) {
    const ok = await loadOne(id);
    if (!ok) throw new Error(errors.get(id) || '加载失败');
  } else {
    unloadOne(id);
  }
  return !!enabled;
}

function remove(id) {
  unloadOne(id);
  try { fs.rmSync(dirOf(id), { recursive: true, force: true }); } catch { /* ignore */ }
  delete state.extensions[id];
  errors.delete(id);
  saveState();
  return true;
}

/* ------------------------------------------------------------------ */
/* 自定义动作：把插件里的脚本注入当前页面                              */
/* ------------------------------------------------------------------ */

async function runAction(id, wc) {
  if (!wc || wc.isDestroyed()) throw new Error('当前页面不可用');
  const dir = exists(id) ? dirOf(id) : builtinDirOf(id);
  const manifest = readManifest(dir);
  const action = manifest.aurora_action;
  if (!action || !action.script) throw new Error('这个插件没有可运行的动作');
  const file = path.join(dir, action.script);
  const code = fs.readFileSync(file, 'utf8');
  return wc.executeJavaScript(code, true);
}

/* ------------------------------------------------------------------ */
/* 启动 / 窗口                                                         */
/* ------------------------------------------------------------------ */

async function init(session) {
  ses = session;
  ensureDirs();
  readState();

  await Promise.all(Object.keys(state.extensions).map(async (id) => {
    if (state.extensions[id].enabled === false) return;
    if (!exists(id)) return;
    await loadOne(id);
  }));
}

async function pickFolder() {
  const res = await dialog.showOpenDialog({
    title: '选择已解压的插件文件夹',
    properties: ['openDirectory'],
    buttonLabel: '加载'
  });
  if (res.canceled || !res.filePaths.length) return null;
  return installFromDir(res.filePaths[0]);
}

async function pickFile() {
  const res = await dialog.showOpenDialog({
    title: '选择插件安装包',
    properties: ['openFile'],
    filters: [
      { name: '插件安装包', extensions: ['crx', 'zip'] },
      { name: '所有文件', extensions: ['*'] }
    ],
    buttonLabel: '安装'
  });
  if (res.canceled || !res.filePaths.length) return null;
  return installFromFile(res.filePaths[0]);
}

function openFolder() {
  ensureDirs();
  return shell.openPath(EXT_DIR());
}

module.exports = {
  init,
  list,
  ui,
  urlOf,
  newTabOverride,
  installFromDir,
  installFromFile,
  installFromStore,
  openStorePage,
  installBuiltin,
  setEnabled,
  remove,
  runAction,
  pickFolder,
  pickFile,
  openFolder,
  EXT_DIR
};
