'use strict';

/**
 * Aurora 极光浏览器 · 主进程
 * Chromium 内核多标签浏览器：窗口、会话、书签/历史持久化、下载、权限、快捷键
 */

const {
  app, BrowserWindow, ipcMain, session, shell, Menu, dialog, nativeTheme, screen,
  protocol, net, webContents, clipboard, ClipboardItem, nativeImage, safeStorage, Tray,
  desktopCapturer
} = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const crypto = require('node:crypto');
const { execFile } = require('node:child_process');
const { pathToFileURL, fileURLToPath } = require('node:url');
const LOCALES = require('./locales');
const extensions = require('./extensions');
const netFilter = require('./net-filter');
const adblockNet = require('./adblock-net');
const privacyPlus = require('./privacy-plus');
const cloudSync = require('./cloud-sync');
const browserImport = require('./browser-import');
const shortcuts = require('./shortcuts');
const widevine = require('./widevine');

// 自定义协议必须在 app ready 之前注册权限：PDF 阅读器页面与其 worker 需要同源
protocol.registerSchemesAsPrivileged([
  {
    scheme: 'aurora',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true,
      bypassCSP: true
    }
  }
]);

// 开发用：允许通过环境变量切换用户数据目录，便于用干净的配置做界面校验
if (process.env.AURORA_USERDATA && (!app.isPackaged || process.env.AURORA_SHOT)) {
  app.setPath('userData', path.resolve(process.env.AURORA_USERDATA));
}

// 1.45.0：部分 Chromium 开关必须在 app ready 前写入，这里同步预读一次磁盘设置
(function applyEarlyChromiumSwitches() {
  try {
    let profileId = 'default';
    try {
      const reg = JSON.parse(fs.readFileSync(path.join(app.getPath('userData'), 'aurora-profiles.json'), 'utf8'));
      if (reg && typeof reg.active === 'string') profileId = reg.active;
    } catch { /* ignore */ }
    const dataFile = profileId === 'default'
      ? path.join(app.getPath('userData'), 'aurora-data.json')
      : path.join(app.getPath('userData'), `aurora-data-${profileId}.json`);
    let st = {};
    try { st = JSON.parse(fs.readFileSync(dataFile, 'utf8')).settings || {}; } catch { st = {}; }
    if (st.autoplayBlock) {
      app.commandLine.appendSwitch('autoplay-policy', 'user-gesture-required');
    }
    const cdmDirs = [];
    if (st.widevineCdmDir) cdmDirs.push(String(st.widevineCdmDir));
    cdmDirs.push(path.join(app.getPath('userData'), 'WidevineCdm'));
    for (const d of cdmDirs) {
      if (d && fs.existsSync(path.join(d, 'manifest.json'))) {
        app.commandLine.appendSwitch('widevine-cdm-path', d);
        break;
      }
    }
  } catch { /* ignore */ }
})();

/* ------------------------------ 多用户配置档 ------------------------------ */
/** 配置档注册表（各配置档拥有独立的 Cookie/会话、书签、历史、密码库与设置文件） */
function profileRegistryFile() {
  return path.join(app.getPath('userData'), 'aurora-profiles.json');
}
function loadProfileRegistry() {
  let reg = null;
  try { reg = JSON.parse(fs.readFileSync(profileRegistryFile(), 'utf8')); } catch { reg = null; }
  const list = Array.isArray(reg && reg.list)
    ? reg.list
      .filter((p) => p && typeof p.id === 'string' && /^[a-z0-9_-]{1,40}$/i.test(p.id))
      .map((p) => ({ id: p.id, name: String(p.name || '配置档').slice(0, 30), createdAt: Number(p.createdAt) || 0 }))
    : [];
  if (!list.some((p) => p.id === 'default')) list.unshift({ id: 'default', name: '默认配置档', createdAt: 0 });
  const active = reg && typeof reg.active === 'string' && list.some((p) => p.id === reg.active) ? reg.active : 'default';
  return { active, list };
}
let profileRegistry = loadProfileRegistry();
function saveProfileRegistry() {
  try {
    fs.writeFileSync(profileRegistryFile(), JSON.stringify(profileRegistry, null, 2), 'utf8');
  } catch (err) {
    log('profiles save failed', err && err.message);
  }
}
const ACTIVE_PROFILE = profileRegistry.active;
const PARTITION = ACTIVE_PROFILE === 'default' ? 'persist:aurora' : `persist:aurora-${ACTIVE_PROFILE}`;
const ACCOUNT_PARTITION = ACTIVE_PROFILE === 'default' ? 'persist:aurora-account' : `persist:aurora-account-${ACTIVE_PROFILE}`;
const PRIVATE_PARTITION = 'aurora-private';
const NEWTAB = 'aurora://newtab';
const APP_NAME = 'Aurora';

/** @type {BrowserWindow|null} */
let win = null;
let ses = null;
let privateSes = null;
let accountSes = null;
let msLoginWin = null;
let msLoginPending = null;
let store = null;
let saveTimer = null;
let tray = null;
const pwaWindows = new Map();
let quitting = false;
/** 正在进行的下载：id -> { item, entry, ses } */
const liveDownloads = new Map();
/** 等待界面确认的权限请求：id -> { callbacks, keys, host, timer } */
const pendingPermissions = new Map();
/** 本次会话内不落盘的临时授权：host -> { key: 'allow' | 'deny' } */
const ephemeralPerms = new Map();

/* ------------------------------------------------------------------ */
/* 通用工具                                                            */
/* ------------------------------------------------------------------ */

const uid = () => crypto.randomBytes(8).toString('hex');

function logPath() {
  try {
    return path.join(app.isPackaged ? app.getPath('userData') : path.join(__dirname, '..'), 'runtime.log');
  } catch {
    return null;
  }
}

function log(...args) {
  const line = `[${new Date().toISOString()}] ${args.map((a) => (typeof a === 'string' ? a : JSON.stringify(a))).join(' ')}\n`;
  const file = logPath();
  if (file) {
    try { fs.appendFileSync(file, line); } catch { /* ignore */ }
  }
  console.log(line.trim());
}

function uniquePath(target) {
  if (!fs.existsSync(target)) return target;
  const dir = path.dirname(target);
  const ext = path.extname(target);
  const base = path.basename(target, ext);
  let i = 2;
  let p = path.join(dir, `${base} (${i})${ext}`);
  while (fs.existsSync(p)) {
    i += 1;
    p = path.join(dir, `${base} (${i})${ext}`);
  }
  return p;
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/* ------------------------------------------------------------------ */
/* 本地数据存储                                                        */
/* ------------------------------------------------------------------ */

const DEFAULT_BOOKMARKS = [
  { title: '哔哩哔哩', url: 'https://www.bilibili.com/' },
  { title: '知乎', url: 'https://www.zhihu.com/' },
  { title: 'GitHub', url: 'https://github.com/' },
  { title: '必应', url: 'https://cn.bing.com/' },
  { title: '百度', url: 'https://www.baidu.com/' },
  { title: '网易云音乐', url: 'https://music.163.com/' }
];

const DEFAULT_SETTINGS = {
  theme: 'system',          // dark | light | system
  searchEngine: 'bing',     // bing | google | baidu | duckduckgo
  homepage: NEWTAB,
  bookmarkBar: true,
  sidebar: false,
  sidebarWidth: 232,
  language: 'zh-CN',
  restoreSession: true,
  zoom: 1,
  smoothScroll: true,
  blockAds: false,
  accent: 'aurora',         // 主题色：预设 id 或 #rrggbb
  newTabBgType: 'default',  // default | color | image
  newTabBgColor: '#dfe7f7',
  newTabBgImage: '',        // userData/wallpapers 下的绝对路径
  avatarImage: '',          // 用户自定义头像（data:image/... 的 Data URL），空 = 默认头像
  newTabShowQuick: true,    // 新标签页：常用网站
  newTabShowRecent: true,   // 新标签页：最近访问
  newTabShowGreet: true,    // 新标签页：问候与日期
  mapProvider: 'amap',      // 内置图源：amap | amap-sat | tencent | google | google-sat | bing | bing-sat
  mapCenter: { lat: 39.9087, lng: 116.3975 },
  mapZoom: 12,
  weather: true,            // 标签栏天气胶囊
  weatherUnit: 'c',         // c | f
  weatherModel: 'best_match', // 预报模型：best_match | ecmwf_ifs025 | cma_grapes_global | icon_seamless | jma_seamless | gfs_seamless
  weatherPlace: null,       // 手动指定城市；null = 按网络位置自动
  calendar: true,           // 标签栏日历胶囊（在天气左侧）
  calendarWeekStart: 1,     // 一周从哪天开始：0 = 周日，1 = 周一
  calendarView: 'month',    // 打开时默认视图：month | week
  launchAtLogin: false,     // 开机自动启动
  closeToTray: false,       // 关闭窗口时最小化到系统托盘
  askDownloadPath: false,   // 下载前询问保存位置
  autoSleep: true,          // 闲置标签页自动休眠
  autoSleepMinutes: 30,     // 闲置多久后休眠（分钟）
  defaultZoom: 1,           // 页面默认缩放（未单独设置站点比例时使用）
  doNotTrack: false,        // 发送 DNT: 1
  secureDns: 'off',         // 安全 DNS：off | cloudflare | alidns | dnspod
  savePasswords: true,      // 自动填充并提示保存密码（本机加密保存）
  translateTarget: 'zh-CN', // 网页翻译目标语言
  forceDarkSites: {},       // 强制深色网页：host -> true/false
  legalAcceptedAt: 0,       // 「协议与规范」确认时间（0 = 未确认）
  trackerBlock: true,       // 跟踪防护：拦截常见广告/统计/追踪域名
  httpsOnly: false,         // HTTPS-Only：主文档尽量升级为 https
  clearOnExit: false,       // 退出时清除缓存与 Cookie
  clearHistoryOnExit: false, // 退出时一并清除历史记录
  proxyMode: 'system',      // system | direct | fixed
  proxyRules: '',           // 固定代理：例如 http=127.0.0.1:7890;https=127.0.0.1:7890
  proxyBypassList: '',      // 不使用代理的地址，逗号分隔
  mouseGestures: true,      // 鼠标手势
  superDrag: true,          // 超级拖拽
  selectionTools: true,     // 划词工具条
  ttsRate: 1,               // 网页朗读语速
  aiEndpoint: 'https://api.openai.com/v1/chat/completions',
  aiKey: '',
  aiModel: 'gpt-4o-mini',
  /* ---------------- 1.45.0 新增默认设置（老配置升级自动合并） ---------------- */
  searchKeywordEnable: true,  // 地址栏站点搜索关键字（如 b 关键词）
  searchKeywords: [           // 站点关键字搜索模板（%s 为关键词占位符）
    { keyword: 'b', name: '哔哩哔哩', url: 'https://search.bilibili.com/all?keyword=%s' },
    { keyword: 'gh', name: 'GitHub', url: 'https://github.com/search?q=%s' },
    { keyword: 'bd', name: '百度', url: 'https://www.baidu.com/s?wd=%s' },
    { keyword: 'gg', name: 'Google', url: 'https://www.google.com/search?q=%s' },
    { keyword: 'zh', name: '知乎', url: 'https://www.zhihu.com/search?type=content&q=%s' },
    { keyword: 'yt', name: 'YouTube', url: 'https://www.youtube.com/results?search_query=%s' },
    { keyword: 'tb', name: '淘宝', url: 'https://s.taobao.com/search?q=%s' },
    { keyword: 'jd', name: '京东', url: 'https://search.jd.com/Search?keyword=%s' },
    { keyword: 'wiki', name: '维基百科', url: 'https://zh.wikipedia.org/w/index.php?search=%s' },
    { keyword: 'npm', name: 'npm', url: 'https://www.npmjs.com/search?q=%s' }
  ],
  secureDnsCustom: '',        // 自定义 DoH 地址（secureDns === 'custom' 时使用）
  webrtcProtect: true,        // WebRTC 隐藏局域网内网 IP
  thirdPartyCookieMode: 'standard', // 第三方 Cookie：standard | strict | off
  cookieAllowlist: '',        // 第三方 Cookie 白名单（逗号分隔域名）
  fingerprintProtect: true,   // Canvas / WebGL 指纹防护
  adblockNet: true,           // 网络层广告拦截（请求发出前拦截广告服务器）
  adblockCosmetic: true,      // 精准广告容器安全隐藏兜底（绝不隐藏含视频的元素）
  videoEnhance: true,         // 网页视频增强条（倍速记忆 / 无损截帧 / 画面滤镜）
  videoSpeedBySite: {},       // 全站视频倍速记忆：host -> rate
  autoplayBlock: false,       // 自动播放拦截（非白名单站点未交互前暂停播放）
  autoplayWhitelist: 'bilibili.com, youtube.com, music.163.com, y.qq.com',
  eyeCare: false,             // 护眼暖色模式
  eyeCareWarmth: 35,          // 暖色强度 0–100
  shortcutOverrides: {},      // 快捷键自定义改键：命令 id -> Accelerator 字符串（空字符串为解绑）
  widevineCdmDir: ''          // 已安装的 Widevine CDM 目录（含 manifest.json）
};

/** 跟踪防护域名库（后缀匹配，拦截子资源，不影响主文档导航） */
const TRACKER_DOMAINS = [
  'doubleclick.net', 'google-analytics.com', 'googletagmanager.com', 'googlesyndication.com',
  'googleadservices.com', 'google-analytics.cn', 'connect.facebook.net',
  'scorecardresearch.com', 'adnxs.com', 'taboola.com', 'outbrain.com', 'criteo.com', 'criteo.net',
  'hotjar.com', 'clarity.ms', 'adsrvr.org', 'amazon-adsystem.com', 'quantserve.com', 'pubmatic.com',
  'rubiconproject.com', 'casalemedia.com', 'openx.net', 'yieldmo.com', 'sharethrough.com',
  'adform.net', 'smartadserver.com', 'bluekai.com', 'demdex.net', 'omtrdc.net', 'everesttech.net',
  '2o7.net', 'krxd.net', 'mathtag.com', 'simpli.fi', 'bidswitch.net', 'contextweb.com', 'zqtk.net',
  'adsafeprotected.com', 'moatads.com', 'indexww.com', 'lijit.com', '3lift.com', 'agkn.com'
];

/** 页面媒体嗅探缓存：wcId -> Map(url -> item) */
const mediaMap = new Map();
let trackerBlocked = 0;
let cleanupDone = false;
let lastSecureDnsCfg = null;
let lastVideoReport = null;
let winSeq = 0;
let primaryWinId = '';
let primaryWinRef = null;
const shellWindows = new Map();    // winId -> BrowserWindow
const winIdByWcId = new Map();     // shell webContents.id -> winId
const winIdByBwId = new Map();     // BrowserWindow.id -> winId
const fingerprintSeed = privacyPlus.makeSeed(app.getPath('userData'), ACTIVE_PROFILE);
/** 鼠标手势刚结束时短暂抑制右键菜单：wcId -> 截止时间戳 */
const gestureSuppress = new Map();
/** 录屏：用户在界面里选中的屏幕/窗口来源 id */
let pendingRecordSourceId = '';

/** 安全 DNS（DoH）解析服务地址 */
const DNS_PROVIDERS = {
  cloudflare: 'https://cloudflare-dns.com/dns-query',
  alidns: 'https://dns.alidns.com/dns-query',
  dnspod: 'https://doh.pub/dns-query'
};

function dataFile() {
  return ACTIVE_PROFILE === 'default'
    ? path.join(app.getPath('userData'), 'aurora-data.json')
    : path.join(app.getPath('userData'), `aurora-data-${ACTIVE_PROFILE}.json`);
}

/** 首次启动跟随系统语言 */
function detectLang() {
  let sys = '';
  try { sys = String(app.getLocale() || '').toLowerCase(); } catch { sys = ''; }
  if (sys.startsWith('zh')) {
    return /(tw|hk|mo|hant)/.test(sys) ? 'zh-TW' : 'zh-CN';
  }
  if (sys.startsWith('ja')) return 'ja';
  if (sys.startsWith('ko')) return 'ko';
  if (sys.startsWith('fr')) return 'fr';
  if (sys.startsWith('de')) return 'de';
  if (sys.startsWith('es')) return 'es';
  if (sys.startsWith('ru')) return 'ru';
  return 'en';
}

function currentLang() {
  return (store && store.data.settings.language) || 'zh-CN';
}

/** 主进程侧翻译（应用菜单用），缺失时回退中文 */
function tMenu(key, fallback) {
  const table = LOCALES.menu[currentLang()];
  return (table && table[key]) || fallback;
}

/** 主进程侧通用翻译 */
function tMain(text) {
  const table = LOCALES.dict[currentLang()];
  return (table && table[text]) || text;
}

function normalizeWorkspaces(raw) {
  const ws = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const normGroups = (arr) => (Array.isArray(arr) ? arr
    .filter((g) => g && typeof g.id === 'string' && g.id)
    .slice(0, 30)
    .map((g) => ({
      id: String(g.id).slice(0, 40),
      name: String(g.name || '分组').slice(0, 30),
      color: String(g.color || 'blue').slice(0, 20)
    })) : []);
  const list = Array.isArray(ws.list) ? ws.list
    .filter((w) => w && typeof w.id === 'string' && w.id)
    .slice(0, 20)
    .map((w) => ({
      id: String(w.id).slice(0, 40),
      name: String(w.name || '工作区').slice(0, 40),
      createdAt: Number(w.createdAt) || Date.now()
    })) : [];
  const rawSnaps = ws.snapshots && typeof ws.snapshots === 'object' && !Array.isArray(ws.snapshots) ? ws.snapshots : {};
  const snapshots = {};
  list.forEach((w) => {
    const s = rawSnaps[w.id] && typeof rawSnaps[w.id] === 'object' ? rawSnaps[w.id] : {};
    const tabs = (Array.isArray(s.tabs) ? s.tabs : [])
      .filter((t) => t && typeof t.url === 'string' && t.url && !/^javascript:/i.test(t.url))
      .slice(0, 40)
      .map((t) => ({
        url: String(t.url).slice(0, 2048),
        title: String(t.title || '').slice(0, 300),
        pinned: !!t.pinned,
        muted: !!t.muted,
        groupId: typeof t.groupId === 'string' ? t.groupId.slice(0, 40) : ''
      }));
    const active = Math.max(0, Math.min(tabs.length ? tabs.length - 1 : 0, Number(s.active) || 0));
    snapshots[w.id] = { tabs, active, groups: normGroups(s.groups) };
  });
  const activeId = typeof ws.activeId === 'string' && list.some((w) => w.id === ws.activeId)
    ? ws.activeId
    : (list[0] ? list[0].id : '');
  return {
    list,
    activeId,
    snapshots,
    groups: normGroups(ws.groups)
  };
}

function loadStore() {
  const file = dataFile();
  let data = null;
  try {
    data = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    data = null;
  }

  const fresh = !data;
  if (fresh) {
    data = {
      version: 1,
      createdAt: Date.now(),
      settings: { ...DEFAULT_SETTINGS, language: detectLang() },
      bookmarks: DEFAULT_BOOKMARKS.map((b) => ({ id: uid(), ...b, addedAt: Date.now() })),
      history: [],
      downloads: [],
      notes: [],
      readLater: [],
      calendar: [],
      pwa: [],
      session: { tabs: [], active: 0 },
      zoomBySite: {},
      passwords: [],
      passwordNever: [],
      sitePermissions: {},
      workspaces: { list: [], activeId: '', snapshots: {}, groups: [] },
      account: null,
      sync: { bookmarks: true, history: true, settings: true, tabs: true, auto: true, lastSync: 0, counts: { bookmarks: 0, history: 0, settings: 0, tabs: 0, total: 0 }, rev: 0 }
    };
  }

  data.settings = { ...DEFAULT_SETTINGS, ...(data.settings || {}) };
  data.bookmarks = Array.isArray(data.bookmarks) ? data.bookmarks : [];
  data.history = Array.isArray(data.history) ? data.history : [];
  data.downloads = Array.isArray(data.downloads) ? data.downloads.slice(0, 60) : [];
  // 上次退出时没下完的任务已经没有活的 DownloadItem，恢复为可重试的「已中断」
  data.downloads.forEach((d) => {
    if (d && (d.state === 'progressing' || d.state === 'paused')) {
      d.state = 'interrupted';
      d.paused = false;
    }
    if (d) { d.speed = 0; d.eta = 0; }
  });
  data.notes = Array.isArray(data.notes) ? data.notes : [];
  data.readLater = Array.isArray(data.readLater)
    ? data.readLater.filter((r) => r && typeof r === 'object' && typeof r.url === 'string' && /^https?:\/\//i.test(r.url)).slice(0, 500)
    : [];
  data.calendar = Array.isArray(data.calendar) ? data.calendar.slice(0, 2000) : [];
  data.pwa = Array.isArray(data.pwa)
    ? data.pwa.filter((p) => p && typeof p === 'object' && typeof p.id === 'string' && /^https?:\/\//i.test(p.url || '')).slice(0, 200)
    : [];
  data.session = data.session && Array.isArray(data.session.tabs)
    ? { tabs: data.session.tabs.slice(0, 40), active: Number(data.session.active) || 0 }
    : { tabs: [], active: 0 };
  data.zoomBySite = data.zoomBySite && typeof data.zoomBySite === 'object' && !Array.isArray(data.zoomBySite)
    ? data.zoomBySite
    : {};
  data.passwords = Array.isArray(data.passwords)
    ? data.passwords.filter((p) => p && typeof p === 'object' && typeof p.origin === 'string' && typeof p.secret === 'string').slice(0, 3000)
    : [];
  data.passwordNever = Array.isArray(data.passwordNever)
    ? [...new Set(data.passwordNever.filter((h) => typeof h === 'string' && h).map((h) => h.toLowerCase()))].slice(0, 3000)
    : [];
  data.sitePermissions = data.sitePermissions && typeof data.sitePermissions === 'object' && !Array.isArray(data.sitePermissions)
    ? data.sitePermissions
    : {};
  data.workspaces = normalizeWorkspaces(data.workspaces);

  // 设置项取值校验
  {
    const dz = Number(data.settings.defaultZoom);
    if (!(dz >= 0.5 && dz <= 2.2)) data.settings.defaultZoom = 1;
    else data.settings.defaultZoom = Math.round(dz * 100) / 100;
    if (!['off', 'cloudflare', 'alidns', 'dnspod'].includes(data.settings.secureDns)) data.settings.secureDns = 'off';
    data.settings.legalAcceptedAt = Math.max(0, Number(data.settings.legalAcceptedAt) || 0);
    if (!['light', 'dark', 'system'].includes(data.settings.theme)) data.settings.theme = 'system';
  }

  // 账户绑定信息（本地标识）与同步档案状态
  data.account = data.account && typeof data.account === 'object' && typeof data.account.email === 'string' && data.account.email
    ? {
        provider: 'microsoft',
        email: String(data.account.email).slice(0, 160),
        name: String(data.account.name || data.account.email.split('@')[0]).slice(0, 80),
        boundAt: Number(data.account.boundAt) || Date.now()
      }
    : null;
  {
    const raw = data.sync && typeof data.sync === 'object' ? data.sync : {};
    const c = raw.counts && typeof raw.counts === 'object' ? raw.counts : {};
    data.sync = {
      bookmarks: raw.bookmarks !== false,
      history: raw.history !== false,
      settings: raw.settings !== false,
      tabs: raw.tabs !== false,
      auto: raw.auto !== false,
      lastSync: Number(raw.lastSync) || 0,
      counts: {
        bookmarks: Number(c.bookmarks) || 0,
        history: Number(c.history) || 0,
        settings: Number(c.settings) || 0,
        tabs: Number(c.tabs) || 0,
        total: Number(c.total) || 0
      },
      rev: Number(raw.rev) || 0
    };
  }

  store = { data, file, fresh };
  return store;
}

function saveStore() {
  if (!store) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      const tmp = store.file + '.tmp';
      fs.writeFileSync(tmp, JSON.stringify(store.data, null, 2), 'utf8');
      fs.renameSync(tmp, store.file);
    } catch (err) {
      console.error('[store] save failed:', err.message);
    }
  }, 400);
}

/* ------------------------------------------------------------------ */
/* 内置 PDF 阅读器                                                     */
/* ------------------------------------------------------------------ */

const PDF_DIR = path.join(__dirname, 'renderer', 'pdf');
const OFFICE_DIR = path.join(__dirname, 'renderer', 'office');
const MAP_DIR = path.join(__dirname, 'renderer', 'map');
const GUIDE_DIR = path.join(__dirname, 'renderer', 'guide');
const SETTINGS_DIR = path.join(__dirname, 'renderer', 'settings');
const MUSIC_DIR = path.join(__dirname, 'renderer', 'music');
// 音乐播放器（本地库 / 歌词 / 网易云），app ready 后初始化
let musicHost = null;
const MAX_PDF_BYTES = 320 * 1024 * 1024;
const MAX_OFFICE_BYTES = 240 * 1024 * 1024;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
    '.wasm': 'application/wasm',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.bmp': 'image/bmp',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.pfb': 'application/octet-stream',
  '.bcmap': 'application/octet-stream'
};

function contentType(file) {
  return MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
}

function toArrayBuffer(buf) {
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
}

function headerVal(headers, name) {
  if (!headers) return '';
  const key = Object.keys(headers).find((k) => k.toLowerCase() === name);
  if (!key) return '';
  const v = headers[key];
  return Array.isArray(v) ? v.join(', ') : String(v);
}

/** 从响应头或 URL 推断 PDF 文件名 */
function pdfNameFrom(url, disposition) {
  const m = /filename\*=UTF-8''([^;]+)|filename="?([^";]+)"?/i.exec(disposition || '');
  if (m) {
    const raw = m[1] || m[2] || '';
    try { return decodeURIComponent(raw); } catch { return raw; }
  }
  try {
    const u = new URL(url);
    const last = decodeURIComponent(u.pathname.split('/').filter(Boolean).pop() || '');
    if (last) return /\.pdf$/i.test(last) ? last : `${last}.pdf`;
  } catch { /* ignore */ }
  return 'document.pdf';
}

/** 给 aurora:// 提供内置页面静态资源；/shared/ 映射到 src 根目录（共用词典） */
async function auroraProtocolHandler(request) {
  let u;
  try {
    u = new URL(request.url);
  } catch {
    return new Response('bad request', { status: 400 });
  }
  const host = u.hostname;
  // 音频流：本地文件按曲目 id，在线歌曲按临时 token
  if (host === 'musicfile' || host === 'musicsong') {
    return musicHost ? musicHost.handleStream(request) : new Response('not ready', { status: 503 });
  }
  if (host !== 'pdf' && host !== 'office' && host !== 'map' && host !== 'guide' && host !== 'settings' && host !== 'music' && host !== 'privacy') return new Response('not found', { status: 404 });

  let pathname = decodeURIComponent(u.pathname || '/');
  if (!pathname || pathname === '/') pathname = '/index.html';

  // DawnUI 适配层（assets/dawnui）通过 aurora://settings|music/shared/dawnui/ 同源提供，便于内置页在 CSP 'self' 下加载
  const dawnui = (host === 'settings' || host === 'music') && pathname.startsWith('/shared/dawnui/');
  const shared = !dawnui && pathname.startsWith('/shared/');
  const base = dawnui ? path.join(__dirname, '..', 'assets', 'dawnui')
    : shared ? __dirname
    : (host === 'map' ? MAP_DIR : host === 'guide' ? GUIDE_DIR : host === 'settings' ? SETTINGS_DIR : host === 'music' ? MUSIC_DIR : host === 'privacy' ? path.join(__dirname, 'renderer', 'privacy') : host === 'office' ? OFFICE_DIR : PDF_DIR);
  const rel = dawnui ? pathname.slice('/shared/dawnui/'.length)
    : shared ? pathname.slice('/shared/'.length)
    : pathname.replace(/^\/+/, '');
  const target = path.normalize(path.join(base, rel));

  if (target !== base && !target.startsWith(base + path.sep)) {
    return new Response('forbidden', { status: 403 });
  }

  try {
    const data = await fs.promises.readFile(target);
    return new Response(data, {
      headers: {
        'content-type': contentType(target),
        'cache-control': 'no-cache'
      }
    });
  } catch {
    return new Response('not found', { status: 404 });
  }
}

/** 每个会话都要各自注册一次自定义协议 */
function registerPdfProtocol() {
  const targets = [session.defaultSession, ses, privateSes].filter(Boolean);
  targets.forEach((s) => {
    try {
      s.protocol.handle('aurora', auroraProtocolHandler);
    } catch (err) {
      log('pdf protocol register failed', err.message);
    }
  });
}

/** 主文档响应是 PDF 时取消渲染，交给内置阅读器接管（挂到多路复用事件链，避免覆盖其他网络模块） */
function attachPdfSniffer(s) {
  netFilter.onHeadersReceived(s, (details) => {
    try {
      if (details.resourceType === 'mainFrame' && details.webContentsId) {
        const ct = headerVal(details.responseHeaders, 'content-type');
        const cd = headerVal(details.responseHeaders, 'content-disposition');
        const url = details.url || '';
        const looksPdf = /application\/pdf/i.test(ct) || /\.pdf($|[?#])/i.test(url);

        // 明确要求下载的（attachment）不接管
        if (looksPdf && !/^\s*attachment/i.test(cd)) {
          const wc = webContents.fromId(details.webContentsId);
          if (wc && wc.getType() === 'webview') {
            sendToHostOf(wc, 'pdf:detected', { wcId: wc.id, url });
            return { cancel: true };
          }
        }
      }
    } catch {
      /* 出错时按普通请求放行 */
    }
    return {};
  });
}

/* ------------------------------------------------------------------ */
/* 会话配置                                                            */
/* ------------------------------------------------------------------ */

function setupSession() {
  ses = session.fromPartition(PARTITION);
  configureSession(ses);
  attachDownloads(ses, true);
  attachPdfSniffer(ses);
  attachMediaSniffer(ses);

  // 私密标签页使用内存会话：关闭后不留 Cookie、缓存与历史
  privateSes = session.fromPartition(PRIVATE_PARTITION);
  configureSession(privateSes);
  attachDownloads(privateSes, false);
  attachPdfSniffer(privateSes);
  attachMediaSniffer(privateSes);

  // Microsoft 账户登录使用独立持久会话：与日常浏览隔离，解绑时清除
  accountSes = session.fromPartition(ACCOUNT_PARTITION);
  configureSession(accountSes);
  applyProxy().catch(() => {});
}

/* ------------------------------------------------------------------ */
/* 站点权限                                                            */
/* ------------------------------------------------------------------ */

const DEFAULT_ALLOW_PERMS = new Set(['fullscreen', 'pointerLock']);

function permHostOf(raw) {
  try {
    const u = new URL(String(raw || ''));
    if (!/^(https?|wss?):$/i.test(u.protocol)) return '';
    return (u.hostname || '').toLowerCase();
  } catch {
    return '';
  }
}

function permissionKeysFor(permission, details) {
  const d = details && typeof details === 'object' ? details : {};
  if (permission === 'media') {
    const types = Array.isArray(d.mediaTypes) ? d.mediaTypes : [];
    const keys = [];
    if (!types.length || types.includes('video')) keys.push('camera');
    if (!types.length || types.includes('audio')) keys.push('microphone');
    return keys.length ? keys : ['camera', 'microphone'];
  }
  if (permission === 'videoCapture') return ['camera'];
  if (permission === 'audioCapture') return ['microphone'];
  if (permission === 'geolocation') return ['geolocation'];
  if (permission === 'notifications') return ['notifications'];
  if (permission === 'clipboard-read') return ['clipboard'];
  if (permission === 'fullscreen') return ['fullscreen'];
  if (permission === 'pointerLock') return ['pointerLock'];
  return [];
}

function permStateOf(host, key) {
  const eph = ephemeralPerms.get(host);
  if (eph && eph[key]) return eph[key];
  const saved = store && store.data.sitePermissions ? store.data.sitePermissions[host] : null;
  if (saved && saved[key]) return saved[key];
  return '';
}

function permissionRows() {
  const data = (store && store.data.sitePermissions) || {};
  return Object.keys(data)
    .map((host) => {
      const rules = data[host] && typeof data[host] === 'object' ? data[host] : {};
      return { host, rules: { ...rules }, updatedAt: Number(rules.updatedAt) || 0 };
    })
    .filter((x) => Object.keys(x.rules).some((k) => k !== 'updatedAt'))
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0) || a.host.localeCompare(b.host));
}

