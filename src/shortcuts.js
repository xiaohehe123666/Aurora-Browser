'use strict';

/**
 * Aurora · 快捷键自定义改键（1.45.0）
 *
 * 统一提供命令目录、Electron Accelerator 解析/格式化/校验、
 * 主菜单 accelerator 覆盖 与 guest before-input-event 匹配。
 */

const CATALOG = [
  // 文件 / 标签
  { id: 'new-tab', label: '新建标签页', def: 'CommandOrControl+T' },
  { id: 'new-private-tab', label: '新建无痕标签页', def: 'CommandOrControl+Shift+P' },
  { id: 'new-window', label: '新建浏览器窗口', def: 'CommandOrControl+N' },
  { id: 'close-tab', label: '关闭标签页', def: 'CommandOrControl+W' },
  { id: 'reopen-tab', label: '恢复关闭的标签页', def: 'CommandOrControl+Shift+T' },
  { id: 'next-tab', label: '切换到下一个标签', def: 'CommandOrControl+Tab' },
  { id: 'prev-tab', label: '切换到上一个标签', def: 'CommandOrControl+Shift+Tab' },
  { id: 'tab-1', label: '切换到标签 1', def: 'CommandOrControl+1' },
  { id: 'tab-2', label: '切换到标签 2', def: 'CommandOrControl+2' },
  { id: 'tab-3', label: '切换到标签 3', def: 'CommandOrControl+3' },
  { id: 'tab-4', label: '切换到标签 4', def: 'CommandOrControl+4' },
  { id: 'tab-5', label: '切换到标签 5', def: 'CommandOrControl+5' },
  { id: 'tab-6', label: '切换到标签 6', def: 'CommandOrControl+6' },
  { id: 'tab-7', label: '切换到标签 7', def: 'CommandOrControl+7' },
  { id: 'tab-8', label: '切换到标签 8', def: 'CommandOrControl+8' },
  { id: 'tab-search', label: '搜索打开的标签页', def: 'CommandOrControl+Shift+A' },
  { id: 'focus-address', label: '聚焦地址栏', def: 'CommandOrControl+L' },
  { id: 'reload', label: '刷新页面', def: 'CommandOrControl+R' },
  { id: 'force-reload', label: '强制刷新（忽略缓存）', def: 'CommandOrControl+Shift+R' },
  { id: 'back', label: '后退', def: 'Alt+Left' },
  { id: 'forward', label: '前进', def: 'Alt+Right' },
  { id: 'zoom-in', label: '放大网页', def: 'CommandOrControl+=' },
  { id: 'zoom-out', label: '缩小网页', def: 'CommandOrControl+-' },
  { id: 'zoom-reset', label: '缩放恢复 100%', def: 'CommandOrControl+0' },
  { id: 'find', label: '页内查找', def: 'CommandOrControl+F' },
  { id: 'print', label: '打印页面', def: 'CommandOrControl+P' },
  { id: 'bookmark', label: '收藏本页', def: 'CommandOrControl+D' },
  { id: 'toggle-bookmark-bar', label: '显示 / 隐藏书签栏', def: 'CommandOrControl+Shift+B' },
  { id: 'toggle-sidebar', label: '显示 / 隐藏侧边标签栏', def: 'CommandOrControl+Shift+E' },
  { id: 'open-bookmarks', label: '打开书签管理', def: 'CommandOrControl+Shift+O' },
  { id: 'open-history', label: '打开历史记录', def: 'CommandOrControl+H' },
  { id: 'open-downloads', label: '打开下载管理', def: 'CommandOrControl+J' },
  { id: 'open-notes', label: '打开笔记', def: 'CommandOrControl+Shift+M' },
  { id: 'open-extensions', label: '打开插件面板', def: 'CommandOrControl+Shift+X' },
  { id: 'open-music', label: '打开音乐播放器', def: 'CommandOrControl+Shift+U' },
  { id: 'open-settings', label: '打开设置', def: 'CommandOrControl+,' },
  { id: 'toggle-split', label: '开启 / 关闭分屏', def: 'CommandOrControl+Shift+S' },
  { id: 'toggle-ink', label: '开启 / 关闭批画', def: 'CommandOrControl+Shift+K' },
  { id: 'reader', label: '阅读模式', def: 'CommandOrControl+Alt+R' },
  { id: 'translate', label: '翻译当前网页', def: 'CommandOrControl+Alt+T' },
  { id: 'screenshot-region', label: '区域截图', def: 'CommandOrControl+Alt+S' },
  { id: 'fullscreen', label: '切换全屏', def: 'F11' },
  { id: 'devtools', label: '开发者工具', def: 'CommandOrControl+Shift+I' },
  { id: 'toggle-force-dark', label: '网页强制深色模式', def: 'CommandOrControl+Alt+D' },
  { id: 'eye-care', label: '护眼暖色模式', def: '' },
  { id: 'privacy-checkup', label: '打开隐私体检中心', def: '' },
  { id: 'video-speed-up', label: '网页视频加速播放（+0.25x）', def: 'Alt+=' },
  { id: 'video-speed-down', label: '网页视频减速播放（-0.25x）', def: 'Alt+-' },
  { id: 'video-speed-normal', label: '网页视频恢复 1 倍速', def: 'Alt+0' },
  { id: 'video-shot', label: '网页视频截取当前帧', def: '' }
];

const BY_ID = new Map(CATALOG.map((c) => [c.id, c]));

function keyTokenFromInput(key) {
  let k = String(key || '').toLowerCase();
  if (!k) return '';
  const alias = {
    control: 'ctrl', ctrl: 'ctrl', alt: 'alt', option: 'alt', shift: 'shift',
    meta: 'meta', super: 'meta', cmd: 'meta', command: 'meta',
    arrowleft: 'left', arrowright: 'right', arrowup: 'up', arrowdown: 'down',
    esc: 'escape', spacebar: 'space', '+': '=', pageup: 'pageup', pagedown: 'pagedown',
    return: 'enter'
  };
  if (alias[k]) k = alias[k];
  return k;
}

/** 解析 Electron 风格 Accelerator 字符串 → { ctrl, alt, shift, meta, key } 或 null */
function parseAccelerator(acc) {
  const raw = String(acc || '').trim();
  if (!raw) return null;
  const parts = raw.split('+').map((p) => p.trim()).filter(Boolean);
  // 处理 CommandOrControl++ 这类以 + 结尾的特殊键
  if (!parts.length) return null;
  const res = { ctrl: false, alt: false, shift: false, meta: false, key: '' };
  for (const p of parts) {
    const low = p.toLowerCase();
    if (low === 'commandorcontrol' || low === 'cmdorctrl') { res.ctrl = true; continue; }
    if (low === 'command' || low === 'cmd' || low === 'meta' || low === 'super') { res.meta = true; continue; }
    if (low === 'control' || low === 'ctrl') { res.ctrl = true; continue; }
    if (low === 'alt' || low === 'option') { res.alt = true; continue; }
    if (low === 'shift') { res.shift = true; continue; }
    res.key = keyTokenFromInput(low);
  }
  if (!res.key) return null;
  return res;
}

function inputToChord(input) {
  if (!input || input.type !== 'keyDown') return '';
  const key = keyTokenFromInput(input.key);
  if (!key || key === 'control' || key === 'ctrl' || key === 'shift' || key === 'alt' || key === 'meta') return '';
  const parts = [];
  if (input.control || input.meta) parts.push('ctrl'); // 主进程快捷键里 meta 与 ctrl 同等对待
  if (input.alt) parts.push('alt');
  if (input.shift) parts.push('shift');
  parts.push(key);
  return parts.join('+');
}

function accelToChord(acc) {
  const p = parseAccelerator(acc);
  if (!p) return '';
  const parts = [];
  if (p.ctrl || p.meta) parts.push('ctrl');
  if (p.alt) parts.push('alt');
  if (p.shift) parts.push('shift');
  parts.push(p.key);
  return parts.join('+');
}

function validateAccelerator(acc) {
  const raw = String(acc || '').trim();
  if (!raw) return { ok: true, empty: true, accel: '', chord: '' };
  const p = parseAccelerator(raw);
  if (!p || !p.key) return { ok: false, error: '未识别该按键组合' };
  const hasMod = p.ctrl || p.alt || p.meta || p.shift;
  const isFKey = /^f([1-9]|1\d|2[0-4])$/.test(p.key);
  if (!hasMod && !isFKey) return { ok: false, error: '请配合 Ctrl / Alt / Shift 使用（单独 F1–F12 除外）' };
  const forbidden = ['tab', 'escape', 'enter', 'space', 'capslock', 'numlock'];
  if (!isFKey && (forbidden.includes(p.key) && !(p.key === 'tab' && p.ctrl))) {
    return { ok: false, error: '为避免影响页面输入，不能绑定单独的 Tab / Esc / Enter / 空格' };
  }
  if (p.key === 'tab' && !p.ctrl) return { ok: false, error: '绑定 Tab 键需要同时按住 Ctrl' };
  return { ok: true, empty: false, accel: raw, chord: accelToChord(raw) };
}