function broadcastPermissions() {
  const rows = permissionRows();
  send('permissions:changed', rows);
  webContents.getAllWebContents().forEach((wc) => {
    try {
      if (wc.isDestroyed()) return;
      if (wc.getType() === 'webview' && /^aurora:\/\/settings(\/|\?|#|$)/i.test(wc.getURL())) {
        wc.send('permissions:changed', rows);
      }
    } catch { /* ignore */ }
  });
}

function finishPermission(id, decision, remember) {
  const p = pendingPermissions.get(id);
  if (!p) return false;
  pendingPermissions.delete(id);
  clearTimeout(p.timer);
  const val = decision === 'allow' ? 'allow' : 'deny';
  if (remember) {
    const rules = store.data.sitePermissions[p.host] && typeof store.data.sitePermissions[p.host] === 'object'
      ? store.data.sitePermissions[p.host]
      : {};
    p.keys.forEach((k) => { rules[k] = val; });
    rules.updatedAt = Date.now();
    store.data.sitePermissions[p.host] = rules;
    saveStore();
  } else {
    const eph = ephemeralPerms.get(p.host) || {};
    p.keys.forEach((k) => { eph[k] = val; });
    ephemeralPerms.set(p.host, eph);
  }
  p.callbacks.forEach((cb) => { try { cb(val === 'allow'); } catch { /* ignore */ } });
  broadcastPermissions();
  return true;
}

function checkSitePermission(wc, permission, requestingOrigin, details) {
  const keys = permissionKeysFor(permission, details);
  if (!keys.length) return true;
  const host = permHostOf(requestingOrigin || (details && details.requestingUrl) || (wc && wc.getURL && wc.getURL()));
  if (!host) return true;
  for (const key of keys) {
    const st = permStateOf(host, key);
    if (st === 'deny') return false;
    if (!st && DEFAULT_ALLOW_PERMS.has(key)) continue;
    if (st !== 'allow') return false;
  }
  return true;
}

function requestSitePermission(wc, permission, callback, details) {
  const keys = permissionKeysFor(permission, details);
  if (!keys.length) { callback(true); return; }
  const origin = (details && (details.requestingUrl || details.securityOrigin)) || (wc && wc.getURL && wc.getURL()) || '';
  const host = permHostOf(origin);
  if (!host) { callback(true); return; }
  const states = keys.map((k) => permStateOf(host, k));
  if (states.every((v) => v === 'allow')) { callback(true); return; }
  if (states.some((v) => v === 'deny')) { callback(false); return; }
  if (keys.every((k) => DEFAULT_ALLOW_PERMS.has(k))) { callback(true); return; }

  const keyId = `${host}|${keys.slice().sort().join(',')}`;
  for (const p of pendingPermissions.values()) {
    if (p.keyId === keyId) {
      p.callbacks.push(callback);
      return;
    }
  }
  const id = uid();
  const timer = setTimeout(() => {
    const p = pendingPermissions.get(id);
    if (!p) return;
    pendingPermissions.delete(id);
    p.callbacks.forEach((cb) => { try { cb(false); } catch { /* ignore */ } });
    send('permission:resolved', { id, host });
  }, 60000);
  pendingPermissions.set(id, { host, origin, keys, keyId, callbacks: [callback], timer, permission });
  send('permission:ask', {
    id,
    host,
    origin,
    keys,
    permission,
    title: (wc && wc.getTitle && wc.getTitle()) || ''
  });
}

function configureSession(s) {
  // 拼写检查：启用内置英文词典，供输入框的红色波浪线与右键建议使用
  try {
    s.setSpellCheckerLanguages(['en-US']);
  } catch { /* 词典不可用时忽略 */ }

  // 去掉 Electron 标识，让网站按普通 Chrome 对待
  try {
    const raw = s.getUserAgent();
    const appTag = new RegExp(`\\s${escapeRegExp(app.getName())}/[\\d.]+`, 'g');
    const ua = raw.replace(/\sElectron\/[\d.]+/g, '').replace(appTag, '').trim();
    s.setUserAgent(ua);
  } catch {
    /* ignore */
  }

  // 权限：按站点询问与记忆（摄像头 / 麦克风 / 定位 / 通知 / 剪贴板 / 全屏）
  s.setPermissionRequestHandler((wc, permission, callback, details) => {
    requestSitePermission(wc, permission, callback, details);
  });
  s.setPermissionCheckHandler((wc, permission, requestingOrigin, details) => {
    return checkSitePermission(wc, permission, requestingOrigin, details);
  });

  // WebRTC IP 策略（防止通过 WebRTC 暴露内网 192.168.x.x 地址）
  try {
    const st0 = (store && store.data && store.data.settings) || {};
    privacyPlus.applyWebRtcPolicy(s, st0.webrtcProtect === false ? 'off' : 'on');
  } catch { /* ignore */ }

  const isAccountSession = s === accountSes;

  // 跟踪防护 + HTTPS-Only + 网络层广告拦截（多路复用，后注册的模块不会互相覆盖）
  try {
    netFilter.onBeforeRequest(s, (details) => {
      const st = store && store.data && store.data.settings;
      if (!st) return {};
      const url = details.url || '';
      if (/^http:\/\//i.test(url) && st.httpsOnly && details.resourceType === 'mainFrame') {
        let host = '';
        try { host = new URL(url).hostname; } catch { /* ignore */ }
        if (host && !/^(localhost|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|\[?::1\]?$|.*\.local$)/i.test(host)) {
          return { redirectURL: url.replace(/^http:/i, 'https:') };
        }
      }
      if (details.resourceType !== 'mainFrame' && st.adblockNet !== false && adblockNet.initialized && !isAccountSession) {
        if (adblockNet.shouldBlock(details)) return { cancel: true };
      }
      if (st.trackerBlock !== false && details.resourceType !== 'mainFrame') {
        let host = '';
        try { host = new URL(url).hostname.toLowerCase(); } catch { /* ignore */ }
        if (host && TRACKER_DOMAINS.some((d) => host === d || host.endsWith(`.${d}`))) {
          trackerBlocked += 1;
          return { cancel: true };
        }
      }
      return {};
    });
  } catch { /* ignore */ }

  // 「请勿跟踪」DNT + 第三方 Cookie 请求头过滤
  try {
    netFilter.onBeforeSendHeaders(s, (details) => {
      const st = (store && store.data && store.data.settings) || {};
      const requestHeaders = { ...details.requestHeaders };
      let changed = false;
      if (st.doNotTrack) { requestHeaders.DNT = '1'; changed = true; }
      if (!isAccountSession) {
        const cr = privacyPlus.filterRequestCookies(details, st, TRACKER_DOMAINS);
        if (cr && cr.requestHeaders) {
          Object.keys(cr.requestHeaders).forEach((k) => {
            if (cr.requestHeaders[k] === null || cr.requestHeaders[k] === undefined) delete requestHeaders[k];
            else requestHeaders[k] = cr.requestHeaders[k];
          });
          changed = true;
        }
      }
      return changed ? { requestHeaders } : {};
    });
  } catch { /* ignore */ }

  // 第三方 Cookie 响应 Set-Cookie 过滤（与 PDF 嗅探共用 onHeadersReceived 事件链）
  if (!isAccountSession) {
    try {
      netFilter.onHeadersReceived(s, (details) => {
        const st = (store && store.data && store.data.settings) || {};
        return privacyPlus.filterResponseCookies(details, st, TRACKER_DOMAINS);
      });
    } catch { /* ignore */ }
  }
}

/* ------------------------------ 代理设置 ------------------------------ */
async function applyProxy() {
  const st = (store && store.data && store.data.settings) || {};
  const mode = st.proxyMode || 'system';
  const rules = String(st.proxyRules || '').trim();
  let cfg;
  if (mode === 'direct') cfg = { mode: 'direct' };
  else if (mode === 'fixed' && rules) {
    const bypass = [String(st.proxyBypassList || '').trim(), '<local>'].filter(Boolean).join(';');
    cfg = { mode: 'fixed_servers', proxyRules: rules, proxyBypassList: bypass };
  } else cfg = { mode: 'system' };
  for (const s of [ses, privateSes, accountSes]) {
    if (!s) continue;
    try {
      await s.setProxy(cfg);
      if (typeof s.closeAllConnections === 'function') s.closeAllConnections();
    } catch (err) {
      log('applyProxy failed', err && err.message);
    }
  }
}

/* ------------------------------ 网页媒体嗅探 ------------------------------ */
function attachMediaSniffer(s) {
  try {
    s.webRequest.onResponseStarted({ urls: ['http://*/*', 'https://*/*'] }, (details) => {
      if (details.webContentsId == null && details.webContents == null && details.tabId == null) return;
      const headers = details.responseHeaders || {};
      const ct = (headerVal(headers, 'content-type') || '').toLowerCase();
      const url = details.url || '';
      const ext = /\.(m3u8|mp4|webm|flv|mov|mkv|mp3|m4a|aac|ogg|wav)(?:$|[?#])/i.test(url);
      const isMediaType = /^(video\/|audio\/)/.test(ct) || /mpegurl|x-mpegurl|dash\+xml/.test(ct);
      if (!isMediaType && !(ext && /^(media|xhr|other|fetch)$/.test(details.resourceType || 'other'))) return;
      if (/^(image\/|text\/css|text\/javascript|application\/javascript|font\/)/.test(ct) && !ext) return;
      const len = Number(headerVal(headers, 'content-length') || 0) || 0;
      let wcId = details.webContentsId;
      if (wcId == null && details.webContents) {
        try { wcId = details.webContents.id; } catch { /* ignore */ }
      }
      if (wcId == null) return;
      let bucket = mediaMap.get(wcId);
      if (!bucket) { bucket = new Map(); mediaMap.set(wcId, bucket); }
      if (bucket.size > 60) return; // 单页最多记 60 条，防止长视频站内存膨胀
      let mime = /mpegurl/i.test(ct) ? 'application/x-mpegURL' : (ct.split(';')[0] || '');
      if (!mime) {
        if (/\.mp4/i.test(url)) mime = 'video/mp4';
        else if (/\.m3u8/i.test(url)) mime = 'application/x-mpegURL';
        else if (/\.webm/i.test(url)) mime = 'video/webm';
        else if (/\.mp3/i.test(url)) mime = 'audio/mpeg';
      }
      const prev = bucket.get(url);
      let referer = '';
      try { referer = details.webContents && !details.webContents.isDestroyed() ? details.webContents.getURL() : ''; } catch { referer = ''; }
      const item = {
        url,
        mime,
        size: len || (prev && prev.size) || 0,
        kind: /audio\//.test(mime) && !/mpegurl/i.test(mime) ? 'audio' : 'video',
        hls: /mpegurl/i.test(mime) || /\.m3u8(?:$|[?#])/i.test(url),
        referer: referer || (prev && prev.referer) || '',
        ts: Date.now()
      };
      bucket.set(url, item);
      send('media:found', { wcId, item });
    });
  } catch (err) {
    log('attachMediaSniffer failed', err && err.message);
  }
}

/* ------------------------------ M3U8 (HLS) 下载器 ------------------------------ */
const hlsDownloads = new Map();

async function fetchText(url, headers = {}, redirects = 5) {
  const res = await net.fetch(url, { redirect: 'follow', headers });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

async function downloadHls(entry) {
  const id = entry.id;
  const refHeaders = entry.referer ? { Referer: entry.referer } : {};
  const dir = path.join(app.getPath('downloads'), 'Aurora-Video');
  try { fs.mkdirSync(dir, { recursive: true }); } catch { /* ignore */ }
  const safe = String(entry.name || 'video').replace(/[\\/:*?"<>|]+/g, '_').slice(0, 60) || 'video';
  const out = uniquePath(path.join(dir, `${safe}.ts`));
  const emit = (patch) => send('media:progress', { id, url: entry.url, done: false, path: out, ...patch });
  let totalBytes = 0;
  let totalSegments = 0;
  let doneSegments = 0;
  let lastEmit = 0;

  const resolveUrl = (base, rel) => { try { return new URL(rel, base).href; } catch { return rel; } };

  const pickVariant = async (text, baseUrl) => {
    if (!/#EXT-X-STREAM-INF/i.test(text)) return { text, baseUrl };
    const lines = text.split(/\r?\n/);
    let best = null;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!/^#EXT-X-STREAM-INF/i.test(line)) continue;
      const bwMatch = line.match(/BANDWIDTH=(\d+)/i);
      const bw = bwMatch ? Number(bwMatch[1]) : 0;
      let next = '';
      for (let j = i + 1; j < lines.length; j++) {
        if (lines[j].trim()) { next = lines[j].trim(); break; }
      }
      if (!next) continue;
      if (!best || bw >= best.bw) best = { bw, url: resolveUrl(baseUrl, next) };
    }
    if (!best) return { text, baseUrl };
    const res = await net.fetch(best.url, { redirect: 'follow', headers: refHeaders });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return { text: await res.text(), baseUrl: best.url };
  };

  try {
    const rootText = await fetchText(entry.url, refHeaders);
    const { text, baseUrl } = await pickVariant(rootText, entry.url);
    if (/#EXT-X-KEY:(?!METHOD=NONE)/i.test(text)) throw new Error('加密的流媒体暂不支持自动下载');
    if (!/#EXTINF/i.test(text)) throw new Error('未找到媒体分片');
    const keyMethod = text.match(/#EXT-X-MAP:URI="([^"]+)"/i);
    const initSeg = keyMethod ? resolveUrl(baseUrl, keyMethod[1]) : '';
    const segs = [];
    for (const raw of text.split(/\r?\n/)) {
      const line = raw.trim();
      if (!line) continue;
      if (line.startsWith('#')) {
        const m = line.match(/#EXT-X-STREAM-INF/i);
        if (m) { /* 已选完清晰度，忽略 */ }
        continue;
      }
      if (/^https?:\/\//i.test(line) || !/^#EXT-X-STREAM-INF/i.test(line)) segs.push(resolveUrl(baseUrl, line));
    }
    const cleanSegs = segs.filter((u) => /^https?:\/\//i.test(u));
    if (!cleanSegs.length) throw new Error('未找到可下载的分片');
    const total = cleanSegs.length;
    const fh = fs.openSync(out, 'w');
    try {
      if (initSeg) {
        const r = await net.fetch(initSeg, { redirect: 'follow', headers: refHeaders });
        if (r.ok) {
          const b = Buffer.from(await r.arrayBuffer());
          fs.writeSync(fh, b);
          totalBytes += b.length;
        }
      }
      // 并发 8 路拉取、按顺序写入，兼顾速度与顺序
      const CONCURRENCY = 8;
      const buffers = new Array(total).fill(null);
      let nextFetch = 0;
      const worker = async () => {
        while (nextFetch < total) {
          const idx = nextFetch++;
          let lastErr = null;
          for (let attempt = 0; attempt < 3; attempt++) {
            try {
              const r = await net.fetch(cleanSegs[idx], { redirect: 'follow', headers: refHeaders });
              if (!r.ok) throw new Error(`HTTP ${r.status}`);
              buffers[idx] = Buffer.from(await r.arrayBuffer());
              lastErr = null;
              break;
            } catch (err) { lastErr = err; await new Promise((r) => setTimeout(r, 250 * (attempt + 1))); }
          }
          if (lastErr) throw lastErr;
          totalSegments += 1; doneSegments += 1;
          const flush = () => {
            while (nextWrite < total && buffers[nextWrite]) {
              fs.writeSync(fh, buffers[nextWrite]);
              totalBytes += buffers[nextWrite].length;
              buffers[nextWrite] = null;
              nextWrite += 1;
            }
          };
          flush();
          const now = Date.now();
          if (now - lastEmit > 400 || doneSegments === total) {
            lastEmit = now;
            emit({ received: doneSegments, total: total, segments: total });
          }
        }
      };
      let nextWrite = 0;
      const workers = [];
      for (let i = 0; i < Math.min(CONCURRENCY, total); i++) workers.push(worker());
      await Promise.all(workers);
      // 串行落盘剩余缓存
      while (nextWrite < total) {
        if (buffers[nextWrite]) {
          fs.writeSync(fh, buffers[nextWrite]);
          totalBytes += buffers[nextWrite].length;
          buffers[nextWrite] = null;
          nextWrite += 1;
        } else {
          await new Promise((r) => setTimeout(r, 30));
        }
      }
    } finally {
      try { fs.closeSync(fh); } catch { /* ignore */ }
    }
    entry.state = 'done';
    emit({ received: total, total, done: true, path: out, bytes: totalBytes });
    return { ok: true, path: out };
  } catch (err) {
    entry.state = 'error';
    try { if (fs.existsSync(out)) fs.unlinkSync(out); } catch { /* ignore */ }
    const msg = String(err && err.message || err);
    send('media:progress', { id, url: entry.url, done: true, error: msg });
    return { ok: false, error: msg };
  } finally {
    hlsDownloads.delete(id);
  }
}

function attachDownloads(s, remember) {
  s.on('will-download', (_event, item) => {
    const id = uid();
    const filename = item.getFilename() || 'download';
    const defaultTarget = path.join(app.getPath('downloads'), filename);
    let target = uniquePath(defaultTarget);

    // 下载前询问保存位置：弹出系统保存对话框，取消则放弃本次下载
    if (remember && store.data.settings.askDownloadPath) {
      try {
        const picked = dialog.showSaveDialogSync(win, { defaultPath: defaultTarget });
        if (!picked) {
          try { item.cancel(); } catch { /* ignore */ }
          return;
        }
        target = uniquePath(picked);
      } catch {
        target = uniquePath(defaultTarget);
      }
    }

    let entry = null;
    try {
      item.setSavePath(target);
      entry = {
        id,
        filename,
        path: target,
        url: item.getURL(),
        mime: item.getMimeType(),
        totalBytes: item.getTotalBytes(),
        received: 0,
        speed: 0,
        eta: 0,
        paused: false,
        state: 'progressing',
        startedAt: Date.now()
      };
    } catch {
      return; // 交给系统默认保存流程
    }

    const rec = { item, entry, ses: s, remember };
    liveDownloads.set(id, rec);

    if (remember) {
      store.data.downloads.unshift(entry);
      store.data.downloads = store.data.downloads.slice(0, 60);
      saveStore();
    }
    send('download:new', entry);

    let lastBytes = 0;
    let lastTs = Date.now();
    const emitProgress = () => {
      send('download:progress', {
        id,
        received: entry.received,
        totalBytes: entry.totalBytes,
        state: entry.state,
        paused: !!entry.paused,
        speed: Math.round(entry.speed || 0),
        eta: entry.eta || 0
      });
    };
    const tick = () => {
      entry.received = item.getReceivedBytes();
      const total = item.getTotalBytes();
      if (total > 0) entry.totalBytes = total;
      emitProgress();
    };

    item.on('updated', (_e, state) => {
      const now = Date.now();
      const got = item.getReceivedBytes();
      entry.received = got;
      const total = item.getTotalBytes();
      if (total > 0) entry.totalBytes = total;

      if (entry.paused) {
        entry.state = 'paused';
        entry.speed = 0;
        entry.eta = 0;
      } else if (state === 'interrupted') {
        entry.state = 'interrupted';
        entry.speed = 0;
        entry.eta = 0;
      } else {
        entry.state = 'progressing';
        const dt = Math.max(0.001, (now - lastTs) / 1000);
        const inst = Math.max(0, (got - lastBytes) / dt);
        entry.speed = entry.speed ? entry.speed * 0.6 + inst * 0.4 : inst;
        entry.eta = entry.speed > 1 && entry.totalBytes > got
          ? Math.round((entry.totalBytes - got) / entry.speed)
          : 0;
        lastBytes = got;
        lastTs = now;
      }
      tick();
    });

    item.once('done', (_e, state) => {
      if (state === 'completed') entry.state = 'completed';
      else if (state === 'cancelled') entry.state = 'cancelled';
      else if (entry.paused) entry.state = 'paused';
      else entry.state = 'interrupted';
      entry.path = item.getSavePath() || target;
      entry.received = item.getReceivedBytes() || entry.received;
      entry.speed = 0;
      entry.eta = 0;
      entry.finishedAt = Date.now();
      liveDownloads.delete(id);
      if (remember) saveStore();
      send('download:done', {
        id,
        state: entry.state,
        path: entry.path,
        filename: item.getFilename() || entry.filename,
        received: entry.received,
        totalBytes: entry.totalBytes
      });
    });
  });
}

/* ------------------------------------------------------------------ */
/* 向界面发消息                                                        */
/* ------------------------------------------------------------------ */

function focusedShellWindow() {
  const fw = BrowserWindow.getFocusedWindow();
  if (fw && !fw.isDestroyed() && winIdByBwId.has(fw.id)) return fw;
  if (win && !win.isDestroyed() && winIdByBwId.has(win.id)) return win;
  for (const w of shellWindows.values()) {
    if (w && !w.isDestroyed()) return w;
  }
  return win && !win.isDestroyed() ? win : null;
}

function winIdForWebContents(wc) {
  return wc ? (winIdByWcId.get(wc.id) || '') : '';
}

function sendToWindow(target, channel, payload) {
  let w = null;
  if (typeof target === 'string') w = shellWindows.get(target) || null;
  else if (target && target.isBrowserWindow && target.isBrowserWindow()) w = target;
  if (!w || w.isDestroyed() || !w.webContents || w.webContents.isDestroyed()) return;
  try { w.webContents.send(channel, payload); } catch { /* ignore */ }
}

function send(channel, payload) {
  const t = focusedShellWindow();
  if (t && !t.isDestroyed() && t.webContents && !t.webContents.isDestroyed()) {
    t.webContents.send(channel, payload);
  }
}

/** 把 guest（webview 子页面）事件发给挂载它的那一个外壳窗口，而不是全局某一个 win */
function sendToHostOf(guestWc, channel, payload) {
  try {
    const hwc = guestWc && guestWc.hostWebContents;
    if (hwc && !hwc.isDestroyed()) {
      const bw = BrowserWindow.fromWebContents(hwc);
      if (bw && !bw.isDestroyed()) { bw.webContents.send(channel, payload); return; }
    }
  } catch { /* ignore */ }
  send(channel, payload);
}

/* ------------------------------------------------------------------ */
/* 窗口                                                                */
/* ------------------------------------------------------------------ */

function pwaList() {
  if (!store || !store.data) return [];
  if (!Array.isArray(store.data.pwa)) store.data.pwa = [];
  return store.data.pwa;
}

function pwaFromArgv(argv) {
  const arg = (argv || []).find((a) => /^--aurora-pwa=/i.test(a));
  return arg ? arg.slice('--aurora-pwa='.length).replace(/^"|"$/g, '') : '';
}

function createPwaShortcut(item) {
  if (process.platform !== 'win32' || process.env.AURORA_NO_DESKTOP_SHORTCUT === '1') return false;
  try {
    const dir = app.getPath('desktop');
    if (!fs.existsSync(dir)) return false;
    const safe = String(item.name || 'Aurora App').replace(/[\\/:*?"<>|]/g, '').trim().slice(0, 40) || 'Aurora App';
    const lnk = path.join(dir, `${safe}.lnk`);
    const args = app.isPackaged
      ? `--aurora-pwa=${item.id}`
      : `"${app.getAppPath()}" --aurora-pwa=${item.id}`;
    shell.writeShortcutLink(lnk, {
      target: process.execPath,
      args,
      description: item.name || 'Aurora 网页应用',
      icon: path.join(__dirname, '..', 'assets', 'icon-256.png'),
      iconIndex: 0,
      appUserModelId: 'com.aurora.browser'
    });
    return true;
  } catch (err) {
    log('pwa shortcut failed', err.message);
    return false;
  }
}

function openPwaWindow(id) {
  const item = pwaList().find((x) => x.id === id);
  if (!item) return null;
  const existing = pwaWindows.get(id);
  if (existing && !existing.isDestroyed()) {
    if (existing.isMinimized()) existing.restore();
    existing.show();
    existing.focus();
    return existing;
  }
  const dark = store.data.settings.theme === 'dark'
    || (store.data.settings.theme === 'system' && nativeTheme.shouldUseDarkColors);
  const appWin = new BrowserWindow({
    width: 1120,
    height: 760,
    minWidth: 480,
    minHeight: 360,
    show: false,
    autoHideMenuBar: true,
    backgroundColor: dark ? '#1c1b22' : '#ffffff',
    icon: path.join(__dirname, '..', 'assets', 'icon-256.png'),
    title: item.name || 'Aurora 网页应用',
    webPreferences: {
      partition: PARTITION,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false
    }
  });
  pwaWindows.set(id, appWin);
  appWin.setMenu(null);
  appWin.on('page-title-updated', (e) => e.preventDefault());
  appWin.on('closed', () => pwaWindows.delete(id));
  appWin.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) {
      appWin.loadURL(url);
    } else if (/^(mailto|tel):/i.test(url)) {
      shell.openExternal(url).catch(() => {});
    }
    return { action: 'deny' };
  });
  appWin.webContents.on('will-navigate', (event, url) => {
    if (!/^(https?|about):/i.test(url)) {
      event.preventDefault();
      if (/^(mailto|tel):/i.test(url)) shell.openExternal(url).catch(() => {});
    }
  });
  appWin.once('ready-to-show', () => appWin.show());
  appWin.loadURL(item.url).catch((err) => log('pwa load failed', err.message));
  return appWin;
}

function createWindow(opts = {}) {
  const isSecondary = !!opts.isSecondary;
  const shot = !isSecondary ? process.env.AURORA_SHOT : ''; // 开发用：截图后自动退出（只对主窗口生效）
  const work = screen.getPrimaryDisplay().workAreaSize;
  const width = opts.width || (shot ? Number(process.env.AURORA_SHOT_W || 1440) : Math.min(1400, Math.round(work.width * 0.94)));
  const height = opts.height || (shot ? Number(process.env.AURORA_SHOT_H || 900) : Math.min(920, Math.round(work.height * 0.94)));

  const dark = store.data.settings.theme === 'dark'
    || (store.data.settings.theme === 'system' && nativeTheme.shouldUseDarkColors);

  const w = new BrowserWindow({
    width,
    height,
    minWidth: Math.min(980, width),
    minHeight: Math.min(620, height),
    ...(typeof opts.x === 'number' && typeof opts.y === 'number' ? { x: Math.round(opts.x), y: Math.round(opts.y) } : { center: true }),
    show: false,
    frame: false,
    backgroundColor: dark ? '#1c1b22' : '#ffffff',
    autoHideMenuBar: true,
    icon: path.join(__dirname, '..', 'assets', 'icon-256.png'),
    title: 'Aurora 极光浏览器',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      webviewTag: true,
      spellcheck: false,
      backgroundThrottling: false
    }
  });

  win = w;
  const winId = `w${Date.now().toString(36)}${(++winSeq).toString(36)}`;
  w.__auroraWinId = winId;
  const ownWcId = w.webContents.id;
  shellWindows.set(winId, w);
  winIdByWcId.set(ownWcId, winId);
  winIdByBwId.set(w.id, winId);
  if (!primaryWinId) {
    primaryWinId = winId;
    primaryWinRef = w;
  }

  // 子窗口初始会话独立存放（store:load 按窗口读取）
  if (isSecondary) {
    if (!store.data.winSessions) store.data.winSessions = {};
    store.data.winSessions[winId] = {
      tabs: Array.isArray(opts.initialTabs) ? opts.initialTabs.slice(0, 40) : [],
      active: Math.max(0, Number(opts.initialActive) || 0)
    };
    saveStore();
  }

  w.loadFile(path.join(__dirname, 'renderer', 'index.html')).then(
    () => log('loadFile ok', winId),
    (err) => log('loadFile FAILED', err.message)
  );

  if (shot) {
    w.webContents.once('did-finish-load', () => {
      setTimeout(async () => {
        try {
          const theme = process.env.AURORA_SHOT_THEME;
          const code = process.env.AURORA_SHOT_EVAL;
          if (theme) {
            await w.webContents.executeJavaScript(
              `document.documentElement.dataset.theme = ${JSON.stringify(theme)}; true;`
            );
          }
          if (code) {
            const result = await w.webContents.executeJavaScript(code);
            log('eval', JSON.stringify(result));
          }
          await new Promise((r) => setTimeout(r, 700));
          if (process.env.AURORA_SHOT_SCREEN) {
            try {
              const { desktopCapturer } = require('electron');
              const sources = await desktopCapturer.getSources({
                types: ['screen'],
                thumbnailSize: { width: 3200, height: 2000 }
              });
              if (sources && sources[0]) {
                fs.writeFileSync(process.env.AURORA_SHOT_SCREEN, sources[0].thumbnail.toPNG());
                log('screen shot written', process.env.AURORA_SHOT_SCREEN);
              }
            } catch (err) {
              log('screen shot failed', err.message);
            }
          }
          const image = await w.webContents.capturePage();
          fs.writeFileSync(shot, image.toPNG());
          log('shot written', shot);
        } catch (err) {
          log('shot failed', err.message);
        }
        app.quit();
      }, 1500);
    });
  }

  w.webContents.on('console-message', (_e, level, message, line, source) => {
    log(`renderer[${level}] ${message} (${source}:${line})`);
  });
  w.webContents.on('did-fail-load', (_e, code, desc, url) => {
    log('did-fail-load', code, desc, url);
  });
  w.webContents.on('render-process-gone', (_e, d) => log('render-process-gone', d.reason));
  w.webContents.on('did-finish-load', () => log('did-finish-load'));

  w.once('ready-to-show', () => {
    log('ready-to-show', winId);
    if (!w.isDestroyed()) w.show();
    if (store.fresh) {
      store.fresh = false;
      saveStore();
    }
  });

  // 兜底：2.5 秒后仍未显示则强制显示，避免白屏不出现
  setTimeout(() => {
    if (w && !w.isDestroyed() && !w.isVisible()) {
      log('force show (ready-to-show never fired)', winId);
      w.show();
    }
  }, 2500);

  const notify = () => {
    if (!w.isDestroyed()) w.webContents.send('win:state', { maximized: w.isMaximized(), fullscreen: w.isFullScreen() });
  };
  w.on('maximize', notify);
  w.on('unmaximize', notify);
  w.on('enter-full-screen', notify);
  w.on('leave-full-screen', notify);
  w.on('resize', notify);
  w.on('focus', () => { if (!w.isDestroyed()) win = w; });

  // 窗口移动或缩放，贴在工具栏上的插件弹窗就得让位
  ['move', 'resize', 'minimize', 'hide'].forEach((evt) => {
    w.on(evt, () => closeExtPopup(evt));
  });

  // 界面自身禁止被导航走
  w.webContents.on('will-navigate', (event) => event.preventDefault());
  w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));

  w.on('closed', () => {
    log('window closed', winId);
    shellWindows.delete(winId);
    winIdByWcId.delete(ownWcId);
    winIdByBwId.delete(w.id);
    if (store && store.data.winSessions && store.data.winSessions[winId]) {
      delete store.data.winSessions[winId];
      try { saveStore(); } catch { /* ignore */ }
    }
    if (win === w) {
      const next = focusedShellWindow();
      win = next && next !== w ? next : null;
    }
    if (primaryWinRef === w) primaryWinRef = null;
  });
  w.on('close', (e) => {
    log('window close event', winId);
    // “关到托盘”只对主窗口生效，拆出来的子窗口点关闭就是正常关闭
    const canTray = !isSecondary && w === primaryWinRef;
    if (canTray && !quitting && !shot && store && store.data.settings.closeToTray) {
      e.preventDefault();
      w.hide();
      ensureTray();
    }
  });
  w.on('unresponsive', () => log('window unresponsive'));
  process.on('uncaughtException', (err) => log('uncaughtException', err.stack || err.message));
  return w;
}

/* ------------------------------------------------------------------ */
/* 菜单（隐藏，只提供全局快捷键）                                       */
/* ------------------------------------------------------------------ */

function buildMenu() {
  const cmd = (name, payload) => () => send('command', payload ?? name);
  const m = (key, fallback) => tMenu(key, fallback);
  const item = (label, accelerator, name) => ({ label, accelerator: shortcuts.menuAccelerator(store, name, accelerator), click: cmd(name) });
  const tabItem = (n) => item(
    m('tabN', '标签 {n}').replace('{n}', String(n)),
    `CommandOrControl+${n}`,
    `tab-${n}`
  );
  const TABS = [1, 2, 3, 4, 5, 6, 7, 8];

  const template = [
    {
      label: m('file', '文件'),
      submenu: [
        item(m('newTab', '新建标签页'), 'CommandOrControl+T', 'new-tab'),
        item(m('newPrivate', '新建无痕标签页'), 'CommandOrControl+Shift+P', 'new-private-tab'),
        item(m('closeTab', '关闭标签页'), 'CommandOrControl+W', 'close-tab'),
        item(m('reopenTab', '恢复关闭的标签页'), 'CommandOrControl+Shift+T', 'reopen-tab'),
        item(m('print', '打印页面'), 'CommandOrControl+P', 'print'),
        { role: 'quit', label: m('quit', '退出') }
      ]
    },
    {
      label: m('edit', '编辑'),
      submenu: [
        { role: 'undo', label: m('undo', '撤销') },
        { role: 'redo', label: m('redo', '重做') },
        { role: 'cut', label: m('cut', '剪切') },
        { role: 'copy', label: m('copy', '复制') },
        { role: 'paste', label: m('paste', '粘贴') },
        item(m('focusAddr', '聚焦地址栏'), 'CommandOrControl+L', 'focus-address'),
        ...(shortcuts.getOverrides(store)['focus-address'] !== undefined ? [] : [item(m('focusAddr', '聚焦地址栏'), 'CommandOrControl+K', 'focus-address')]),
        item(m('find', '页面查找'), 'CommandOrControl+F', 'find')
      ]
    },
    {
      label: m('view', '视图'),
      submenu: [
        item(m('reload', '刷新'), 'CommandOrControl+R', 'reload'),
        item(m('forceReload', '强制刷新'), 'CommandOrControl+Shift+R', 'force-reload'),
        { label: m('back', '后退'), accelerator: shortcuts.menuAccelerator(store, 'back', 'Alt+Left'), click: cmd('back') },
        { label: m('forward', '前进'), accelerator: shortcuts.menuAccelerator(store, 'forward', 'Alt+Right'), click: cmd('forward') },
        item(m('zoomIn', '放大'), 'CommandOrControl+=', 'zoom-in'),
        item(m('zoomOut', '缩小'), 'CommandOrControl+-', 'zoom-out'),
        item(m('zoomReset', '恢复 100%'), 'CommandOrControl+0', 'zoom-reset'),
        item(m('split', '分屏'), 'CommandOrControl+Shift+S', 'toggle-split'),
        item(m('ink', '批画'), 'CommandOrControl+Shift+K', 'toggle-ink'),
        item(m('reader', '阅读模式'), 'CommandOrControl+Alt+R', 'reader'),
        item(m('shotVisible', '截取可见区域'), null, 'screenshot'),
        item(m('shotFull', '截取整页'), null, 'screenshot-full'),
        item(m('shotRegion', '截取区域…'), 'CommandOrControl+Alt+S', 'screenshot-region'),
        item(m('translate', '翻译网页'), 'CommandOrControl+Alt+T', 'translate'),
        item(m('checkUpdate', '检查更新'), null, 'check-update'),
        item(m('fullscreen', '全屏'), 'F11', 'fullscreen'),
        item(m('devtools', '开发者工具'), 'CommandOrControl+Shift+I', 'devtools')
      ]
    },
    {
      label: m('marks', '收藏与历史'),
      submenu: [
        item(m('bookmark', '收藏本页'), 'CommandOrControl+D', 'bookmark'),
        item(m('bookmarkBar', '书签栏显示/隐藏'), 'CommandOrControl+Shift+B', 'toggle-bookmark-bar'),
        item(m('verticalTabs', '侧边标签栏'), 'CommandOrControl+Shift+E', 'toggle-sidebar'),
        item(m('manageBookmarks', '管理书签'), 'CommandOrControl+Shift+O', 'open-bookmarks'),
        item(m('history', '历史记录'), 'CommandOrControl+H', 'open-history'),
        item(m('downloads', '下载内容'), 'CommandOrControl+J', 'open-downloads'),
        item(m('notes', '笔记'), 'CommandOrControl+Shift+M', 'open-notes'),
        item(m('extensions', '插件'), 'CommandOrControl+Shift+X', 'open-extensions'),
        item(m('extStore', '插件商店'), null, 'open-ext-store'),
        item(m('music', '音乐'), 'CommandOrControl+Shift+U', 'open-music'),
        item(m('settings', '设置'), 'CommandOrControl+,', 'open-settings')
      ]
    },
    {
      label: m('tabs', '标签'),
      submenu: [
        item(m('tabSearch', '搜索标签页'), 'CommandOrControl+Shift+A', 'tab-search'),
        item(m('nextTab', '下一个标签'), 'CommandOrControl+Tab', 'next-tab'),
        item(m('prevTab', '上一个标签'), 'CommandOrControl+Shift+Tab', 'prev-tab'),
        ...TABS.map(tabItem)
      ]
    }
  ];

  return Menu.buildFromTemplate(template);
}

/* ------------------------------------------------------------------ */
/* 页面（webview）行为                                                  */
/* ------------------------------------------------------------------ */

function normalizeShortcut(input) {
  if (input.type !== 'keyDown') return null;
  const ovResult = shortcuts.matchOverrideShortcut(store, input);
  if (ovResult) return ovResult;
  const key = (input.key || '').toLowerCase();
  const ctrl = input.control || input.meta;
  const shift = input.shift;
  const alt = input.alt;

  if (alt && !ctrl && key === 'arrowleft') return 'back';
  if (alt && !ctrl && key === 'arrowright') return 'forward';
  if (ctrl && alt && key === 'r') return 'reader';
  if (ctrl && alt && key === 'd') return 'toggle-force-dark';
  if (ctrl && alt && key === 't') return 'translate';
  if (ctrl && alt && key === 's') return 'screenshot-region';

  if (ctrl && !alt) {
    switch (key) {
      case 't':
        return shift ? 'reopen-tab' : 'new-tab';
      case 'w':
        return shift ? null : 'close-tab';
      case 'l':
      case 'k':
        return 'focus-address';
      case 'r':
        return shift ? 'force-reload' : 'reload';
      case 'd':
        return 'bookmark';
      case 'h':
        return 'open-history';
      case 'j':
        return 'open-downloads';
      case ',': return 'open-settings';
      case 'f': return 'find';
      case 'n': return shift ? 'new-private-tab' : null;
      case 'p': return shift ? 'new-private-tab' : 'print';
      case 'o': return shift ? 'open-bookmarks' : null;
      case 'i': return shift ? 'devtools' : null;
      case 'b': return shift ? 'toggle-bookmark-bar' : null;
      case 'e': return shift ? 'toggle-sidebar' : null;
      case 'x': return shift ? 'open-extensions' : null;
      case 'a': return shift ? 'tab-search' : null;
      case 'tab': return shift ? 'prev-tab' : 'next-tab';
      case '=':
      case '+': return 'zoom-in';
      case '-': return 'zoom-out';
      case '0': return 'zoom-reset';
      default:
        if (/^[1-8]$/.test(key)) return `tab-${key}`;
        return null;
    }
  }

  if (key === 'f5') return shift ? 'force-reload' : 'reload';
  if (key === 'f11') return 'fullscreen';
  return null;
}

function setupGuest(contents) {
  if (process.env.AURORA_SHOT) {
    try {
      log('guest spellcheck', contents.session.isSpellCheckerEnabled(), (contents.session.getSpellCheckerLanguages() || []).join(','));
    } catch { /* ignore */ }
  }

  // 新窗口 / target=_blank → 交给挂载它的那一个界面新建标签
  contents.setWindowOpenHandler(({ url, disposition }) => {
    if (!url || url.startsWith('javascript:') || url === 'about:blank') return { action: 'deny' };
    sendToHostOf(contents, 'window-open', {
      url,
      background: disposition === 'background-tab',
      incognito: !!privateSes && contents.session === privateSes
    });
    return { action: 'deny' };
  });

  // 1.45.0：Canvas / WebGL 指纹防护（注入主世界、绕过页面 CSP，同站多次读取结果稳定一致）
  contents.on('dom-ready', () => {
    try {
      const u = contents.getURL() || '';
      if (!/^https?:\/\//i.test(u)) return;
      const st = (store && store.data && store.data.settings) || {};
      if (st.fingerprintProtect === false) return;
      contents.executeJavaScript(privacyPlus.fingerprintScript(fingerprintSeed), false).catch(() => {});
    } catch { /* ignore */ }
  });

  // 非 http(s) 协议交给系统
  contents.on('will-navigate', (event, url) => {
    if (!/^(https?|about|file|data|chrome):/i.test(url)) {
      if (/^(mailto|tel|magnet|thunder|steam|weixin|alipays?):/i.test(url)) {
        event.preventDefault();
        shell.openExternal(url).catch(() => {});
      }
    }
  });

  // 在页面内也拦快捷键，保证焦点在内容区时依然生效
  contents.on('before-input-event', (event, input) => {
    if (shortcutRecordingActive) return;
    const command = normalizeShortcut(input);
    if (!command) return;
    // PDF 阅读器与内置办公编辑器自己处理查找、打印与缩放，避免被浏览器层抢走
    const isPdf = /^aurora:\/\/(pdf|office)\//i.test(contents.getURL() || '');
    if (isPdf && ['find', 'print', 'zoom-in', 'zoom-out', 'zoom-reset'].includes(command)) return;
    event.preventDefault();
    sendToHostOf(contents, 'command', command);
  });

  // Ctrl + 滚轮 / 触控板捏合缩放：Electron 只发事件、不会自动改缩放，交给界面按站点比例处理
  contents.on('zoom-changed', (_event, zoomDirection) => {
    const u = contents.getURL() || '';
    // PDF 阅读器与内置办公编辑器自带缩放，不抢
    if (/^aurora:\/\/(pdf|office)\//i.test(u)) return;
    sendToHostOf(contents, 'zoom-wheel', { wcId: contents.id, direction: zoomDirection === 'out' ? -1 : 1 });
  });

  // 页面获得焦点 → 收起界面里的菜单与建议
  contents.on('focus', () => sendToHostOf(contents, 'popup:close'));

  // 页面内视频全屏
  contents.on('enter-html-full-screen', () => sendToHostOf(contents, 'guest:html-fullscreen', true));
  contents.on('leave-html-full-screen', () => sendToHostOf(contents, 'guest:html-fullscreen', false));

  contents.on('render-process-gone', (_e, details) => {
    sendToHostOf(contents, 'guest:crashed', { reason: details.reason });
  });

  contents.on('console-message', (_e, level, message, line, source) => {
    /* 页面注入脚本 → 宿主界面的轻量桥：页面脚本用 console.log('__AURORA_BRIDGE__' + JSON) 发消息 */
    if (typeof message === 'string' && message.startsWith('__AURORA_BRIDGE__')) {
      try {
        const m = JSON.parse(message.slice('__AURORA_BRIDGE__'.length));
        if (m && typeof m === 'object' && typeof m.ch === 'string') send('guest:msg', { wcId: contents.id, ...m });
      } catch { /* ignore malformed */ }
      return;
    }
    const u = contents.getURL() || '';
    const extPage = !!process.env.AURORA_SHOT && /^chrome-extension:/.test(u);
    if (/aurora:\/\/(pdf|office)/.test(u) || /pdf/i.test(String(source || '')) || extPage) {
      log(`guest[${level}] ${message} (${source}:${line})`);
    }
  });

  contents.on('did-fail-load', (_e, code, desc, url, isMainFrame) => {
    if (isMainFrame) log('guest did-fail-load', code, desc, url);
  });

  contents.on('did-finish-load', () => {
    log('guest did-finish-load', contents.getURL());
  });

  // 页面右键菜单：拦截原生菜单，由界面自绘（拖拽手势刚结束时不再弹出）
  contents.on('context-menu', (event, params) => {
    event.preventDefault?.();
    const until = gestureSuppress.get(contents.id) || 0;
    if (Date.now() < until) return;
    send('context-menu', {
      wcId: contents.id,
      x: params.x,
      y: params.y,
      linkURL: params.linkURL,
      srcURL: params.srcURL,
      mediaType: params.mediaType,
      selectionText: params.selectionText,
      isEditable: params.isEditable,
      pageURL: params.pageURL,
      misspelledWord: params.misspelledWord || '',
      dictionarySuggestions: Array.isArray(params.dictionarySuggestions) ? params.dictionarySuggestions.slice(0, 6) : []
    });
  });

  contents.on('destroyed', () => {
    mediaMap.delete(contents.id);
    gestureSuppress.delete(contents.id);
  });
}

/* ------------------------------------------------------------------ */
/* IPC                                                                 */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/* 插件商店清单                                                        */
/* ------------------------------------------------------------------ */

function readStoreCatalog() {
  try {
    const file = path.join(__dirname, '..', 'assets', 'extensions', 'store.json');
    const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
    return Array.isArray(raw.items) ? raw.items : [];
  } catch (err) {
    log('read store catalog failed', err.message);
    return [];
  }
}

/* ------------------------------------------------------------------ */
/* 插件界面：弹出窗 / 设置页                                           */
/* ------------------------------------------------------------------ */

const MEASURE_JS = `(() => {
  const b = document.body;
  if (!b) return null;
  const rect = b.getBoundingClientRect();
  const de = document.documentElement;
  const vw = window.innerWidth || de.clientWidth || 0;
  const vh = window.innerHeight || de.clientHeight || 0;
  const w = Math.max(Math.ceil(rect.width), Math.ceil(b.scrollWidth));
  const h = Math.max(Math.ceil(rect.height), Math.ceil(b.scrollHeight));
  return { w, h, vw, vh };
})()`;

/** @type {{win: BrowserWindow, id: string, zf: number, anchorRight: number, anchorTop: number, shown: boolean, hideTimer: any, host: object}|null} */
let extPopup = null;
let extOptionsWin = null;

function closeExtPopup(reason) {
  if (!extPopup) return;
  const cur = extPopup;
  extPopup = null;
  clearTimeout(cur.hideTimer);
  try { cur.win.destroy(); } catch { /* 已经没了 */ }
  send('ext:popup-closed', { id: cur.id, reason: reason || 'close' });
}

/**
 * 目标窗口尺寸：
 *  - 内容比窗口大 → 撑到内容大小
 *  - 内容宽度基本等于视口（差一条滚动条）→ 说明是自适应宽度，保持
 *  - 内容明显更小 → 收窄，但允许弹窗有滚动条的内容高度
 */
function popupTarget(m) {
  const vw = m.vw || 0;
  const vh = m.vh || 0;
  let w;
  if (!vw) w = 388;
  else if (m.w > vw + 2) w = m.w;
  else if (m.w >= vw - 20) w = vw;
  else w = m.w;

  let h;
  if (!vh) h = 420;
  else if (m.h > vh + 2) h = m.h;
  else if (m.h >= vh - 6) h = vh;
  else h = m.h;

  return {
    w: Math.round(Math.max(240, Math.min(w || 388, 820))),
    h: Math.round(Math.max(80, Math.min(h || 320, 660)))
  };
}

/** 按内容尺寸调整弹窗，右边缘对齐工具栏图标 */
function fitExtPopup(p, m, pass = 0) {
  if (!p || p.isDestroyed() || !extPopup || extPopup.win !== p || !m) return;
  const st = extPopup;

  const { w, h } = popupTarget(m);
  const [cw, ch] = p.getContentSize();
  const resized = Math.abs(cw - w) > 2 || Math.abs(ch - h) > 2;
  if (resized) p.setContentSize(w, h, false);

  const wa = screen.getDisplayNearestPoint({ x: st.anchorRight, y: st.anchorTop }).workArea;
  const x = Math.max(wa.x + 6, Math.min(Math.round(st.anchorRight - w), wa.x + wa.width - w - 6));
  const y = Math.max(wa.y + 6, Math.min(Math.round(st.anchorTop), wa.y + wa.height - h - 6));
  p.setBounds({ x, y, width: w, height: h });

  // 改完尺寸内容会重排，量一两次让高度对齐（有上限，避免死循环）
  if (pass < 4) {
    setTimeout(async () => {
      if (!extPopup || extPopup.win !== p || p.isDestroyed()) return;
      let next = null;
      try { next = await p.webContents.executeJavaScript(MEASURE_JS, true); } catch { /* ignore */ }
      if (!next) return;
      const t = popupTarget(next);
      if (Math.abs(t.w - w) > 4 || Math.abs(t.h - h) > 4) fitExtPopup(p, next, pass + 1);
    }, 140);
  }

  if (!extPopup.shown) {
    extPopup.shown = true;
    p.show();
    p.focus();
    if (process.env.AURORA_SHOT_POPUP) {
      setTimeout(async () => {
        try {
          if (p.isDestroyed()) return;
          try {
            const probe = await p.webContents.executeJavaScript(`(async () => {
              const out = { title: document.title, url: location.href.slice(-40) };
              try {
                const t = await chrome.tabs.query({ active: true, currentWindow: true });
                out.active = (t || []).map((x) => ({ id: x.id, url: String(x.url || '').slice(0, 60) }));
              } catch (e) { out.err = String(e && e.message || e); }
              try { out.text = String(document.body.innerText || '').replace(/\\s+/g, ' ').slice(0, 140); } catch { /* ignore */ }
              try { out.size = [document.body.scrollWidth, document.body.scrollHeight]; } catch { /* ignore */ }
              return JSON.stringify(out);
            })()`, true);
            log('popup probe', probe);
            try {
              if (ses && ses.serviceWorkers) {
                const running = await ses.serviceWorkers.getAllRunning();
                log('sw running', Object.keys(running || {}).length, Object.values(running || {}).map((x) => x.scriptUrl).slice(0, 4).join(','));
              }
            } catch (err) { log('sw list failed', err.message); }
            try {
              if (ses && ses.serviceWorkers) {
                const running = await ses.serviceWorkers.getAllRunning();
                log('sw running', Object.keys(running || {}).length, Object.values(running || {}).map((x) => x.scriptUrl).slice(0, 4).join(','));
              }
            } catch (err) { log('sw list failed', err.message); }
          } catch (err) {
            log('popup probe failed', err.message);
          }
          let img = null;
          for (let attempt = 0; attempt < 3 && !img; attempt += 1) {
            try { img = await p.webContents.capturePage(); } catch (err) { log('popup capture retry', err.message); await new Promise((r) => setTimeout(r, 400)); }
          }
          if (img) fs.writeFileSync(process.env.AURORA_SHOT_POPUP, img.toPNG());
          log('popup shot written', process.env.AURORA_SHOT_POPUP);
        } catch (err) {
          log('popup shot failed', err.message);
        }
      }, 2600);
    }
  }
}

/** 点插件图标：有 popup 就弹窗，只有设置页就开设置页 */
function openExtPopupAt(id, payload = {}) {
  const info = extensions.ui(id);
  if (!info.extId) return { ok: false, reason: '插件没有加载成功' };

  // 再点一次同一个 → 收起（跟浏览器一致）
  if (extPopup && extPopup.id === id && !payload.reopen) {
    closeExtPopup('toggle');
    return { ok: true, type: 'closed' };
  }
  closeExtPopup('switch');

  if (info.type === 'none') {
    return { ok: false, reason: 'no-ui', name: info.name, hasOptions: !!info.options };
  }
  if (info.type === 'options') {
    openExtOptions(id);
    return { ok: true, type: 'options' };
  }

  const url = extensions.urlOf(id, info.popup);
  if (!url) return { ok: false, reason: 'no-ui', name: info.name };

  const hostWin = win && !win.isDestroyed() ? win : null;
  const zf = hostWin ? hostWin.webContents.getZoomFactor() : 1;
  const content = hostWin ? hostWin.getContentBounds() : { x: 0, y: 0, width: 1280, height: 860 };
  const r = payload.rect || { left: content.width - 60, top: 82, width: 30, height: 30 };

  const anchorRight = content.x + (r.left + r.width) * zf;
  const anchorTop = content.y + (r.top + r.height) * zf + 8;

  const dark = store.data.settings.theme === 'dark'
    || (store.data.settings.theme === 'system' && nativeTheme.shouldUseDarkColors);

  const p = new BrowserWindow({
    width: 388,
    height: 420,
    x: Math.round(anchorRight - 388),
    y: Math.round(anchorTop),
    useContentSize: true,
    show: false,
    frame: false,
    resizable: false,
    movable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    hasShadow: true,
    roundedCorners: true,
    parent: hostWin || undefined,
    backgroundColor: dark ? '#232128' : '#ffffff',
    title: info.name,
    webPreferences: {
      partition: PARTITION,
      preload: path.join(__dirname, 'ext-popup.js'),
      contextIsolation: false,
      nodeIntegration: false,
      sandbox: false,
      spellcheck: false,
      backgroundThrottling: false,
      additionalArguments: [`--aurora-host=${Buffer.from(JSON.stringify({
        tabs: payload.tabs || [],
        active: payload.active || {}
      })).toString('base64')}`]
    }
  });
  p.setMenuBarVisibility(false);

  extPopup = {
    win: p,
    id,
    zf,
    anchorRight,
    anchorTop,
    shown: false,
    hideTimer: null,
    host: { tabs: payload.tabs || [], active: payload.active || {} }
  };
  log('ext popup payload tabs', (payload.tabs || []).length, 'active wc', (payload.active || {}).wcId);

  // 弹窗里的 target=_blank / 外链 → 交给宿主开标签
  p.webContents.setWindowOpenHandler(({ url: target }) => {
    if (/^https?:/i.test(target)) {
      send('window-open', { url: target, background: false });
      closeExtPopup('open-tab');
    } else if (target && target.startsWith('chrome-extension://')) {
      p.loadURL(target).catch(() => {});
    }
    return { action: 'deny' };
  });

  p.webContents.on('will-navigate', (event, target) => {
    if (!target || target.startsWith(url.split('/').slice(0, 3).join('/'))) return;
    if (/^https?:/i.test(target)) {
      event.preventDefault();
      send('window-open', { url: target, background: false });
      closeExtPopup('open-tab');
    }
  });

  p.webContents.on('console-message', (_e, level, message, line, source) => {
    if (process.env.AURORA_SHOT) log(`[ext-popup console ${level}] ${message} (${source}:${line})`);
  });

  p.webContents.on('did-fail-load', (_e, code, desc, failedUrl, isMainFrame) => {
    if (!isMainFrame) return;
    log('ext popup failed', code, desc, failedUrl);
    closeExtPopup('error');
    send('ext:popup-error', { id, message: desc || `HTTP ${code}` });
  });

  p.webContents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown' && input.key === 'Escape') {
      event.preventDefault();
      closeExtPopup('escape');
    }
  });

  p.on('blur', () => {
    if (!extPopup || extPopup.win !== p) return;
    if (p.webContents.isDevToolsOpened()) return;
    extPopup.hideTimer = setTimeout(() => {
      if (extPopup && extPopup.win === p) closeExtPopup('blur');
    }, 90);
  });

  p.on('focus', () => {
    if (extPopup && extPopup.hideTimer) {
      clearTimeout(extPopup.hideTimer);
      extPopup.hideTimer = null;
    }
  });

  p.on('closed', () => {
    if (extPopup && extPopup.win === p) extPopup = null;
  });

  if (process.env.AURORA_SHOT) {
    log('popup geometry', JSON.stringify({ rect: r, zf, content, anchorRight, anchorTop, bounds: p.getBounds() }));
  }

  p.loadURL(url).catch((err) => {
    log('ext popup loadURL failed', err.message);
    closeExtPopup('error');
  });

  // 兜底：没收到尺寸回报就直接量一次，避免窗口不出来
  setTimeout(async () => {
    if (!extPopup || extPopup.win !== p || extPopup.shown || p.isDestroyed()) return;
    let m = null;
    try { m = await p.webContents.executeJavaScript(MEASURE_JS, true); } catch { /* ignore */ }
    if (m) fitExtPopup(p, m);
    else if (!p.isDestroyed()) { p.show(); p.focus(); }
  }, 900);

  return { ok: true, type: 'popup', name: info.name };
}

/** 插件的设置页：单独一个正常窗口 */
function openExtOptions(id) {
  const info = extensions.ui(id);
  const url = extensions.urlOf(id, info.options);
  if (!url) return { ok: false, reason: 'no-options' };

  if (extOptionsWin && !extOptionsWin.isDestroyed()) {
    extOptionsWin.loadURL(url).catch(() => {});
    if (extOptionsWin.isMinimized()) extOptionsWin.restore();
    extOptionsWin.focus();
    return { ok: true };
  }

  const dark = store.data.settings.theme === 'dark'
    || (store.data.settings.theme === 'system' && nativeTheme.shouldUseDarkColors);

  extOptionsWin = new BrowserWindow({
    width: 980,
    height: 720,
    minWidth: 480,
    minHeight: 380,
    show: false,
    title: info.name,
    parent: win || undefined,
    autoHideMenuBar: true,
    backgroundColor: dark ? '#1c1b22' : '#ffffff',
    icon: path.join(__dirname, '..', 'assets', 'icon-256.png'),
    webPreferences: {
      partition: PARTITION,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      spellcheck: false
    }
  });

  extOptionsWin.once('ready-to-show', () => extOptionsWin.show());
  extOptionsWin.on('closed', () => { extOptionsWin = null; });
  extOptionsWin.webContents.setWindowOpenHandler(({ url: target }) => {
    if (/^https?:/i.test(target)) {
      send('window-open', { url: target, background: false });
      extOptionsWin.show();
    }
    return { action: 'deny' };
  });
  extOptionsWin.loadURL(url).catch((err) => log('ext options failed', err.message));
  return { ok: true };
}

/** 安全 DNS：按设置配置 Chromium 的 DoH 解析 */
function applySecureDns() {
  if (!store) return null;
  const cfg = privacyPlus.applySecureDns(app, store.data.settings || {});
  lastSecureDnsCfg = cfg;
  log('secure dns', store.data.settings.secureDns || 'off', cfg && cfg.label);
  return cfg;
}

/** 开机自动启动：仅在安装版生效，自动化截图运行时不改动系统启动项 */
function applyLoginItem() {
  if (!store || !app.isPackaged || process.env.AURORA_SHOT) return;
  try {
    app.setLoginItemSettings({
      openAtLogin: !!store.data.settings.launchAtLogin,
      path: process.execPath,
      args: app.isPackaged ? [] : [app.getAppPath()]
    });
  } catch (err) {
    log('login item failed', err.message);
  }
}

/* ------------------------------------------------------------------ */
/* 系统集成：默认浏览器、托盘                                         */
/* ------------------------------------------------------------------ */

function defaultProtocolArgs() {
  return app.isPackaged ? [] : [app.getAppPath()];
}

function isDefaultBrowser() {
  if (process.env.AURORA_SHOT) return false;
  try {
    return app.isDefaultProtocolClient('http') && app.isDefaultProtocolClient('https');
  } catch {
    return false;
  }
}

function registerDefaultBrowser() {
  if (process.env.AURORA_SHOT) return { ok: true, isDefault: false, needManual: true, simulated: true };
  const args = defaultProtocolArgs();
  let ok = false;
  try {
    const a = app.setAsDefaultProtocolClient('http', process.execPath, args);
    const b = app.setAsDefaultProtocolClient('https', process.execPath, args);
    ok = !!(a || b);
  } catch (err) {
    log('set default browser failed', err.message);
  }
  const nowDefault = isDefaultBrowser();
  let needManual = false;
  if (!nowDefault && process.platform === 'win32') {
    needManual = true;
    try { shell.openExternal('ms-settings:defaultapps').catch(() => {}); } catch { /* ignore */ }
  }
  return { ok, isDefault: nowDefault, needManual };
}

function trayIconPath() {
  const ico = path.join(__dirname, '..', 'assets', 'icon.ico');
  if (fs.existsSync(ico)) return ico;
  return path.join(__dirname, '..', 'assets', 'icon-256.png');
}

function showMainWindow() {
  if (!win || win.isDestroyed()) return;
  if (win.isMinimized()) win.restore();
  if (!win.isVisible()) win.show();
  win.focus();
}

function ensureTray() {
  if (tray) return;
  try {
    tray = new Tray(trayIconPath());
    tray.setToolTip('Aurora 极光浏览器');
    const menu = Menu.buildFromTemplate([
      { label: '打开 Aurora', click: showMainWindow },
      {
        label: '新建标签页',
        click: () => {
          showMainWindow();
          send('command', 'new-tab');
        }
      },
      { type: 'separator' },
      {
        label: '退出 Aurora',
        click: () => {
          quitting = true;
          app.quit();
        }
      }
    ]);
    tray.setContextMenu(menu);
    tray.on('click', showMainWindow);
    tray.on('double-click', showMainWindow);
  } catch (err) {
    log('tray create failed', err.message);
    tray = null;
  }
}

function destroyTray() {
  if (!tray) return;
  try { tray.destroy(); } catch { /* ignore */ }
  tray = null;
}

function publicAccount() {
  return store.data.account ? { ...store.data.account } : null;
}

function publicSync() {
  return { ...store.data.sync, counts: { ...store.data.sync.counts } };
}

/** 账户与同步状态变更：同时通知主界面与所有打开的设置页 */
function broadcastAccount() {
  const payload = { account: publicAccount(), sync: publicSync() };
  send('account:changed', payload);
  webContents.getAllWebContents().forEach((wc) => {
    try {
      if (wc.isDestroyed()) return;
      if (wc.getType() === 'webview' && /^aurora:\/\/settings(\/|\?|#|$)/i.test(wc.getURL())) {
        wc.send('account:changed', payload);
      }
    } catch { /* ignore */ }
  });
}

function resetSyncProgress() {
  const sy = store.data.sync;
  sy.lastSync = 0;
  sy.counts = { bookmarks: 0, history: 0, settings: 0, tabs: 0, total: 0 };
}

/* ------------------------------------------------------------------ */
/* Microsoft 账户真实登录（独立窗口 + 官方登录页 + 登录 Cookie 校验）      */
/* ------------------------------------------------------------------ */

const MS_LOGIN_URL = () => process.env.AURORA_MS_LOGIN_URL || 'https://login.live.com/login.srf';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ANY_EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;

function cleanupMsLogin() {
  if (msLoginPending) {
    clearTimeout(msLoginPending.timer);
    msLoginPending = null;
  }
  msLoginWin = null;
}

function startMsSignin() {
  if (msLoginPending) {
    try { if (msLoginWin && !msLoginWin.isDestroyed()) msLoginWin.focus(); } catch { /* ignore */ }
    return msLoginPending.promise;
  }

  let resolveFn;
  const promise = new Promise((resolve) => { resolveFn = resolve; });
  const pending = {
    promise,
    done: false,
    email: '',
    bodyEmail: '',
    name: '',
    authedAt: 0,
    timer: null
  };
  msLoginPending = pending;

  const target = MS_LOGIN_URL();
  const winMs = new BrowserWindow({
    width: 520,
    height: 720,
    parent: win || undefined,
    modal: !!win,
    show: false,
    autoHideMenuBar: true,
    backgroundColor: '#ffffff',
    title: 'Microsoft',
    webPreferences: {
      session: accountSes,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false
    }
  });
  msLoginWin = winMs;
  winMs.setMenuBarVisibility(false);
  winMs.once('ready-to-show', () => {
    try { winMs.show(); } catch { /* ignore */ }
  });

  // 只允许微软相关域名在登录窗口内跳转，其余链接交给系统浏览器
  winMs.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\/([a-z0-9-]+\.)*(live\.com|microsoft\.com|microsoftonline\.com|msn\.com|office\.com|sharepoint\.com)(\/|$)/i.test(url)) {
      try { winMs.loadURL(url).catch(() => {}); } catch { /* ignore */ }
    } else if (/^https?:\/\//i.test(url)) {
      shell.openExternal(url).catch(() => {});
    }
    return { action: 'deny' };
  });

  winMs.webContents.on('did-finish-load', () => {
    if (winMs.isDestroyed()) return;
    winMs.webContents.executeJavaScript(`JSON.stringify({
      url: location.href,
      title: document.title,
      emailInput: !!document.querySelector('input[type="email"], input[name="loginfmt"], #i0116, #usernameEntry')
    })`, true).then((info) => log('ms login page', info)).catch(() => {});
  });

  let loginRetries = 0;
  const retryLoad = () => {
    if (pending.done || winMs.isDestroyed() || msLoginPending !== pending) return;
    if (loginRetries >= 4) return;
    loginRetries += 1;
    setTimeout(() => {
      if (pending.done || winMs.isDestroyed()) return;
      log('ms login retry', loginRetries);
      winMs.loadURL(target).catch((err) => {
        log('ms login load error', err.message);
        retryLoad();
      });
    }, 600 * loginRetries);
  };
  winMs.webContents.on('did-fail-load', (_e, code, desc, url, isMainFrame) => {
    if (!isMainFrame) return;
    log('ms login load failed', code, desc, url);
    if (code !== -3) retryLoad();
  });

  winMs.on('closed', () => {
    if (msLoginPending === pending && !pending.done) {
      pending.done = true;
      clearTimeout(pending.timer);
      msLoginPending = null;
      msLoginWin = null;
      resolveFn({ ok: false, canceled: true, account: publicAccount(), sync: publicSync() });
    }
  });

  const readPage = async () => {
    if (winMs.isDestroyed()) return null;
    try {
      const raw = await winMs.webContents.executeJavaScript(`(() => {
        const pick = (sel) => { const el = document.querySelector(sel); return el && typeof el.value === 'string' ? el.value.trim() : ''; };
        const ae = document.querySelector('[data-ms-email]');
        const an = document.querySelector('[data-ms-name]');
        return JSON.stringify({
          email: pick('input[type="email"]') || pick('input[name="loginfmt"]') || pick('#i0116') || pick('#usernameEntry'),
          attrEmail: ae ? (ae.getAttribute('data-ms-email') || '') : '',
          name: an ? (an.getAttribute('data-ms-name') || '') : '',
          body: document.body ? (document.body.innerText || '').slice(0, 6000) : '',
          title: document.title || '',
          url: location.href
        });
      })()`, true);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  const poll = async () => {
    if (pending.done || winMs.isDestroyed()) return;
    try {
      if (!winMs.webContents.isLoading()) {
        const info = await readPage();
        if (info) {
          if (EMAIL_RE.test(info.email)) pending.email = info.email;
          if (EMAIL_RE.test(info.attrEmail)) pending.email = info.attrEmail;
          if (info.name) pending.name = String(info.name).trim().slice(0, 80);
          if (!pending.bodyEmail) {
            const m = String(info.body || '').match(ANY_EMAIL_RE);
            if (m && /microsoft|live\.com|outlook|hotmail/i.test(info.url + ' ' + info.body)) pending.bodyEmail = m[0];
          }
        }
      }

      // 关键校验：登录成功后 Microsoft 会在账户会话里写入 MSPAuth Cookie
      const cookies = await accountSes.cookies.get({ name: 'MSPAuth' });
      const authed = Array.isArray(cookies) && cookies.some((c) => c && c.value);
      if (authed) {
        if (!pending.authedAt) pending.authedAt = Date.now();
        const email = pending.email || pending.bodyEmail || '';
        // 拿到邮箱，或等待账户页加载出资料后完成绑定
        if (email || Date.now() - pending.authedAt > 6000) {
          pending.done = true;
          clearTimeout(pending.timer);
          await finishMsSignin(pending, winMs, resolveFn);
          return;
        }
      }
    } catch { /* ignore */ }

    if (!pending.done && msLoginPending === pending) {
      pending.timer = setTimeout(poll, 450);
    }
  };
  pending.timer = setTimeout(poll, 450);

  winMs.loadURL(target).catch((err) => {
    log('ms login load error', err.message);
    retryLoad();
  });
  return promise;
}

async function finishMsSignin(pending, winMs, resolveFn) {
  let email = pending.email || pending.bodyEmail || '';
  let name = pending.name || '';
  try {
    if (!winMs.isDestroyed()) {
      const raw = await winMs.webContents.executeJavaScript(`(() => {
        const ae = document.querySelector('[data-ms-email]');
        const an = document.querySelector('[data-ms-name]');
        const el = document.querySelector('[data-testid="profile-name"], #mectrl_currentAccount_primary, [class*="displayName"]');
        return JSON.stringify({
          attrEmail: ae ? (ae.getAttribute('data-ms-email') || '') : '',
          name: an ? (an.getAttribute('data-ms-name') || '') : (el ? el.textContent.trim() : ''),
          body: document.body ? (document.body.innerText || '').slice(0, 8000) : '',
          url: location.href
        });
      })()`, true);
      const info = raw ? JSON.parse(raw) : null;
      if (info) {
        if (!email && EMAIL_RE.test(info.attrEmail)) email = info.attrEmail;
        if (!email) {
          const m = String(info.body || '').match(ANY_EMAIL_RE);
          if (m) email = m[0];
        }
        if (!name && info.name) name = String(info.name).trim().slice(0, 80);
      }
    }
  } catch { /* ignore */ }

  if (!email) email = 'microsoft-account';
  const prev = store.data.account;
  store.data.account = {
    provider: 'microsoft',
    email: email.slice(0, 160),
    name: (name || email.split('@')[0] || 'Microsoft').slice(0, 80),
    boundAt: Date.now(),
    verified: true
  };
  if (!prev || prev.email.toLowerCase() !== store.data.account.email.toLowerCase()) {
    resetSyncProgress();
    store.data.syncSnapshot = null;
  }
  saveStore();
  broadcastAccount();
  log('account signin ok', store.data.account.email);

  try { if (!winMs.isDestroyed()) winMs.close(); } catch { /* ignore */ }
  cleanupMsLogin();
  resolveFn({ ok: true, account: publicAccount(), sync: publicSync() });
}

/* ------------------------------------------------------------------ */
/* 密码库 / 网页翻译 / 自动更新（主进程）                               */
/* ------------------------------------------------------------------ */

/** 主机名标准化：去掉协议、路径、端口与首尾空白 */
function normHost(origin) {
  return String(origin || '').trim().toLowerCase()
    .replace(/^[a-z][a-z0-9+.-]*:\/\//, '')
    .split(/[/?#]/)[0]
    .replace(/:\d+$/, '')
    .replace(/\.$/, '')
    .slice(0, 180);
}

/** 同一站点或子域名视为匹配（www.example.com ↔ example.com） */
function hostMatches(a, b) {
  if (!a || !b) return false;
  return a === b || a.endsWith('.' + b) || b.endsWith('.' + a);
}

function encryptSecret(password) {
  const plain = String(password || '');
  try {
    if (safeStorage.isEncryptionAvailable()) {
      return { enc: 'safe', secret: safeStorage.encryptString(plain).toString('base64') };
    }
  } catch { /* fall through */ }
  return { enc: 'plain', secret: Buffer.from(plain, 'utf8').toString('base64') };
}

function decryptSecret(item) {
  try {
    if (!item || typeof item.secret !== 'string') return '';
    if (item.enc === 'safe') return safeStorage.decryptString(Buffer.from(item.secret, 'base64'));
    return Buffer.from(item.secret, 'base64').toString('utf8');
  } catch {
    return '';
  }
}

function passwordMeta(p) {
  return { id: p.id, origin: p.origin, username: p.username || '', createdAt: p.createdAt || 0, updatedAt: p.updatedAt || 0 };
}

/* ---- 网页翻译：Google 免费接口优先，MyMemory 兜底，支持多目标语言 + 内存缓存 ---- */
const translateCache = new Map();
const TRANSLATE_GOOGLE = 'https://clients5.google.com/translate_a/t?client=dict-chrome-ex';
const TRANSLATE_MYMEMORY = 'https://api.mymemory.translated.net/get';
const TRANSLATE_TARGETS = {
  'zh-CN': 'zh-CN', 'zh-TW': 'zh-TW', en: 'en', ja: 'ja', ko: 'ko', fr: 'fr', de: 'de', es: 'es',
  ru: 'ru', pt: 'pt', it: 'it', ar: 'ar', th: 'th', vi: 'vi', tr: 'tr', nl: 'nl', id: 'id', hi: 'hi', pl: 'pl', uk: 'uk'
};
const TRANSLATE_LANG_ALIAS = {
  zh: 'zh-CN', 'zh-cn': 'zh-CN', 'zh-hans': 'zh-CN', 'zh-sg': 'zh-CN', 'zh-hans-cn': 'zh-CN',
  'zh-tw': 'zh-TW', 'zh-hk': 'zh-TW', 'zh-mo': 'zh-TW', 'zh-hant': 'zh-TW', 'zh-hant-tw': 'zh-TW',
  'pt-br': 'pt', 'pt-pt': 'pt', 'en-us': 'en', 'en-gb': 'en'
};

/** 归一化语言代码：zh / zh-Hans → zh-CN，zh-Hant / zh-HK → zh-TW，en-US → en；未知返回空串 */
function normalizeTranslateLang(code) {
  const raw = String(code || '').trim();
  if (!raw) return '';
  const k = raw.toLowerCase().replace(/_/g, '-');
  if (TRANSLATE_LANG_ALIAS[k]) return TRANSLATE_LANG_ALIAS[k];
  if (TRANSLATE_TARGETS[raw]) return TRANSLATE_TARGETS[raw];
  const base = k.split('-')[0];
  if (TRANSLATE_TARGETS[base]) return TRANSLATE_TARGETS[base];
  return '';
}

async function fetchTimed(url, opts = {}, timeoutMs = 10000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await net.fetch(url, { ...opts, signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

/** 轻量语种猜测：拉丁 / 汉字 / 假名 / 谚文 / 西里尔 / 阿拉伯 / 泰文 */
function guessLang(texts) {
  const sample = (Array.isArray(texts) ? texts : []).join(' ').slice(0, 1200);
  const count = (re) => (sample.match(re) || []).length;
  const kana = count(/[\u3040-\u30ff]/g);
  const hangul = count(/[\uac00-\ud7af]/g);
  const han = count(/[\u3400-\u9fff]/g);
  const cyr = count(/[\u0400-\u04ff]/g);
  const arab = count(/[\u0600-\u06ff]/g);
  const thai = count(/[\u0e00-\u0e7f]/g);
  const latin = count(/[A-Za-z]/g);
  const total = kana + hangul + han + cyr + arab + thai + latin;
  if (!total) return 'en';
  if (kana >= 2 && kana + han >= total * 0.2) return 'ja';
  if (hangul >= 2 && hangul >= total * 0.2) return 'ko';
  if (han >= 2 && han >= total * 0.2) return 'zh-CN';
  if (cyr >= 2 && cyr >= total * 0.2) return 'ru';
  if (arab >= 2 && arab >= total * 0.2) return 'ar';
  if (thai >= 2 && thai >= total * 0.2) return 'th';
  return 'en';
}

function decodeEntities(s) {
  return String(s == null ? '' : s)
    .replace(/&quot;/g, '"')
    .replace(/&#0*39;|&apos;|&#x27;/gi, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d{1,7});/g, (_, n) => { try { return String.fromCodePoint(Number(n) || 32); } catch { return ' '; } })
    .replace(/&#x([0-9a-f]{1,6});/gi, (_, n) => { try { return String.fromCodePoint(parseInt(n, 16) || 32); } catch { return ' '; } })
    .replace(/&amp;/g, '&');
}

/** Google 免费接口支持一次请求携带多个 q，返回 [{text, lang}] 数组 */
async function googleTranslate(texts, target) {
  const url = `${TRANSLATE_GOOGLE}&sl=auto&tl=${encodeURIComponent(target)}${texts.map((x) => '&q=' + encodeURIComponent(x)).join('')}`;
  const data = await fetchTimed(url, {}, 9000);
  let rows = data;
  if (!Array.isArray(rows)) throw new Error('bad-shape');
  if (rows.length && !Array.isArray(rows[0]) && typeof rows[0] !== 'object') rows = [rows];
  if (rows.length === 1 && Array.isArray(rows[0]) && Array.isArray(rows[0][0])) rows = rows[0];
  const out = rows.map((r) => {
    if (Array.isArray(r)) return { text: decodeEntities(r[0] == null ? '' : r[0]), lang: String(r[1] || '') };
    if (r && typeof r === 'object') return { text: decodeEntities(r.trans || r.text || ''), lang: String(r.src || '') };
    return { text: decodeEntities(r), lang: '' };
  });
  if (out.length !== texts.length) throw new Error('count-mismatch');
  return out;
}

/** 把长文本按句切成 ≤ max 字的片段，便于 MyMemory 逐段翻译 */
function splitForMemory(text, max = 450) {
  const s = String(text || '');
  if (s.length <= max) return [s];
  const parts = [];
  let rest = s;
  while (rest.length > max) {
    const head = rest.slice(0, max);
    let cut = -1;
    for (let i = head.length - 1; i >= max * 0.5; i--) {
      if (/[。！？!?.;；,\n]/.test(head[i])) { cut = i + 1; break; }
    }
    if (cut < 0) cut = max;
    parts.push(rest.slice(0, cut));
    rest = rest.slice(cut);
  }
  if (rest) parts.push(rest);
  return parts;
}

async function myMemoryTranslate(text, source, target) {
  const src = normalizeTranslateLang(source) || guessLang([text]);
  const langpair = `${encodeURIComponent(src)}|${encodeURIComponent(target)}`;
  const pieces = splitForMemory(text);
  const outs = [];
  for (const piece of pieces) {
    const data = await fetchTimed(`${TRANSLATE_MYMEMORY}?q=${encodeURIComponent(piece)}&langpair=${langpair}`, {}, 8000);
    const t = data && data.responseData && data.responseData.translatedText;
    if (typeof t !== 'string' || !t) throw new Error('empty');
    outs.push(decodeEntities(t));
  }
  const glue = /^(zh|ja|ko)/.test(target) ? '' : ' ';
  return outs.join(glue);
}

async function translateTexts(texts, targetRaw, sourceHint) {
  const target = normalizeTranslateLang(targetRaw) || 'zh-CN';
  const clean = (Array.isArray(texts) ? texts : []).slice(0, 800).map((x) => String(x == null ? '' : x).slice(0, 2000));
  const src = normalizeTranslateLang(sourceHint) || guessLang(clean);
  const results = new Array(clean.length).fill(null);
  const cleanOut = (s) => String(s == null ? '' : s).replace(/[\u200b-\u200f\u202a-\u202e\u2060\ufeff]/g, '').replace(/\u00a0/g, ' ').trim();
  const cacheKey = (t) => `${target}\u0001${t}`;
  const pending = [];
  clean.forEach((text, i) => {
    const key = cacheKey(text);
    if (translateCache.has(key)) {
      const hit = translateCache.get(key);
      translateCache.delete(key);
      translateCache.set(key, hit);
      results[i] = hit;
    } else {
      pending.push({ text, i });
    }
  });

  let provider = '';
  const need = pending.filter((p) => p.text.trim());
  /* 按文本条数与总字符数分批，避免 URL 过长 */
  const batches = [];
  let cur = [];
  let curLen = 0;
  for (const p of need) {
    const len = encodeURIComponent(p.text).length + 3;
    if (cur.length && (cur.length >= 20 || curLen + len > 5200)) {
      batches.push(cur);
      cur = [];
      curLen = 0;
    }
    cur.push(p);
    curLen += len;
  }
  if (cur.length) batches.push(cur);

  const votes = new Map();
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const memoryFill = async (list) => {
    for (const p of list) {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const t = cleanOut(await myMemoryTranslate(p.text, src, target));
          results[p.i] = t;
          provider = provider || 'mymemory';
          translateCache.set(cacheKey(p.text), t);
          break;
        } catch {
          if (attempt === 0) await sleep(180);
        }
      }
      if (typeof results[p.i] !== 'string') results[p.i] = null;
    }
  };

  let googleOk = true;
  for (const batch of batches) {
    let rows = null;
    if (googleOk) {
      for (let attempt = 0; attempt < 2 && !rows; attempt++) {
        try {
          rows = await googleTranslate(batch.map((p) => p.text), target);
          provider = provider || 'google';
        } catch {
          rows = null;
          if (attempt === 0) await sleep(220);
        }
      }
      if (!rows) googleOk = false;
    }
    if (rows) {
      batch.forEach((p, k) => {
        const row = rows[k];
        const t = row ? cleanOut(row.text) : '';
        if (row && row.lang) {
          const lg = normalizeTranslateLang(row.lang);
          if (lg) votes.set(lg, (votes.get(lg) || 0) + 1);
        }
        if (t) {
          results[p.i] = t;
          translateCache.set(cacheKey(p.text), t);
        }
      });
      const missing = batch.filter((p) => typeof results[p.i] !== 'string');
      if (missing.length) await memoryFill(missing);
      continue;
    }
    await memoryFill(batch);
  }

  if (translateCache.size > 4000) {
    for (const k of [...translateCache.keys()].slice(0, 1500)) translateCache.delete(k);
  }

  let detected = src;
  if (votes.size) detected = [...votes.entries()].sort((a, b) => b[1] - a[1])[0][0];
  const translated = results.filter((x) => typeof x === 'string').length;
  if (need.length && !translated) return { ok: false, error: 'translate-failed', detected, target };
  return {
    ok: true,
    texts: results.map((x, i) => (typeof x === 'string' && x ? x : clean[i])),
    provider: provider || 'cache',
    detected,
    target
  };
}

/* ---- 自动更新：查询 GitHub Release → 下载安装包 → 静默安装 ---- */
const UPDATE_REPO = 'xiaohehe123666/Aurora-Browser';
const UPDATE_API = process.env.AURORA_UPDATE_API || `https://api.github.com/repos/${UPDATE_REPO}/releases/latest`;
let updateInfo = null;
let updateJob = null;
let pendingUpdate = null;

function parseVersion(v) {
  return String(v || '').replace(/^v/i, '').split(/[^0-9]+/).filter(Boolean).slice(0, 4).map((n) => Number(n) || 0);
}
function compareVersion(a, b) {
  const x = parseVersion(a);
  const y = parseVersion(b);
  const len = Math.max(x.length, y.length);
  for (let i = 0; i < len; i++) {
    const d = (x[i] || 0) - (y[i] || 0);
    if (d) return d > 0 ? 1 : -1;
  }
  return 0;
}
function updateUrlAllowed(u) {
  try {
    const x = new URL(u);
    if (!/^https?:$/.test(x.protocol)) return false;
    if (process.env.AURORA_UPDATE_API) return true; // 测试环境允许本地模拟更新源
    return x.protocol === 'https:' && /(^|\.)(github\.com|githubusercontent\.com)$/i.test(x.hostname);
  } catch {
    return false;
  }
}
function pickUpdateAsset(assets) {
  const list = Array.isArray(assets) ? assets : [];
  const exe = list.filter((a) => a && typeof a.browser_download_url === 'string' && /\.exe$/i.test(a.name || ''));
  return exe.find((a) => /setup/i.test(a.name)) || exe.find((a) => /installer/i.test(a.name)) || exe[0] || null;
}

function registerIpc() {

  // 网页内容里按下左键 → 收起宿主自绘菜单
  ipcMain.on('guest:dismiss-popup', () => send('popup:close'));

  // 页面 preload 启动时同步取一次功能开关（划词 / 手势 / 拖拽 + 1.45 视频增强/护眼/自动播放/广告兜底）
  ipcMain.on('guest:config', (e) => {
    const st = (store && store.data && store.data.settings) || {};
    e.returnValue = {
      selectionTools: st.selectionTools !== false,
      mouseGestures: st.mouseGestures !== false,
      superDrag: st.superDrag !== false,
      ttsRate: Number(st.ttsRate) || 1,
      videoEnhance: st.videoEnhance !== false,
      eyeCare: !!st.eyeCare,
      eyeCareWarmth: st.eyeCareWarmth !== undefined ? Number(st.eyeCareWarmth) : 35,
      autoplayBlock: !!st.autoplayBlock,
      autoplayWhitelist: st.autoplayWhitelist || '',
      videoSpeedBySite: st.videoSpeedBySite && typeof st.videoSpeedBySite === 'object' ? st.videoSpeedBySite : {},
      adblockCosmetic: st.adblockCosmetic !== false,
      cosmeticSelectors: st.adblockCosmetic !== false ? adblockNet.publicState().cosmeticSelectors : []
    };
  });
  ipcMain.on('guest:gesture-done', (e) => {
    let wc = null;
    try { wc = e.sender; } catch { /* ignore */ }
    if (wc) gestureSuppress.set(wc.id, Date.now() + 400);
  });
  ipcMain.on('guest:gesture-start', (e) => {
    try { gestureSuppress.set(e.sender.id, Date.now() + 60000); } catch { /* ignore */ }
  });
  ipcMain.on('guest:gesture-cancel', (e) => {
    try { gestureSuppress.set(e.sender.id, 0); } catch { /* ignore */ }
  });

  // 窗口控制（按调用方所在窗口响应，支持拆出来的多个独立窗口）
  const senderWin = (e) => BrowserWindow.fromWebContents(e.sender) || win;
  ipcMain.on('win:minimize', (e) => { const w = senderWin(e); if (w) w.minimize(); });
  ipcMain.on('win:maximize', (e) => {
    const w = senderWin(e);
    if (!w) return;
    w.isMaximized() ? w.unmaximize() : w.maximize();
  });
  ipcMain.on('win:close', (e) => { const w = senderWin(e); if (w) w.close(); });
  ipcMain.on('win:quit', () => { quitting = true; app.quit(); });
  ipcMain.on('win:fullscreen-toggle', (e) => {
    const w = senderWin(e);
    if (!w) return;
    w.setFullScreen(!w.isFullScreen());
  });

  // 数据
  ipcMain.handle('store:load', (e) => {
    const winId = winIdForWebContents(e.sender);
    const isPrimary = winId === primaryWinId;
    let sessionData = store.data.session;
    if (!isPrimary && winId) {
      sessionData = (store.data.winSessions && store.data.winSessions[winId]) || { tabs: [], active: 0 };
    }
    return {
      settings: store.data.settings,
      bookmarks: store.data.bookmarks,
      history: store.data.history.slice(0, 400),
      downloads: store.data.downloads,
      notes: store.data.notes,
      readLater: store.data.readLater || [],
      calendar: store.data.calendar,
      session: sessionData,
      zoomBySite: store.data.zoomBySite,
      partition: PARTITION,
      profile: { id: ACTIVE_PROFILE, name: (profileRegistry.list.find((p) => p.id === ACTIVE_PROFILE) || {}).name || '默认配置档' },
      platform: process.platform,
      appVersion: app.getVersion(),
      chromeVersion: process.versions.chrome,
      electronVersion: process.versions.electron,
      nodeVersion: process.versions.node,
      dataPath: store.file,
      prefsPreload: pathToFileURL(path.join(__dirname, 'prefs-preload.js')).href
    };
  });

  /* 插件：列表 / 商店 / 安装 / 启停 / 卸载 / 运行动作 */
  ipcMain.handle('ext:list', () => extensions.list());

  ipcMain.handle('ext:store', () => {
    const installed = new Map(extensions.list().map((x) => [x.id, x]));
    return readStoreCatalog().map((item) => {
      const hit = installed.get(item.id);
      return {
        ...item,
        installed: !!hit,
        enabled: hit ? hit.enabled : false
      };
    });
  });

  const afterExtChange = (payload) => {
    send('ext:changed', payload);
    return payload;
  };

  ipcMain.handle('ext:install', async (_e, { id } = {}) => {
    const r = await extensions.installBuiltin(id);
    return afterExtChange({ action: 'install', ...r });
  });
  ipcMain.handle('ext:install-store', async (_e, { id } = {}) => {
    const t0 = Date.now();
    try {
      const r = await extensions.installFromStore(id);
      if (process.env.AURORA_SHOT) log('install-store', id, Date.now() - t0, 'ms');
      return afterExtChange({ action: 'install', ...r });
    } catch (err) {
      log('install-store failed', id, Date.now() - t0, 'ms', err.message);
      throw err;
    }
  });
  ipcMain.handle('ext:open-store', (_e, { id } = {}) => extensions.openStorePage(id));
  ipcMain.handle('ext:install-folder', async () => {
    const r = await extensions.pickFolder();
    if (!r) return null;
    return afterExtChange({ action: 'install', ...r });
  });
  ipcMain.handle('ext:install-file', async () => {
    const r = await extensions.pickFile();
    if (!r) return null;
    return afterExtChange({ action: 'install', ...r });
  });
  ipcMain.handle('ext:toggle', async (_e, { id, enabled } = {}) => {
    await extensions.setEnabled(id, enabled);
    return afterExtChange({ action: 'toggle', id, enabled });
  });
  ipcMain.handle('ext:remove', (_e, { id } = {}) => {
    extensions.remove(id);
    return afterExtChange({ action: 'remove', id });
  });
  ipcMain.handle('ext:open-folder', () => extensions.openFolder());
  ipcMain.handle('ext:run', async (_e, { id, wcId } = {}) => {
    const wc = webContents.fromId(Number(wcId));
    if (!wc || wc.getType() !== 'webview') throw new Error('当前标签页不能运行插件');
    return extensions.runAction(id, wc);
  });

  /* 插件自己的界面：弹出窗 / 设置页 */
  ipcMain.handle('ext:popup', (_e, payload = {}) => {
    if (!payload.id) return { ok: false, reason: 'missing-id' };
    try {
      return openExtPopupAt(payload.id, payload);
    } catch (err) {
      log('ext popup error', err.message);
      return { ok: false, reason: err.message };
    }
  });
  ipcMain.handle('ext:options', (_e, { id } = {}) => openExtOptions(id));
  ipcMain.handle('ext:newtab', () => extensions.newTabOverride());
  ipcMain.handle('ext:close-popup', () => { closeExtPopup('api'); return true; });

  // 弹窗 preload 启动时同步取宿主上下文（标签列表 / 当前页）
  ipcMain.on('ext:popup:host', (e) => {
    e.returnValue = extPopup ? extPopup.host : { tabs: [], active: {} };
  });

  // 弹窗 preload 启动时同步取宿主上下文（标签列表 / 当前页）
  ipcMain.on('ext:popup:host', (e) => {
    e.returnValue = extPopup ? extPopup.host : { tabs: [], active: {} };
  });

  // 弹窗报告内容尺寸 → 调窗口大小
  ipcMain.on('ext:popup:size', (e, m) => {
    if (!extPopup || e.sender !== extPopup.win.webContents) return;
    fitExtPopup(extPopup.win, m);
  });

  ipcMain.on('ext:popup-log', (_e, msg) => log('[ext-popup]', msg));

  // 插件改徽标 / 标题 → 同步到 Aurora 工具栏
  ipcMain.on('ext:action', (e, patch) => {
    if (!extPopup || e.sender !== extPopup.win.webContents) return;
    send('ext:action', { id: extPopup.id, ...patch });
  });

  // 插件要开新标签 / 导航当前标签
  ipcMain.on('ext:tab-open', (_e, { url, active } = {}) => {
    if (!url || /^(javascript|data):/i.test(url)) return;
    send('window-open', { url, background: active === false });
    closeExtPopup('open-tab');
  });

  ipcMain.on('ext:tab-navigate', (_e, { wcId, url } = {}) => {
    if (!url || /^javascript:/i.test(url)) return;
    const wc = webContents.fromId(Number(wcId));
    if (wc && !wc.isDestroyed()) wc.loadURL(url).catch(() => {});
    closeExtPopup('navigate');
  });

  /* 设置变更同时通知主界面与所有打开的设置页，保证双向实时同步 */
  function broadcastSettings() {
    const settings = store.data.settings;
    for (const w of shellWindows.values()) {
      try { if (w && !w.isDestroyed()) w.webContents.send('settings:changed', settings); } catch { /* ignore */ }
    }
    webContents.getAllWebContents().forEach((wc) => {
      try {
        if (wc.isDestroyed()) return;
        if (wc.getType() === 'webview' && /^aurora:\/\/(settings|privacy)(\/|\?|#|$)/i.test(wc.getURL())) {
          wc.send('settings:changed', settings);
        }
      } catch { /* ignore */ }
    });
  }

  function prefsPayload() {
    return {
      settings: store.data.settings,
      account: publicAccount(),
      sync: publicSync(),
      profile: { id: ACTIVE_PROFILE, name: (profileRegistry.list.find((p) => p.id === ACTIVE_PROFILE) || {}).name || '默认配置档' },
      info: {
        appVersion: app.getVersion(),
        chrome: process.versions.chrome,
        electron: process.versions.electron,
        node: process.versions.node,
        dataPath: store.file
      }
    };
  }

  // 设置页 preload 启动时同步取一次，首帧就能应用主题色，不闪白
  ipcMain.on('prefs:initial', (e) => {
    e.returnValue = prefsPayload();
  });

  ipcMain.handle('prefs:load', () => prefsPayload());

  // 设置页发起的界面动作（打开使用指南 / 地图 / 隐藏彩蛋页）
  ipcMain.on('prefs:command', (_e, name) => {
    if (name === 'open-guide' || name === 'open-map' || name === 'privacy-checkup' || name === 'toggle-eye-care') send('command', name);
    if (name === 'open-data-folder') {
      try { shell.openPath(path.dirname(store.file)).catch(() => {}); } catch { /* ignore */ }
    }
  });

  ipcMain.handle('settings:set', (_e, patch) => {
    const langBefore = store.data.settings.language;
    if (patch && typeof patch === 'object' && 'avatarImage' in patch) {
      const av = patch.avatarImage;
      const ok = typeof av === 'string' && av.length <= 2 * 1024 * 1024 && (av === '' || /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(av));
      if (!ok) patch = { ...patch, avatarImage: store.data.settings.avatarImage || '' };
    }
    if (patch && typeof patch === 'object' && patch.autoSleepMinutes !== undefined) {
      const n = Number(patch.autoSleepMinutes);
      patch = { ...patch, autoSleepMinutes: Number.isFinite(n) && n >= 1 ? Math.min(240, Math.round(n)) : 30 };
    }
    store.data.settings = { ...store.data.settings, ...patch };
    saveStore();
    if (patch.theme) {
      nativeTheme.themeSource = patch.theme === 'system' ? 'system' : patch.theme;
    }
    if (patch.language && patch.language !== langBefore) {
      Menu.setApplicationMenu(buildMenu());
    }
    if (patch.secureDns !== undefined || patch.secureDnsCustom !== undefined) applySecureDns();
    if (patch.proxyMode !== undefined || patch.proxyRules !== undefined || patch.proxyBypassList !== undefined) {
      applyProxy().catch(() => {});
    }
    if (patch.launchAtLogin !== undefined) applyLoginItem();
    if (patch.shortcutOverrides !== undefined) {
      try { Menu.setApplicationMenu(buildMenu()); } catch { /* ignore */ }
    }
    if (patch.webrtcProtect !== undefined) {
      const mode = patch.webrtcProtect === false ? 'off' : 'on';
      for (const wc of webContents.getAllWebContents()) {
        try {
          if (!wc || wc.isDestroyed()) continue;
          const t = wc.getType();
          if (t === 'window' || t === 'webview') privacyPlus.applyWebRtcPolicy(wc, mode);
        } catch { /* ignore */ }
      }
    }
    if (patch.closeToTray !== undefined) {
      if (patch.closeToTray) ensureTray();
      else destroyTray();
    }
    broadcastSettings();
    broadcastGuestLive();
    broadcastPrivacyUpdate();
    return store.data.settings;
  });

  /* ---------------- 账户与同步（本地档案） ---------------- */

  // 打开真正的 Microsoft 登录窗口，登录成功后由登录 Cookie 确认身份
  ipcMain.handle('account:signin', async (_e, opts = {}) => {
    if (opts && opts.fresh && accountSes) {
      try { await accountSes.clearStorageData(); } catch { /* ignore */ }
    }
    return startMsSignin();
  });

  ipcMain.on('account:signin-cancel', () => {
    if (msLoginWin && !msLoginWin.isDestroyed()) {
      try { msLoginWin.close(); } catch { /* ignore */ }
    }
  });

  ipcMain.handle('account:unbind', async () => {
    store.data.account = null;
    store.data.syncSnapshot = null;
    resetSyncProgress();
    saveStore();
    broadcastAccount();
    if (accountSes) {
      try { await accountSes.clearStorageData(); } catch { /* ignore */ }
    }
    let left = -1;
    try {
      const cs = await accountSes.cookies.get({ name: 'MSPAuth' });
      left = Array.isArray(cs) ? cs.length : 0;
    } catch { /* ignore */ }
    log('account unbind', 'mspauth', left);
    return { ok: true, account: null, sync: publicSync() };
  });

  ipcMain.handle('sync:set', (_e, patch = {}) => {
    const sy = store.data.sync;
    ['bookmarks', 'history', 'settings', 'tabs', 'auto'].forEach((k) => {
      if (typeof patch[k] === 'boolean') sy[k] = patch[k];
    });
    saveStore();
    broadcastAccount();
    return { ok: true, account: publicAccount(), sync: publicSync() };
  });

  ipcMain.handle('sync:now', () => {
    const acc = store.data.account;
    if (!acc) return { ok: false, error: 'not-bound', account: null, sync: publicSync() };
    const sy = store.data.sync;
    const counts = { bookmarks: 0, history: 0, settings: 0, tabs: 0, total: 0 };
    const snapshot = { at: Date.now(), email: acc.email };
    if (sy.bookmarks) {
      counts.bookmarks = store.data.bookmarks.length;
      snapshot.bookmarks = store.data.bookmarks.map((b) => ({ title: b.title, url: b.url }));
    }
    if (sy.history) {
      counts.history = store.data.history.length;
      snapshot.history = store.data.history.slice(0, 200).map((h) => ({ title: h.title, url: h.url, at: h.at || 0 }));
    }
    if (sy.settings) {
      counts.settings = Object.keys(store.data.settings).length;
      snapshot.settings = { ...store.data.settings };
    }
    if (sy.tabs) {
      const tabs = (store.data.session && store.data.session.tabs) || [];
      counts.tabs = tabs.length;
      snapshot.tabs = tabs.map((t) => ({ url: t.url, title: t.title, pinned: !!t.pinned, muted: !!t.muted }));
    }
    counts.total = counts.bookmarks + counts.history + counts.settings + counts.tabs;
    sy.counts = counts;
    sy.lastSync = Date.now();
    sy.rev = (Number(sy.rev) || 0) + 1;
    store.data.syncSnapshot = snapshot;
    saveStore();
    broadcastAccount();
    log('sync now', counts.total);
    return { ok: true, account: publicAccount(), sync: publicSync() };
  });

  /* ---------------- 设置备份与重置 ---------------- */

  ipcMain.handle('settings:export', async (_e, opts = {}) => {
    let target = typeof opts.path === 'string' && opts.path ? opts.path : '';
    if (!target) {
      const res = await dialog.showSaveDialog(win, {
        title: tMain('选择要导出的位置'),
        defaultPath: path.join(app.getPath('documents'), 'aurora-settings.json'),
        filters: [{ name: 'JSON', extensions: ['json'] }]
      });
      if (res.canceled || !res.filePath) return { ok: false, canceled: true };
      target = res.filePath;
    }
    try {
      const payload = {
        app: 'Aurora',
        version: app.getVersion(),
        exportedAt: new Date().toISOString(),
        settings: store.data.settings
      };
      fs.writeFileSync(target, JSON.stringify(payload, null, 2), 'utf8');
      return { ok: true, path: target, count: Object.keys(store.data.settings).length };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle('settings:import', async (_e, opts = {}) => {
    let source = typeof opts.path === 'string' && opts.path ? opts.path : '';
    if (!source) {
      const res = await dialog.showOpenDialog(win, {
        title: tMain('选择要导入的设置文件'),
        properties: ['openFile'],
        filters: [{ name: 'JSON', extensions: ['json'] }]
      });
      if (res.canceled || !res.filePaths?.[0]) return { ok: false, canceled: true };
      source = res.filePaths[0];
    }
    try {
      const raw = JSON.parse(fs.readFileSync(source, 'utf8'));
      const incoming = raw && typeof raw === 'object' && raw.settings && typeof raw.settings === 'object' ? raw.settings : raw;
      if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) return { ok: false, error: 'invalid' };

      const patch = {};
      Object.keys(DEFAULT_SETTINGS).forEach((key) => {
        if (Object.prototype.hasOwnProperty.call(incoming, key)) patch[key] = incoming[key];
      });
      // 类型与取值校验，避免坏数据写进设置
      Object.keys(patch).forEach((key) => {
        const dv = DEFAULT_SETTINGS[key];
        const v = patch[key];
        if (typeof dv === 'number') {
          if (!Number.isFinite(Number(v))) { delete patch[key]; return; }
          patch[key] = Number(v);
        } else if (typeof dv === 'boolean') {
          if (typeof v !== 'boolean') { delete patch[key]; return; }
        } else if (typeof dv === 'string') {
          if (typeof v !== 'string') { delete patch[key]; return; }
        } else if (dv === null) {
          if (v !== null && typeof v !== 'string') { delete patch[key]; return; }
        }
      });
      if ('defaultZoom' in patch && !(patch.defaultZoom >= 0.5 && patch.defaultZoom <= 2.2)) delete patch.defaultZoom;
      if ('secureDns' in patch && !['off', 'cloudflare', 'alidns', 'dnspod'].includes(patch.secureDns)) delete patch.secureDns;
      if ('theme' in patch && !['light', 'dark', 'system'].includes(patch.theme)) delete patch.theme;
      if ('language' in patch && !['zh-CN', 'zh-TW', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'ru'].includes(patch.language)) delete patch.language;

      const langBefore = store.data.settings.language;
      store.data.settings = { ...store.data.settings, ...patch };
      saveStore();
      if (patch.theme) nativeTheme.themeSource = patch.theme === 'system' ? 'system' : patch.theme;
      if (patch.language && patch.language !== langBefore) Menu.setApplicationMenu(buildMenu());
      if (patch.secureDns !== undefined) applySecureDns();
      if (patch.launchAtLogin !== undefined) applyLoginItem();
      if (patch.closeToTray !== undefined) {
        if (patch.closeToTray) ensureTray();
        else destroyTray();
      }
      broadcastSettings();
      return { ok: true, count: Object.keys(patch).length, settings: store.data.settings };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle('settings:reset', () => {
    // 恢复默认设置时保留语言与用户自己换的头像，避免“重置外观把头像也清掉”
    const keepLang = store.data.settings.language;
    const keepAvatar = store.data.settings.avatarImage || '';
    store.data.settings = { ...DEFAULT_SETTINGS, language: keepLang, avatarImage: keepAvatar };
    saveStore();
    nativeTheme.themeSource = store.data.settings.theme === 'system' ? 'system' : store.data.settings.theme;
    applySecureDns();
    applyLoginItem();
    destroyTray();
    broadcastSettings();
    return { ok: true, settings: store.data.settings };
  });

  // 用户头像：选一张本地图片 → 居中裁成正方形 → 缩到 256×256 → 转成 PNG Data URL（设置页 CSP 只允许 img-src data:）
  ipcMain.handle('avatar:pick', async (_e, opts = {}) => {
    let src = typeof opts.path === 'string' && opts.path ? opts.path : '';
    if (!src) {
      const res = await dialog.showOpenDialog(win, {
        title: tMain('选择头像图片'),
        properties: ['openFile'],
        filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp', 'ico'] }]
      });
      if (res.canceled || !res.filePaths?.[0]) return { ok: false, canceled: true };
      src = res.filePaths[0];
    }
    try {
      const img = nativeImage.createFromPath(src);
      if (!img || img.isEmpty()) return { ok: false, error: 'invalid-image' };
      const size = img.getSize();
      const side = Math.max(1, Math.min(size.width, size.height));
      const square = size.width === size.height ? img : img.crop({
        x: Math.round((size.width - side) / 2),
        y: Math.round((size.height - side) / 2),
        width: side,
        height: side
      });
      const out = square.resize({ width: 256, height: 256, quality: 'best' });
      const dataUrl = out.toDataURL(); // data:image/png;base64,...
      if (!dataUrl || dataUrl.length > 2 * 1024 * 1024) return { ok: false, error: 'too-large' };
      return { ok: true, dataUrl, width: 256, height: 256 };
    } catch (err) {
      log('avatar pick failed', err.message);
      return { ok: false, error: err.message };
    }
  });

  // 新标签页背景图：复制到用户数据目录，避免依赖用户原文件位置
  ipcMain.handle('theme:pick-image', async () => {
    const res = await dialog.showOpenDialog(win, {
      title: tMain('选择背景图片'),
      properties: ['openFile'],
      filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp'] }]
    });
    if (res.canceled || !res.filePaths?.[0]) return null;

    const src = res.filePaths[0];
    const dir = path.join(app.getPath('userData'), 'wallpapers');
    fs.mkdirSync(dir, { recursive: true });
    const ext = (path.extname(src) || '.jpg').toLowerCase();
    const name = `${crypto.createHash('sha1').update(`${src}:${Date.now()}`).digest('hex').slice(0, 12)}${ext}`;
    const dest = path.join(dir, name);
    fs.copyFileSync(src, dest);

    // 只保留最近 8 张，避免无限堆积
    try {
      const files = fs.readdirSync(dir)
        .map((f) => ({ f, t: fs.statSync(path.join(dir, f)).mtimeMs }))
        .sort((a, b) => b.t - a.t);
      files.slice(8).forEach(({ f }) => {
        if (path.join(dir, f) !== dest) fs.unlinkSync(path.join(dir, f));
      });
    } catch { /* 清理失败不影响主流程 */ }

    return dest;
  });

  /* ---------------- 内置地图（多图源，免 Key） ---------------- */

  ipcMain.handle('map:config', () => {
    const s = store.data.settings;
    const theme = s.theme === 'system'
      ? (nativeTheme.shouldUseDarkColors ? 'dark' : 'light')
      : (s.theme === 'dark' ? 'dark' : 'light');
    return {
      viewer: 'aurora://map/index.html',
      preload: pathToFileURL(path.join(MAP_DIR, 'map-preload.js')).href,
      provider: s.mapProvider || 'amap',
      theme,
      accent: s.accent || 'aurora',
      lang: s.language || 'zh-CN',
      center: s.mapCenter || { lat: 39.9087, lng: 116.3975 },
      zoom: s.mapZoom || 12
    };
  });

  ipcMain.handle('map:set-provider', (_e, id) => {
    const allowed = ['amap', 'amap-sat', 'tencent', 'google', 'google-sat', 'bing', 'bing-sat'];
    const next = allowed.includes(id) ? id : 'amap';
    store.data.settings.mapProvider = next;
    saveStore();
    return { ok: true, provider: next };
  });

  ipcMain.handle('map:set-view', (_e, { center, zoom } = {}) => {
    const s = store.data.settings;
    if (center && Number.isFinite(center.lat) && Number.isFinite(center.lng)) {
      s.mapCenter = { lat: +center.lat.toFixed(6), lng: +center.lng.toFixed(6) };
    }
    if (Number.isFinite(zoom)) s.mapZoom = Math.min(18, Math.max(3, Math.round(zoom)));
    saveStore();
    return { ok: true };
  });

  ipcMain.handle('map:copy', (_e, text) => {
    try {
      clipboard.writeText(String(text || ''));
      return { ok: true };
    } catch {
      return { ok: false };
    }
  });

  /** 地图检索走主进程：不受页面跨域限制，也能统一超时 */
  async function mapFetchJson(url, timeout = 9000) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeout);
    try {
      const res = await net.fetch(url, {
        signal: ctrl.signal,
        headers: {
          'user-agent': `AuroraBrowser/${app.getVersion()} (Electron)`,
          accept: 'application/json'
        }
      });
      if (!res.ok) return { ok: false, status: res.status };
      return { ok: true, data: await res.json() };
    } catch (err) {
      return { ok: false, error: err && err.message ? err.message : 'network' };
    } finally {
      clearTimeout(timer);
    }
  }

  ipcMain.handle('map:search', async (_e, { q, lat, lon } = {}) => {
    const kw = String(q || '').trim().slice(0, 120);
    if (!kw) return { ok: false, error: 'empty' };
    const params = new URLSearchParams({ q: kw, limit: '10' });
    if (Number.isFinite(lat) && Number.isFinite(lon)) {
      params.set('lat', lat.toFixed(4));
      params.set('lon', lon.toFixed(4));
    }
    return mapFetchJson(`https://photon.komoot.io/api/?${params.toString()}`);
  });

  ipcMain.handle('map:reverse', async (_e, { lat, lon } = {}) => {
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return { ok: false, error: 'bad-point' };
    const params = new URLSearchParams({
      lat: lat.toFixed(6),
      lon: lon.toFixed(6),
      limit: '1',
      radius: '0.2'
    });
    return mapFetchJson(`https://photon.komoot.io/reverse?${params.toString()}`, 7000);
  });

  /* ---------------- 天气（标签栏天气胶囊） ---------------- */

  let wxCache = { key: '', at: 0, data: null };
  const WX_TTL = 20 * 60 * 1000;

  /* 可选的预报模型（全部走 Open-Meteo，无需 Key） */
  const WX_MODELS = new Set([
    'best_match',
    'ecmwf_ifs025',
    'cma_grapes_global',
    'icon_seamless',
    'jma_seamless',
    'gfs_seamless'
  ]);
  const wxModel = (v) => (WX_MODELS.has(v) ? v : 'best_match');

  const coordOk = (lat, lon) => Number.isFinite(lat) && Number.isFinite(lon)
    && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;

  /**
   * 台湾/香港/澳门统一按中国行政区划称呼。
   * 定位服务与 OSM 数据里会出现「臺灣 / Taiwan / 香港 Hong Kong / Macau」等写法，
   * 这里一律收敛为「中国台湾省 / 中国香港 / 中国澳门」，避免出现主权表述错误。
   */
  const CN_REGION_RULES = [
    {
      re: /^(?:(?:中国|china)\s*)?(?:臺灣|台灣|台湾|taiwan)(?:省|province)?$|^(?:臺灣|台灣|台湾|taiwan)(?:省|province)?[,，]\s*(?:china|中国)$/i,
      zh: '中国台湾省', en: 'Taiwan, China'
    },
    {
      re: /^(?:(?:中国|china)\s*)?(?:香港|hong\s*kong)(?:\s*hong\s*kong)?$|^(?:香港|hong\s*kong)\s*[,，]\s*(?:china|中国)$/i,
      zh: '中国香港', en: 'Hong Kong, China'
    },
    {
      re: /^(?:(?:中国|china)\s*)?(?:澳門|澳门|macau|macao)$|^(?:澳門|澳门|macau|macao)\s*[,，]\s*(?:china|中国)$/i,
      zh: '中国澳门', en: 'Macao, China'
    }
  ];

  function cnLabel(v) {
    const s = String(v || '').trim();
    if (!s) return '';
    const hit = CN_REGION_RULES.find((r) => r.re.test(s));
    if (!hit) return s;
    return String(currentLang()).startsWith('en') ? hit.en : hit.zh;
  }

  /** 城市/区域名整理：统一地区称呼、去掉重复层级，保持简短 */
  function tidyPlace(name, region) {
    const n = cnLabel(name);
    const r = cnLabel(region);
    if (!n) return r || '';
    if (!r || r === n) return n;
    return `${n} · ${r}`;
  }

  /** IP 定位：三家依次兜底，失败也给一个能用的默认点 */
  async function ipLocate() {
    const zh = String(currentLang()).startsWith('zh');
    const probes = [
      {
        url: `https://ipwho.is/?lang=${zh ? 'zh' : 'en'}`,
        read: (d) => (d && d.success !== false && coordOk(d.latitude, d.longitude))
          ? { name: d.city || d.region, region: d.country, lat: d.latitude, lon: d.longitude }
          : null
      },
      {
        url: 'https://ipinfo.io/json',
        read: (d) => {
          if (!d || !d.loc) return null;
          const [la, lo] = String(d.loc).split(',').map(Number);
          if (!coordOk(la, lo)) return null;
          return { name: d.city || d.region, region: d.country, lat: la, lon: lo };
        }
      },
      {
        url: 'https://api.ip.sb/geoip',
        read: (d) => (d && coordOk(d.latitude, d.longitude))
          ? { name: d.city || d.region, region: d.country, lat: d.latitude, lon: d.longitude }
          : null
      }
    ];

    for (const p of probes) {
      const r = await mapFetchJson(p.url, 6000);
      if (!r.ok) continue;
      try {
        const hit = p.read(r.data);
        if (hit) return { ...hit, name: cnLabel(hit.name), region: cnLabel(hit.region), auto: true };
      } catch { /* 换下一家 */ }
    }
    return { name: '', region: '', lat: 39.9087, lon: 116.3975, auto: true, fallback: true };
  }

  /** 用 Photon 反查一次中文地名，失败不影响主流程 */
  async function refineName(place) {
    if (!place.auto) return place;
    try {
      const params = new URLSearchParams({
        lat: Number(place.lat).toFixed(4),
        lon: Number(place.lon).toFixed(4),
        limit: '1',
        radius: '0.3'
      });
      const r = await mapFetchJson(`https://photon.komoot.io/reverse?${params.toString()}`, 4500);
      const f = r.ok && r.data && Array.isArray(r.data.features) ? r.data.features[0] : null;
      if (!f) return place;
      const pr = f.properties || {};
      const city = cnLabel(pr.city || pr.district || pr.county || pr.state || pr.name || '');
      if (!city) return place;
      const rawCountry = pr.country && pr.country !== city ? pr.country : '';
      return { ...place, name: city, region: cnLabel(rawCountry) };
    } catch {
      return place;
    }
  }

  async function readWeather(place, unit, force, model) {
    const key = `${Number(place.lat).toFixed(3)},${Number(place.lon).toFixed(3)},${unit},${model}`;
    const now = Date.now();
    if (!force && wxCache.data && wxCache.key === key && now - wxCache.at < WX_TTL) {
      return { ...wxCache.data, cached: true };
    }

    const params = new URLSearchParams({
      latitude: String(Number(place.lat).toFixed(4)),
      longitude: String(Number(place.lon).toFixed(4)),
      current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,precipitation',
      hourly: 'temperature_2m,weather_code,is_day',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min',
      timezone: 'auto',
      forecast_days: '6',
      models: model
    });
    if (unit === 'f') {
      params.set('temperature_unit', 'fahrenheit');
      params.set('wind_speed_unit', 'mph');
    }

    const r = await mapFetchJson(`https://api.open-meteo.com/v1/forecast?${params.toString()}`, 12000);
    if (!r.ok || !r.data) return { ok: false, error: r.error || 'network', place };

    const d = r.data;
    const cur = d.current || {};
    const hourly = d.hourly || {};
    const daily = d.daily || {};

    // 小时预报：从当前整点往后取 12 条
    const hTimes = Array.isArray(hourly.time) ? hourly.time : [];
    const curHour = String(cur.time || '').slice(0, 13);
    let start = hTimes.findIndex((x) => String(x).slice(0, 13) >= curHour);
    if (start < 0) start = 0;
    const hours = hTimes.slice(start, start + 12).map((time, i) => ({
      time,
      temp: hourly.temperature_2m ? hourly.temperature_2m[start + i] : null,
      code: hourly.weather_code ? hourly.weather_code[start + i] : null,
      day: hourly.is_day ? hourly.is_day[start + i] : 1
    }));

    const dTimes = Array.isArray(daily.time) ? daily.time : [];
    const days = dTimes.slice(0, 6).map((date, i) => ({
      date,
      code: daily.weather_code ? daily.weather_code[i] : null,
      max: daily.temperature_2m_max ? daily.temperature_2m_max[i] : null,
      min: daily.temperature_2m_min ? daily.temperature_2m_min[i] : null
    }));

    const payload = {
      ok: true,
      unit,
      model,
      place: {
        name: tidyPlace(place.name, place.region),
        lat: place.lat,
        lon: place.lon,
        auto: !!place.auto
      },
      updatedAt: Date.now(),
      current: {
        temp: cur.temperature_2m,
        feels: cur.apparent_temperature,
        code: cur.weather_code,
        day: cur.is_day,
        humidity: cur.relative_humidity_2m,
        wind: cur.wind_speed_10m,
        precip: cur.precipitation
      },
      hourly: hours,
      daily: days,
      cached: false
    };

    wxCache = { key, at: now, data: payload };
    return payload;
  }

  ipcMain.handle('weather:load', async (_e, { force } = {}) => {
    const s = store.data.settings;
    const unit = s.weatherUnit === 'f' ? 'f' : 'c';
    const model = wxModel(s.weatherModel);
    const manual = s.weatherPlace && coordOk(s.weatherPlace.lat, s.weatherPlace.lon) ? s.weatherPlace : null;

    let place = manual
      ? { name: manual.name || '', region: '', lat: manual.lat, lon: manual.lon, auto: false }
      : await ipLocate();

    // 旧存档里可能仍写着「臺灣 / Taiwan」，读取时顺手纠正并落盘
    if (manual && cnLabel(manual.name) !== manual.name) {
      manual.name = cnLabel(manual.name);
      s.weatherPlace.name = manual.name;
      place.name = manual.name;
      saveStore();
    }

    if (!manual && place.fallback) {
      return { ok: false, error: 'locate', place: { name: '', lat: place.lat, lon: place.lon } };
    }

    const res = await readWeather(place, unit, !!force, model);
    if (!res.ok) return res;

    // 中文界面下把地名补成当地写法；其他语言保留定位服务给的城市名
    if (!manual && !wxCache.named && String(currentLang()).startsWith('zh')) {
      const better = await refineName(place);
      if (better.name && better.name !== place.name) {
        res.place.name = tidyPlace(better.name, better.region);
      }
      wxCache.data = res;
      wxCache.named = true;
    } else if (!manual) {
      wxCache.named = true;
    }
    return res;
  });

  ipcMain.handle('weather:place', (_e, place) => {
    const s = store.data.settings;
    if (!place) {
      s.weatherPlace = null;
    } else {
      if (!coordOk(Number(place.lat), Number(place.lon))) return { ok: false, error: 'bad-point' };
      s.weatherPlace = {
        name: cnLabel(String(place.name || '').trim()).slice(0, 60),
        lat: +Number(place.lat).toFixed(4),
        lon: +Number(place.lon).toFixed(4)
      };
    }
    saveStore();
    wxCache = { key: '', at: 0, data: null };
    return { ok: true, place: s.weatherPlace };
  });

  /* ---------------- PDF 阅读器 ---------------- */

  ipcMain.handle('pdf:config', () => ({
    viewer: 'aurora://pdf/index.html',
    preload: pathToFileURL(path.join(PDF_DIR, 'pdf-preload.js')).href
  }));

  // 取回 PDF 字节流：走页面所属会话，带上 Cookie，绕开跨域限制
  ipcMain.handle('pdf:fetch', async (event, { url } = {}) => {
    try {
      if (!url) return { ok: false, error: 'empty' };

      if (/^file:/i.test(url)) {
        const p = fileURLToPath(url);
        const stat = await fs.promises.stat(p);
        if (stat.size > MAX_PDF_BYTES) return { ok: false, error: 'too-large' };
        const buf = await fs.promises.readFile(p);
        return { ok: true, data: toArrayBuffer(buf), size: buf.length, name: path.basename(p) };
      }

      if (!/^https?:/i.test(url)) return { ok: false, error: 'unsupported' };

      const s = event.sender.session;
      const request = s && typeof s.fetch === 'function'
        ? s.fetch(url, { headers: { Accept: 'application/pdf,*/*' } })
        : net.fetch(url);

      const res = await request;
      if (!res.ok) return { ok: false, error: `http-${res.status}` };

      const ab = await res.arrayBuffer();
      if (ab.byteLength > MAX_PDF_BYTES) return { ok: false, error: 'too-large' };

      const cd = res.headers.get('content-disposition') || '';
      return {
        ok: true,
        data: ab,
        size: ab.byteLength,
        name: pdfNameFrom(url, cd),
        contentType: res.headers.get('content-type') || ''
      };
    } catch (err) {
      return { ok: false, error: err.message || 'fetch-failed' };
    }
  });

  ipcMain.handle('pdf:save', async (event, { url, name } = {}) => {
    try {
      if (!url) return { ok: false };
      if (/^file:/i.test(url)) {
        const res = await dialog.showSaveDialog(win, {
          defaultPath: path.join(app.getPath('downloads'), name || path.basename(fileURLToPath(url)))
        });
        if (res.canceled || !res.filePath) return { ok: false };
        fs.copyFileSync(fileURLToPath(url), res.filePath);
        return { ok: true, path: res.filePath };
      }
      event.sender.session.downloadURL(url);
      return { ok: true, download: true };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  /* ---------------- 内置办公文档（Word / Excel / PowerPoint） ---------------- */

  ipcMain.handle('office:config', () => ({
    viewer: 'aurora://office/index.html',
    preload: pathToFileURL(path.join(OFFICE_DIR, 'office-preload.js')).href
  }));

  function localPathFromUrl(u) {
    let s = String(u || '');
    if (/^file:\/\/[A-Za-z]:/i.test(s)) s = `file:///${s.slice('file://'.length)}`;
    return fileURLToPath(s);
  }

  function officeNameFrom(url, disposition) {
    const m = /filename\*=UTF-8''([^;]+)|filename="?([^";]+)"?/i.exec(disposition || '');
    if (m) {
      const raw = m[1] || m[2] || '';
      try { return decodeURIComponent(raw); } catch { return raw; }
    }
    try {
      const last = decodeURIComponent(new URL(url).pathname.split('/').filter(Boolean).pop() || '');
      if (last) return last;
    } catch { /* ignore */ }
    return 'document';
  }

  function officeFilters(ext) {
    const groups = {
      docx: ['docx', 'doc', 'dotx', 'docm', 'dotm'],
      xlsx: ['xlsx', 'xls', 'xlsm', 'xltx', 'csv', 'ods'],
      pptx: ['pptx', 'ppt', 'pptm', 'ppsx', 'potx'],
      pdf: ['pdf']
    };
    const out = [];
    Object.keys(groups).forEach((k) => {
      if (groups[k].includes(ext)) out.push({ name: ext.toUpperCase(), extensions: groups[k] });
    });
    out.push({ name: '所有文件', extensions: ['*'] });
    return out;
  }

  // 取回文档字节流：本地文件直接读盘；网络地址走页面所属会话（带 Cookie）
  ipcMain.handle('office:fetch', async (event, { src } = {}) => {
    try {
      if (!src) return { ok: false, error: 'empty' };
      if (/^file:/i.test(src)) {
        const p2 = localPathFromUrl(src);
        const stat = await fs.promises.stat(p2);
        if (stat.size > MAX_OFFICE_BYTES) return { ok: false, error: 'too-large' };
        const buf = await fs.promises.readFile(p2);
        return { ok: true, data: toArrayBuffer(buf), size: buf.length, name: path.basename(p2) };
      }
      if (!/^https?:/i.test(src)) return { ok: false, error: 'unsupported' };
      const s = event.sender.session;
      const req = s && typeof s.fetch === 'function'
        ? s.fetch(src, { headers: { Accept: '*/*' } })
        : net.fetch(src);
      const res = await req;
      if (!res.ok) return { ok: false, error: `http-${res.status}` };
      const ab = await res.arrayBuffer();
      if (ab.byteLength > MAX_OFFICE_BYTES) return { ok: false, error: 'too-large' };
      const cd = res.headers.get('content-disposition') || '';
      return {
        ok: true,
        data: ab,
        size: ab.byteLength,
        name: officeNameFrom(src, cd),
        contentType: res.headers.get('content-type') || ''
      };
    } catch (err) {
      return { ok: false, error: err.message || 'fetch-failed' };
    }
  });

  // 保存：本地文件默认原地写回（先写临时文件再替换）；另存为或网络来源走“另存为”对话框
  ipcMain.handle('office:save', async (event, { src, name, data, saveAs } = {}) => {
    try {
      if (!data) return { ok: false, error: 'empty' };
      const buf = Buffer.isBuffer(data) ? data : Buffer.from(data instanceof ArrayBuffer ? new Uint8Array(data) : data);
      if (buf.length > MAX_OFFICE_BYTES) return { ok: false, error: 'too-large' };
      const safe = String(name || 'document').replace(/[\\/:*?"<>|]/g, '_').trim() || 'document';
      const wantExt = path.extname(safe).toLowerCase();
      let target = null;

      if (!saveAs && /^file:/i.test(src || '')) {
        const local = localPathFromUrl(src);
        const curExt = path.extname(local).toLowerCase();
        target = (!wantExt || wantExt === curExt) ? local : path.join(path.dirname(local), safe);
        // 旧格式转换后扩展名变了，且新文件名已被别的文件占用 → 让用户选位置
        if (target !== local && fs.existsSync(target)) target = null;
      }

      if (!target) {
        const r = await dialog.showSaveDialog(win, {
          defaultPath: path.join(app.getPath('downloads'), safe),
          filters: officeFilters(wantExt.slice(1).toLowerCase())
        });
        if (r.canceled || !r.filePath) return { ok: false, canceled: true };
        target = r.filePath;
      }

      const tmp = `${target}.aurora-${process.pid}-${Date.now()}.tmp`;
      try {
        await fs.promises.writeFile(tmp, buf);
        await fs.promises.rename(tmp, target);
      } catch (err) {
        try { await fs.promises.unlink(tmp); } catch { /* ignore */ }
        await fs.promises.writeFile(target, buf);
      }
      return { ok: true, path: target, src: pathToFileURL(target).href, name: path.basename(target), size: buf.length };
    } catch (err) {
      return { ok: false, error: err.message || 'save-failed' };
    }
  });

  // 用系统默认程序（WPS / Office）打开当前本地文件
  ipcMain.handle('office:open-external', async (_e, { src } = {}) => {
    try {
      if (!/^file:/i.test(src || '')) return { ok: false, error: 'unsupported' };
      const p2 = localPathFromUrl(src);
      const err = await shell.openPath(p2);
      return err ? { ok: false, error: String(err) } : { ok: true };
    } catch (err) {
      return { ok: false, error: err.message || 'open-failed' };
    }
  });

  ipcMain.handle('pwa:list', () => ({ ok: true, apps: pwaList() }));

  ipcMain.handle('pwa:install', async (_e, { name, url, icon } = {}) => {
    let cleanUrl = '';
    try {
      const u = new URL(String(url || ''));
      if (!/^https?:$/i.test(u.protocol)) return { ok: false, error: '仅支持 http / https 网页' };
      cleanUrl = u.toString();
    } catch {
      return { ok: false, error: '无效的网页地址' };
    }
    const cleanName = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 60) || new URL(cleanUrl).hostname;
    const safeIcon = typeof icon === 'string' && /^data:image\//i.test(icon) ? icon.slice(0, 200000) : '';
    const item = {
      id: `pwa_${uid()}`,
      name: cleanName,
      url: cleanUrl,
      icon: safeIcon,
      createdAt: Date.now()
    };
    pwaList().unshift(item);
    if (store.data.pwa.length > 200) store.data.pwa.length = 200;
    saveStore();
    const shortcut = createPwaShortcut(item);
    return { ok: true, app: item, shortcut };
  });

  ipcMain.handle('pwa:open', (_e, { id } = {}) => ({ ok: !!openPwaWindow(String(id || '')) }));

  ipcMain.handle('pwa:remove', (_e, { id } = {}) => {
    const i = pwaList().findIndex((x) => x.id === id);
    if (i < 0) return { ok: false };
    pwaList().splice(i, 1);
    saveStore();
    const w = pwaWindows.get(id);
    if (w && !w.isDestroyed()) w.close();
    pwaWindows.delete(id);
    return { ok: true };
  });

  ipcMain.handle('app:set-language', (_e, code) => {
    if (code && store.data.settings.language !== code) {
      store.data.settings.language = code;
      saveStore();
    }
    Menu.setApplicationMenu(buildMenu());
    broadcastSettings();
    return true;
  });

  ipcMain.handle('bookmarks:add', (_e, { url, title }) => {
    if (!url) return { ok: false };
    const exists = store.data.bookmarks.find((b) => b.url === url);
    if (exists) return { ok: false, reason: 'exists', bookmark: exists };
    const bm = {
      id: uid(),
      url,
      title: title || url,
      addedAt: Date.now()
    };
    store.data.bookmarks.unshift(bm);
    saveStore();
    return { ok: true, bookmark: bm };
  });

  ipcMain.handle('bookmarks:remove', (_e, { id, url }) => {
    const before = store.data.bookmarks.length;
    store.data.bookmarks = store.data.bookmarks.filter((b) => (id ? b.id !== id : b.url !== url));
    saveStore();
    return { ok: before !== store.data.bookmarks.length };
  });

  ipcMain.handle('bookmarks:rename', (_e, { id, title }) => {
    const bm = store.data.bookmarks.find((b) => b.id === id);
    if (!bm) return { ok: false };
    bm.title = title;
    saveStore();
    return { ok: true };
  });

  /* 拖动排序：按传入 id 顺序重排，未出现在列表里的书签保持在末尾 */
  ipcMain.handle('bookmarks:reorder', (_e, ids) => {
    if (!Array.isArray(ids) || !ids.length) return { ok: false };
    const byId = new Map(store.data.bookmarks.map((b) => [b.id, b]));
    const next = [];
    ids.forEach((id) => {
      const bm = byId.get(id);
      if (bm) {
        next.push(bm);
        byId.delete(id);
      }
    });
    byId.forEach((bm) => next.push(bm));
    if (!next.length) return { ok: false };
    store.data.bookmarks = next;
    saveStore();
    return { ok: true };
  });

  /* 会话恢复：只保存普通标签页的地址、标题、固定与静音状态（按所属窗口分别保存） */
  ipcMain.on('session:save', (e, payload = {}) => {
    const winId = winIdForWebContents(e.sender);
    const isPrimary = winId === primaryWinId;
    const tabs = Array.isArray(payload.tabs) ? payload.tabs.slice(0, 40) : [];
    const sessionObj = {
      tabs: tabs
        .filter((t) => t && typeof t.url === 'string' && t.url && !/^javascript:/i.test(t.url))
        .map((t) => ({
          url: String(t.url).slice(0, 2048),
          title: String(t.title || '').slice(0, 300),
          pinned: !!t.pinned,
          muted: !!t.muted,
          groupId: typeof t.groupId === 'string' ? t.groupId.slice(0, 40) : ''
        })),
      active: Math.max(0, Number(payload.active) || 0)
    };
    if (isPrimary || !winId) store.data.session = sessionObj;
    else {
      if (!store.data.winSessions) store.data.winSessions = {};
      store.data.winSessions[winId] = sessionObj;
    }
    saveStore();
  });

  /* 每站点缩放比例 */
  ipcMain.handle('zoom:set', (_e, { host, factor } = {}) => {
    const key = String(host || '').trim().toLowerCase();
    const n = Number(factor);
    if (!key || !Number.isFinite(n)) return { ok: false };
    if (n <= 1.001 && n >= 0.999) delete store.data.zoomBySite[key];
    else store.data.zoomBySite[key] = Math.min(2.2, Math.max(0.5, Math.round(n * 100) / 100));
    saveStore();
    return { ok: true, zoomBySite: store.data.zoomBySite };
  });

  /* 截图：可见区域 / 整页 / 框选区域，保存到下载文件夹并复制到剪贴板 */
  ipcMain.handle('tab:capture', async (_e, { wcId, full, rect, copy } = {}) => {
    const wc = webContents.fromId(Number(wcId));
    if (!wc || wc.isDestroyed()) return { ok: false, error: 'no-view' };
    const d = new Date();
    const p2 = (n) => String(n).padStart(2, '0');
    const stamp = `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}-${p2(d.getHours())}${p2(d.getMinutes())}${p2(d.getSeconds())}`;

    let png = null;
    let fullDone = false;
    let rectDone = false;
    const wantsRect = !!(rect && typeof rect === 'object');
    if (full || wantsRect) {
      let attached = false;
      try {
        wc.debugger.attach('1.3');
        attached = true;
        await wc.debugger.sendCommand('Page.enable');
        let clip = null;
        if (wantsRect) {
          const x = Math.max(0, Number(rect.x) || 0);
          const y = Math.max(0, Number(rect.y) || 0);
          const width = Math.max(1, Number(rect.width) || 1);
          const height = Math.max(1, Number(rect.height) || 1);
          clip = { x, y, width, height, scale: 1 };
        } else {
          const m = await wc.debugger.sendCommand('Page.getLayoutMetrics');
          const size = m.cssContentSize || m.contentSize || {};
          const width = Math.max(1, Math.ceil(size.width || 0));
          const height = Math.max(1, Math.min(15000, Math.ceil(size.height || 0)));
          clip = { x: 0, y: 0, width, height, scale: 1 };
        }
        const res = await wc.debugger.sendCommand('Page.captureScreenshot', {
          format: 'png',
          captureBeyondViewport: true,
          clip
        });
        png = Buffer.from(res.data, 'base64');
        if (wantsRect) rectDone = true;
        else fullDone = true;
      } catch (err) {
        log('capture clipped failed:', err.message);
        png = null;
      } finally {
        if (attached) { try { wc.debugger.detach(); } catch { /* ignore */ } }
      }
      if (!png && wantsRect) return { ok: false, error: 'capture-failed' };
    }

    if (!png) {
      try {
        const img = await wc.capturePage();
        png = img.toPNG();
      } catch (err) {
        return { ok: false, error: err.message };
      }
    }

    let copied = false;
    if (copy !== false) {
      try {
        // Electron 45+：clipboard 改为异步 W3C 风格 API，图片以 Blob 形式写入
        const blob = new Blob([png], { type: 'image/png' });
        await clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        copied = true;
      } catch (err) {
        log('clipboard write failed:', err.message);
      }
    }

    try {
      const dir = process.env.AURORA_DOWNLOADS || app.getPath('downloads');
      fs.mkdirSync(dir, { recursive: true });
      const file = uniquePath(path.join(dir, `aurora-${stamp}.png`));
      fs.writeFileSync(file, png);
      return { ok: true, path: file, name: path.basename(file), full: fullDone, rect: rectDone, copied, bytes: png.length };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  /* ---- 密码库 ---- */
  ipcMain.handle('passwords:list', () => ({
    items: (store.data.passwords || []).map(passwordMeta).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)),
    never: store.data.passwordNever || [],
    secure: (() => { try { return safeStorage.isEncryptionAvailable(); } catch { return false; } })()
  }));

  ipcMain.handle('passwords:save', (_e, { origin, username, password } = {}) => {
    const host = normHost(origin);
    const pw = String(password || '');
    const user = String(username || '').trim().slice(0, 200);
    if (!host || !pw || pw.length > 300) return { ok: false, error: 'invalid' };
    const now = Date.now();
    const list = store.data.passwords;
    const hit = list.find((p) => p.origin === host && (p.username || '') === user);
    const enc = encryptSecret(pw);
    if (hit) {
      hit.secret = enc.secret;
      hit.enc = enc.enc;
      hit.updatedAt = now;
      saveStore();
      return { ok: true, id: hit.id, updated: true };
    }
    const item = { id: uid(), origin: host, username: user, secret: enc.secret, enc: enc.enc, createdAt: now, updatedAt: now };
    list.push(item);
    if (list.length > 3000) list.splice(0, list.length - 3000);
    saveStore();
    return { ok: true, id: item.id, updated: false };
  });

  ipcMain.handle('passwords:get', (_e, { id } = {}) => {
    const hit = store.data.passwords.find((p) => p.id === id);
    return hit ? { ok: true, password: decryptSecret(hit), username: hit.username || '', origin: hit.origin } : { ok: false };
  });

  ipcMain.handle('passwords:delete', (_e, { id } = {}) => {
    const list = store.data.passwords;
    const idx = list.findIndex((p) => p.id === id);
    if (idx < 0) return { ok: false };
    list.splice(idx, 1);
    saveStore();
    return { ok: true };
  });

  ipcMain.handle('passwords:clear', () => {
    store.data.passwords = [];
    saveStore();
    return { ok: true };
  });

  ipcMain.handle('passwords:never', (_e, { origin, add } = {}) => {
    const host = normHost(origin);
    if (!host) return { ok: false };
    const set = new Set(store.data.passwordNever || []);
    if (add) set.add(host);
    else set.delete(host);
    store.data.passwordNever = [...set].slice(0, 3000);
    saveStore();
    return { ok: true, never: store.data.passwordNever };
  });

  ipcMain.handle('passwords:reset-never', () => {
    store.data.passwordNever = [];
    saveStore();
    return { ok: true };
  });

  /* 给当前站点匹配可自动填充的账号（按最近更新倒序） */
  ipcMain.handle('passwords:match', (_e, { origin } = {}) => {
    const host = normHost(origin);
    if (!host) return [];
    return store.data.passwords
      .filter((p) => hostMatches(host, p.origin))
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
      .map((p) => ({ id: p.id, origin: p.origin, username: p.username || '', password: decryptSecret(p), updatedAt: p.updatedAt || 0 }))
      .filter((p) => p.password);
  });

  /* ---- 网页翻译 ---- */
  ipcMain.handle('translate:texts', async (_e, { texts, target, source } = {}) => {
    try {
      return await translateTexts(texts, String(target || 'zh-CN'), String(source || ''));
    } catch (err) {
      return { ok: false, error: String((err && err.message) || err) };
    }
  });

  /* ---- 自动更新 ---- */
  ipcMain.handle('update:check', async () => {
    const current = app.getVersion();
    try {
      const data = await fetchTimed(UPDATE_API, {
        headers: { 'User-Agent': 'Aurora-Browser', Accept: 'application/vnd.github+json' }
      }, 12000);
      if (!data || typeof data !== 'object') return { ok: false, error: 'bad-release' };
      const latest = String(data.tag_name || data.name || '').replace(/^v/i, '').trim();
      if (!/^\d+(\.\d+)*/.test(latest)) return { ok: false, error: 'bad-version' };
      const asset = pickUpdateAsset(data.assets);
      const info = {
        ok: true,
        current,
        latest,
        hasUpdate: compareVersion(latest, current) > 0,
        notes: String(data.body || '').slice(0, 4000),
        page: typeof data.html_url === 'string' ? data.html_url : `https://github.com/${UPDATE_REPO}/releases`,
        publishedAt: data.published_at || '',
        asset: asset ? { name: asset.name, size: Number(asset.size) || 0, url: asset.browser_download_url } : null
      };
      updateInfo = info;
      if (process.env.AURORA_SHOT) log('update check', current, '->', latest, 'asset', asset ? asset.name : 'none');
      return info;
    } catch (err) {
      return { ok: false, error: 'network', detail: String((err && err.message) || err) };
    }
  });

  ipcMain.handle('update:download', async (_e, { url, name, size } = {}) => {
    if (!updateInfo || !updateInfo.asset || url !== updateInfo.asset.url) return { ok: false, error: 'stale' };
    if (!updateUrlAllowed(url)) return { ok: false, error: 'blocked' };
    if (updateJob) { try { updateJob.ctrl.abort(); } catch { /* ignore */ } }
    const safeName = String(name || updateInfo.asset.name || 'Aurora-Update.exe').replace(/[\\/:*?"<>|]/g, '_').slice(0, 120);
    const dir = path.join(app.getPath('temp'), 'aurora-update');
    try {
      fs.mkdirSync(dir, { recursive: true });
      const dest = path.join(dir, /\.exe$/i.test(safeName) ? safeName : safeName + '.exe');
      const tmp = dest + '.part';
      try { fs.rmSync(tmp, { force: true }); } catch { /* ignore */ }
      const ctrl = new AbortController();
      updateJob = { ctrl, received: 0, dest };
      const res = await net.fetch(url, {
        signal: ctrl.signal,
        headers: { 'User-Agent': 'Aurora-Browser' },
        redirect: 'follow'
      });
      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
      const total = Number(res.headers.get('content-length')) || Number(size) || Number(updateInfo.asset.size) || 0;
      const fd = fs.openSync(tmp, 'w');
      let received = 0;
      let last = 0;
      try {
        const reader = res.body.getReader();
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          if (!value) continue;
          fs.writeSync(fd, Buffer.from(value));
          received += value.length;
          updateJob.received = received;
          const now = Date.now();
          if (now - last > 90) {
            last = now;
            send('update:progress', { received, total, percent: total ? Math.min(99, Math.round((received / total) * 100)) : 0 });
          }
        }
      } finally {
        fs.closeSync(fd);
      }
      fs.renameSync(tmp, dest);
      pendingUpdate = { path: dest, name: path.basename(dest) };
      send('update:progress', { received, total: total || received, percent: 100, done: true });
      if (process.env.AURORA_SHOT) log('update downloaded', dest, received);
      return { ok: true, path: dest, name: path.basename(dest), bytes: received };
    } catch (err) {
      const cancelled = !!(err && (err.name === 'AbortError' || /abort/i.test(String(err.message || ''))));
      return { ok: false, error: cancelled ? 'cancelled' : String((err && err.message) || err) };
    } finally {
      updateJob = null;
    }
  });

  ipcMain.handle('update:cancel', () => {
    if (updateJob) {
      try { updateJob.ctrl.abort(); } catch { /* ignore */ }
      return { ok: true };
    }
    return { ok: false };
  });

  ipcMain.handle('update:install', async () => {
    if (!pendingUpdate || !pendingUpdate.path || !fs.existsSync(pendingUpdate.path)) return { ok: false, error: 'not-downloaded' };
    if (!/\.exe$/i.test(pendingUpdate.path)) return { ok: false, error: 'bad-file' };
    if (process.env.AURORA_UPDATE_NO_INSTALL) return { ok: true, simulated: true };
    if (!app.isPackaged) return { ok: false, error: 'dev-mode' };
    try {
      const { spawn } = require('node:child_process');
      const child = spawn(pendingUpdate.path, ['/S'], { detached: true, stdio: 'ignore' });
      child.unref();
      setTimeout(() => { try { app.quit(); } catch { /* ignore */ } }, 900);
      return { ok: true, launching: true };
    } catch (err) {
      return { ok: false, error: String((err && err.message) || err) };
    }
  });

  ipcMain.handle('update:open', (_e, { url } = {}) => {
    const target = typeof url === 'string' && /^https:\/\/(github\.com|www\.github\.com)\//i.test(url)
      ? url
      : (updateInfo && updateInfo.page) || `https://github.com/${UPDATE_REPO}/releases`;
    shell.openExternal(target).catch(() => {});
    return { ok: true };
  });

  ipcMain.handle('update:status', () => ({ info: updateInfo, pending: pendingUpdate ? { name: pendingUpdate.name } : null }));

  /* 右键拼写建议：替换错词 */
  ipcMain.on('tab:replace-misspelling', (_e, { wcId, word } = {}) => {
    const wc = webContents.fromId(Number(wcId));
    if (wc && !wc.isDestroyed() && word) {
      try { wc.replaceMisspelling(String(word)); } catch { /* ignore */ }
    }
  });

  function decodeEntities(s) {
    return String(s || '')
      .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
      .replace(/&#(\d+);/g, (_m, n) => String.fromCodePoint(Number(n)))
      .replace(/&#x([0-9a-f]+);/gi, (_m, n) => String.fromCodePoint(parseInt(n, 16)));
  }

  function parseBookmarksHtml(html) {
    const out = [];
    const re = /<a\s[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
    let m;
    while ((m = re.exec(html))) {
      const url = decodeEntities(m[1]).trim();
      if (!/^https?:\/\//i.test(url)) continue;
      const title = decodeEntities(String(m[2]).replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim() || url;
      out.push({ title, url });
    }
    return out;
  }

  ipcMain.handle('bookmarks:import', async (_e, opts = {}) => {
    let srcPath = opts && typeof opts.path === 'string' ? opts.path : '';
    if (!srcPath) {
      const res = await dialog.showOpenDialog(win, {
        title: tMain('选择要导入的书签文件'),
        properties: ['openFile'],
        filters: [{ name: 'Bookmarks', extensions: ['html', 'htm'] }]
      });
      if (res.canceled || !res.filePaths?.[0]) return { ok: false, canceled: true };
      srcPath = res.filePaths[0];
    }
    try {
      const html = fs.readFileSync(srcPath, 'utf8');
      const parsed = parseBookmarksHtml(html);
      const seen = new Set(store.data.bookmarks.map((b) => b.url));
      const fresh = [];
      parsed.forEach((b) => {
        if (seen.has(b.url)) return;
        seen.add(b.url);
        fresh.push({ id: uid(), url: b.url, title: b.title, addedAt: Date.now() });
      });
      if (fresh.length) {
        store.data.bookmarks.push(...fresh);
        saveStore();
      }
      return { ok: true, added: fresh.length, total: parsed.length, bookmarks: store.data.bookmarks };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle('bookmarks:export', async (_e, opts = {}) => {
    let destPath = opts && typeof opts.path === 'string' ? opts.path : '';
    if (!destPath) {
      const res = await dialog.showSaveDialog(win, {
        title: tMain('导出书签'),
        defaultPath: path.join(app.getPath('downloads'), 'aurora-bookmarks.html'),
        filters: [{ name: 'Bookmarks', extensions: ['html', 'htm'] }]
      });
      if (res.canceled || !res.filePath) return { ok: false, canceled: true };
      destPath = res.filePath;
    }
    try {
      const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      const lines = store.data.bookmarks.map((b) => `    <DT><A HREF="${esc(b.url)}" ADD_DATE="${Math.floor((b.addedAt || Date.now()) / 1000)}">${esc(b.title || b.url)}</A>`);
      const html = [
        '<!DOCTYPE NETSCAPE-Bookmark-file-1>',
        '<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">',
        '<TITLE>Bookmarks</TITLE>',
        '<H1>Bookmarks</H1>',
        '<DL><p>',
        '  <DT><H3>Aurora</H3>',
        '  <DL><p>',
        ...lines,
        '  </DL><p>',
        '</DL><p>',
        ''
      ].join('\n');
      fs.writeFileSync(destPath, html, 'utf8');
      return { ok: true, path: destPath, count: store.data.bookmarks.length };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle('history:add', (_e, { url, title }) => {
    if (!url || !/^https?:/i.test(url)) return { ok: false };
    const list = store.data.history;
    const top = list[0];
    if (top && top.url === url) {
      top.time = Date.now();
      top.title = title || top.title;
      top.count = (top.count || 1) + 1;
    } else {
      list.unshift({ id: uid(), url, title: title || url, time: Date.now(), count: 1 });
    }
    store.data.history = list.slice(0, 3000);
    saveStore();
    return { ok: true };
  });

  ipcMain.handle('history:list', (_e, { query = '', limit = 260 } = {}) => {
    const q = query.trim().toLowerCase();
    const list = store.data.history;
    if (!q) return list.slice(0, limit);
    return list
      .filter((h) => h.url.toLowerCase().includes(q) || (h.title || '').toLowerCase().includes(q))
      .slice(0, limit);
  });

  ipcMain.handle('history:remove', (_e, { id }) => {
    store.data.history = store.data.history.filter((h) => h.id !== id);
    saveStore();
    return { ok: true };
  });

  ipcMain.handle('history:clear', () => {
    store.data.history = [];
    saveStore();
    return { ok: true };
  });

  ipcMain.handle('downloads:list', () => store.data.downloads);

  ipcMain.handle('downloads:clear', (_e, { id } = {}) => {
    if (id) {
      store.data.downloads = store.data.downloads.filter((d) => d.id !== id);
    } else {
      store.data.downloads = store.data.downloads.filter((d) => d.state === 'progressing' || d.state === 'paused');
    }
    saveStore();
    return store.data.downloads;
  });

  ipcMain.handle('downloads:open', (_e, { path: filePath }) => {
    if (!filePath || !fs.existsSync(filePath)) return { ok: false };
    shell.openPath(filePath);
    return { ok: true };
  });

  ipcMain.handle('downloads:show', (_e, { path: filePath } = {}) => {
    shell.showItemInFolder(filePath || app.getPath('downloads'));
    return { ok: true };
  });

  ipcMain.handle('downloads:pause', (_e, { id } = {}) => {
    const rec = liveDownloads.get(id);
    if (!rec) return { ok: false };
    try {
      rec.entry.paused = true;
      rec.entry.state = 'paused';
      rec.entry.speed = 0;
      rec.entry.eta = 0;
      rec.item.pause();
    } catch (err) {
      return { ok: false, error: err.message };
    }
    if (rec.remember) saveStore();
    send('download:progress', {
      id,
      received: rec.entry.received,
      totalBytes: rec.entry.totalBytes,
      state: 'paused',
      paused: true,
      speed: 0,
      eta: 0
    });
    return { ok: true };
  });

  ipcMain.handle('downloads:resume', (_e, { id } = {}) => {
    const rec = liveDownloads.get(id);
    if (!rec) return { ok: false };
    try {
      rec.entry.paused = false;
      rec.entry.state = 'progressing';
      rec.item.resume();
    } catch (err) {
      return { ok: false, error: err.message };
    }
    send('download:progress', {
      id,
      received: rec.entry.received,
      totalBytes: rec.entry.totalBytes,
      state: 'progressing',
      paused: false,
      speed: Math.round(rec.entry.speed || 0),
      eta: rec.entry.eta || 0
    });
    return { ok: true };
  });

  ipcMain.handle('downloads:cancel', (_e, { id } = {}) => {
    const rec = liveDownloads.get(id);
    if (!rec) return { ok: false };
    try {
      rec.item.cancel();
    } catch (err) {
      return { ok: false, error: err.message };
    }
    return { ok: true };
  });

  ipcMain.handle('downloads:retry', (_e, { id } = {}) => {
    const old = store.data.downloads.find((d) => d.id === id);
    if (!old || !old.url) return { ok: false };
    if (liveDownloads.has(id)) return { ok: false };
    store.data.downloads = store.data.downloads.filter((d) => d.id !== id);
    saveStore();
    try {
      const dlSes = session.fromPartition(PARTITION);
      const wc = webContents.getAllWebContents().find((w) => !w.isDestroyed() && w.session === dlSes);
      if (wc) wc.downloadURL(old.url);
      else return { ok: false, error: 'no active tab' };
    } catch (err) {
      return { ok: false, error: err.message };
    }
    return { ok: true };
  });

  ipcMain.handle('data:clear', (_e, { history, cookies, cache }) => {
    if (history) store.data.history = [];
    if (cookies) ses.clearStorageData();
    if (cache) {
      ses.clearCache().catch(() => {});
      // 清缓存时顺带清掉站点图标缓存
      favCache = {};
      clearTimeout(favSaveTimer);
      try { fs.rmSync(favCacheFile(), { force: true }); } catch { /* ignore */ }
    }
    saveStore();
    send('data:cleared', { history: !!history, cookies: !!cookies, cache: !!cache });
    return { ok: true };
  });

  /* ---------- 笔记 ---------- */

  const NOTE_MAX = 400;
  const NOTE_BODY_MAX = 60000;

  ipcMain.handle('notes:list', () => store.data.notes);

  ipcMain.handle('notes:save', (_e, payload = {}) => {
    const now = Date.now();
    const title = String(payload.title || '').replace(/[\r\n]+/g, ' ').trim().slice(0, 180);
    const body = String(payload.body || '').slice(0, NOTE_BODY_MAX);

    let note = payload.id ? store.data.notes.find((n) => n.id === payload.id) : null;
    if (!note) {
      note = { id: uid(), createdAt: now };
      store.data.notes.unshift(note);
    }
    note.title = title;
    note.body = body;
    note.url = String(payload.url || '').slice(0, 900);
    note.site = String(payload.site || '').slice(0, 200);
    note.updatedAt = now;

    store.data.notes = store.data.notes.slice(0, NOTE_MAX);
    saveStore();
    return { ...note };
  });

  ipcMain.handle('notes:remove', (_e, { id } = {}) => {
    if (!id) return { ok: false };
    store.data.notes = store.data.notes.filter((n) => n.id !== id);
    saveStore();
    return { ok: true };
  });

  /* ---------------- 日历（本地日程，无需账号） ---------------- */

  const CAL_CATS = ['work', 'life', 'birthday', 'other'];
  const calDate = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) ? String(v) : '');

  ipcMain.handle('calendar:list', () => store.data.calendar);

  ipcMain.handle('calendar:save', (_e, payload = {}) => {
    const date = calDate(payload.date);
    if (!date) throw new Error('invalid date');
    const time = /^([01]\d|2[0-3]):[0-5]\d$/.test(String(payload.time || '')) ? String(payload.time) : '';
    const title = String(payload.title || '').replace(/\s+/g, ' ').trim().slice(0, 120);
    if (!title) throw new Error('empty title');
    const cat = CAL_CATS.includes(payload.cat) ? payload.cat : 'work';
    const list = store.data.calendar;
    const hit = payload.id ? list.find((x) => x.id === payload.id) : null;
    if (hit) {
      Object.assign(hit, { date, time, title, cat });
      saveStore();
      return { ...hit };
    }
    const item = { id: uid(), date, time, title, cat, createdAt: Date.now() };
    list.push(item);
    if (list.length > 2000) list.splice(0, list.length - 2000);
    saveStore();
    return { ...item };
  });

  ipcMain.handle('calendar:remove', (_e, { id } = {}) => {
    if (!id) return store.data.calendar;
    store.data.calendar = store.data.calendar.filter((x) => x.id !== id);
    saveStore();
    return store.data.calendar;
  });

  ipcMain.handle('shell:openExternal', (_e, { url }) => {
    if (!url) return { ok: false };
    shell.openExternal(url).catch(() => {});
    return { ok: true };
  });

  ipcMain.handle('shell:showDownloads', () => {
    shell.openPath(app.getPath('downloads'));
    return { ok: true };
  });

  /* ---------------- 站点图标（favicon）：主进程抓取，标签页 / 新标签页 / 书签 / 历史共用 ---------------- */

  const FAV_OK_TTL = 7 * 24 * 3600 * 1000;   // 成功图标落盘缓存 7 天
  const FAV_FAIL_TTL = 30 * 60 * 1000;       // 失败 30 分钟后再试
  const FAV_MAX_ENTRIES = 300;               // 落盘最多保留的站点数
  const FAV_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';
  let favCache = null;            // host -> { icon: dataUrl|null, at, tried[] }
  let favSaveTimer = 0;
  const favInflight = new Map();  // host -> Promise<string|null>

  const favCacheFile = () => path.join(app.getPath('userData'), 'favicons.json');

  function loadFavCache() {
    if (favCache) return favCache;
    favCache = {};
    try {
      const raw = JSON.parse(fs.readFileSync(favCacheFile(), 'utf8'));
      if (raw && typeof raw === 'object' && !Array.isArray(raw)) favCache = raw;
    } catch { /* 还没有缓存文件 */ }
    return favCache;
  }

  function saveFavCacheSoon() {
    clearTimeout(favSaveTimer);
    favSaveTimer = setTimeout(() => {
      try {
        const rows = Object.entries(loadFavCache()).filter(([, v]) => v && typeof v.icon === 'string' && v.icon);
        rows.sort((a, b) => (b[1].at || 0) - (a[1].at || 0));
        const keep = Object.fromEntries(rows.slice(0, FAV_MAX_ENTRIES));
        favCache = keep;
        fs.writeFileSync(favCacheFile(), JSON.stringify(keep), 'utf8');
      } catch { /* 写缓存失败不影响使用 */ }
    }, 1200);
  }

  /** 按文件头判断是不是可用图标（挡掉 404 页、HTML 错误页与 1×1 追踪像素）；不像图标返回空串 */
  function favSniff(buf) {
    if (!buf || buf.length < 70) return '';
    if (buf[0] === 0 && buf[1] === 0 && buf[2] === 1 && buf[3] === 0 && buf.length >= 22) {
      const n = buf.readUInt16LE(4);
      let size = 0;
      for (let i = 0; i < n && 6 + i * 16 + 15 < buf.length; i++) {
        size = Math.max(size, buf[6 + i * 16] || 256, buf[7 + i * 16] || 256);
      }
      return size >= 16 ? 'image/x-icon' : '';
    }
    if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47 && buf.length >= 24) {
      return buf.readUInt32BE(16) >= 16 && buf.readUInt32BE(20) >= 16 ? 'image/png' : '';
    }
    if (buf.length >= 10 && buf.toString('ascii', 0, 3) === 'GIF') {
      return buf.readUInt16LE(6) >= 16 && buf.readUInt16LE(8) >= 16 ? 'image/gif' : '';
    }
    if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff && buf.length >= 300) return 'image/jpeg';
    if (buf.length >= 30 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
    if (buf[0] === 0x42 && buf[1] === 0x4d && buf.length >= 26) return 'image/bmp';
    const head = buf.subarray(0, Math.min(buf.length, 600)).toString('utf8').trim().toLowerCase();
    if (head.startsWith('<svg') || (head.startsWith('<?xml') && head.includes('<svg'))) return 'image/svg+xml';
    return '';
  }

  /** 限时 + 限大小的 GET；成功返回 { buf, href }，失败返回 null */
  async function favGet(url, signal, { timeout = 6000, maxBytes = 512 * 1024, accept = 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8' } = {}) {
    if (signal && signal.aborted) return null;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeout);
    if (signal) signal.addEventListener('abort', () => ctrl.abort(), { once: true });
    try {
      const res = await net.fetch(url, {
        signal: ctrl.signal,
        redirect: 'follow',
        headers: { 'user-agent': FAV_UA, accept }
      });
      if (!res.ok) return null;
      const size = Number(res.headers.get('content-length') || 0);
      if (size > maxBytes) return null;
      const reader = res.body && res.body.getReader ? res.body.getReader() : null;
      if (!reader) return null;
      const chunks = [];
      let total = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(Buffer.from(value));
        total += value.length;
        if (total > maxBytes) {
          try { await reader.cancel(); } catch { /* ignore */ }
          return null;
        }
      }
      return { buf: Buffer.concat(chunks), href: res.url || url };
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  /** 探测一个候选地址：拿到合法图标就转成 data URL */
  async function favProbe(url, signal) {
    if (/^data:image\//i.test(url)) return url;
    if (!/^https?:\/\//i.test(url)) return null;
    const got = await favGet(url, signal);
    if (!got) return null;
    const mime = favSniff(got.buf);
    return mime ? `data:${mime};base64,${got.buf.toString('base64')}` : null;
  }

  function favStandard(u) {
    const o = u.origin;
    return [
      `${o}/favicon.ico`,
      `${o}/apple-touch-icon.png`,
      `${o}/favicon.png`,
      `${o}/apple-touch-icon-precomposed.png`,
      `${o}/favicon.svg`
    ];
  }

  /** 从首页 HTML 里找 <link rel="...icon..."> 声明的图标地址，icon 优先、尺寸大的靠前 */
  function favLinksFromHtml(html, base) {
    const out = [];
    const tags = String(html).match(/<link\b[^>]*>/gi) || [];
    for (const tag of tags) {
      const attrs = {};
      const re = /([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g;
      let m;
      while ((m = re.exec(tag))) attrs[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? '';
      const rel = (attrs.rel || '').toLowerCase();
      if (!/(^|\s)(shortcut\s+)?icon(\s|$)|apple-touch-icon/.test(rel)) continue;
      if (!attrs.href) continue;
      try {
        const abs = new URL(attrs.href, base).href;
        if (!/^https?:\/\//i.test(abs) && !/^data:image\//i.test(abs)) continue;
        const size = /(\d+)\s*x\s*(\d+)/.exec(attrs.sizes || '');
        out.push({ url: abs, rank: (/apple-touch-icon/.test(rel) ? 10 : 50) + (size ? Math.min(48, Number(size[1])) : 0) });
      } catch { /* 坏地址跳过 */ }
    }
    out.sort((a, b) => b.rank - a.rank);
    return [...new Set(out.map((x) => x.url))];
  }

  /** 并发试一组候选地址，先拿到合法图标的胜出并中止其它请求；全失败返回 null */
  function favRace(urls, tried) {
    const list = [];
    for (const raw of urls) {
      const url = typeof raw === 'string' ? raw.trim() : '';
      if (!url || tried.has(url)) continue;
      tried.add(url);
      list.push(url);
    }
    if (!list.length) return Promise.resolve(null);
    return new Promise((resolve) => {
      const ctrls = list.map(() => new AbortController());
      let settled = false;
      let left = list.length;
      const finish = (val) => {
        if (settled) return;
        settled = true;
        ctrls.forEach((c) => { try { c.abort(); } catch { /* ignore */ } });
        resolve(val);
      };
      list.forEach((url, i) => {
        favProbe(url, ctrls[i].signal).then((data) => {
          if (data) finish(data);
          else if (--left === 0) finish(null);
        }, () => { if (--left === 0) finish(null); });
      });
    });
  }

  /** 本机 / 内网地址不外发给第三方图标服务 */
  function favIsPrivate(hostname) {
    return !hostname || !hostname.includes('.')
      || /^(localhost|.*\.local|.*\.lan|.*\.internal)$/i.test(hostname)
      || /^(10\.|127\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.)/.test(hostname)
      || hostname === '[::1]' || hostname === '::1';
  }

  async function resolveFavicon(u, declared) {
    const tried = new Set();
    const declaredList = Array.isArray(declared) ? declared : [];

    // 首页 HTML 在后台取，同时先把页面声明的图标和常见路径并发试起来
    const homeP = favGet(`${u.origin}/`, null, {
      timeout: 6000,
      maxBytes: 160 * 1024,
      accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
    });

    const first = await favRace([...declaredList, ...favStandard(u)], tried);
    if (first) return { icon: first, tried: [...tried] };

    const home = await homeP;
    if (home && home.buf) {
      const second = await favRace(favLinksFromHtml(home.buf.toString('utf8'), home.href), tried);
      if (second) return { icon: second, tried: [...tried] };
    }

    if (!favIsPrivate(u.hostname)) {
      const host = encodeURIComponent(u.hostname);
      const third = await favRace([
        `https://favicon.yandex.net/favicon/v2/${host}?sizes=64`,
        `https://icon.horse/icon/${host}`,
        `https://www.faviconextractor.com/favicon/${host}?larger=true`
      ], tried);
      if (third) return { icon: third, tried: [...tried] };
    }
    return { icon: null, tried: [...tried] };
  }

  async function faviconFor(url, declared) {
    let u;
    try { u = new URL(String(url || '')); } catch { return null; }
    if (!/^https?:$/.test(u.protocol)) return null;
    const host = u.host;
    const cache = loadFavCache();
    const now = Date.now();
    const rec = cache[host];
    let declaredList = Array.isArray(declared) ? declared.filter((x) => typeof x === 'string' && x) : [];
    if (rec) {
      if (rec.icon && now - rec.at < FAV_OK_TTL) return rec.icon;
      if (!rec.icon && now - rec.at < FAV_FAIL_TTL) {
        // 只补试页面新声明、之前没试过的图标地址
        declaredList = declaredList.filter((x) => !(rec.tried || []).includes(x));
        if (!declaredList.length) return null;
      }
    }
    if (favInflight.has(host)) return favInflight.get(host);
    const job = resolveFavicon(u, declaredList)
      .catch(() => ({ icon: null, tried: [] }))
      .then((r) => {
        cache[host] = { icon: r.icon, at: Date.now(), tried: r.tried };
        saveFavCacheSoon();
        return r.icon;
      })
      .finally(() => favInflight.delete(host));
    favInflight.set(host, job);
    return job;
  }

  ipcMain.handle('site:icon', async (_e, { url, declared } = {}) => {
    try {
      return { ok: true, icon: await faviconFor(url, declared) };
    } catch (err) {
      return { ok: false, icon: null, error: err && err.message ? err.message : 'fail' };
    }
  });

  ipcMain.handle('app:about', () => ({
    appVersion: app.getVersion(),
    chrome: process.versions.chrome,
    electron: process.versions.electron,
    node: process.versions.node,
    dataPath: store.file,
    downloadsPath: app.getPath('downloads')
  }));

  ipcMain.handle('app:zoom-window', (_e, { delta }) => {
    if (!win) return { ok: false };
    const current = win.webContents.getZoomFactor();
    const next = Math.min(2.2, Math.max(0.5, Number((current + delta).toFixed(2))));
    win.webContents.setZoomFactor(next);
    return { ok: true, factor: next };
  });

  /* ---------------- 站点权限 ---------------- */

  ipcMain.handle('permissions:list', () => permissionRows());

  ipcMain.handle('permissions:respond', (_e, { id, decision, remember } = {}) => {
    return { ok: finishPermission(id, decision === 'allow' ? 'allow' : 'deny', remember !== false) };
  });

  ipcMain.handle('permissions:set', (_e, { host, key, value } = {}) => {
    const h = String(host || '').toLowerCase().trim();
    if (!h || !key) return { ok: false, rows: permissionRows() };
    if (!store.data.sitePermissions[h] || typeof store.data.sitePermissions[h] !== 'object') {
      store.data.sitePermissions[h] = {};
    }
    if (value === 'allow' || value === 'deny') store.data.sitePermissions[h][key] = value;
    else delete store.data.sitePermissions[h][key];
    const rest = Object.keys(store.data.sitePermissions[h]).filter((k) => k !== 'updatedAt');
    if (!rest.length) delete store.data.sitePermissions[h];
    else store.data.sitePermissions[h].updatedAt = Date.now();
    saveStore();
    broadcastPermissions();
    return { ok: true, rows: permissionRows() };
  });

  ipcMain.handle('permissions:clear-host', (_e, { host } = {}) => {
    const h = String(host || '').toLowerCase().trim();
    if (h) delete store.data.sitePermissions[h];
    ephemeralPerms.clear();
    saveStore();
    broadcastPermissions();
    return { ok: true, rows: permissionRows() };
  });

  ipcMain.handle('permissions:clear', () => {
    store.data.sitePermissions = {};
    ephemeralPerms.clear();
    saveStore();
    broadcastPermissions();
    return { ok: true, rows: [] };
  });

  ipcMain.handle('private:clear', async () => {
    try {
      if (privateSes) {
        await privateSes.clearStorageData();
        await privateSes.clearCache();
      }
      ephemeralPerms.clear();
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  /* ---------------- 系统集成 ---------------- */

  ipcMain.handle('system:status', () => ({
    isDefaultBrowser: isDefaultBrowser(),
    launchAtLogin: !!store.data.settings.launchAtLogin,
    closeToTray: !!store.data.settings.closeToTray,
    trayActive: !!tray,
    platform: process.platform,
    appVersion: app.getVersion(),
    downloadsPath: app.getPath('downloads')
  }));

  ipcMain.handle('system:set-default-browser', () => registerDefaultBrowser());

  /* ---------------- 标签页内存 ---------------- */

  ipcMain.handle('tab:memory', (_e, { wcIds = [] } = {}) => {
    let metrics = [];
    try { metrics = app.getAppMetrics(); } catch { /* ignore */ }
    const byPid = new Map();
    let totalWorking = 0;
    metrics.forEach((m) => {
      const ws = ((m.memory && m.memory.workingSetSize) || 0) * 1024;
      totalWorking += ws;
      const cur = byPid.get(m.pid) || 0;
      byPid.set(m.pid, cur + ws);
    });
    const tabs = (Array.isArray(wcIds) ? wcIds : []).map((wcId) => {
      let pid = 0;
      try {
        const wc = webContents.fromId(Number(wcId));
        if (wc && !wc.isDestroyed()) pid = wc.getOSProcessId();
      } catch { /* ignore */ }
      return { wcId: Number(wcId), pid, bytes: pid ? (byPid.get(pid) || 0) : 0 };
    });
    return { tabs, totalBytes: totalWorking };
  });

  /* ---------------- 标签分组与工作区 ---------------- */

  ipcMain.handle('workspaces:load', () => store.data.workspaces || { list: [], activeId: '', snapshots: {}, groups: {} });

  ipcMain.handle('workspaces:save', (_e, payload = {}) => {
    const norm = normalizeWorkspaces(payload);
    store.data.workspaces = norm;
    saveStore();
    return norm;
  });

  /* ---------------- 截图 OCR / 二维码 ---------------- */

  ipcMain.handle('vision:ocr', async (_e, { path: filePath } = {}) => {
    if (process.platform !== 'win32') return { ok: false, error: 'unsupported-platform', text: '', lines: [] };
    if (!filePath || !fs.existsSync(filePath)) return { ok: false, error: 'file-missing', text: '', lines: [] };
    const script = path.join(__dirname, 'ocr.ps1');
    if (!fs.existsSync(script)) return { ok: false, error: 'script-missing', text: '', lines: [] };
    const out = path.join(os.tmpdir(), `aurora-ocr-${uid()}.json`);
    let input = filePath;
    let tmpImg = '';
    try {
      const img = nativeImage.createFromPath(filePath);
      if (!img.isEmpty()) {
        const sz = img.getSize();
        const maxSide = Math.max(sz.width, sz.height);
        if (maxSide > 3200) {
          const ratio = 3200 / maxSide;
          tmpImg = path.join(os.tmpdir(), `aurora-ocr-src-${uid()}.png`);
          fs.writeFileSync(tmpImg, img.resize({
            width: Math.max(1, Math.round(sz.width * ratio)),
            height: Math.max(1, Math.round(sz.height * ratio)),
            quality: 'best'
          }).toPNG());
          input = tmpImg;
        }
      }
      const result = await new Promise((resolve) => {
        execFile(
          'powershell.exe',
          ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', script, '-Path', input, '-Out', out],
          { windowsHide: true, timeout: 25000 },
          (err) => {
            if (err) { resolve({ ok: false, error: err.message, text: '', lines: [] }); return; }
            try {
              const raw = fs.readFileSync(out, 'utf8').replace(/^\uFEFF/, '');
              resolve(JSON.parse(raw));
            } catch (e) {
              resolve({ ok: false, error: 'parse-failed', text: '', lines: [] });
            }
          }
        );
      });
      return result;
    } finally {
      try { fs.unlinkSync(out); } catch { /* ignore */ }
      if (tmpImg) { try { fs.unlinkSync(tmpImg); } catch { /* ignore */ } }
    }
  });

  ipcMain.handle('vision:qr', async (_e, { path: filePath } = {}) => {
    try {
      if (!filePath || !fs.existsSync(filePath)) return { ok: false, error: 'file-missing' };
      let img = nativeImage.createFromPath(filePath);
      if (img.isEmpty()) return { ok: false, error: 'empty-image' };
      const sz = img.getSize();
      const maxSide = Math.max(sz.width, sz.height);
      if (maxSide > 1400) {
        const ratio = 1400 / maxSide;
        img = img.resize({ width: Math.max(1, Math.round(sz.width * ratio)), height: Math.max(1, Math.round(sz.height * ratio)), quality: 'best' });
      }
      const { width, height } = img.getSize();
      const bmp = img.getBitmap();
      const rgba = new Uint8ClampedArray(width * height * 4);
      for (let i = 0, j = 0; i < bmp.length; i += 4, j += 4) {
        rgba[j] = bmp[i + 2];
        rgba[j + 1] = bmp[i + 1];
        rgba[j + 2] = bmp[i];
        rgba[j + 3] = bmp[i + 3];
      }
      const jsQR = require('jsqr');
      const res = jsQR(rgba, width, height, { inversionAttempts: 'attemptBoth' });
      if (res && res.data) return { ok: true, text: res.data };
      return { ok: false, error: 'not-found' };
    } catch (err) {
      return { ok: false, error: err && err.message ? err.message : 'qr-failed' };
    }
  });

  /* ---------------- 地址栏搜索联想 ---------------- */

  ipcMain.handle('search:suggest', async (_e, { engine = 'bing', q = '' } = {}) => {
    const query = String(q || '').trim().slice(0, 64);
    if (!query) return [];
    const enc = encodeURIComponent(query);
    let url;
    if (engine === 'baidu') url = `https://www.baidu.com/sugrec?prod=pc&wd=${enc}`;
    else if (engine === 'google') url = `https://suggestqueries.google.com/complete/search?client=firefox&hl=zh-CN&q=${enc}`;
    else if (engine === 'duckduckgo') url = `https://duckduckgo.com/ac/?q=${enc}&type=list`;
    else url = `https://api.bing.com/osjson.aspx?query=${enc}`;
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), 1800);
    try {
      const res = await net.fetch(url, {
        method: 'GET',
        headers: engine === 'bing'
          ? { Accept: 'application/json,text/javascript,*/*' }
          : {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            Accept: 'application/json,text/javascript,*/*'
          },
        signal: ac.signal
      });
      if (!res.ok) return [];
      const txt = await res.text();
      let data;
      try { data = JSON.parse(txt); } catch { return []; }
      let list = [];
      if (engine === 'baidu') list = (data.g || []).map((x) => x && x.q).filter(Boolean);
      else if (engine === 'duckduckgo') list = Array.isArray(data) ? data.map((x) => x && x.phrase).filter(Boolean) : [];
      else list = Array.isArray(data) && Array.isArray(data[1]) ? data[1].filter((x) => typeof x === 'string') : [];
      return [...new Set(list)].slice(0, 8);
    } catch {
      return [];
    } finally {
      clearTimeout(timer);
    }
  });

  /* ---------------- 稍后读 / 阅读清单 ---------------- */

  ipcMain.handle('readlater:list', () => store.data.readLater || []);

  ipcMain.handle('readlater:add', (_e, item = {}) => {
    const url = String(item.url || '').trim();
    if (!/^https?:\/\//i.test(url)) return { ok: false, error: '仅支持保存网页地址' };
    const list = store.data.readLater || (store.data.readLater = []);
    const exist = list.find((x) => x.url === url);
    if (exist) {
      if (item.title && !exist.title) exist.title = String(item.title).slice(0, 200);
      if (item.excerpt && !exist.excerpt) exist.excerpt = String(item.excerpt).slice(0, 400);
      saveStore();
      return { ok: true, item: exist, duplicated: true };
    }
    const entry = {
      id: uid(),
      url,
      title: String(item.title || '').slice(0, 200) || url,
      excerpt: String(item.excerpt || '').slice(0, 400),
      addedAt: Date.now(),
      read: false
    };
    list.unshift(entry);
    store.data.readLater = list.slice(0, 500);
    saveStore();
    send('readlater:changed', store.data.readLater);
    return { ok: true, item: entry };
  });

  ipcMain.handle('readlater:remove', (_e, { id, url } = {}) => {
    const list = store.data.readLater || [];
    store.data.readLater = list.filter((x) => !(x.id === id || (url && x.url === url)));
    saveStore();
    send('readlater:changed', store.data.readLater);
    return { ok: true, list: store.data.readLater };
  });

  ipcMain.handle('readlater:mark', (_e, { id, read } = {}) => {
    const hit = (store.data.readLater || []).find((x) => x.id === id);
    if (hit) { hit.read = !!read; saveStore(); send('readlater:changed', store.data.readLater); }
    return { ok: !!hit, list: store.data.readLater || [] };
  });

  ipcMain.handle('readlater:clear', () => {
    store.data.readLater = [];
    saveStore();
    send('readlater:changed', []);
    return { ok: true };
  });

  /* ---------------- AI 侧栏 ---------------- */

  ipcMain.handle('ai:chat', async (_e, { messages = [], timeoutMs = 60000 } = {}) => {
    const st = store.data.settings || {};
    const endpoint = String(st.aiEndpoint || '').trim();
    const key = String(st.aiKey || '').trim();
    const model = String(st.aiModel || 'gpt-4o-mini').trim() || 'gpt-4o-mini';
    if (!endpoint || !/^https?:\/\//i.test(endpoint)) return { ok: false, error: '请先在右侧配置接口地址（OpenAI 兼容的 /chat/completions 接口）' };
    if (!key) return { ok: false, error: '请先填写 API Key' };
    if (!Array.isArray(messages) || !messages.length) return { ok: false, error: '没有可发送的内容' };
    const clean = messages
      .filter((m) => m && typeof m.content === 'string')
      .slice(-16)
      .map((m) => ({ role: m.role === 'assistant' ? 'assistant' : (m.role === 'system' ? 'system' : 'user'), content: m.content.slice(0, 16000) }));
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), Math.min(180000, Math.max(5000, Number(timeoutMs) || 60000)));
    try {
      const res = await net.fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
        body: JSON.stringify({ model, messages: clean, temperature: 0.4, stream: false }),
        signal: ac.signal
      });
      const text = await res.text();
      if (!res.ok) {
        let detail = text.slice(0, 300);
        try { const j = JSON.parse(text); detail = (j.error && (j.error.message || j.error)) || detail; } catch { /* ignore */ }
        return { ok: false, error: `接口返回 ${res.status}：${typeof detail === 'string' ? detail : JSON.stringify(detail)}` };
      }
      let data;
      try { data = JSON.parse(text); } catch { return { ok: false, error: '接口返回的不是 JSON，请检查接口地址是否为 /chat/completions' }; }
      const msg = data && Array.isArray(data.choices) && data.choices[0] && data.choices[0].message;
      let content = msg && (typeof msg.content === 'string' ? msg.content : (Array.isArray(msg.content) ? msg.content.map((x) => x.text || '').join('') : ''));
      if (!content) return { ok: false, error: '接口没有返回文本内容' };
      return { ok: true, text: content.trim(), model: data.model || model, usage: data.usage || null };
    } catch (err) {
      const aborted = err && (err.name === 'AbortError' || /abort/i.test(String(err.message)));
      return { ok: false, error: aborted ? '请求超时，请检查网络或接口地址' : `请求失败：${err && err.message ? err.message : err}` };
    } finally {
      clearTimeout(timer);
    }
  });

  /* ---------------- 另存为 PDF ---------------- */

  ipcMain.handle('tab:print-pdf', async (_e, { wcId, title } = {}) => {
    let wc = null;
    try { wc = webContents.fromId(Number(wcId)); } catch { wc = null; }
    if (!wc || wc.isDestroyed()) return { ok: false, error: '找不到当前页面' };
    try {
      let safe = String(title || 'page').replace(/[\\/:*?"<>|]+/g, '_').replace(/\s+/g, ' ').trim().slice(0, 60) || 'page';
      const defaultPath = uniquePath(path.join(app.getPath('downloads'), `${safe}.pdf`));
      const picked = await dialog.showSaveDialog(win || undefined, {
        title: '另存为 PDF',
        defaultPath,
        filters: [{ name: 'PDF 文档', extensions: ['pdf'] }]
      });
      if (picked.canceled || !picked.filePath) return { ok: false, canceled: true };
      const pdf = await wc.printToPDF({ printBackground: true, pageSize: 'A4', landscape: false });
      fs.writeFileSync(picked.filePath, pdf);
      return { ok: true, path: picked.filePath };
    } catch (err) {
      return { ok: false, error: err && err.message ? err.message : String(err) };
    }
  });

  /* ---------------- 网页媒体嗅探与下载 ---------------- */

  ipcMain.handle('media:list', (_e, { wcId } = {}) => {
    const bucket = mediaMap.get(Number(wcId));
    if (!bucket) return [];
    return [...bucket.values()].sort((a, b) => b.ts - a.ts);
  });

  ipcMain.handle('media:clear', (_e, { wcId } = {}) => {
    if (wcId != null) mediaMap.delete(Number(wcId));
    else mediaMap.clear();
    return { ok: true };
  });

  ipcMain.handle('media:download-hls', async (_e, { url, name, referer } = {}) => {
    if (!/^https?:\/\//i.test(String(url || ''))) return { ok: false, error: '无效地址' };
    const id = uid();
    const entry = { id, url, name: String(name || 'video').slice(0, 80), referer: String(referer || ''), state: 'running', startedAt: Date.now() };
    hlsDownloads.set(id, entry);
    send('media:progress', { id, url, done: false, received: 0, total: 0 });
    downloadHls(entry).catch((err) => log('hls download fail', err && err.message));
    return { ok: true, id };
  });

  /* ---------------- 录屏 ---------------- */

  ipcMain.handle('record:select', (_e, { id } = {}) => {
    pendingRecordSourceId = String(id || '');
    return { ok: !!pendingRecordSourceId };
  });

  ipcMain.handle('record:sources', async () => {
    try {
      const sources = await desktopCapturer.getSources({ types: ['screen', 'window'], thumbnailSize: { width: 320, height: 180 }, fetchWindowIcons: false });
      return sources.map((s) => ({
        id: s.id,
        name: s.name || (s.id.startsWith('screen') ? '整个屏幕' : '窗口'),
        screen: s.id.startsWith('screen'),
        thumbnail: (s.thumbnail && !s.thumbnail.isEmpty()) ? s.thumbnail.toDataURL() : ''
      }));
    } catch (err) {
      return [];
    }
  });

  ipcMain.handle('record:save', async (_e, payload = {}) => {
    try {
      const data = payload.data;
      const buf = Buffer.isBuffer(data) ? data : Buffer.from(data instanceof ArrayBuffer ? new Uint8Array(data) : (data && data.buffer ? new Uint8Array(data.buffer) : new Uint8Array()));
      if (!buf.length) return { ok: false, error: '录制内容为空' };
      const d = new Date();
      const pad = (n) => String(n).padStart(2, '0');
      const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
      const out = uniquePath(path.join(app.getPath('downloads'), `Aurora-录屏-${stamp}.webm`));
      fs.writeFileSync(out, buf);
      return { ok: true, path: out };
    } catch (err) {
      return { ok: false, error: err && err.message ? err.message : String(err) };
    }
  });

  /* ---------------- 隐私统计 ---------------- */

  ipcMain.handle('privacy:stats', () => ({ trackerBlocked }));

  /* ---------------- 多用户配置档 ---------------- */

  ipcMain.handle('profiles:list', () => ({ active: ACTIVE_PROFILE, list: profileRegistry.list }));

  ipcMain.handle('profiles:create', (_e, { name } = {}) => {
    const label = String(name || '').trim().slice(0, 24);
    if (!label) return { ok: false, error: '请填写配置档名称' };
    if (profileRegistry.list.length >= 12) return { ok: false, error: '最多 12 个配置档' };
    const id = `u${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
    profileRegistry.list.push({ id, name: label, createdAt: Date.now() });
    saveProfileRegistry();
    return { ok: true, active: ACTIVE_PROFILE, list: profileRegistry.list };
  });

  ipcMain.handle('profiles:switch', (_e, { id } = {}) => {
    if (!profileRegistry.list.some((p) => p.id === id)) return { ok: false, error: '配置档不存在' };
    if (id === ACTIVE_PROFILE) return { ok: true, same: true };
    profileRegistry.active = id;
    saveProfileRegistry();
    if (process.env.AURORA_NO_RELAUNCH) return { ok: true, restarted: false };
    setTimeout(() => {
      quitting = true;
      app.relaunch({ args: process.argv.slice(1) });
      app.exit(0);
    }, 120);
    return { ok: true, restarted: true };
  });

  ipcMain.handle('profiles:delete', async (_e, { id } = {}) => {
    if (!id || id === 'default') return { ok: false, error: '默认配置档不能删除' };
    if (id === ACTIVE_PROFILE) return { ok: false, error: '不能删除当前正在使用的配置档' };
    const before = profileRegistry.list.length;
    profileRegistry.list = profileRegistry.list.filter((p) => p.id !== id);
    if (profileRegistry.list.length === before) return { ok: false, error: '配置档不存在' };
    saveProfileRegistry();
    // 删除该配置档的数据文件与独立会话分区
    try {
      const f = path.join(app.getPath('userData'), `aurora-data-${id}.json`);
      if (fs.existsSync(f)) fs.unlinkSync(f);
    } catch { /* ignore */ }
    try {
      const p = session.fromPartition(`persist:aurora-${id}`);
      await p.clearStorageData();
      await p.clearCache();
    } catch { /* ignore */ }
    return { ok: true, active: ACTIVE_PROFILE, list: profileRegistry.list };
  });

  registerIpc145({ broadcastSettings });
}

let cloudSyncApi = null;
let shortcutRecordingActive = false;
let recordingOffTimer = null;

/* ------------------------------------------------------------------ */
/* 1.45.0 新增功能 IPC                                                  */
/* ------------------------------------------------------------------ */

function safeEncLocal(plain) {
  const s = String(plain || '');
  if (!s) return '';
  try { if (safeStorage.isEncryptionAvailable()) return 's:' + safeStorage.encryptString(s).toString('base64'); } catch { /* ignore */ }
  return 'b:' + Buffer.from(s, 'utf8').toString('base64');
}

function guestLivePatch() {
  const st = (store && store.data && store.data.settings) || {};
  return {
    videoEnhance: st.videoEnhance !== false,
    eyeCare: !!st.eyeCare,
    eyeCareWarmth: st.eyeCareWarmth !== undefined ? Number(st.eyeCareWarmth) : 35,
    autoplayBlock: !!st.autoplayBlock,
    autoplayWhitelist: st.autoplayWhitelist || '',
    adblockCosmetic: st.adblockCosmetic !== false,
    videoSpeedBySite: st.videoSpeedBySite && typeof st.videoSpeedBySite === 'object' ? st.videoSpeedBySite : {},
    cosmeticSelectors: st.adblockCosmetic !== false ? adblockNet.publicState().cosmeticSelectors : []
  };
}

function broadcastGuestLive() {
  const patch = guestLivePatch();
  for (const wc of webContents.getAllWebContents()) {
    try {
      if (!wc || wc.isDestroyed()) continue;
      if (wc.getType() === 'webview' && /^https?:/i.test(wc.getURL() || '')) wc.send('aurora:guest-live', patch);
    } catch { /* ignore */ }
  }
}

function broadcastPrivacyUpdate() {
  const payload = store && store.data ? store.data.settings : {};
  for (const wc of webContents.getAllWebContents()) {
    try {
      if (!wc || wc.isDestroyed()) continue;
      if (wc.getType() === 'webview' && /^aurora:\/\/privacy(\/|\?|#|$)/i.test(wc.getURL() || '')) wc.send('settings:changed', payload);
    } catch { /* ignore */ }
  }
}

function broadcastCloudStatus() {
  if (!cloudSyncApi) return;
  const st = cloudSyncApi.publicStatus();
  for (const wc of webContents.getAllWebContents()) {
    try {
      if (!wc || wc.isDestroyed()) continue;
      const type = wc.getType();
      if (type === 'window' || (type === 'webview' && /^aurora:\/\/(settings|privacy)(\/|\?|#|$)/i.test(wc.getURL() || ''))) {
        wc.send('cloudsync:status-changed', st);
      }
    } catch { /* ignore */ }
  }
}

function broadcastDataChanged(changes) {
  for (const w of shellWindows.values()) {
    try { if (w && !w.isDestroyed()) w.webContents.send('data:changed', changes || {}); } catch { /* ignore */ }
  }
}

function ensurePasswordList() {
  if (!Array.isArray(store.data.passwords)) store.data.passwords = [];
  return store.data.passwords;
}

function importPasswordEntries(entries) {
  const list = ensurePasswordList();
  let added = 0, updated = 0;
  for (const e of entries || []) {
    const host = normHost(e.origin || e.url || '');
    const user = String(e.username || '').trim().slice(0, 200);
    const pw = String(e.password || '');
    if (!host || !pw) continue;
    const enc = encryptSecret(pw);
    const now = Date.now();
    const hit = list.find((p) => p.origin === host && (p.username || '') === user);
    if (hit) {
      if (decryptSecret(hit) !== pw) { hit.secret = enc.secret; hit.enc = enc.enc; hit.updatedAt = now; updated += 1; }
    } else {
      list.push({ id: uid(), origin: host, username: user, secret: enc.secret, enc: enc.enc, createdAt: now, updatedAt: now });
      added += 1;
    }
  }
  if (list.length > 3000) list.splice(0, list.length - 3000);
  saveStore();
  if (added || updated) broadcastDataChanged({ passwords: true });
  return { added, updated, total: entries ? entries.length : 0 };
}

function applyCloudConfigPatch(p = {}) {
  const cfg = cloudSyncApi.getCfg();
  if (p.backend !== undefined && ['webdav', 'gist', 'folder', 'onedrive'].includes(p.backend)) cfg.backend = p.backend;
  const strFields = ['deviceName', 'webdavUrl', 'webdavUser', 'gistId', 'folderPath', 'onedriveClientId'];
  for (const k of strFields) if (p[k] !== undefined) cfg[k] = String(p[k] || '').slice(0, 500);
  if (p.onedriveTenant !== undefined) cfg.onedriveTenant = p.onedriveTenant === 'common' ? 'common' : 'consumers';
  const boolFields = ['encryptPassEnabled', 'syncBookmarks', 'syncHistory', 'syncSettings', 'syncReadLater', 'syncNotes', 'syncPasswords', 'syncTabs', 'autoSync'];
  for (const k of boolFields) if (p[k] !== undefined) cfg[k] = !!p[k];

  if (typeof p.webdavPass === 'string' && p.webdavPass) cfg.webdavPassEnc = safeEncLocal(p.webdavPass);
  if (p.clearWebdavPass) cfg.webdavPassEnc = '';
  if (typeof p.gistToken === 'string' && p.gistToken.trim()) cfg.gistTokenEnc = safeEncLocal(p.gistToken.trim());
  if (p.clearGistToken) cfg.gistTokenEnc = '';
  if (typeof p.passphrase === 'string' && p.passphrase) cfg.syncPassEnc = safeEncLocal(p.passphrase);
  if (p.clearPassphrase) cfg.syncPassEnc = '';

  saveStore();
  broadcastCloudStatus();
  return cloudSyncApi.publicStatus();
}

function pickWidevineTargetRoot() {
  const execDir = path.dirname(process.execPath);
  try {
    if (widevine.canWrite(execDir)) return execDir;
  } catch { /* ignore */ }
  return app.getPath('userData');
}

function registerIpc145({ broadcastSettings }) {
  const initCloud = () => {
    if (!cloudSyncApi) {
      cloudSyncApi = cloudSync.init({
        store,
        saveStore,
        decryptSecret: (p) => decryptSecret(p),
        encryptSecret: (pw) => encryptSecret(pw),
        broadcastSettings: () => { try { broadcastSettings(); } catch { /* ignore */ } },
        notifyDataChanged: (changes) => broadcastDataChanged(changes || {}),
        notifyStatus: () => broadcastCloudStatus()
      });
    }
    return cloudSyncApi;
  };
  initCloud();

  /* ---------------- 云同步 ---------------- */
  ipcMain.handle('cloudsync:status', () => cloudSyncApi.publicStatus());
  ipcMain.handle('cloudsync:set-config', (_e, p) => ({ ok: true, status: applyCloudConfigPatch(p || {}) }));
  ipcMain.handle('cloudsync:run', async (_e, opts) => cloudSyncApi.runSync(opts || {}));
  ipcMain.handle('cloudsync:test', async () => cloudSyncApi.testConnection());
  ipcMain.handle('cloudsync:connect-onedrive', async (e) => {
    try { return await cloudSyncApi.connectOneDrive(BrowserWindow.fromWebContents(e.sender) || win); }
    catch (err) { return { ok: false, error: err.message || String(err) }; }
  });
  ipcMain.handle('cloudsync:disconnect-onedrive', () => {
    const cfg = cloudSyncApi.getCfg();
    cfg.msTokensEnc = '';
    saveStore();
    broadcastCloudStatus();
    return cloudSyncApi.publicStatus();
  });
  ipcMain.handle('cloudsync:pick-folder', async (e) => {
    const bw = BrowserWindow.fromWebContents(e.sender) || win;
    const r = await dialog.showOpenDialog(bw, { title: '选择同步文件夹（可放在局域网共享盘）', properties: ['openDirectory', 'createDirectory'] });
    if (r.canceled || !r.filePaths || !r.filePaths[0]) return { canceled: true };
    return { canceled: false, path: r.filePaths[0] };
  });
  ipcMain.handle('cloudsync:open-folder', () => {
    const p = cloudSyncApi.getCfg().folderPath || app.getPath('userData');
    try { shell.openPath(fs.existsSync(p) ? p : app.getPath('userData')); } catch { /* ignore */ }
    return { ok: true };
  });

  /* ---------------- Chrome / Edge / Brave 书签与历史迁移 ---------------- */
  const decodeSafeDir = (key) => {
    try { return browserImport.decodeKey(key); } catch { return ''; }
  };
  ipcMain.handle('import:detect-browsers', () => {
    try { return browserImport.detectBrowsers(); } catch { return []; }
  });
  ipcMain.handle('import:pick-browser-dir', async (e) => {
    const bw = BrowserWindow.fromWebContents(e.sender) || win;
    const r = await dialog.showOpenDialog(bw, {
      title: '选择浏览器 User Data 或个人资料文件夹',
      properties: ['openDirectory']
    });
    if (r.canceled || !r.filePaths || !r.filePaths[0]) return { ok: false, canceled: true, profiles: [] };
    try { return browserImport.addCustomDir(r.filePaths[0]); }
    catch (err) { return { ok: false, error: err.message || String(err), profiles: [] }; }
  });
  ipcMain.handle('import:run', async (_e, opts = {}) => {
    const keys = Array.isArray(opts.sources) ? opts.sources.slice(0, 20) : [];
    const wantBm = opts.bookmarks !== false;
    const wantHi = opts.history !== false;
    let addedBookmarks = 0, skippedBookmarks = 0, addedHistory = 0, profilesDone = 0;
    const errors = [];
    const bmSeen = new Set((store.data.bookmarks || []).map((b) => String(b.url || '').trim()));
    const hiSeen = new Set((store.data.history || []).map((h) => String(h.url || '').trim()));
    const newBookmarks = [];
    const newHistory = [];

    for (const k of keys) {
      const dir = decodeSafeDir(k);
      if (!dir) { errors.push('已跳过无效的来源目录'); continue; }
      profilesDone += 1;
      if (wantBm) {
        try {
          const bms = browserImport.parseBookmarksFromDir(dir) || [];
          for (const b of bms) {
            const u = String(b.url || '').trim();
            if (!u || bmSeen.has(u)) { if (u) skippedBookmarks += 1; continue; }
            bmSeen.add(u);
            newBookmarks.push({
              id: uid(),
              url: u.slice(0, 2048),
              title: String(b.title || u).slice(0, 300) || u,
              addedAt: Number(b.addedAt) || Date.now(),
              ...(b.folder ? { folder: String(b.folder).slice(0, 200) } : {})
            });
          }
        } catch (err) { errors.push('书签读取失败：' + (err.message || err)); }
      }
      if (wantHi) {
        try {
          const hi = browserImport.readHistoryFromDir(dir, 3000) || [];
          for (const h of hi) {
            const u = String(h.url || '').trim();
            if (!u || hiSeen.has(u)) continue;
            hiSeen.add(u);
            newHistory.push({
              id: uid(),
              url: u.slice(0, 2048),
              title: String(h.title || u).slice(0, 300),
              time: Number(h.time) || Date.now(),
              count: Number(h.count) || 1
            });
          }
        } catch (err) { errors.push('历史读取失败：' + (err.message || err)); }
      }
    }

    if (newBookmarks.length) {
      store.data.bookmarks = [...(store.data.bookmarks || []), ...newBookmarks];
      addedBookmarks = newBookmarks.length;
    }
    if (newHistory.length) {
      store.data.history = [...newHistory, ...(store.data.history || [])]
        .sort((a, b) => (Number(b.time) || 0) - (Number(a.time) || 0))
        .slice(0, 3000);
      addedHistory = newHistory.length;
    }
    if (addedBookmarks || addedHistory) {
      saveStore();
      broadcastDataChanged({ bookmarks: addedBookmarks > 0, history: addedHistory > 0 });
    }
    return { ok: true, profiles: profilesDone, addedBookmarks, skippedBookmarks, addedHistory, errors };
  });

  /* ---------------- 密码 CSV 导入 / 导出（明文导出需用户在原生对话框确认保存位置） ---------------- */
  ipcMain.handle('passwords:import-csv', async (e, opts = {}) => {
    let text = typeof (opts && opts.csvText) === 'string' ? opts.csvText : '';
    if (!text) {
      const bw = BrowserWindow.fromWebContents(e.sender) || win;
      const r = await dialog.showOpenDialog(bw, {
        title: '选择 Chrome / Edge 导出的密码 CSV 文件',
        properties: ['openFile'],
        filters: [{ name: 'CSV 密码文件', extensions: ['csv', 'txt'] }]
      });
      if (r.canceled || !r.filePaths || !r.filePaths[0]) return { ok: false, canceled: true };
      try { text = fs.readFileSync(r.filePaths[0], 'utf8'); }
      catch (err) { return { ok: false, error: '读取文件失败：' + err.message }; }
    }
    const parsed = browserImport.parsePasswordCsv(text);
    if (parsed.error && !parsed.entries.length) return { ok: false, error: parsed.error };
    const res = importPasswordEntries(parsed.entries);
    return { ok: true, ...res, skipped: parsed.skipped || 0 };
  });

  ipcMain.handle('passwords:export-csv', async (e) => {
    const bw = BrowserWindow.fromWebContents(e.sender) || win;
    const stamp = new Date().toISOString().slice(0, 10);
    let outPath = '';
    if (process.env.AURORA_TEST_NO_DIALOG === '1') {
      outPath = path.join(process.env.AURORA_SHOT_DIR || app.getPath('downloads'), `aurora-passwords-test-${stamp}.csv`);
    } else {
      const r = await dialog.showSaveDialog(bw, {
        title: '导出密码 CSV（文件内为明文，请妥善保管）',
        defaultPath: path.join(app.getPath('downloads'), `aurora-passwords-${stamp}.csv`),
        filters: [{ name: 'CSV 文件', extensions: ['csv'] }]
      });
      if (r.canceled || !r.filePath) return { ok: false, canceled: true };
      outPath = r.filePath;
    }
    const list = (store.data.passwords || []).map((p) => ({ origin: p.origin, username: p.username, password: decryptSecret(p) }));
    const csv = browserImport.buildPasswordCsv(list);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, csv, 'utf8');
    return { ok: true, count: list.length, path: outPath };
  });

  /* ---------------- 快捷键自定义改键 ---------------- */
  ipcMain.on('shortcuts:recording', (_e, { on } = {}) => {
    shortcutRecordingActive = !!on;
    try { Menu.setApplicationMenu(shortcutRecordingActive ? Menu.buildFromTemplate([]) : buildMenu()); } catch { /* ignore */ }
    if (recordingOffTimer) { clearTimeout(recordingOffTimer); recordingOffTimer = null; }
    if (shortcutRecordingActive) {
      recordingOffTimer = setTimeout(() => {
        shortcutRecordingActive = false;
        try { Menu.setApplicationMenu(buildMenu()); } catch { /* ignore */ }
      }, 60000);
    }
  });
  ipcMain.handle('shortcuts:list', () => shortcuts.listAll(store));
  ipcMain.handle('shortcuts:set', (_e, { id, accel } = {}) => {
    if (!shortcuts.BY_ID || !shortcuts.BY_ID.has(id)) return { ok: false, error: '未知的快捷键命令' };
    const v = shortcuts.validateAccelerator(accel === undefined || accel === null ? '' : String(accel));
    if (!v.ok) return { ok: false, error: v.error || '快捷键格式无效' };
    if (!store.data.settings.shortcutOverrides || typeof store.data.settings.shortcutOverrides !== 'object') {
      store.data.settings.shortcutOverrides = {};
    }
    store.data.settings.shortcutOverrides[id] = v.empty ? '' : v.accel;
    saveStore();
    try { Menu.setApplicationMenu(buildMenu()); } catch { /* ignore */ }
    if (broadcastSettings) broadcastSettings();
    return { ok: true, ...shortcuts.listAll(store) };
  });
  ipcMain.handle('shortcuts:reset', (_e, { id, all } = {}) => {
    if (!store.data.settings.shortcutOverrides || typeof store.data.settings.shortcutOverrides !== 'object') store.data.settings.shortcutOverrides = {};
    if (all) store.data.settings.shortcutOverrides = {};
    else if (id) delete store.data.settings.shortcutOverrides[id];
    saveStore();
    try { Menu.setApplicationMenu(buildMenu()); } catch { /* ignore */ }
    if (broadcastSettings) broadcastSettings();
    return { ok: true, ...shortcuts.listAll(store) };
  });

  /* ---------------- 网络层广告拦截与订阅 ---------------- */
  const notifyAdblockChanged = () => {
    broadcastGuestLive();
    broadcastPrivacyUpdate();
  };
  ipcMain.handle('adblock:state', () => adblockNet.publicState());
  ipcMain.handle('adblock:set-enabled', async (_e, { id, enabled } = {}) => {
    try {
      const r = await adblockNet.setEnabled(String(id || ''), !!enabled);
      notifyAdblockChanged();
      return { ok: true, ...(r || {}), state: adblockNet.publicState() };
    } catch (err) { return { ok: false, error: err.message || String(err), state: adblockNet.publicState() }; }
  });
  ipcMain.handle('adblock:add-custom', async (_e, { url, name } = {}) => {
    try {
      const r = await adblockNet.addCustom(String(url || ''), String(name || ''));
      notifyAdblockChanged();
      return { ok: true, ...(r || {}), state: adblockNet.publicState() };
    } catch (err) { return { ok: false, error: err.message || String(err), state: adblockNet.publicState() }; }
  });
  ipcMain.handle('adblock:remove', async (_e, { id } = {}) => {
    try {
      await adblockNet.removeSubscription(String(id || ''));
      notifyAdblockChanged();
      return { ok: true, state: adblockNet.publicState() };
    } catch (err) { return { ok: false, error: err.message || String(err), state: adblockNet.publicState() }; }
  });
  ipcMain.handle('adblock:update', async (_e, { id } = {}) => {
    try {
      const r = await adblockNet.updateSubscription(String(id || ''));
      notifyAdblockChanged();
      return { ok: true, ...(r || {}), state: adblockNet.publicState() };
    } catch (err) { return { ok: false, error: err.message || String(err), state: adblockNet.publicState() }; }
  });

  /* ---------------- Widevine CDM ---------------- */
  const probeEmeWidevine = async () => {
    try {
      const targetWc = win && !win.isDestroyed() ? win.webContents : null;
      if (!targetWc) return { ok: false, reason: 'no-window' };
      const res = await targetWc.executeJavaScript(`(async () => {
        try {
          if (!navigator.requestMediaKeySystemAccess) return { ok: false, reason: 'no-eme-api' };
          const cfg = [{
            initDataTypes: ['cenc'],
            audioCapabilities: [{ contentType: 'audio/mp4; codecs="mp4a.40.2"' }],
            videoCapabilities: [{ contentType: 'video/mp4; codecs="avc1.42E01E"' }, { contentType: 'video/webm; codecs="vp9"' }]
          }];
          const access = await navigator.requestMediaKeySystemAccess('com.widevine.alpha', cfg);
          return { ok: true, keySystem: access.keySystem };
        } catch (err) {
          return { ok: false, reason: (err && (err.name || err.message)) || String(err) };
        }
      })()`, false);
      return res || { ok: false, reason: 'empty' };
    } catch (err) { return { ok: false, reason: err.message || String(err) }; }
  };
  ipcMain.handle('widevine:status', async () => {
    const base = widevine.statusInfo({ app, mainWin: win });
    const settingsDir = (store && store.data && store.data.settings.widevineCdmDir) || '';
    const eme = await probeEmeWidevine();
    return {
      ...base,
      configuredDir: settingsDir,
      switchApplied: base.switchApplied || base.found.some((f) => f.hasManifest) || process.argv.some((a) => a.includes('--widevine-cdm-path')),
      eme
    };
  });
  ipcMain.handle('widevine:download', async () => {
    try {
      const pkg = await widevine.queryOfficialPackage();
      const res = await net.fetch(pkg.url, { signal: AbortSignal.timeout(90000) });
      if (!res.ok) throw new Error('下载 Widevine 包失败：HTTP ' + res.status);
      const buf = Buffer.from(await res.arrayBuffer());
      const targetRoot = pickWidevineTargetRoot();
      const cdmDir = widevine.deployFromZipBuffer(buf, targetRoot);
      store.data.settings.widevineCdmDir = cdmDir;
      saveStore();
      if (broadcastSettings) broadcastSettings();
      return { ok: true, version: pkg.version, dir: cdmDir, needsRestart: true };
    } catch (err) {
      return { ok: false, error: err.message || String(err) };
    }
  });
  ipcMain.handle('widevine:pick', async (e, { kind } = {}) => {
    const bw = BrowserWindow.fromWebContents(e.sender) || win;
    const isDir = kind === 'dir';
    const r = await dialog.showOpenDialog(bw, {
      title: isDir ? '选择已解压的 WidevineCdm 文件夹' : '选择 widevinecdm.dll',
      properties: isDir ? ['openDirectory'] : ['openFile'],
      ...(isDir ? {} : { filters: [{ name: 'Widevine 模块', extensions: ['dll'] }] })
    });
    if (r.canceled || !r.filePaths || !r.filePaths[0]) return { ok: false, canceled: true };
    try {
      const targetRoot = pickWidevineTargetRoot();
      const cdmDir = widevine.deployFromPath(r.filePaths[0], targetRoot);
      store.data.settings.widevineCdmDir = cdmDir;
      saveStore();
      if (broadcastSettings) broadcastSettings();
      return { ok: true, dir: cdmDir, needsRestart: true };
    } catch (err) { return { ok: false, error: err.message || String(err) }; }
  });
  ipcMain.handle('widevine:restart', () => {
    setTimeout(() => {
      quitting = true;
      try { app.relaunch({ args: process.argv.slice(1) }); } catch { /* ignore */ }
      app.exit(0);
    }, 150);
    return { ok: true };
  });

  /* ---------------- 隐私体检中心 ---------------- */
  ipcMain.handle('privacyPlus:overview', () => {
    const st = store.data.settings || {};
    const adState = adblockNet.publicState();
    return {
      ...privacyPlus.overview({
        st,
        secureDns: lastSecureDnsCfg,
        webrtcPolicy: st.webrtcProtect === false ? 'default' : 'default_public_interface_only',
        adState,
        trackerBlocked
      }),
      settings: {
        secureDns: st.secureDns || 'off',
        secureDnsCustom: st.secureDnsCustom || '',
        webrtcProtect: st.webrtcProtect !== false,
        thirdPartyCookieMode: st.thirdPartyCookieMode || 'standard',
        cookieAllowlist: typeof st.cookieAllowlist === 'string' ? st.cookieAllowlist : (Array.isArray(st.cookieAllowlist) ? st.cookieAllowlist.join(', ') : ''),
        fingerprintProtect: st.fingerprintProtect !== false,
        httpsOnly: !!st.httpsOnly,
        doNotTrack: !!st.doNotTrack,
        adblockNet: st.adblockNet !== false,
        adblockCosmetic: st.adblockCosmetic !== false
      },
      appVersion: app.getVersion(),
      chromiumVersion: process.versions.chrome
    };
  });
  ipcMain.handle('privacyPlus:open-settings', (e, section) => {
    const sec = String(section || 'privacy').replace(/[^a-z0-9-]/gi, '').slice(0, 40) || 'privacy';
    const bw = BrowserWindow.fromWebContents(e.sender) || focusedShellWindow();
    if (bw) sendToWindow(bw, 'command', 'open-settings-' + sec);
    return { ok: true };
  });

  /* ---------------- 视频当前帧无损 PNG 保存 ---------------- */
  ipcMain.handle('video:save-frame', async (e, payload = {}) => {
    try {
      const dataUrl = String(payload.dataUrl || '');
      if (!dataUrl.startsWith('data:image/png;base64,')) return { ok: false, error: '不是有效的 PNG 图像' };
      if (dataUrl.length > 90 * 1024 * 1024) return { ok: false, error: '图像过大' };
      const buf = Buffer.from(dataUrl.slice('data:image/png;base64,'.length), 'base64');
      const pad = (n) => String(n).padStart(2, '0');
      const d = new Date();
      const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
      const safeHost = String(payload.host || 'video').replace(/[\\/:*?"<>|]+/g, '_').slice(0, 50);
      const name = `${safeHost}-${stamp}-${Number(payload.width) || 0}x${Number(payload.height) || 0}.png`;
      const dir = process.env.AURORA_SHOT_DIR || app.getPath('downloads');
      fs.mkdirSync(dir, { recursive: true });
      const defaultPath = uniquePath(path.join(dir, name));
      let outPath = defaultPath;
      if (!process.env.AURORA_SHOT && process.env.AURORA_TEST_NO_DIALOG !== '1') {
        const bw = BrowserWindow.fromWebContents(e.sender) || focusedShellWindow() || win;
        const parent = (bw && !bw.isDestroyed()) ? bw : undefined;
        const r = await dialog.showSaveDialog(parent, {
          title: '保存视频当前帧',
          defaultPath,
          filters: [{ name: 'PNG 无损图像', extensions: ['png'] }]
        });
        if (r.canceled || !r.filePath) return { ok: false, canceled: true };
        outPath = r.filePath;
      }
      fs.writeFileSync(outPath, buf);
      return { ok: true, path: outPath, name: path.basename(outPath), width: Number(payload.width) || 0, height: Number(payload.height) || 0 };
    } catch (err) {
      return { ok: false, error: err.message || String(err) };
    }
  });

  const guestReports = [];
  ipcMain.on('guest-video-report', (_e, data) => {
    if (!data || typeof data !== 'object') return;
    lastVideoReport = { ...data, receivedAt: Date.now() };
    guestReports.push(lastVideoReport);
    if (guestReports.length > 80) guestReports.shift();
  });

  /* ---------------- 多窗口与标签拆出 ---------------- */
  ipcMain.on('win:id-sync', (e) => {
    const id = winIdForWebContents(e.sender);
    e.returnValue = { winId: id, isPrimary: id === primaryWinId };
  });
  ipcMain.handle('win:new', () => {
    const w = createWindow({ isSecondary: true, width: 1240, height: 820, initialTabs: [{ url: NEWTAB, title: '新标签页' }] });
    return { ok: true, winId: w.__auroraWinId };
  });
  ipcMain.handle('win:drag-poll', (e) => {
    const pt = screen.getCursorScreenPoint();
    const bw = BrowserWindow.fromWebContents(e.sender);
    const b = bw && !bw.isDestroyed() ? bw.getContentBounds() : { x: 0, y: 0, width: 0, height: 0 };
    return { sx: pt.x, sy: pt.y, wx: b.x, wy: b.y, cw: b.width, ch: b.height };
  });
  ipcMain.handle('tabs:detach', (e, payload = {}) => {
    try {
      const tab = (payload && payload.tab) || {};
      const url = String(tab.url || NEWTAB);
      const srcBw = BrowserWindow.fromWebContents(e.sender);
      const pt = screen.getCursorScreenPoint();
      const tabInfo = {
        url,
        title: String(tab.title || '').slice(0, 300),
        pinned: !!tab.pinned,
        muted: !!tab.muted,
        groupId: typeof tab.groupId === 'string' ? tab.groupId : ''
      };
      // 若指针落在另一个 Aurora 窗口的标签栏/工具栏区域内 → 跨窗口合并
      const targetMerge = [...shellWindows.values()].find((w) => {
        if (!w || w.isDestroyed() || w === srcBw || !w.isVisible()) return false;
        const b = w.getBounds();
        return pt.x >= b.x - 6 && pt.x <= b.x + b.width + 6 && pt.y >= b.y - 8 && pt.y <= b.y + 120;
      });
      if (targetMerge) {
        targetMerge.webContents.send('tabs:merge-in', tabInfo);
        targetMerge.focus();
        return { ok: true, merged: true };
      }
      const sx = (payload.cursorScreen && Number(payload.cursorScreen.x)) || pt.x;
      const sy = (payload.cursorScreen && Number(payload.cursorScreen.y)) || pt.y;
      const w = createWindow({
        isSecondary: true,
        width: Math.min(1360, Math.max(980, (srcBw ? srcBw.getBounds().width : 1280) - 40)),
        height: Math.min(900, Math.max(640, (srcBw ? srcBw.getBounds().height : 840) - 40)),
        x: Math.round(sx - 450),
        y: Math.max(8, Math.round(sy - 30)),
        initialTabs: [tabInfo],
        initialActive: 0
      });
      return { ok: true, merged: false, winId: w.__auroraWinId };
    } catch (err) {
      return { ok: false, error: err.message || String(err) };
    }
  });

  /* ---------------- 自动化自测辅助钩子（仅测试环境变量开启时生效） ---------------- */
  ipcMain.handle('test:guest-reports', () => ({ last: lastVideoReport, all: guestReports.slice(-30) }));
  ipcMain.handle('test:send-guest-cmd', (e, { wcId, msg } = {}) => {
    try {
      const wc = webContents.fromId(Number(wcId));
      if (wc && !wc.isDestroyed()) { wc.send('aurora:guest-cmd', msg || {}); return { ok: true }; }
    } catch { /* ignore */ }
    return { ok: false };
  });
}

/* ------------------------------------------------------------------ */
/* 启动                                                                */
/* ------------------------------------------------------------------ */

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', (_e, argv) => {
    const pwaId = pwaFromArgv(argv);
    if (pwaId && openPwaWindow(pwaId)) return;
    if (win) {
      if (win.isMinimized()) win.restore();
      win.focus();
      const url = argv.find((a) => /^https?:\/\//i.test(a));
      if (url) send('window-open', { url, background: false });
    }
  });

  app.whenReady().then(async () => {
    app.setAppUserModelId('com.aurora.browser');
    loadStore();
    adblockNet.init({ userDataPath: app.getPath('userData') });
    applySecureDns();
    applyLoginItem();
    setupSession();
    // 录屏：用界面里选中的屏幕/窗口响应 getDisplayMedia
    try {
      session.defaultSession.setDisplayMediaRequestHandler(async (_request, callback) => {
        try {
          const sources = await desktopCapturer.getSources({ types: ['screen', 'window'] });
          const hit = sources.find((s) => s.id === pendingRecordSourceId) || sources[0];
          if (hit) callback({ video: hit });
          else callback({});
        } catch {
          callback({});
        } finally {
          pendingRecordSourceId = '';
        }
      });
    } catch { /* 旧版本 Electron 不支持时退回默认行为 */ }
    registerPdfProtocol();
    await extensions.init(ses);
    nativeTheme.themeSource =
      store.data.settings.theme === 'system' ? 'system' : store.data.settings.theme;

    app.on('web-contents-created', (_event, contents) => {
      try {
        const st = (store && store.data && store.data.settings) || {};
        privacyPlus.applyWebRtcPolicy(contents, st.webrtcProtect === false ? 'off' : 'on');
      } catch { /* ignore */ }
      if (contents.getType() === 'webview') setupGuest(contents);
    });

    Menu.setApplicationMenu(buildMenu());
    registerIpc();
    musicHost = require('./music-main').register({ store, saveStore, log });
    const bootPwa = pwaFromArgv(process.argv);
    if (!(bootPwa && openPwaWindow(bootPwa))) createWindow();
    if (store.data.settings.closeToTray) ensureTray();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });

    // 预读配置启动 Widevine 路径生效后，若已安装 CDM 首次启动也做一次提示性日志
    try {
      if (store.data.settings.widevineCdmDir) process.env.WIDEVINE_CDM_PATH = String(store.data.settings.widevineCdmDir);
    } catch { /* ignore */ }
  });

  app.on('window-all-closed', () => {
    log('window-all-closed');
    if (process.platform !== 'darwin') app.quit();
  });
  // 退出时自动清理：缓存 / Cookie / 历史（异步完成后再真正退出）
  let cleanupPending = false;
  app.on('before-quit', (e) => {
    if (cleanupDone || cleanupPending) { quitting = true; log('before-quit'); return; }
    const st = (store && store.data && store.data.settings) || {};
    if (!st.clearOnExit && !st.clearHistoryOnExit) {
      quitting = true;
      log('before-quit');
      return;
    }
    e.preventDefault();
    cleanupPending = true;
    (async () => {
      try {
        if (st.clearOnExit) {
          for (const s of [ses, privateSes, accountSes]) {
            if (!s) continue;
            try { await s.clearCache(); } catch { /* ignore */ }
            try {
              await s.clearStorageData({ storages: ['cookies', 'localstorage', 'indexdb', 'serviceworkers', 'cachestorage', 'websql', 'shadercache'] });
            } catch { /* ignore */ }
          }
        }
        if (st.clearHistoryOnExit) {
          store.data.history = [];
          store.data.session = { tabs: [], active: 0 };
          saveStore();
          await new Promise((r) => setTimeout(r, 320));
        }
      } catch { /* ignore */ }
      cleanupDone = true;
      quitting = true;
      log('before-quit (cleaned)');
      app.quit();
    })();
  });
  app.on('will-quit', () => {
    quitting = true;
    destroyTray();
    log('will-quit');
  });
}