function getOverrides(store) {
  const s = store && store.data && store.data.settings;
  return (s && s.shortcutOverrides && typeof s.shortcutOverrides === 'object') ? s.shortcutOverrides : {};
}

function getEffectiveAccel(store, id, fallback) {
  const ov = getOverrides(store);
  if (Object.prototype.hasOwnProperty.call(ov, id)) {
    const v = String(ov[id] || '').trim();
    return v || ''; // 空字符串代表已解绑
  }
  const meta = BY_ID.get(id);
  if (meta) return meta.def;
  return fallback || '';
}

/** 主菜单 item 用：返回菜单 accelerator（undefined 表示不挂菜单加速器） */
function menuAccelerator(store, id, fallback) {
  const v = getEffectiveAccel(store, id, fallback);
  return v || undefined;
}

/** guest before-input-event 匹配：仅负责“用户自定义覆盖项 + 非菜单固定项”，避免和菜单加速器双触发 */
function matchOverrideShortcut(store, input) {
  const chord = inputToChord(input);
  if (!chord) return null;
  const ov = getOverrides(store);
  // 1. 用户自定义绑定优先（包括原本不挂菜单的快捷键）
  for (const [id, acc] of Object.entries(ov)) {
    if (!acc || !BY_ID.has(id)) continue;
    if (accelToChord(acc) === chord) return id;
  }
  // 2. 默认非菜单快捷键（不在 buildMenu 里挂加速器的那些）
  const DEFAULT_NON_MENU = new Set(['toggle-force-dark', 'eye-care', 'privacy-checkup', 'video-speed-up', 'video-speed-down', 'video-speed-normal', 'video-shot']);
  for (const c of CATALOG) {
    if (ov[c.id] !== undefined) continue; // 已在第 1 步处理
    if (!c.def) continue;
    if (DEFAULT_NON_MENU.has(c.id) || c.id === 'new-window') {
      // new-window 不在原 buildMenu 中，默认走这里
      if (accelToChord(c.def) === chord) return c.id;
    }
  }
  // 3. 原 normalizeShortcut 硬编码项若被用户改键，屏蔽旧默认键避免菜单/硬编码仍触发旧命令
  for (const [id, acc] of Object.entries(ov)) {
    const meta = BY_ID.get(id);
    if (!meta || !meta.def) continue;
    const oldChord = accelToChord(meta.def);
    // 如果用户改到了别的键，并且旧键没被别的未改键默认项占用，则不处理（buildMenu 已移除菜单旧加速器）
    if (oldChord === chord && String(acc || '') !== meta.def) {
      // 若旧键属于原 normalizeShortcut 硬编码中非菜单项（toggle-force-dark）已在第 2 步被 ov 跳过
      // 这里返回特殊标记 NONE 让调用方直接 preventDefault 吞掉旧默认行为
      const stillClaimed = CATALOG.some((c) => c.id !== id && ov[c.id] === undefined && accelToChord(c.def) === oldChord && DEFAULT_NON_MENU.has(c.id));
      if (!stillClaimed) return '__swallow__';
    }
  }
  return null;
}

function listAll(store) {
  const ov = getOverrides(store);
  const items = CATALOG.map((c) => ({
    id: c.id,
    label: c.label,
    def: c.def,
    accel: Object.prototype.hasOwnProperty.call(ov, c.id) ? String(ov[c.id] || '') : c.def,
    modified: Object.prototype.hasOwnProperty.call(ov, c.id)
  }));
  const map = new Map();
  for (const it of items) {
    if (!it.accel) continue;
    const ch = accelToChord(it.accel);
    if (!map.has(ch)) map.set(ch, []);
    map.get(ch).push(it.id);
  }
  const conflicts = [];
  for (const [ch, ids] of map.entries()) {
    if (ids.length > 1) conflicts.push({ chord: ch, ids });
  }
  return { items, conflicts };
}

module.exports = {
  CATALOG,
  BY_ID,
  parseAccelerator,
  accelToChord,
  inputToChord,
  validateAccelerator,
  getOverrides,
  getEffectiveAccel,
  menuAccelerator,
  matchOverrideShortcut,
  listAll
};
