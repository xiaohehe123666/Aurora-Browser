'use strict';

/**
 * Aurora · 渲染层
 * 标签管理 / 地址栏 / 新标签页 / 书签·历史·下载 / 设置
 */

(() => {
  const api = window.aurora;
  const NEWTAB = 'aurora://newtab';
  const AUTHOR = '堇';

  const SEARCH = {
    bing: (q) => `https://cn.bing.com/search?q=${encodeURIComponent(q)}`,
    google: (q) => `https://www.google.com/search?q=${encodeURIComponent(q)}`,
    baidu: (q) => `https://www.baidu.com/s?wd=${encodeURIComponent(q)}`,
    duckduckgo: (q) => `https://duckduckgo.com/?q=${encodeURIComponent(q)}`
  };
  const SEARCH_NAME = { bing: '必应', google: 'Google', baidu: '百度', duckduckgo: 'DuckDuckGo' };

  /* 地址栏快捷指令：输入 > 开头的内容即可调用 */
  const QUICK_COMMANDS = [
    { id: 'new-tab', label: '新建标签页', keys: ['new', 'xinjian', 'tab', 'nt'], icon: 'plus', run: () => createTab({}) },
    { id: 'new-private', label: '打开无痕模式', keys: ['private', 'incognito', 'wuhen', '无痕', 'simi'], icon: 'mask', run: () => createTab({ incognito: true }) },
    { id: 'settings', label: '打开设置', keys: ['settings', 'shezhi', '设置页'], icon: 'settings', run: () => openSettingsTab() },
    { id: 'tab-search', label: '搜索标签页', keys: ['tabs', 'search', 'sousuo'], icon: 'tabList', run: () => openTabSearch() },
    { id: 'bookmarks', label: '打开书签', keys: ['bookmarks', 'shuqian'], icon: 'book', run: () => openPanel('bookmarks') },
    { id: 'history', label: '打开历史记录', keys: ['history', 'lishi'], icon: 'clock', run: () => openPanel('history') },
    { id: 'downloads', label: '打开下载', keys: ['downloads', 'xiazai'], icon: 'down', run: () => openPanel('downloads') },
    { id: 'extensions', label: '打开插件', keys: ['extensions', 'chajian', '插件'], icon: 'puzzle', run: () => { state.ext.tab = 'installed'; openPanel('extensions'); } },
    { id: 'passwords', label: '打开密码库', keys: ['passwords', 'mima', '密码'], icon: 'key', run: () => openPanel('passwords') },
      { id: 'pwdgen', label: '生成随机密码', keys: ['pwdgen', 'generate', 'shengcheng', '生成密码'], icon: 'key', run: () => openPasswordGen() },
      { id: 'readlater', label: '打开稍后读', keys: ['readlater', 'shaohoudu', '稍后读', 'reading'], icon: 'book', run: () => openReadLater() },
      { id: 'media', label: '嗅探并下载本页媒体', keys: ['media', 'video', 'meiti', '视频', '下载视频'], icon: 'down', run: () => { openPanel('media'); } },
      { id: 'ai', label: '打开 AI 侧栏', keys: ['ai', 'assistant', 'zhushou', '助手'], icon: 'puzzle', run: () => openAiPanel() },
      { id: 'record', label: '录制屏幕', keys: ['record', 'luping', '录屏', 'screen'], icon: 'app', run: () => openRecordPicker() },
      { id: 'read-aloud', label: '朗读当前网页', keys: ['tts', 'read', 'langdu', '朗读'], icon: 'play', run: () => toggleReadAloud(activeTab()) },
      { id: 'save-pdf', label: '把当前网页另存为 PDF', keys: ['pdf', 'savepdf', 'lcun', '另存'], icon: 'print', run: () => savePageAsPdf(activeTab()) },
    { id: 'notes', label: '打开笔记', keys: ['notes', 'biji'], icon: 'note', run: () => openNotesPanel() },
    { id: 'permissions', label: '站点权限管理', keys: ['permissions', 'quanxian', '权限'], icon: 'shield', run: () => openSettingsTab('permissions') },
    { id: 'memory', label: '内存与性能', keys: ['memory', 'neicun', '性能'], icon: 'chip', run: () => openMemoryDialog() },
    { id: 'sleep-other', label: '休眠其他标签页', keys: ['sleep', 'xiumian', '休眠'], icon: 'sleep', run: () => sleepOtherTabs() },
    { id: 'wake-all', label: '唤醒全部标签页', keys: ['wake', 'huanxing', '唤醒'], icon: 'play', run: () => wakeAllTabs() },
    { id: 'workspaces', label: '管理工作区', keys: ['workspace', 'gongzuoqu', '工作区'], icon: 'workspace', run: () => openWorkspaceDialog() },
    { id: 'groups', label: '管理标签分组', keys: ['group', 'fenzu', '分组'], icon: 'group', run: () => openGroupsDialog() },
    { id: 'dark', label: '切换到深色模式', keys: ['dark', 'shense', '深色', 'theme'], icon: 'eye', run: () => saveSettings({ theme: 'dark' }) },
    { id: 'light', label: '切换到浅色模式', keys: ['light', 'qianse', '浅色'], icon: 'eye', run: () => saveSettings({ theme: 'light' }) },
    { id: 'fullscreen', label: '切换全屏', keys: ['fullscreen', 'quanping', '全屏'], icon: 'full', run: () => api.win.toggleFullscreen() },
    { id: 'ocr', label: '截图识字（OCR）', keys: ['ocr', 'shizi', '文字识别'], icon: 'ocr', run: () => startRegionShot(activeTab(), 'ocr') },
    { id: 'qr', label: '截图识别二维码', keys: ['qr', 'erweima', '二维码'], icon: 'qr', run: () => startRegionShot(activeTab(), 'qr') },
    { id: 'adclean', label: '净化当前页面（移除广告）', keys: ['ad', 'adclean', 'guanggao', '广告'], icon: 'adclean', run: () => runAdClean(activeTab()) },
    { id: 'force-dark', label: '强制深色当前网页', keys: ['darkpage', 'force-dark', 'qiangzhi', '强制深色'], icon: 'moon', run: () => toggleForceDark(activeTab()) },
    { id: 'pip', label: '视频画中画', keys: ['pip', 'huazhonghua', '画中画'], icon: 'pip', run: () => togglePagePip(activeTab()) },
    { id: 'install-app', label: '把当前网页安装为应用', keys: ['install', 'pwa', 'app', '应用'], icon: 'app', run: () => installCurrentAsApp(activeTab()) },
        { id: 'update', label: '检查更新', keys: ['update', 'gengxin', '更新'], icon: 'update', run: () => checkUpdateApp(true) },
    { id: 'new-window', label: '新建浏览器窗口', keys: ['window', 'chuangkou', '窗口'], icon: 'app', run: () => api.win.create() },
    { id: 'privacy-checkup', label: '打开隐私体检中心', keys: ['privacy', 'yinsi', 'tijian', '隐私', '体检', 'doh', 'cookie'], icon: 'shield', run: () => openPrivacyTab() },
    { id: 'eye-care', label: '开关护眼暖色模式', keys: ['eyecare', 'huyan', '护眼', 'warm', '暖色'], icon: 'eye', run: () => toggleEyeCare() },
    { id: 'video-speed-up', label: '当前网页视频加速 0.25x', keys: ['speed', 'jiasu', '加速', '倍速', 'vup'], icon: 'play', run: () => guestVideoCmd('speed-up') },
    { id: 'video-speed-down', label: '当前网页视频减速 0.25x', keys: ['slow', 'jiansu', '减速', 'vdown'], icon: 'play', run: () => guestVideoCmd('speed-down') },
    { id: 'video-speed-normal', label: '恢复当前网页视频 1.0 倍速', keys: ['normal', '1x', 'yuansu', '原速'], icon: 'play', run: () => guestVideoCmd('speed-normal') },
    { id: 'video-shot', label: '无损截取当前视频帧（PNG）', keys: ['frame', 'shot', 'jiezhen', '截帧'], icon: 'app', run: () => guestVideoCmd('shot') },
    { id: 'video-filter', label: '视频画面滤镜（亮度 / 对比度 / 饱和度）', keys: ['filter', 'lvjing', '滤镜', '亮度'], icon: 'eye', run: () => guestVideoCmd('toggle-filter') }
  ];

  function matchQuickCommands(query) {
    const q = String(query || '').trim().toLowerCase();
    if (!q) return QUICK_COMMANDS.slice(0, 10);
    return QUICK_COMMANDS.filter((c) =>
      c.label.toLowerCase().includes(q) ||
      c.id.includes(q) ||
      (c.keys || []).some((k) => k.toLowerCase().includes(q))
    ).slice(0, 10);
  }

  function quickCommandIcon(name) {
    const map = {
      plus: SVG.plus, mask: SVG.mask, settings: SVG.settings, tabList: SVG.tabList, book: SVG.book,
      clock: SVG.clock, down: SVG.down, puzzle: SVG.puzzle, key: SVG.key, note: SVG.note,
      shield: SVG.lock, chip: SVG.chip, sleep: SVG.sleep, play: SVG.play, workspace: SVG.workspace,
      group: SVG.group, eye: SVG.eye, moon: SVG.moon, pip: SVG.pip, app: SVG.app, full: SVG.full, ocr: SVG.ocr, qr: SVG.qr, adclean: SVG.adclean, update: SVG.update
    };
    return map[name] || SVG.external;
  }

  const QUICK_DEFAULT = [
    { title: '哔哩哔哩', url: 'https://www.bilibili.com/' },
    { title: '知乎', url: 'https://www.zhihu.com/' },
    { title: 'GitHub', url: 'https://github.com/' },
    { title: '必应', url: 'https://cn.bing.com/' },
    { title: '百度', url: 'https://www.baidu.com/' },
    { title: '网易云音乐', url: 'https://music.163.com/' },
    { title: '豆瓣', url: 'https://www.douban.com/' },
    { title: 'Steam', url: 'https://store.steampowered.com/' }
  ];

  const WEEK = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

  /* ------------------------------ 图标 ------------------------------ */

  const SVG = {
    spin: '<svg viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="5.2" stroke="currentColor" stroke-width="1.6" stroke-dasharray="7 33" stroke-linecap="round"/></svg>',
    doc: '<svg viewBox="0 0 16 16" fill="none"><path d="M4.2 2.6h4.9l2.7 2.7v8.1H4.2V2.6Z" stroke="currentColor" stroke-width="1.2"/><path d="M9 2.8v2.7h2.6" stroke="currentColor" stroke-width="1.2"/></svg>',
    mask: '<svg viewBox="0 0 16 16" fill="none"><path d="M2.8 8.4c0-2.4 2.3-4.3 5.2-4.3s5.2 1.9 5.2 4.3c0 2.8-2.1 4.6-5.2 4.6s-5.2-1.8-5.2-4.6Z" stroke="currentColor" stroke-width="1.2"/><path d="M5.9 7.6c.6-.5 1.2-.5 1.8-.2M9.9 7.6c.6-.5 1.2-.5 1.8-.2" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/></svg>',
    close: '<svg viewBox="0 0 16 16" fill="none"><path d="M4.4 4.4l7.2 7.2M11.6 4.4l-7.2 7.2" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
    plus: '<svg viewBox="0 0 16 16" fill="none"><path d="M8 3.4v9.2M3.4 8h9.2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
    book: '<svg viewBox="0 0 16 16" fill="none"><path d="M4.4 2.8h7.2v10.4L8 10.5l-3.6 2.7V2.8Z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>',
    clock: '<svg viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="5.6" stroke="currentColor" stroke-width="1.3"/><path d="M8 4.9V8l2.1 1.3" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
    down: '<svg viewBox="0 0 16 16" fill="none"><path d="M8 2.9v7.3M5 7.3 8 10.3l3-3" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M3.2 12.2h9.6" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
    settings: '<svg viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="2.1" stroke="currentColor" stroke-width="1.3"/><path d="M8 2.2v1.4M8 12.4v1.4M2.2 8h1.4M12.4 8h1.4M3.9 3.9l1 1M11.1 11.1l1 1M12.1 3.9l-1 1M4.9 11.1l-1 1" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
    home: '<svg viewBox="0 0 16 16" fill="none"><path d="M3 7.4 8 3.2l5 4.2" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.4 7v5.6h7.2V7" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
    zoomIn: '<svg viewBox="0 0 16 16" fill="none"><circle cx="7.2" cy="7.2" r="4.4" stroke="currentColor" stroke-width="1.3"/><path d="m10.5 10.5 2.7 2.7M7.2 5.5v3.4M5.5 7.2h3.4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
    zoomOut: '<svg viewBox="0 0 16 16" fill="none"><circle cx="7.2" cy="7.2" r="4.4" stroke="currentColor" stroke-width="1.3"/><path d="m10.5 10.5 2.7 2.7M5.5 7.2h3.4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
    full: '<svg viewBox="0 0 16 16" fill="none"><path d="M3.4 6.2V3.4h2.8M12.6 6.2V3.4H9.8M3.4 9.8v2.8h2.8M12.6 9.8v2.8H9.8" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
    code: '<svg viewBox="0 0 16 16" fill="none"><path d="M6.2 4.4 2.8 8l3.4 3.6M9.8 4.4 13.2 8l-3.4 3.6" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    info: '<svg viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="5.9" stroke="currentColor" stroke-width="1.3"/><path d="M8 7.2v4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><circle cx="8" cy="5" r="0.85" fill="currentColor"/></svg>',
    print: '<svg viewBox="0 0 16 16" fill="none"><path d="M4.6 6V2.8h6.8V6" stroke="currentColor" stroke-width="1.2"/><rect x="2.8" y="6" width="10.4" height="4.6" rx="1" stroke="currentColor" stroke-width="1.2"/><path d="M4.6 9.4h6.8v3.8H4.6V9.4Z" stroke="currentColor" stroke-width="1.2"/></svg>',
    reload: '<svg viewBox="0 0 16 16" fill="none"><path d="M13 8a5 5 0 1 1-1.6-3.7" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/><path d="M13.2 3.1v3.2H10" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    copy: '<svg viewBox="0 0 16 16" fill="none"><rect x="5.6" y="5.6" width="7" height="7" rx="1.2" stroke="currentColor" stroke-width="1.2"/><path d="M10.4 5.4V4.2a1.2 1.2 0 0 0-1.2-1.2H4.4a1.2 1.2 0 0 0-1.2 1.2v4.8a1.2 1.2 0 0 0 1.2 1.2h1.2" stroke="currentColor" stroke-width="1.2"/></svg>',
    external: '<svg viewBox="0 0 16 16" fill="none"><path d="M9 3.4h3.6V7M12.6 3.4 7.8 8.2" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/><path d="M11.8 9.4v2.8H3.8V4.2h2.8" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
    sidebar: '<svg viewBox="0 0 16 16" fill="none"><rect x="2.6" y="3.2" width="10.8" height="9.6" rx="1.6" stroke="currentColor" stroke-width="1.3"/><path d="M6.4 3.4v9.2" stroke="currentColor" stroke-width="1.3"/></svg>',
    split: '<svg viewBox="0 0 16 16" fill="none"><rect x="2.3" y="3.1" width="11.4" height="9.8" rx="1.6" stroke="currentColor" stroke-width="1.3"/><path d="M8 3.1v9.8" stroke="currentColor" stroke-width="1.3" stroke-dasharray="2 1.8"/></svg>',
    pen: '<svg viewBox="0 0 16 16" fill="none"><path d="M2.9 13.1l.8-3.3 7-7a1.5 1.5 0 0 1 2.1 0l.9.9a1.5 1.5 0 0 1 0 2.1l-7 7-3.8.3Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><path d="M9.7 3.9l2.4 2.4" stroke="currentColor" stroke-width="1.2"/></svg>',
    note: '<svg viewBox="0 0 16 16" fill="none"><path d="M4.1 2.8h7.8v10.4H4.1V2.8Z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><path d="M6.2 5.6h3.6M6.2 8h3.6M6.2 10.4h2.2" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>',
    link: '<svg viewBox="0 0 16 16" fill="none"><path d="M6.6 9.4a2.4 2.4 0 0 0 3.4 0l2-2a2.4 2.4 0 0 0-3.4-3.4l-1 1" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/><path d="M9.4 6.6a2.4 2.4 0 0 0-3.4 0l-2 2a2.4 2.4 0 0 0 3.4 3.4l1-1" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>',
    map: '<svg viewBox="0 0 16 16" fill="none"><path d="M2.8 4.5 6.2 3l3.6 1.5L13.2 3v8.4L9.8 13l-3.6-1.5-3.4 1.5V4.5Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><path d="M6.2 3.2v8.2M9.8 4.6v8.2" stroke="currentColor" stroke-width="1.2"/></svg>',
    music: '<svg viewBox="0 0 16 16" fill="none"><path d="M6.2 12.2V4.4l6.2-1.4v7.6" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="4.4" cy="12.2" rx="1.9" ry="1.5" stroke="currentColor" stroke-width="1.3"/><ellipse cx="10.6" cy="10.6" rx="1.9" ry="1.5" stroke="currentColor" stroke-width="1.3"/></svg>',
        pin: '<svg viewBox="0 0 16 16" fill="none"><path d="M8 14s4.3-4 4.3-7A4.3 4.3 0 0 0 3.7 7c0 3 4.3 7 4.3 7Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><circle cx="8" cy="7" r="1.5" stroke="currentColor" stroke-width="1.2"/></svg>',
    globe: '<svg viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="5.4" stroke="currentColor" stroke-width="1.2"/><path d="M2.7 8h10.6M8 2.7c-1.5 1.5-2.4 3.3-2.4 5.3s.9 3.8 2.4 5.3M8 2.7c1.5 1.5 2.4 3.3 2.4 5.3s-.9 3.8-2.4 5.3" stroke="currentColor" stroke-width="1.05" stroke-linecap="round"/></svg>',
    cal: '<svg viewBox="0 0 16 16" fill="none"><rect x="2.4" y="3.5" width="11.2" height="10" rx="2" stroke="currentColor" stroke-width="1.2"/><path d="M2.4 6.5h11.2M5.3 2.3v2.4M10.7 2.3v2.4" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>',
    audio: '<svg viewBox="0 0 16 16" fill="none"><path d="M3 6.2h2.3L8.4 3.6v8.8L5.3 9.8H3V6.2Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><path d="M10.4 6a2.8 2.8 0 0 1 0 4M12 4.4a5 5 0 0 1 0 7.2" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>',
    muted: '<svg viewBox="0 0 16 16" fill="none"><path d="M3 6.2h2.3L8.4 3.6v8.8L5.3 9.8H3V6.2Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><path d="M10.6 6.2 13.8 9.8M13.8 6.2l-3.2 3.6" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>',
    reader: '<svg viewBox="0 0 16 16" fill="none"><path d="M2.9 3.3h3.9c.7 0 1.2.5 1.2 1.2v8.1c0-.6-.5-1-1.1-1H2.9V3.3Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><path d="M13.1 3.3H9.2C8.5 3.3 8 3.8 8 4.5v8.1c0-.6.5-1 1.1-1h4V3.3Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>',
    moon: '<svg viewBox="0 0 16 16" fill="none"><path d="M12.7 9.7A5.3 5.3 0 0 1 6.3 3.3a5.3 5.3 0 1 0 6.4 6.4Z" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"/></svg>',
    app: '<svg viewBox="0 0 16 16" fill="none"><rect x="2.5" y="3.1" width="11" height="9.8" rx="1.7" stroke="currentColor" stroke-width="1.25"/><path d="M2.7 5.9h10.6M5 3.3v2.4" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/><path d="M6.6 9.9h2.8M8 8.3v3.2" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>',
    pip: '<svg viewBox="0 0 16 16" fill="none"><rect x="2.3" y="3.4" width="11.4" height="9.2" rx="1.6" stroke="currentColor" stroke-width="1.25"/><rect x="8.2" y="7.9" width="4.3" height="3.3" rx="0.8" fill="currentColor" fill-opacity=".18" stroke="currentColor" stroke-width="1.1"/></svg>',
    adclean: '<svg viewBox="0 0 16 16" fill="none"><rect x="2.4" y="4.2" width="11.2" height="7.6" rx="1.8" stroke="currentColor" stroke-width="1.2"/><path d="M4.8 9.6 6.5 6.4l1.7 3.2M5.3 8.7h2.4M9.5 9.6V6.4h1a1.05 1.05 0 0 1 0 2.1h-1" stroke="currentColor" stroke-width="1.05" stroke-linecap="round" stroke-linejoin="round"/><path d="M2.7 13.3 13.3 2.7" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/></svg>',
    translate: '<svg viewBox="0 0 16 16" fill="none"><path d="M2.6 4.1h5.1M5.15 4.1v1c0 2.2-1.25 3.95-3 4.9M3.9 6.3c.75 1.45 1.95 2.55 3.55 3.3" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8.5 12.6 10.95 6l2.45 6.6M9.35 10.65h3.2" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    key: '<svg viewBox="0 0 16 16" fill="none"><circle cx="5.2" cy="8" r="2.6" stroke="currentColor" stroke-width="1.3"/><path d="M7.8 8h5.6M11.2 8v2M13.4 8v1.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
    eye: '<svg viewBox="0 0 16 16" fill="none"><path d="M1.9 8s2.3-3.9 6.1-3.9S14.1 8 14.1 8s-2.3 3.9-6.1 3.9S1.9 8 1.9 8Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><circle cx="8" cy="8" r="1.65" stroke="currentColor" stroke-width="1.2"/></svg>',
    eyeOff: '<svg viewBox="0 0 16 16" fill="none"><path d="M2.4 2.6l11.2 10.8M6.6 4.4c.5-.1.9-.2 1.4-.2 3.8 0 6.1 3.8 6.1 3.8a10 10 0 0 1-1.8 2.2M9.8 11.5c-.6.2-1.2.4-1.8.4C4.2 11.9 1.9 8 1.9 8a10 10 0 0 1 2.3-2.6" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    trash: '<svg viewBox="0 0 16 16" fill="none"><path d="M3.4 4.6h9.2M6.6 4.6V3.2h2.8v1.4M4.8 4.6l.6 8.2h5.2l.6-8.2" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    update: '<svg viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="5.8" stroke="currentColor" stroke-width="1.25"/><path d="M8 11.1V5.4M5.6 7.7 8 5.3l2.4 2.4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    shotRegion: '<svg viewBox="0 0 16 16" fill="none"><path d="M2.8 5.6V3h2.6M10.6 3h2.6v2.6M13.2 10.4V13h-2.6M5.4 13H2.8v-2.6" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/><rect x="5.8" y="5.8" width="4.4" height="4.4" rx="0.8" stroke="currentColor" stroke-width="1.1"/></svg>',
    puzzle: '<svg viewBox="0 0 24 24" fill="none"><path d="M4 7h3a1 1 0 0 0 1-1V5a2 2 0 0 1 4 0v1a1 1 0 0 0 1 1h3a1 1 0 0 1 1 1v3a1 1 0 0 0 1 1h1a2 2 0 0 1 0 4h-1a1 1 0 0 0-1 1v3a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1v-1a2 2 0 0 0-4 0v1a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a2 2 0 0 0 0-4H5a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    power: '<svg viewBox="0 0 16 16" fill="none"><path d="M8 2.4v5.4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><path d="M4.9 4.2a5 5 0 1 0 6.2 0" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
    chevRight: '<svg viewBox="0 0 16 16" fill="none"><path d="M6.2 3.6 10.6 8l-4.4 4.4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    help: '<svg viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="5.9" stroke="currentColor" stroke-width="1.3"/><path d="M6.3 6.2a1.8 1.8 0 1 1 2.6 1.6c-.6.4-.9.7-.9 1.4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/><circle cx="8" cy="11.3" r="0.8" fill="currentColor"/></svg>',
    tabList: '<svg viewBox="0 0 16 16" fill="none"><path d="M4.2 6.2 8 10l3.8-3.8" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    stop: '<svg viewBox="0 0 16 16" fill="none"><path d="M4.2 4.2l7.6 7.6M11.8 4.2l-7.6 7.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    pause: '<svg viewBox="0 0 16 16" fill="none"><path d="M5.4 3.6v8.8M10.6 3.6v8.8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    play: '<svg viewBox="0 0 16 16" fill="none"><path d="M5.2 3.4 12.2 8l-7 4.6V3.4Z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>',
    retry: '<svg viewBox="0 0 16 16" fill="none"><path d="M12.6 8a4.6 4.6 0 1 1-1.4-3.3" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/><path d="M12.8 3.4v3h-3" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    sleep: '<svg viewBox="0 0 16 16" fill="none"><path d="M12.3 9.5A5 5 0 0 1 6.5 3.7a5 5 0 1 0 5.8 5.8Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>',
    chip: '<svg viewBox="0 0 16 16" fill="none"><rect x="2.6" y="3.4" width="10.8" height="9.2" rx="1.9" stroke="currentColor" stroke-width="1.2"/><path d="M5.4 10.2V8.4M8 10.2V6.2M10.6 10.2V7.4" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/></svg>',
    lock: '<svg viewBox="0 0 16 16" fill="none"><rect x="3.4" y="7" width="9.2" height="6.2" rx="1.7" stroke="currentColor" stroke-width="1.2"/><path d="M5.6 7V5.5a2.4 2.4 0 0 1 4.8 0V7" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/><circle cx="8" cy="10.1" r="0.85" fill="currentColor"/></svg>',
    ocr: '<svg viewBox="0 0 16 16" fill="none"><rect x="3" y="2.6" width="10" height="10.8" rx="1.8" stroke="currentColor" stroke-width="1.2"/><path d="M5.6 5.9h4.8M8 5.9v4.8" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>',
    qr: '<svg viewBox="0 0 16 16" fill="none"><rect x="2.8" y="2.8" width="4.1" height="4.1" rx="0.6" stroke="currentColor" stroke-width="1.2"/><rect x="9.1" y="2.8" width="4.1" height="4.1" rx="0.6" stroke="currentColor" stroke-width="1.2"/><rect x="2.8" y="9.1" width="4.1" height="4.1" rx="0.6" stroke="currentColor" stroke-width="1.2"/><path d="M9.3 9.3h1.3v1.3H9.3zM11.7 11.7h1.5v1.5h-1.5z" fill="currentColor"/><path d="M11.7 9.3h1.5M9.3 11.7v1.5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>',
    group: '<svg viewBox="0 0 16 16" fill="none"><path d="M2.8 8.7V3.5a.7.7 0 0 1 .7-.7h5.2l4.9 4.9a.8.8 0 0 1 0 1.1l-4.4 4.4a.8.8 0 0 1-1.1 0L3.2 8.7Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><circle cx="5.7" cy="5.7" r=".9" stroke="currentColor" stroke-width="1.1"/></svg>',
    workspace: '<svg viewBox="0 0 16 16" fill="none"><path d="M2.6 5.3a1.5 1.5 0 0 1 1.5-1.5h2.6l1.3 1.5h4a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5H4.1a1.5 1.5 0 0 1-1.5-1.5v-6.5Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>',
    more: '<svg viewBox="0 0 16 16" fill="none"><circle cx="3.5" cy="8" r="1" fill="currentColor"/><circle cx="8" cy="8" r="1" fill="currentColor"/><circle cx="12.5" cy="8" r="1" fill="currentColor"/></svg>',

    /* 极简文档图标（与 assets/doc-icons/*.svg 同一套绘制）：圆角方块 + 白色几何符号，自带品牌色 */
    docWord: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="3" y="3" width="58" height="58" rx="15" fill="#2563EB"/><rect x="19" y="17" width="26" height="6" rx="3" fill="#fff"/><rect x="19" y="29" width="26" height="6" rx="3" fill="#fff"/><rect x="19" y="41" width="15" height="6" rx="3" fill="#fff"/></svg>',
    docExcel: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="3" y="3" width="58" height="58" rx="15" fill="#107C41"/><rect x="18" y="18" width="28" height="28" rx="5" fill="none" stroke="#fff" stroke-width="4.4"/><path d="M32 18v28M18 32h28" fill="none" stroke="#fff" stroke-width="4.2"/></svg>',
    docPpt: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="3" y="3" width="58" height="58" rx="15" fill="#EA580C"/><rect x="13" y="13" width="38" height="24" rx="5.5" fill="#fff"/><rect x="21" y="27.5" width="5.4" height="6.5" rx="1.6" fill="#EA580C"/><rect x="29.3" y="23" width="5.4" height="11" rx="1.6" fill="#EA580C"/><rect x="37.6" y="18.5" width="5.4" height="15.5" rx="1.6" fill="#EA580C"/><rect x="29.5" y="37" width="5" height="9" fill="#fff"/><rect x="21" y="46" width="22" height="5" rx="2.5" fill="#fff"/></svg>',
    docPdf: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="3" y="3" width="58" height="58" rx="15" fill="#DC2626"/><path d="M24.5 13H36.8L49 25.2V49A3.5 3.5 0 0 1 45.5 52.5H24.5A3.5 3.5 0 0 1 21 49V16.5A3.5 3.5 0 0 1 24.5 13Z" fill="#fff"/><path d="M36.8 13V21.7A3.5 3.5 0 0 0 40.3 25.2H49Z" fill="#fff" fill-opacity="0.55"/><g fill="none" stroke="#DC2626" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M25 43.5V32.2H28.6A3.1 3.1 0 0 1 28.6 38.4H25"/><path d="M35 32.2H36.4A3.9 3.9 0 0 1 40.3 36.1V39.6A3.9 3.9 0 0 1 36.4 43.5H35Z"/><path d="M45.6 32.2H41.6V43.5"/><path d="M41.6 38.1H45.2"/></g></svg>'
  };

  /** 按地址的扩展名判断是不是本地 / 网络文档（docx / xlsx / pptx / pdf） */
  const DOC_KINDS = [
    ['docx', ['docx', 'doc', 'docm', 'dotx', 'dotm', 'rtf', 'odt', 'ott', 'wps']],
    ['xlsx', ['xlsx', 'xls', 'xlsm', 'xltx', 'xltm', 'csv', 'ods', 'fods', 'et']],
    ['pptx', ['pptx', 'ppt', 'pptm', 'ppsx', 'ppsm', 'potx', 'potm', 'dps']],
    ['pdf', ['pdf']]
  ];
  function docKindOf(url) {
    if (!url || url === NEWTAB) return '';
    try {
      const u = new URL(url);
      if (!/^(file|https?):$/i.test(u.protocol)) return '';
      const m = /\.([a-z0-9]+)$/i.exec(u.pathname || '');
      const ext = m ? m[1].toLowerCase() : '';
      for (const [kind, exts] of DOC_KINDS) {
        if (exts.includes(ext)) return kind;
      }
    } catch { /* ignore */ }
    return '';
  }
  function docIconSvg(kind) {
    if (kind === 'docx') return SVG.docWord;
    if (kind === 'xlsx') return SVG.docExcel;
    if (kind === 'pptx') return SVG.docPpt;
    if (kind === 'pdf') return SVG.docPdf;
    return '';
  }

  /* ------------------------------ 状态 ------------------------------ */

  const state = {
    settings: {
      theme: 'system',
      searchEngine: 'bing',
      homepage: NEWTAB,
      bookmarkBar: true,
      sidebar: false,
      sidebarWidth: 232
    },
    bookmarks: [],
    history: [],
    downloads: [],
    tabs: [],
    activeId: null,
    closed: [],
    split: null,
    panel: null,
    info: {},
    wcMap: new Map(),
    pdf: null,
    office: null,
    map: null,
    prefs: null,
    zoomMap: {},
    groups: [],
    permissions: [],
    workspaces: null,
    ext: { list: [], store: [], tab: 'installed', cat: 'all', q: '', badges: {}, strip: [], newTab: null, segLang: null },
    pwa: []
  };

  const tabSearch = { open: false, index: 0, items: [] };
  let sessionTimer = 0;

  /* 1.42.0 新增状态 */
  const ws = { list: [], activeId: '', snapshots: {}, groups: [] };
  let wsSaveTimer = 0;
  const memory = { totalBytes: 0, byWc: new Map(), updatedAt: 0 };
  let memoryDialog = null;
  let memoryTimer = 0;
  const perm = { queue: [], current: null };
  let visionModal = null;
  let lastVision = null;
  let suggestSeq = 0;
  let suggestTimer = 0;
  let remoteSuggests = [];
  let lastSuggestQuery = '';
  const GROUP_COLORS = ['#4c8dff', '#3ecf8e', '#a78bfa', '#f5a524', '#f06a9a', '#7aa2c8'];

  let suggestItems = [];
  let suggestIndex = -1;
  let toastTimer = null;
  let greetTimer = null;
  const find = { open: false, matches: 0, index: 0 };

  /* 1.44.0 新增状态 */
  const readLater = { list: [], query: '' };
  const mediaUI = { wcId: null, items: [], progress: {}, query: '' };
  const aiUI = { messages: [], busy: false, open: false };
  const tts = { tabId: null, speaking: false, paused: false };
  const rec = { active: false, stream: null, recorder: null, chunks: [], startedAt: 0, timer: 0 };
  let tabPreviewTimer = 0;
  let tabPreviewTabId = null;

  /* ------------------------------ 多语言 ------------------------------ */

  const LOCALES = window.AURORA_LOCALES || { meta: [{ code: 'zh-CN', label: '简体中文', locale: 'zh-CN' }], dict: {} };

  function localeOf(code) {
    const m = LOCALES.meta.find((x) => x.code === code);
    return m ? m.locale : 'zh-CN';
  }

  function t(str, vars) {
    const table = LOCALES.dict[state.settings.language];
    let out = (table && table[str]) || str;
    if (vars) out = out.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m));
    return out;
  }

  function dateText(ts, opts) {
    try {
      return new Intl.DateTimeFormat(localeOf(state.settings.language), opts).format(ts);
    } catch {
      return new Date(ts).toLocaleDateString();
    }
  }

  function buildLangSelect() {
    const sel = $('set-lang');
    if (!sel) return;
    sel.innerHTML = LOCALES.meta
      .map((m) => `<option value="${m.code}">${escapeHtml(m.label)}</option>`)
      .join('');
    sel.value = state.settings.language || 'zh-CN';
  }

  function interfaceLangMenuItems() {
    const cur = state.settings.language || 'zh-CN';
    return LOCALES.meta.map((m) => ({
      id: 'uil-' + m.code,
      label: `${m.code === cur ? '✓ ' : ''}${m.label}`,
      action: () => saveSettings({ language: m.code })
    }));
  }

  function applyLang() {
    const code = state.settings.language || 'zh-CN';
    document.documentElement.lang = localeOf(code);

    document.querySelectorAll('[data-t]').forEach((el) => {
      el.textContent = t(el.dataset.t);
    });
    document.querySelectorAll('[data-tt]').forEach((el) => {
      const v = t(el.dataset.tt);
      el.title = v;
      el.setAttribute('aria-label', v);
    });
    document.querySelectorAll('[data-tp]').forEach((el) => {
      el.placeholder = t(el.dataset.tp);
    });

    buildLangSelect();
    state.tabs.forEach((tab) => paintTab(tab));
    renderBookmarksBar();
    renderTiles();
    renderRecent();
    updateGreeting();
    syncSettingsUI();
    if (state.panel === 'bookmarks') renderBookmarkList($('bm-search').value || '');
    if (state.panel === 'history') renderHistoryList($('hs-search').value || '');
    if (state.panel === 'downloads') renderDownloadList();
    if (state.panel === 'extensions') {
      state.ext.segLang = null;
      renderExtensions();
    }
    polishAllSegmented();
    if (state.panel === 'notes') {
      renderNotes();
      if (notes.current) setNoteState(notes.dirty ? 'saving' : 'idle');
    }
    renderWeather();
    cal.segLang = null;
    cal.seg = null;
    cal.add = null;
    if ($('cal-add')) $('cal-add').innerHTML = '';
    renderCalendar();

    Promise.resolve(api.app?.setLanguage?.(code)).catch(() => {});
  }

  const $ = (id) => document.getElementById(id);
  const uid = () => Math.random().toString(36).slice(2, 10);

  const els = {
    app: $('app'),
    titlebar: $('titlebar'),
    tabs: $('tabs'),
    sidebar: $('sidebar'),
    sideTabs: $('side-tabs'),
    sideResizer: $('side-resizer'),
    webviews: $('webviews'),
    inkLayer: $('ink-layer'),
    inkBar: $('ink-bar'),
    viewport: $('viewport'),
    start: $('start-view'),
    error: $('error-view'),
    panel: $('panel'),
    addr: $('address'),
    omnibox: $('omnibox'),
    security: $('omni-security'),
    suggest: $('suggest'),
    bookmarkBar: $('bookmarks-bar'),
    bmItems: $('bm-items'),
    extList: $('ext-list'),
    extGrid: $('ext-grid'),
    extCats: $('ext-cats'),
    toast: $('toast')
  };

  /* ------------------------------ 基础工具 ------------------------------ */

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (c) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
  }

  function safeHost(url) {
    try { return new URL(url).hostname; } catch { return ''; }
  }

  /** 调用 webview 方法：标签尚未 dom-ready 时静默失败，避免抛错 */
  function viewCall(tab, method, ...args) {
    try {
      const fn = tab && tab.view && tab.view[method];
      return typeof fn === 'function' ? fn.apply(tab.view, args) : undefined;
    } catch {
      return undefined;
    }
  }

  function prettyUrl(url) {
    if (!url) return '';
    try {
      const u = new URL(url);
      const path = (u.pathname === '/' ? '' : u.pathname) + u.search;
      return (u.hostname.replace(/^www\./, '') || u.hostname) + path;
    } catch {
      return url;
    }
  }

  function displayUrl(url) {
    if (!url || url === NEWTAB) return '';
    // 插件接管的新标签页：地址栏留空，跟原生浏览器一致
    if (state.ext && state.ext.newTab && url === state.ext.newTab.url) return '';
    if (isMapUrl(url)) return t('地图');
        if (isGuideUrl(url)) return t('新功能新手指南');
    if (/^aurora:\/\/privacy(\/|\?|#|$)/i.test(url)) return t('隐私体检');
    if (isSettingsUrl(url)) return t('设置');
    if (/^file:\/\//i.test(url)) return decodeURI(url.replace(/^file:\/\//, ''));
    if (/^about:/i.test(url)) return url;
    return prettyUrl(url);
  }

  function searchUrl(query) {
    const fn = SEARCH[state.settings.searchEngine] || SEARCH.bing;
    return fn(query);
  }

  function toUrl(input) {
    const raw = String(input || '').trim();
    if (!raw) return null;
    if (/^aurora:\/\/newtab$/i.test(raw)) return NEWTAB;
    if (/^aurora:\/\/map(\/|\?|$)/i.test(raw)) return MAP_URL;
    if (/^aurora:\/\/guide(\/|\?|$)/i.test(raw)) return raw;
    if (/^aurora:\/\/privacy(\/|\?|#|$)/i.test(raw)) return raw;
    if (isSettingsUrl(raw)) return raw;
    if (isMusicUrl(raw)) return raw;
    if (state.settings && state.settings.searchKeywordEnable !== false) {
      const kwMatch = raw.match(/^([a-zA-Z0-9]{1,16})\s+([\s\S]+)$/);
      if (kwMatch) {
        const list = Array.isArray(state.settings.searchKeywords) ? state.settings.searchKeywords : [];
        const kw = kwMatch[1].toLowerCase();
        const hit = list.find((k) => k && String(k.keyword || '').toLowerCase() === kw && String(k.url || '').includes('%s'));
        if (hit) return String(hit.url).replace(/%s/g, encodeURIComponent(kwMatch[2].trim()));
      }
    }
    if (/^(https?|file|about|data|chrome|chrome-extension|view-source):/i.test(raw)) return raw;
    if (/^localhost(:\d+)?(\/|$)/i.test(raw) ||
        /^\d{1,3}(\.\d{1,3}){3}(:\d+)?(\/|$)/.test(raw)) return 'http://' + raw;
    const looksHost = /^[\w-]+(\.[\w-]+)+(:\d+)?(\/.*)?$/.test(raw);
    if (looksHost && !/\s/.test(raw)) return 'https://' + raw;
    return searchUrl(raw);
  }

  /* ------------------------------ 站点图标 ------------------------------ */

  /* 图标由主进程统一抓取（页面声明 / 常见路径 / 首页 HTML 解析 / 第三方兜底），这里只做会话内缓存 */
  const iconMem = new Map();       // host -> dataUrl（拿到过的真实图标）
  const iconWaiting = new Map();   // host -> [回调]：同一站点同时只问一次主进程
  const iconTried = new Map();     // host -> Set(已经提交过的页面声明地址)
  const iconFailAt = new Map();    // host -> 最近失败时间

  /** 占位图标：真拿不到网站图标时显示统一的灰色地球 */
  function paintPlaceholder(el) {
    el.classList.remove('mono');
    el.classList.add('blank');
    el.style.removeProperty('--mg');
    el.innerHTML = SVG.globe;
  }

  /** 真实站点图标（主进程返回的 data URL） */
  function paintFavicon(el, src) {
    el.classList.remove('blank', 'mono');
    el.style.removeProperty('--mg');
    el.textContent = '';
    const img = document.createElement('img');
    img.alt = '';
    img.decoding = 'async';
    img.src = src;
    el.appendChild(img);
  }

  function finishSiteIcon(host, icon) {
    const list = iconWaiting.get(host) || [];
    iconWaiting.delete(host);
    if (icon) {
      iconMem.set(host, icon);
      iconFailAt.delete(host);
      list.forEach((fn) => { try { fn(icon); } catch { /* ignore */ } });
    } else {
      iconFailAt.set(host, Date.now());
    }
  }

  /** 向主进程要某个站点的真实图标；拿到后回调 done(dataUrl)，拿不到不回调（保持占位） */
  function loadSiteIcon(url, declared, done) {
    let u;
    try { u = new URL(url); } catch { return; }
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return;
    const host = u.host;
    if (iconMem.has(host)) { done(iconMem.get(host)); return; }

    const seen = iconTried.get(host) || new Set();
    const fresh = (Array.isArray(declared) ? declared : []).filter((d) => typeof d === 'string' && d && !seen.has(d));
    const failedAt = iconFailAt.get(host) || 0;
    if (!fresh.length && !iconWaiting.has(host) && Date.now() - failedAt < 300000) return;

    if (!iconWaiting.has(host)) {
      iconWaiting.set(host, []);
      fresh.forEach((d) => seen.add(d));
      iconTried.set(host, seen);
      const list = (Array.isArray(declared) ? declared : []).filter((d) => typeof d === 'string' && d).slice(0, 8);
      Promise.resolve()
        .then(() => api.site.icon({ url: u.href, declared: list }))
        .then((r) => finishSiteIcon(host, r && r.icon ? r.icon : null))
        .catch(() => finishSiteIcon(host, null));
    }
    iconWaiting.get(host).push(done);
  }

  /** 生成带网址图标的方块；文档（pdf / word / excel / ppt）用极简文档图标，真拿不到网站图标时显示灰色地球占位 */
  function iconBox(url, title, className) {
    const box = document.createElement('div');
    box.className = className;
    const dk = docKindOf(url);
    if (dk) {
      box.classList.add('blank', 'docicon');
      box.innerHTML = docIconSvg(dk);
      return box;
    }
    paintPlaceholder(box);
    if (url && url.includes('://')) {
      loadSiteIcon(url, null, (src) => {
        if (box.classList.contains('blank')) paintFavicon(box, src);
      });
    }
    return box;
  }

  function showToast(text, ms = 2000) {
    els.toast.textContent = t(text);
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    requestAnimationFrame(() => els.toast.classList.add('show'));
    toastTimer = setTimeout(() => {
      els.toast.classList.remove('show');
      setTimeout(() => { els.toast.hidden = true; }, 200);
    }, ms);
  }

  /* ------------------------------ 站点权限授权弹窗 ------------------------------ */

  const PERM_LABELS = {
    camera: '使用您的摄像头',
    microphone: '使用您的麦克风',
    geolocation: '获取您的位置信息',
    notifications: '向您发送通知',
    clipboard: '读取剪贴板内容',
    fullscreen: '进入全屏模式',
    pointerLock: '锁定鼠标指针'
  };

  function permMessage(keys) {
    const parts = (Array.isArray(keys) ? keys : []).map((k) => PERM_LABELS[k] || k);
    return parts.length ? parts.join('、') : '使用浏览器权限';
  }

  function closePermissionPrompt() {
    document.querySelectorAll('.perm-ask').forEach((el) => el.remove());
  }

  function showNextPermission() {
    if (perm.current || !perm.queue.length) { closePermissionPrompt(); return; }
    const req = perm.queue.shift();
    perm.current = req;
    closePermissionPrompt();

    const card = document.createElement('div');
    card.className = 'perm-ask';
    card.setAttribute('role', 'dialog');
    card.dataset.id = req.id || '';
    card.innerHTML = `
      <div class="perm-ask-ico">${SVG.lock}</div>
      <div class="perm-ask-main">
        <div class="perm-ask-title">${escapeHtml(req.host || '此网站')} 请求权限</div>
        <div class="perm-ask-desc">${escapeHtml(t('此网站想要{perm}', { perm: permMessage(req.keys) }))}</div>
        <label class="perm-ask-remember">
          <input type="checkbox" checked />
          <span>${escapeHtml(t('记住我的选择'))}</span>
        </label>
        <div class="perm-ask-actions">
          <button class="btn ghost sm" data-act="deny">${escapeHtml(t('阻止'))}</button>
          <button class="btn primary sm" data-act="allow">${escapeHtml(t('允许'))}</button>
        </div>
      </div>
      <button class="mini-btn perm-ask-x" data-act="close" title="${escapeHtml(t('关闭'))}">${SVG.close}</button>`;
    document.body.appendChild(card);

    const finish = (decision) => {
      if (perm.current !== req) return;
      perm.current = null;
      const remember = !!(card.querySelector('.perm-ask-remember input') || {}).checked;
      closePermissionPrompt();
      api.permissions.respond({ id: req.id, decision, remember }).catch(() => {});
      setTimeout(showNextPermission, 120);
    };
    card.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      const act = btn.dataset.act;
      if (act === 'allow') finish('allow');
      else if (act === 'deny') finish('deny');
      else if (act === 'close') finish('deny');
    });
  }

  function onPermissionAsk(req) {
    if (!req || !req.id) return;
    if (perm.current && perm.current.id === req.id) return;
    if (perm.queue.some((x) => x.id === req.id)) return;
    perm.queue.push(req);
    showNextPermission();
  }

  function onPermissionResolved(id) {
    perm.queue = perm.queue.filter((x) => x.id !== id);
    if (perm.current && perm.current.id === id) {
      perm.current = null;
      closePermissionPrompt();
      setTimeout(showNextPermission, 100);
    }
  }

  function refreshPermissions() {
    api.permissions.list().then((rows) => {
      state.permissions = Array.isArray(rows) ? rows : [];
    }).catch(() => {});
  }

  /* ------------------------------ 主题 ------------------------------ */

  /** 预设主题色：id / 浅色取值 / 深色取值 */
  const ACCENTS = [
    { id: 'aurora', hex: '#0060df', dark: '#0a84ff' },
    { id: 'indigo', hex: '#4338ca', dark: '#8b8bff' },
    { id: 'violet', hex: '#7c3aed', dark: '#b18cff' },
    { id: 'rose', hex: '#be123c', dark: '#ff7a9c' },
    { id: 'amber', hex: '#b45309', dark: '#f2a33c' },
    { id: 'forest', hex: '#15803d', dark: '#4ec97f' },
    { id: 'teal', hex: '#0e7490', dark: '#3fc0d8' },
    { id: 'graphite', hex: '#4b5563', dark: '#9aa3b2' }
  ];

  /** 新标签页纯色背景的预设 */
  const NT_COLORS = ['#dfe7f7', '#e3e0f7', '#f7e0e8', '#f7ecd9', '#dff0e4', '#d9eef5', '#ececf1', '#2b2a33'];

  function hexToRgb(hex) {
    const h = String(hex).replace('#', '');
    const n = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
    return {
      r: parseInt(n.slice(0, 2), 16) || 0,
      g: parseInt(n.slice(2, 4), 16) || 0,
      b: parseInt(n.slice(4, 6), 16) || 0
    };
  }

  function rgbHex(r, g, b) {
    const f = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
    return `#${f(r)}${f(g)}${f(b)}`;
  }

  /** 向白（t > 0）或黑（t < 0）混合 */
  function shade(hex, t) {
    const { r, g, b } = hexToRgb(hex);
    const target = t > 0 ? 255 : 0;
    const k = Math.abs(t);
    return rgbHex(r + (target - r) * k, g + (target - g) * k, b + (target - b) * k);
  }

  function mixHex(a, b, t) {
    const x = hexToRgb(a);
    const y = hexToRgb(b);
    return rgbHex(x.r + (y.r - x.r) * t, x.g + (y.g - x.g) * t, x.b + (y.b - x.b) * t);
  }

  function alphaHex(hex, a) {
    const { r, g, b } = hexToRgb(hex);
    return `rgba(${r}, ${g}, ${b}, ${a})`;
  }

  function resolveAccent() {
    const v = state.settings.accent || 'aurora';
    const preset = ACCENTS.find((a) => a.id === v);
    if (preset) return preset;
    if (/^#[0-9a-fA-F]{6}$/.test(v)) {
      return { id: v.toUpperCase(), hex: v, dark: shade(v, 0.22), custom: true };
    }
    return ACCENTS[0];
  }

  function toFileUrl(p) {
    const norm = String(p).replace(/\\/g, '/');
    try {
      return new URL(`file:///${norm}`).href;
    } catch {
      return `file:///${norm}`;
    }
  }

  function applyAccent(dark) {
    const root = document.documentElement;
    const a = resolveAccent();
    const hex = dark ? a.dark : a.hex;

    root.style.setProperty('--accent', hex);
    root.style.setProperty('--accent-hover', dark ? shade(hex, 0.2) : shade(hex, -0.13));
    root.style.setProperty('--accent-soft', alphaHex(hex, dark ? 0.16 : 0.1));
    root.style.setProperty('--ring', alphaHex(hex, dark ? 0.5 : 0.38));

    // 默认配色保持中性灰表面，不上色
    if (a.id === 'aurora') {
      root.style.removeProperty('--strip-tint');
      root.style.removeProperty('--chrome-tint');
    } else {
      root.style.setProperty('--strip-tint', mixHex(dark ? '#1c1b22' : '#e9e9ef', hex, dark ? 0.16 : 0.1));
      root.style.setProperty('--chrome-tint', mixHex(dark ? '#2b2a33' : '#f7f7fa', hex, dark ? 0.10 : 0.05));
    }
  }

  function applyNewTabBg(dark) {
    const el = $('start-view');
    if (!el) return;
    const type = state.settings.newTabBgType || 'default';
    el.style.backgroundImage = '';
    el.style.backgroundSize = '';
    el.style.backgroundPosition = '';
    el.classList.remove('has-bg');

    if (type === 'color') {
      const c = state.settings.newTabBgColor || NT_COLORS[0];
      const veil = dark ? 'rgba(20, 19, 26, 0.34)' : 'rgba(255, 255, 255, 0.30)';
      el.style.backgroundImage = `linear-gradient(${veil}, ${veil}), linear-gradient(${c}, ${c})`;
      el.classList.add('has-bg');
    } else if (type === 'image' && state.settings.newTabBgImage) {
      const veil = dark ? 'rgba(16, 15, 22, 0.80)' : 'rgba(255, 255, 255, 0.70)';
      el.style.backgroundImage = `linear-gradient(${veil}, ${veil}), url("${toFileUrl(state.settings.newTabBgImage)}")`;
      el.style.backgroundSize = 'cover, cover';
      el.style.backgroundPosition = 'center, center';
      el.classList.add('has-bg');
    }
  }

  let themeAnimTimer = 0;

  function applyTheme() {
    const setting = state.settings.theme || 'system';
    const dark = setting === 'system'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : setting === 'dark';
    const root = document.documentElement;
    const next = dark ? 'dark' : 'light';
    const changed = !!root.dataset.theme && root.dataset.theme !== next;
    root.dataset.theme = next;
    if (changed) {
      /* 短暂开启颜色过渡，避免切换浅/深色时整屏硬切 */
      root.classList.add('theme-anim');
      clearTimeout(themeAnimTimer);
      themeAnimTimer = setTimeout(() => root.classList.remove('theme-anim'), 300);
    }
    applyAccent(dark);
    applyNewTabBg(dark);
    document.querySelectorAll('#set-theme button').forEach((b) => {
      b.classList.toggle('active', b.dataset.value === setting);
    });
  }

  /* ------------------------------ 布局 ------------------------------ */

  function sidebarOn() {
    return !!state.settings.sidebar;
  }

  function tabHost() {
    return sidebarOn() ? els.sideTabs : els.tabs;
  }

  function applyLayout() {
    const on = sidebarOn();
    els.app.dataset.sidebar = on ? 'on' : 'off';
    const width = Math.max(180, Math.min(430, Number(state.settings.sidebarWidth) || 232));
    document.documentElement.style.setProperty('--side-w', `${width}px`);

    const host = tabHost();
    state.tabs.forEach((tab) => {
      if (tab.el && tab.el.parentElement !== host) host.appendChild(tab.el);
    });
    layoutTabs();
  }

  /** Firefox 式标签宽度：每个标签最多 225px，多开时等比收窄到 76px */
  function layoutTabs() {
    if (!els.tabs) return;
    if (sidebarOn()) { els.tabs.style.maxWidth = ''; return; }
    const n = state.tabs.length;
    els.tabs.style.maxWidth = n ? `${n * 225 + Math.max(0, n - 1) * 2}px` : '';
  }

  /* ------------------------------ 标签页 ------------------------------ */

  function activeTab() {
    return state.tabs.find((t) => t.id === state.activeId) || null;
  }

  /** 把标签元素放到宿主里的正确位置（保持与 state.tabs 同序） */
  function placeTabEl(tab) {
    if (!tab || !tab.el) return;
    const host = tabHost();
    const idx = state.tabs.indexOf(tab);
    const next = state.tabs.slice(idx + 1).find((t) => t.el && t.el.parentElement === host);
    if (next) host.insertBefore(tab.el, next.el);
    else host.appendChild(tab.el);
  }

  /* ------------------------------ 工作区 / 标签分组 ------------------------------ */

  function groupById(id) {
    return state.groups.find((g) => g.id === id) || null;
  }

  function snapshotState() {
    const savedTabs = state.tabs.filter((t) => !t.incognito && t.url && !/^javascript:/i.test(t.url));
    const activeNow = activeTab();
    const activeIdx = Math.max(0, savedTabs.indexOf(activeNow));
    return {
      tabs: savedTabs.map((t) => ({
        url: t.url,
        title: t.title || '',
        pinned: !!t.pinned,
        muted: !!t.muted,
        groupId: t.groupId || ''
      })),
      active: activeIdx,
      groups: state.groups.map((g) => ({ id: g.id, name: g.name, color: g.color }))
    };
  }

  function workspacesPayload() {
    const activeId = ws.activeId || (ws.list[0] && ws.list[0].id) || '';
    ws.activeId = activeId;
    if (activeId) ws.snapshots[activeId] = snapshotState();
    ws.groups = state.groups.map((g) => ({ id: g.id, name: g.name, color: g.color }));
    return {
      list: ws.list.map((w) => ({ id: w.id, name: w.name, createdAt: w.createdAt || Date.now() })),
      activeId,
      snapshots: ws.snapshots,
      groups: ws.groups
    };
  }

  async function persistWorkspaces() {
    clearTimeout(wsSaveTimer);
    wsSaveTimer = 0;
    try {
      const saved = await api.store.saveWorkspaces(workspacesPayload());
      if (saved) {
        ws.list = saved.list || ws.list;
        ws.activeId = saved.activeId || ws.activeId;
        ws.snapshots = saved.snapshots || ws.snapshots;
      }
    } catch { /* ignore */ }
  }

  function scheduleWorkspaceSave() {
    if (!ws.activeId) return;
    clearTimeout(wsSaveTimer);
    wsSaveTimer = setTimeout(persistWorkspaces, 520);
  }

  function initWorkspaces(data) {
    const w = data && typeof data === 'object' ? data : {};
    ws.list = Array.isArray(w.list) ? w.list.filter((x) => x && x.id).map((x) => ({ id: x.id, name: x.name || '工作区', createdAt: x.createdAt || Date.now() })) : [];
    ws.snapshots = w.snapshots && typeof w.snapshots === 'object' ? w.snapshots : {};
    if (!ws.list.length) {
      ws.list = [{ id: 'ws-default', name: '默认工作区', createdAt: Date.now() }];
      ws.activeId = 'ws-default';
      ws.snapshots['ws-default'] = { tabs: [], active: 0, groups: [] };
      ws.groups = [];
    } else {
      ws.activeId = ws.list.some((x) => x.id === w.activeId) ? w.activeId : ws.list[0].id;
      ws.groups = Array.isArray(w.groups) ? w.groups : [];
    }
    const snap = ws.snapshots[ws.activeId] || {};
    const srcGroups = (Array.isArray(snap.groups) && snap.groups.length) ? snap.groups : ws.groups;
    state.groups = (Array.isArray(srcGroups) ? srcGroups : [])
      .filter((g) => g && g.id)
      .map((g) => ({ id: String(g.id), name: String(g.name || '分组').slice(0, 30), color: String(g.color || GROUP_COLORS[0]) }));
    state.workspaces = ws;
  }

  function resetTabsForWorkspace() {
    if (reader.open) closeReader();
    if (state.split) exitSplit(false);
    if (shotPick) cancelRegionShot();
    state.tabs.slice().forEach((t) => {
      if (t.view) { try { t.view.remove(); } catch { /* ignore */ } }
      if (t.pdfView) { try { t.pdfView.remove(); } catch { /* ignore */ } }
      if (t.mapView) { try { t.mapView.remove(); } catch { /* ignore */ } }
      inkDropTab(t.id);
      if (t.el) { try { t.el.remove(); } catch { /* ignore */ } }
    });
    state.tabs = [];
    state.activeId = null;
    state.closed = [];
    state.wcMap.clear();
  }

  function applyWorkspaceSnapshot(snap) {
    resetTabsForWorkspace();
    const s = snap && typeof snap === 'object' ? snap : {};
    state.groups = (Array.isArray(s.groups) ? s.groups : [])
      .filter((g) => g && g.id)
      .map((g) => ({ id: String(g.id), name: String(g.name || '分组').slice(0, 30), color: String(g.color || GROUP_COLORS[0]) }));
    const tabs = (Array.isArray(s.tabs) ? s.tabs : [])
      .filter((t) => t && typeof t.url === 'string' && t.url && !/^javascript:/i.test(t.url))
      .slice(0, 40);
    if (!tabs.length) {
      createTab({ url: NEWTAB });
    } else {
      tabs.forEach((t) => createTab({ url: t.url, activate: false, pinned: !!t.pinned, muted: !!t.muted, groupId: t.groupId || '' }));
      const idx = Math.min(Math.max(0, Number(s.active) || 0), state.tabs.length - 1);
      activateTab(state.tabs[idx].id);
    }
    paintViews();
    updateChrome();
    scheduleSessionSave();
  }

  function switchWorkspace(id) {
    if (!id || id === ws.activeId) return false;
    const target = ws.list.find((w) => w.id === id);
    if (!target) return false;
    ws.snapshots[ws.activeId] = snapshotState();
    ws.activeId = id;
    applyWorkspaceSnapshot(ws.snapshots[id]);
    persistWorkspaces();
    showToast(`已切换到工作区：${target.name}`);
    return true;
  }

  function createWorkspace(name) {
    const n = String(name || '').trim().slice(0, 40);
    if (!n) return null;
    ws.snapshots[ws.activeId] = snapshotState();
    const id = uid();
    const item = { id, name: n, createdAt: Date.now() };
    ws.list.push(item);
    ws.snapshots[id] = { tabs: [], active: 0, groups: state.groups.map((g) => ({ ...g })) };
    ws.activeId = id;
    applyWorkspaceSnapshot(ws.snapshots[id]);
    persistWorkspaces();
    showToast(`已新建工作区：${n}`);
    return item;
  }

  function renameWorkspace(id, name) {
    const n = String(name || '').trim().slice(0, 40);
    const w = ws.list.find((x) => x.id === id);
    if (!w || !n) return false;
    w.name = n;
    persistWorkspaces();
    return true;
  }

  function deleteWorkspace(id) {
    if (ws.list.length <= 1) { showToast('至少保留一个工作区'); return false; }
    const idx = ws.list.findIndex((x) => x.id === id);
    if (idx < 0) return false;
    const w = ws.list[idx];
    ws.list.splice(idx, 1);
    delete ws.snapshots[id];
    if (ws.activeId === id) {
      const next = ws.list[Math.min(idx, ws.list.length - 1)];
      ws.activeId = next.id;
      applyWorkspaceSnapshot(ws.snapshots[next.id]);
    }
    persistWorkspaces();
    showToast(`已删除工作区：${w.name}`);
    return true;
  }

  function openNameDialog({ title, hint = '', placeholder = '', value = '', confirmText = '确定', onOk } = {}) {
    document.querySelectorAll('.prompt-backdrop').forEach((el) => el.remove());
    const layer = document.createElement('div');
    layer.className = 'prompt-backdrop';
    layer.innerHTML = `
      <div class="prompt-card" role="dialog" aria-modal="true">
        <div class="prompt-title">${escapeHtml(title || '')}</div>
        ${hint ? `<div class="prompt-hint">${escapeHtml(hint)}</div>` : ''}
        <input class="prompt-input" type="text" maxlength="40" spellcheck="false" placeholder="${escapeHtml(placeholder)}" value="${escapeHtml(value)}" />
        <div class="prompt-actions">
          <button class="btn ghost sm" data-act="cancel">${escapeHtml(t('取消'))}</button>
          <button class="btn primary sm" data-act="ok">${escapeHtml(confirmText)}</button>
        </div>
      </div>`;
    document.body.appendChild(layer);
    const input = layer.querySelector('.prompt-input');
    const close = () => layer.remove();
    const submit = () => {
      const v = input.value.trim();
      if (!v) { input.focus(); return; }
      close();
      onOk?.(v);
    };
    layer.addEventListener('mousedown', (e) => { if (e.target === layer) close(); });
    layer.querySelector('[data-act="cancel"]').addEventListener('click', close);
    layer.querySelector('[data-act="ok"]').addEventListener('click', submit);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); submit(); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    });
    setTimeout(() => { input.focus(); input.select(); }, 30);
    return layer;
  }

  function createGroup(assignTab) {
    openNameDialog({
      title: '新建标签分组',
      hint: assignTab ? `创建后会把「${assignTab.title || prettyUrl(assignTab.url)}」加入该分组` : '给一组标签起个名字，方便归类',
      placeholder: '分组名称',
      confirmText: '创建',
      onOk: (name) => {
        const g = {
          id: uid(),
          name: name.slice(0, 30),
          color: GROUP_COLORS[state.groups.length % GROUP_COLORS.length]
        };
        state.groups.push(g);
        if (assignTab) setTabGroup(assignTab, g.id);
        else { scheduleSessionSave(); scheduleWorkspaceSave(); }
        showToast(`已创建分组：${g.name}`);
      }
    });
  }

  function setTabGroup(tab, groupId) {
    if (!tab) return;
    tab.groupId = groupId && groupById(groupId) ? groupId : '';
    paintTab(tab);
    scheduleSessionSave();
    scheduleWorkspaceSave();
  }

  function deleteGroup(id) {
    const g = groupById(id);
    if (!g) return;
    state.groups = state.groups.filter((x) => x.id !== id);
    state.tabs.forEach((t) => { if (t.groupId === id) { t.groupId = ''; paintTab(t); } });
    scheduleSessionSave();
    scheduleWorkspaceSave();
    showToast(`已删除分组：${g.name}`);
  }

  function activateGroup(id) {
    const t = state.tabs.find((x) => x.groupId === id);
    if (t) { activateTab(t.id); return true; }
    return false;
  }

  function groupMenuItems(assignTab) {
    const items = [];
    const counts = {};
    state.tabs.forEach((t) => { if (t.groupId) counts[t.groupId] = (counts[t.groupId] || 0) + 1; });
    state.groups.forEach((g) => {
      const active = assignTab && assignTab.groupId === g.id;
      items.push({
        id: `grp-${g.id}`,
        label: `${active ? '✓ ' : ''}${g.name}（${counts[g.id] || 0}）`,
        action: assignTab ? () => setTabGroup(assignTab, active ? '' : g.id) : () => activateGroup(g.id)
      });
    });
    if (items.length) items.push({ sep: true });
    items.push({ id: 'grp-new', label: '新建分组…', action: () => createGroup(assignTab) });
    if (assignTab && assignTab.groupId) {
      items.push({ id: 'grp-remove', label: '移出当前分组', action: () => setTabGroup(assignTab, '') });
    }
    if (!assignTab) {
      items.push({ id: 'grp-manage', label: '管理分组', action: openGroupsDialog });
    }
    return items;
  }

  function openGroupsDialog() {
    document.querySelectorAll('.grp-backdrop').forEach((el) => el.remove());
    const layer = document.createElement('div');
    layer.className = 'grp-backdrop';
    const card = document.createElement('div');
    card.className = 'grp-card';
    layer.appendChild(card);
    const render = () => {
      const counts = {};
      state.tabs.forEach((t) => { if (t.groupId) counts[t.groupId] = (counts[t.groupId] || 0) + 1; });
      card.innerHTML = `
        <div class="grp-head">
          <div>
            <div class="grp-title">标签分组</div>
            <div class="grp-sub">把常一起打开的标签归类，分组会随工作区一起保存</div>
          </div>
          <button class="mini-btn" data-act="close" title="${escapeHtml(t('关闭'))}">${SVG.close}</button>
        </div>
        <div class="grp-list">
          ${state.groups.length ? state.groups.map((g) => `
            <div class="grp-row" data-id="${escapeHtml(g.id)}">
              <span class="grp-color" style="background:${escapeHtml(g.color)}"></span>
              <span class="grp-name">${escapeHtml(g.name)}</span>
              <span class="grp-count">${counts[g.id] || 0} 个标签</span>
              <button class="mini-btn" data-act="rename" title="${escapeHtml(t('重命名'))}">${SVG.pen}</button>
              <button class="mini-btn danger" data-act="del" title="${escapeHtml(t('删除分组'))}">${SVG.trash}</button>
            </div>`).join('') : '<div class="empty">还没有标签分组</div>'}
        </div>
        <div class="grp-foot">
          <button class="btn ghost sm" data-act="close">${escapeHtml(t('完成'))}</button>
          <span style="flex:1"></span>
          <button class="btn primary sm" data-act="new">新建分组…</button>
        </div>`;
    };
    render();
    layer.addEventListener('mousedown', (e) => { if (e.target === layer) layer.remove(); });
    card.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      const act = btn.dataset.act;
      if (act === 'close') { layer.remove(); return; }
      if (act === 'new') { createGroup(null); setTimeout(() => { if (layer.isConnected) render(); }, 120); return; }
      const row = btn.closest('.grp-row');
      const id = row && row.dataset.id;
      if (!id) return;
      if (act === 'rename') {
        const g = groupById(id);
        if (!g) return;
        openNameDialog({
          title: '重命名分组', value: g.name, confirmText: '保存',
          onOk: (name) => { g.name = name.slice(0, 30); scheduleSessionSave(); scheduleWorkspaceSave(); render(); }
        });
      } else if (act === 'del') {
        deleteGroup(id);
        render();
      }
    });
    document.body.appendChild(layer);
  }

  function openWorkspaceDialog() {
    document.querySelectorAll('.grp-backdrop').forEach((el) => el.remove());
    const layer = document.createElement('div');
    layer.className = 'grp-backdrop';
    const card = document.createElement('div');
    card.className = 'grp-card';
    layer.appendChild(card);
    const render = () => {
      card.innerHTML = `
        <div class="grp-head">
          <div>
            <div class="grp-title">工作区</div>
            <div class="grp-sub">每个工作区有独立的标签页和分组，切换时自动保存当前位置</div>
          </div>
          <button class="mini-btn" data-act="close" title="${escapeHtml(t('关闭'))}">${SVG.close}</button>
        </div>
        <div class="grp-list">
          ${ws.list.map((w) => {
            const snap = ws.snapshots[w.id] || {};
            const count = (w.id === ws.activeId) ? state.tabs.filter((t) => !t.incognito).length : (Array.isArray(snap.tabs) ? snap.tabs.length : 0);
            const active = w.id === ws.activeId;
            return `<div class="grp-row ${active ? 'active' : ''}" data-id="${escapeHtml(w.id)}">
              <span class="ws-mark">${active ? '●' : '○'}</span>
              <span class="grp-name">${escapeHtml(w.name)}</span>
              <span class="grp-count">${count} 个标签</span>
              <button class="mini-btn" data-act="rename" title="${escapeHtml(t('重命名'))}">${SVG.pen}</button>
              <button class="mini-btn danger" data-act="del" ${ws.list.length <= 1 ? 'disabled' : ''} title="${escapeHtml(t('删除工作区'))}">${SVG.trash}</button>
            </div>`;
          }).join('')}
        </div>
        <div class="grp-foot">
          <button class="btn ghost sm" data-act="close">${escapeHtml(t('完成'))}</button>
          <span style="flex:1"></span>
          <button class="btn primary sm" data-act="new">新建工作区…</button>
        </div>`;
    };
    render();
    layer.addEventListener('mousedown', (e) => { if (e.target === layer) layer.remove(); });
    card.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (btn) {
        const act = btn.dataset.act;
        if (act === 'close') { layer.remove(); return; }
        if (act === 'new') {
          openNameDialog({
            title: '新建工作区', placeholder: '例如：工作 / 学习 / 项目 A', confirmText: '创建',
            onOk: (name) => { createWorkspace(name); if (layer.isConnected) render(); }
          });
          return;
        }
        const row = btn.closest('.grp-row');
        const id = row && row.dataset.id;
        if (!id) return;
        if (act === 'rename') {
          const w = ws.list.find((x) => x.id === id);
          if (!w) return;
          openNameDialog({
            title: '重命名工作区', value: w.name, confirmText: '保存',
            onOk: (name) => { renameWorkspace(id, name); if (layer.isConnected) render(); }
          });
        } else if (act === 'del') {
          deleteWorkspace(id);
          if (layer.isConnected) render();
        }
        return;
      }
      const row = e.target.closest('.grp-row');
      if (row && row.dataset.id && row.dataset.id !== ws.activeId) {
        switchWorkspace(row.dataset.id);
        render();
      }
    });
    document.body.appendChild(layer);
  }

  /* ------------------------------ 会话恢复 ------------------------------ */

  function saveSessionNow() {
    clearTimeout(sessionTimer);
    sessionTimer = 0;
    const saved = state.tabs.filter((t) => !t.incognito && t.url);
    const activeNow = activeTab();
    const activeIdx = Math.max(0, saved.indexOf(activeNow));
    api.store.saveSession({
      tabs: saved.map((t) => ({
        url: t.url,
        title: t.title || '',
        pinned: !!t.pinned,
        muted: !!t.muted,
        groupId: t.groupId || ''
      })),
      active: activeIdx
    });
    scheduleWorkspaceSave();
  }

  function scheduleSessionSave() {
    clearTimeout(sessionTimer);
    sessionTimer = setTimeout(saveSessionNow, 450);
  }

  function createTab({ url = NEWTAB, activate = true, incognito = false, pinned = false, muted = false, groupId = '' } = {}) {
    // 有插件接管新标签页（chrome_url_overrides.newtab）时，新标签直接开它
    const target = url === NEWTAB && state.ext.newTab && !incognito ? state.ext.newTab.url : url;
    const now = Date.now();
    const tab = {
      id: uid(),
      url: target,
      title: incognito ? '无痕标签页' : '新标签页',
      favicon: null,
      favicons: [],
      loading: false,
      canBack: false,
      canForward: false,
      error: null,
      view: null,
      el: null,
      wcId: null,
      incognito,
      pinned: !!pinned && !incognito,
      muted: !!muted,
      audible: false,
      sleeping: false,
      groupId: incognito ? '' : String(groupId || ''),
      createdAt: now,
      lastActiveAt: now,
      memoryBytes: 0,
      icoOk: false,
      icoSrc: null,
      icoTried: false,
      icoKey: '',
      icoGen: 0,
      pendingUrl: null,
      showStart: target === NEWTAB,
      pdf: false,
      pdfSrc: '',
      pdfView: null,
      map: false,
      mapView: null
    };

    tab.el = document.createElement('div');
    tab.el.className = 'tab' + (incognito ? ' private' : '') + (tab.pinned ? ' pinned' : '');
    tab.el.dataset.id = tab.id;
    tab.el.innerHTML = `
      <div class="tab-fav"></div>
      <span class="tab-group-dot" hidden aria-hidden="true"></span>
      <div class="tab-title"></div>
      <span class="tab-split" hidden aria-hidden="true">${SVG.split}</span>
      <button class="tab-audio" tabindex="-1" hidden aria-label="静音标签页"></button>
      <button class="tab-close" tabindex="-1" aria-label="关闭标签页">${SVG.close}</button>`;

    tab.el.addEventListener('mousedown', (e) => {
      if (e.target.closest('.tab-close, .tab-audio')) return;
      if (e.button === 1) { e.preventDefault(); closeTab(tab.id); return; }
      if (e.button !== 0) return;
      activateTab(tab.id);
      startTabDrag(e, tab);
    });
    tab.el.querySelector('.tab-close').addEventListener('click', (e) => {
      e.stopPropagation();
      closeTab(tab.id);
    });
    tab.el.querySelector('.tab-audio').addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMute(tab);
    });
    tab.el.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      showTabMenu(e.clientX, e.clientY, tab);
    });

    const prevActive = state.activeId;
    /* 固定的标签始终排在最左侧 */
    let pos = state.tabs.length;
    if (tab.pinned) {
      const last = state.tabs.map((t) => !!t.pinned).lastIndexOf(true);
      pos = last + 1;
    }
    state.tabs.splice(pos, 0, tab);
    placeTabEl(tab);
    layoutTabs();
    tab.el.classList.add('entering');
    setTimeout(() => tab.el.classList.remove('entering'), 220);
    paintTab(tab);

    if (target && target !== NEWTAB) {
      navigateTab(tab, target);
      if (!activate && prevActive) activateTab(prevActive);
    } else if (activate) {
      activateTab(tab.id);
    }
    scheduleSessionSave();
    return tab;
  }

  /** 清掉标签的图标状态；icoGen 自增让还在路上的探测结果作废 */
  function resetTabIcon(tab) {
    tab.icoOk = false;
    tab.icoTried = false;
    tab.icoSrc = null;
    tab.icoKey = '';
    tab.icoGen = (tab.icoGen || 0) + 1;
  }

  function paintTab(tab) {
    if (!tab.el) return;
    tab.el.classList.toggle('active', tab.id === state.activeId);
    tab.el.classList.toggle('pinned', !!tab.pinned);
    tab.el.classList.toggle('muted', !!tab.muted);
    tab.el.classList.toggle('audible', !!tab.audible);
    tab.el.classList.toggle('sleeping', !!tab.sleeping);

    const grp = tab.groupId ? state.groups.find((g) => g.id === tab.groupId) : null;
    if (!grp && tab.groupId) tab.groupId = '';
    tab.el.classList.toggle('grouped', !!grp);
    if (grp) tab.el.style.setProperty('--tg-color', grp.color || GROUP_COLORS[0]);
    else tab.el.style.removeProperty('--tg-color');
    const dot = tab.el.querySelector('.tab-group-dot');
    if (dot) dot.hidden = !grp;

    const titleEl = tab.el.querySelector('.tab-title');
    const raw = (tab.title && tab.title !== tab.url ? tab.title : displayUrl(tab.url)) || '';
    const title = (raw === '新标签页' || raw === '无痕标签页' || raw === '私密标签页' || !raw) ? t(raw === '私密标签页' ? '无痕标签页' : (raw || '新标签页')) : raw;
    titleEl.textContent = title;
    const tipBase = tab.url && tab.url !== NEWTAB ? `${title}\n${tab.url}` : title;
    tab.el.title = tab.sleeping ? `${title}\n${t('已休眠 · 点击唤醒')}` : (grp ? `${title}\n${t('分组')}：${grp.name}` : tipBase);

    const audioEl = tab.el.querySelector('.tab-audio');
    if (audioEl) {
      audioEl.hidden = !(tab.muted || tab.audible);
      audioEl.innerHTML = tab.muted ? SVG.muted : SVG.audio;
      audioEl.title = tab.muted ? t('取消静音') : t('静音标签页');
      audioEl.setAttribute('aria-label', audioEl.title);
    }

    const fav = tab.el.querySelector('.tab-fav');
    fav.className = 'tab-fav';
    fav.removeAttribute('style');
    fav.innerHTML = '';

    if (tab.loading) {
      fav.classList.add('spin');
      fav.innerHTML = SVG.spin;
      return;
    }
    if (tab.sleeping) {
      fav.classList.add('blank', 'sleep');
      fav.innerHTML = SVG.sleep;
      return;
    }
    if (tab.pdf) {
      fav.classList.add('blank', 'docicon');
      fav.innerHTML = tab.office ? (docIconSvg(officeKindOf(tab.officeSrc || '')) || SVG.docPdf) : SVG.docPdf;
      return;
    }
    if (tab.map) {
      fav.classList.add('blank');
      fav.innerHTML = SVG.pin;
      return;
    }
    if (tab.incognito) {
      fav.classList.add('private');
      fav.innerHTML = SVG.mask;
      return;
    }
    if (!tab.url || tab.url === NEWTAB) {
      fav.classList.add('blank');
      fav.innerHTML = SVG.doc;
      return;
    }

    const host = safeHost(tab.url);
    if (tab.icoOk && tab.icoSrc) {
      paintFavicon(fav, tab.icoSrc);
      return;
    }
    paintPlaceholder(fav);
    if (!host) return;

    const declared = (tab.favicons && tab.favicons.length) ? tab.favicons : (tab.favicon ? [tab.favicon] : []);
    const key = declared.join('\n');
    if (tab.icoTried && tab.icoKey === key) return;

    tab.icoTried = true;
    tab.icoKey = key;
    const gen = tab.icoGen = (tab.icoGen || 0) + 1;
    loadSiteIcon(tab.url, declared, (src) => {
      if (gen !== tab.icoGen) return;
      tab.icoOk = true;
      tab.icoSrc = src;
      paintTab(tab);
    });
  }

  /** 当前标签所在的窗格：普通模式只有 a，分屏模式分 a / b */
  function paneOf(id) {
    const sp = state.split;
    if (!sp) return id === state.activeId ? 'a' : null;
    if (id === sp.a) return 'a';
    if (id === sp.b) return 'b';
    return null;
  }

  /** 分屏时把新标签页贴到对应的一半宽度里；单页模式必须清掉内联宽度 */
  function placeStart(pane) {
    const s = els.start.style;
    if (!state.split || !pane) { s.left = ''; s.right = ''; s.width = ''; return; }
    if (pane === 'a') {
      s.left = '0px';
      s.right = 'auto';
      s.width = 'var(--split-x, 50%)';
    } else {
      s.left = 'var(--split-x, 50%)';
      s.right = '0px';
      s.width = 'auto';
    }
  }

  /** 统一刷新所有视图显隐、标签选中态与新标签页位置 */
  function paintViews() {
    /* 这里同步一次分屏类：任何入口（切标签、关标签、跳出分屏）都不会留下半屏布局 */
    applySplitLayout();
    const sp = state.split;
    if (!sp) {
      /* 兜底：不在分屏时把残留在隐藏视图上的分屏类也清掉 */
      els.webviews.querySelectorAll('webview, .pdf-view, .map-view').forEach((v) => {
        v.classList.remove('pane-l', 'pane-r');
      });
    }
    const isStartTab = (t) => !t.url || t.url === NEWTAB;
    const focusTab = state.tabs.find((t) => t.id === state.activeId) || null;
    let startHit = null;

    state.tabs.forEach((t) => {
      const pane = paneOf(t.id);
      const inPane = !!pane;

      if (t.el) {
        t.el.classList.toggle('active', t.id === state.activeId && inPane);
        t.el.classList.toggle('split-peer', !!sp && inPane && t.id !== state.activeId);
        const badge = t.el.querySelector('.tab-split');
        if (badge) badge.hidden = !(sp && inPane);
      }

      const start = isStartTab(t);
      const overlay = !sp && t.id === state.activeId && !!t.error;
      const showPage = inPane && !start && !t.pdf && !t.map && !overlay;
      const showPdf = inPane && !start && t.pdf && !overlay;
      const showMap = inPane && !start && t.map && !overlay;

      const set = (v, show) => {
        if (!v) return;
        v.classList.toggle('active', !!show);
        /* pane 类只在真正的分屏状态下添加：非分屏时 paneOf 会给激活标签返回 'a'，
           若照旧打上 pane-l，一旦 split 类残留就会变成半屏 */
        v.classList.toggle('pane-l', !!sp && !!show && pane === 'a');
        v.classList.toggle('pane-r', !!sp && !!show && pane === 'b');
      };
      set(t.view, showPage);
      set(t.pdfView, showPdf);
      set(t.mapView, showMap);

      if (inPane && start && !t.error) startHit = { tab: t, pane };
    });

    els.start.hidden = !startHit;
    placeStart(startHit ? startHit.pane : null);
    els.error.classList.toggle('show', !sp && !!focusTab && !!focusTab.error);
    /* 切标签 / 进出分屏后笔迹要跟着换一版：各标签的涂画互不影响 */
    if (ink.on) inkSchedule();
  }

  function activateTab(id) {
    const tab = state.tabs.find((t) => t.id === id);
    if (!tab) return;

    /* 分屏中点到另外的标签：只切换焦点，不改布局 */
    if (state.split) {
      if (id === state.split.a) state.split.focus = 'a';
      else if (id === state.split.b) state.split.focus = 'b';
      else exitSplit(false);
    }

    state.activeId = id;
    hideSelBar();
    hideTabPreview();
    if (tts.speaking && tts.tabId !== id) stopReadAloud(true);
    if (state.panel === 'media') refreshMediaItems().then(() => renderMediaList()).catch(() => {});
    if (tab.sleeping) wakeTab(tab, true);
    tab.lastActiveAt = Date.now();
    if (shotPick && shotPick.tab && shotPick.tab.id !== id) cancelRegionShot();
    if (reader.open && reader.tabId !== id) closeReader();
    const isStart = !tab.url || tab.url === NEWTAB;
    tab.showStart = isStart;

    paintViews();

    if (!isStart) setNtPopover(false);
    if (isStart) renderRecent();
    tab.el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    updateChrome();
    scheduleSessionSave();
  }

  function closeTab(id) {
    const index = state.tabs.findIndex((t) => t.id === id);
    if (index < 0) return;
    const tab = state.tabs[index];
    if (reader.open && reader.tabId === id) closeReader();
    if (tts.tabId === id) stopReadAloud(true);
    if (tabPreviewTabId === id) hideTabPreview();
    if (adclean.tabId === id) { adclean.picking = false; adclean.tabId = null; }
    if (pwd.prompt && pwd.prompt.tabId === id) closePasswordPrompt();
    if (shotPick && shotPick.tab && shotPick.tab.id === id) cancelRegionShot();

    /* 关掉分屏中的任意一半，分屏自动解除，另一半接管整屏 */
    let pairId = null;
    if (state.split && (state.split.a === id || state.split.b === id)) {
      pairId = state.split.a === id ? state.split.b : state.split.a;
      state.split = null;
    }

    if (tab.url && tab.url !== NEWTAB && !tab.incognito && !tab.__detaching) {
      state.closed.push(tab.url);
      if (state.closed.length > 15) state.closed.shift();
    }
    if (tab.view) {
      try { tab.view.remove(); } catch { /* ignore */ }
    }
    if (tab.pdfView) {
      try { tab.pdfView.remove(); } catch { /* ignore */ }
    }
    if (tab.mapView) {
      try { tab.mapView.remove(); } catch { /* ignore */ }
    }
    inkDropTab(tab.id);
    /* 最后一个标签直接替换，其余先播放收起动画再移除 DOM，避免宽度突跳 */
    if (state.tabs.length > 1) {
      const el = tab.el;
      el.classList.add('closing');
      setTimeout(() => el.remove(), 220);
    } else {
      tab.el.remove();
    }
    state.tabs.splice(index, 1);
    if (tab.incognito && !state.tabs.some((x) => x.incognito)) {
      api.private?.clear?.().catch(() => {});
    }
    layoutTabs();
    scheduleSessionSave();
    if (!state.split) applySplitLayout();

    if (!state.tabs.length) {
      createTab({ url: NEWTAB });
      return;
    }
    if (state.activeId === id) {
      const paired = pairId ? state.tabs.find((t) => t.id === pairId) : null;
      const next = paired || state.tabs[Math.min(index, state.tabs.length - 1)];
      activateTab(next.id);
    } else {
      paintViews();
    }
  }

  function closeAllPrivateTabs() {
    const ids = state.tabs.filter((t) => t.incognito).map((t) => t.id);
    ids.forEach((id) => closeTab(id));
    if (!ids.length) api.private?.clear?.().catch(() => {});
  }

  function reopenTab() {
    const url = state.closed.pop();
    if (!url) { showToast('没有可恢复的标签页'); return; }
    createTab({ url });
  }

  function duplicateTab(tab) {
    const url = tab.url === NEWTAB ? NEWTAB : tab.url;
    createTab({ url, incognito: tab.incognito });
  }

  /* ------------------------------ 固定与静音 ------------------------------ */

  function togglePin(tab) {
    if (!tab || tab.incognito) return;
    tab.pinned = !tab.pinned;
    const cur = state.tabs.indexOf(tab);
    if (cur >= 0) state.tabs.splice(cur, 1);
    const lastPinned = state.tabs.map((t) => !!t.pinned).lastIndexOf(true);
    state.tabs.splice(lastPinned + 1, 0, tab);
    placeTabEl(tab);
    paintTab(tab);
    showToast(tab.pinned ? '已固定标签页' : '已取消固定');
    scheduleSessionSave();
  }

  function toggleMute(tab) {
    if (!tab) return;
    tab.muted = !tab.muted;
    viewCall(tab, 'setAudioMuted', tab.muted);
    if (!tab.muted) tab.audible = !!viewCall(tab, 'isCurrentlyAudible');
    paintTab(tab);
    showToast(tab.muted ? '已静音标签页' : '已取消静音');
    scheduleSessionSave();
  }

  /** 轮询各标签是否正在播放音频，用来显示/隐藏小喇叭 */
  function checkAudible() {
    state.tabs.forEach((tab) => {
      if (!tab.view) return;
      const a = !tab.muted && !!viewCall(tab, 'isCurrentlyAudible');
      if (a !== tab.audible) {
        tab.audible = a;
        paintTab(tab);
      }
    });
  }

  /* ------------------------------ 标签休眠与内存管理 ------------------------------ */

  function canSleepTab(tab) {
    if (!tab || tab.sleeping || tab.incognito) return false;
    if (tab.id === state.activeId) return false;
    if (tab.pdf || tab.map || !tab.view || !tab.url || tab.url === NEWTAB) return false;
    if (tab.loading) return false;
    if (state.split && (state.split.a === tab.id || state.split.b === tab.id)) return false;
    return true;
  }

  function sleepTab(tab, opts = {}) {
    if (!canSleepTab(tab)) return false;
    if (opts.auto && tab.audible) return false;
    try { viewCall(tab, 'stop'); } catch { /* ignore */ }
    const wcId = tab.wcId;
    if (wcId) {
      state.wcMap.delete(wcId);
      memory.byWc.delete(wcId);
    }
    const view = tab.view;
    tab.view = null;
    tab.wcId = null;
    tab.canBack = false;
    tab.canForward = false;
    tab.loading = false;
    tab.audible = false;
    tab.sleeping = true;
    tab.lastActiveAt = 0;
    tab.memoryBytes = 0;
    if (view) { try { view.remove(); } catch { /* ignore */ } }
    paintTab(tab);
    if (memoryDialog) renderMemoryDialog();
    return true;
  }

  function wakeTab(tab, silent = false) {
    if (!tab || !tab.sleeping) return false;
    tab.sleeping = false;
    tab.error = null;
    tab.lastActiveAt = Date.now();
    ensureView(tab);
    if (tab.url && tab.url !== NEWTAB) tab.pendingUrl = tab.url;
    paintTab(tab);
    if (!silent) showToast(`已唤醒：${tab.title || prettyUrl(tab.url)}`);
    if (memoryDialog) { refreshMemory(); renderMemoryDialog(); }
    return true;
  }

  function wakeAllTabs() {
    let n = 0;
    state.tabs.forEach((t) => { if (t.sleeping) { wakeTab(t, true); n += 1; } });
    if (n) showToast(`已唤醒 ${n} 个休眠标签页`);
    if (memoryDialog) { refreshMemory(); renderMemoryDialog(); }
    return n;
  }

  function sleepOtherTabs() {
    let n = 0;
    state.tabs.forEach((t) => { if (sleepTab(t, { auto: false })) n += 1; });
    if (n) showToast(`已休眠 ${n} 个后台标签页`);
    if (memoryDialog) { refreshMemory(); renderMemoryDialog(); }
    return n;
  }

  function autoSleepTick() {
    if (state.settings.autoSleep === false) return;
    const mins = Math.max(1, Math.min(240, Number(state.settings.autoSleepMinutes) || 30));
    const threshold = mins * 60 * 1000;
    const now = Date.now();
    state.tabs.forEach((tab) => {
      if (!canSleepTab(tab)) return;
      if (tab.audible) return;
      const last = tab.lastActiveAt || tab.createdAt || now;
      if (now - last >= threshold) sleepTab(tab, { auto: true });
    });
  }

  async function refreshMemory() {
    try {
      const wcIds = state.tabs.filter((t) => t.wcId && !t.sleeping).map((t) => t.wcId);
      const res = await api.tab.memory({ wcIds });
      if (!res) return;
      memory.totalBytes = Number(res.totalBytes) || 0;
      memory.updatedAt = Date.now();
      const map = new Map();
      const perWc = new Map();
      (res.tabs || []).forEach((x) => {
        perWc.set(Number(x.wcId), Number(x.bytes) || 0);
        map.set(Number(x.wcId), Number(x.bytes) || 0);
      });
      memory.byWc = perWc;
      state.tabs.forEach((t) => {
        t.memoryBytes = t.sleeping ? 0 : (perWc.get(Number(t.wcId)) || 0);
      });
    } catch { /* ignore */ }
  }

  function memoryStats() {
    const active = state.tabs.filter((t) => !t.sleeping).length;
    const sleeping = state.tabs.filter((t) => t.sleeping).length;
    return { totalBytes: memory.totalBytes, active, sleeping, updatedAt: memory.updatedAt };
  }

  function renderMemoryDialog() {
    if (!memoryDialog || !memoryDialog.isConnected) return;
    const list = memoryDialog.querySelector('.mem-list');
    if (!list) return;
    const stats = memoryStats();
    const active = stats.active;
    const sleeping = stats.sleeping;
    const sumEl = memoryDialog.querySelector('.mem-summary');
    if (sumEl) sumEl.textContent = `总内存 ${fmtBytes(stats.totalBytes)} · 活动 ${active} · 休眠 ${sleeping}`;
    const wakeBtn = memoryDialog.querySelector('[data-act="wake-all"]');
    if (wakeBtn) wakeBtn.disabled = sleeping === 0;
    const sleepBtn = memoryDialog.querySelector('[data-act="sleep-other"]');
    if (sleepBtn) sleepBtn.disabled = state.tabs.filter((t) => canSleepTab(t) && !t.audible).length === 0;
    list.innerHTML = '';
    state.tabs.forEach((t) => {
      const row = document.createElement('div');
      row.className = 'mem-row' + (t.sleeping ? ' sleeping' : '') + (t.id === state.activeId ? ' active' : '');
      const isActive = t.id === state.activeId;
      const title = t.title && t.title !== t.url ? t.title : (displayUrl(t.url) || t('新标签页'));
      const sub = t.sleeping
        ? '已休眠 · 已释放内存'
        : `${isActive ? '当前标签 · ' : ''}${fmtBytes(t.memoryBytes || 0)}${t.audible ? ' · 正在播放音频' : ''}`;
      row.innerHTML = `
        <div class="mem-dot">${t.sleeping ? SVG.sleep : (isActive ? '<span class="mem-live"></span>' : '')}</div>
        <div class="mem-main">
          <div class="mem-title">${escapeHtml(title)}</div>
          <div class="mem-sub">${escapeHtml(sub)}</div>
        </div>`;
      if (!t.sleeping && !isActive && (t.canBack || t.view) && !t.incognito && t.url && t.url !== NEWTAB) {
        const btn = document.createElement('button');
        btn.className = 'mem-btn';
        btn.textContent = '休眠';
        btn.disabled = !canSleepTab(t);
        btn.addEventListener('click', () => {
          if (sleepTab(t, { auto: false })) {
            refreshMemory();
            renderMemoryDialog();
          }
        });
        row.appendChild(btn);
      } else if (t.sleeping) {
        const btn = document.createElement('button');
        btn.className = 'mem-btn';
        btn.textContent = '唤醒';
        btn.addEventListener('click', () => { wakeTab(t); refreshMemory().then(renderMemoryDialog); });
        row.appendChild(btn);
      } else if (isActive) {
        const tag = document.createElement('span');
        tag.className = 'mem-tag';
        tag.textContent = '使用中';
        row.appendChild(tag);
      }
      list.appendChild(row);
    });
  }

  async function openMemoryDialog() {
    if (memoryDialog) { closeMemoryDialog(); return; }
    const layer = document.createElement('div');
    layer.className = 'mem-backdrop';
    layer.innerHTML = `
      <div class="mem-card" role="dialog" aria-modal="true">
        <div class="mem-head">
          <div class="mem-head-ico">${SVG.chip}</div>
          <div class="mem-head-text">
            <div class="mem-title-main">内存与性能</div>
            <div class="mem-summary">正在读取内存占用…</div>
          </div>
          <button class="mini-btn" data-act="close" title="${escapeHtml(t('关闭'))}">${SVG.close}</button>
        </div>
        <div class="mem-list"></div>
        <div class="mem-foot">
          <button class="btn ghost sm" data-act="sleep-other">休眠其他标签页</button>
          <button class="btn ghost sm" data-act="wake-all">唤醒全部</button>
          <span style="flex:1"></span>
          <button class="btn ghost sm" data-act="refresh">${escapeHtml(t('刷新'))}</button>
        </div>
      </div>`;
    document.body.appendChild(layer);
    memoryDialog = layer;
    layer.addEventListener('mousedown', (e) => { if (e.target === layer) closeMemoryDialog(); });
    layer.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      const act = btn.dataset.act;
      if (act === 'close') closeMemoryDialog();
      else if (act === 'sleep-other') { sleepOtherTabs(); refreshMemory().then(renderMemoryDialog); }
      else if (act === 'wake-all') { wakeAllTabs(); refreshMemory().then(renderMemoryDialog); }
      else if (act === 'refresh') { refreshMemory().then(renderMemoryDialog); }
    });
    const onKey = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeMemoryDialog(); } };
    layer.addEventListener('keydown', onKey);
    await refreshMemory();
    renderMemoryDialog();
    clearInterval(memoryTimer);
    memoryTimer = setInterval(() => {
      if (!memoryDialog) return;
      refreshMemory().then(() => { if (memoryDialog) renderMemoryDialog(); });
    }, 2500);
  }

  function closeMemoryDialog() {
    clearInterval(memoryTimer);
    memoryTimer = 0;
    if (memoryDialog) { try { memoryDialog.remove(); } catch { /* ignore */ } }
    memoryDialog = null;
  }

  /* ------------------------------ 分屏 ------------------------------ */

  function applySplitLayout() {
    const sp = state.split;
    const on = !!sp;
    els.viewport.classList.toggle('split', on);
    els.webviews.classList.toggle('split', on);
    const bar = $('split-bar');
    if (bar) bar.hidden = !on;
    const btn = $('btn-split');
    if (btn) {
      btn.classList.toggle('on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.dataset.tt = on ? '退出分屏' : '分屏';
      btn.title = t(btn.dataset.tt);
      btn.setAttribute('aria-label', btn.title);
    }
    if (on) {
      els.viewport.style.setProperty('--split-x', `${((sp.ratio || 0.5) * 100).toFixed(2)}%`);
    } else {
      /* 退出分屏必须清掉比例变量，否则残留的 --split-x 会让样式里的 50% 继续生效 */
      els.viewport.style.removeProperty('--split-x');
    }
  }

  function applySplit() {
    applySplitLayout();
    paintViews();
  }

  function focusPaneOf(tab) {
    if (!state.split || !tab) return;
    if (tab.id !== state.split.a && tab.id !== state.split.b) return;
    if (tab.id === state.activeId) return;
    activateTab(tab.id);
  }

  /* ------------------------------ 批画 ------------------------------ */

  /**
   * 笔迹按标签页存，坐标归一化到各自窗格（0–1），
   * 所以窗口缩放、分屏比例变化、退出分屏后笔迹都还贴在原位置。
   */
  const INK_MAX_STROKES = 400;
  const INK_MAX_UNDO = 200;

  const ink = {
    on: false,
    color: '#e5484d',
    width: 4,
    eraser: false,
    strokes: new Map(), // tabId -> [{ color, width, erase, points: [[x, y], …] }]
    undo: [],           // { type: 'stroke' | 'clear', tabId, stroke?, strokes? }
    live: null,         // 正在画的这一笔
    liveTab: null,
    drawing: false,
    ctx: null,
    raf: 0
  };

  function inkCtx() {
    if (!ink.ctx) ink.ctx = els.inkLayer.getContext('2d');
    return ink.ctx;
  }

  /** 画布尺寸跟随容器与 DPI，重设尺寸会清空画面，所以调用方随后必须重绘 */
  function sizeInk() {
    const c = els.inkLayer;
    if (!c) return;
    const r = c.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width));
    const h = Math.max(1, Math.round(r.height));
    const dpr = window.devicePixelRatio || 1;
    const dw = Math.round(w * dpr);
    const dh = Math.round(h * dpr);
    if (c.width !== dw || c.height !== dh) {
      c.width = dw;
      c.height = dh;
    }
    inkCtx().setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /** 某个标签页在画布坐标系里的矩形；不在分屏里就是整块画布 */
  function inkGeom(tabId) {
    const r = els.inkLayer.getBoundingClientRect();
    const w = r.width;
    const h = r.height;
    const sp = state.split;
    if (!sp) return { x: 0, y: 0, w, h };
    const pane = paneOf(tabId);
    if (!pane) return null;
    const ratio = Math.min(0.78, Math.max(0.22, sp.ratio || 0.5));
    if (pane === 'a') return { x: 0, y: 0, w: w * ratio, h };
    return { x: w * ratio, y: 0, w: w * (1 - ratio), h };
  }

  function inkStroke(ctx, st, g) {
    const pts = st.points;
    if (!pts.length) return;
    ctx.save();
    ctx.globalCompositeOperation = st.erase ? 'destination-out' : 'source-over';
    ctx.strokeStyle = st.color;
    ctx.fillStyle = st.color;
    ctx.lineWidth = Math.max(1, st.width);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const px = (p) => g.x + p[0] * g.w;
    const py = (p) => g.y + p[1] * g.h;
    if (pts.length === 1) {
      ctx.beginPath();
      ctx.arc(px(pts[0]), py(pts[0]), Math.max(0.5, st.width / 2), 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(px(pts[0]), py(pts[0]));
      /* 二次曲线平滑：实时绘制与重绘走同一条路径，形状始终一致 */
      for (let i = 1; i < pts.length; i += 1) {
        const a = pts[i - 1];
        const b = pts[i];
        ctx.quadraticCurveTo(px(a), py(a), (px(a) + px(b)) / 2, (py(a) + py(b)) / 2);
      }
      const last = pts[pts.length - 1];
      ctx.lineTo(px(last), py(last));
      ctx.stroke();
    }
    ctx.restore();
  }

  function inkRedraw() {
    const c = els.inkLayer;
    if (!c || !ink.on) return;
    const ctx = inkCtx();
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.restore();

    /* 每块窗格各裁一刀：笔迹绝不会越过分界线跑到隔壁页面 */
    const clipTo = (g) => {
      ctx.beginPath();
      ctx.rect(g.x, g.y, g.w, g.h);
      ctx.clip();
    };

    state.tabs.forEach((tab) => {
      const list = ink.strokes.get(tab.id);
      if (!list || !list.length) return;
      const g = inkGeom(tab.id);
      if (!g) return;
      ctx.save();
      clipTo(g);
      list.forEach((st) => inkStroke(ctx, st, g));
      ctx.restore();
    });

    if (ink.live && ink.liveTab) {
      const g = inkGeom(ink.liveTab);
      if (g) {
        ctx.save();
        clipTo(g);
        inkStroke(ctx, ink.live, g);
        ctx.restore();
      }
    }
  }

  /** 一帧最多重绘一次，连续落笔时不会把主线程占满 */
  function inkSchedule() {
    if (!ink.on) return;
    if (ink.raf) return;
    ink.raf = requestAnimationFrame(() => {
      ink.raf = 0;
      inkRedraw();
    });
  }

  function inkPoint(e, g) {
    const r = els.inkLayer.getBoundingClientRect();
    const x = (e.clientX - r.left - g.x) / Math.max(1, g.w);
    const y = (e.clientY - r.top - g.y) / Math.max(1, g.h);
    return [Math.min(1, Math.max(0, x)), Math.min(1, Math.max(0, y))];
  }

  /** 分屏时按落笔位置决定画到哪一半的标签页上 */
  function inkTabAt(e) {
    if (!state.split) return activeTab();
    const r = els.inkLayer.getBoundingClientRect();
    const ratio = Math.min(0.78, Math.max(0.22, state.split.ratio || 0.5));
    const left = e.clientX - r.left < r.width * ratio;
    const id = left ? state.split.a : state.split.b;
    return state.tabs.find((t) => t.id === id) || activeTab();
  }

  function inkApplyPen() {
    const btn = $('ink-eraser');
    if (btn) {
      btn.classList.toggle('on', ink.eraser);
      btn.setAttribute('aria-pressed', ink.eraser ? 'true' : 'false');
      btn.title = t(ink.eraser ? '橡皮（开）' : '橡皮 (E)');
    }
    els.inkLayer.style.cursor = ink.eraser ? 'cell' : 'crosshair';
  }

  function inkToggleEraser(force) {
    ink.eraser = typeof force === 'boolean' ? force : !ink.eraser;
    inkApplyPen();
  }

  function inkDown(e) {
    if (!ink.on || e.button !== 0) return;
    const tab = inkTabAt(e);
    if (!tab) return;
    const g = inkGeom(tab.id);
    if (!g) return;
    e.preventDefault();
    try { els.inkLayer.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    els.inkLayer.focus({ preventScroll: true });
    ink.drawing = true;
    ink.liveTab = tab.id;
    ink.live = {
      color: ink.color,
      width: ink.eraser ? Math.max(14, ink.width * 3.2) : ink.width,
      erase: ink.eraser,
      points: [inkPoint(e, g)]
    };
    inkSchedule();
  }

  function inkMove(e) {
    if (!ink.on || !ink.drawing || !ink.live || !ink.liveTab) return;
    e.preventDefault();
    const g = inkGeom(ink.liveTab);
    if (!g) return;
    const raw = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [];
    /* 合成事件拿不到合并点，回退到事件本身 */
    const events = raw && raw.length ? raw : [e];
    const pts = ink.live.points;
    let added = false;
    events.forEach((ev) => {
      const p = inkPoint(ev, g);
      const last = pts[pts.length - 1];
      const dx = (p[0] - last[0]) * g.w;
      const dy = (p[1] - last[1]) * g.h;
      /* 1.1px 内的抖动丢掉，笔迹更平滑，点也不会堆积 */
      if (Math.hypot(dx, dy) >= 1.1) {
        pts.push(p);
        added = true;
      }
    });
    if (added) inkSchedule();
  }

  function inkUp() {
    if (!ink.drawing) return;
    ink.drawing = false;
    const st = ink.live;
    const tabId = ink.liveTab;
    ink.live = null;
    ink.liveTab = null;
    if (!st || !tabId || !st.points.length) { inkSchedule(); return; }

    const list = ink.strokes.get(tabId) || [];
    list.push(st);
    if (list.length > INK_MAX_STROKES) list.shift();
    ink.strokes.set(tabId, list);

    ink.undo.push({ type: 'stroke', tabId, stroke: st });
    if (ink.undo.length > INK_MAX_UNDO) ink.undo.shift();
    inkSchedule();
  }

  function inkUndo() {
    const last = ink.undo.pop();
    if (!last) { showToast(t('没有可撤销的笔画')); return; }
    if (last.type === 'clear') {
      ink.strokes.set(last.tabId, last.strokes);
    } else {
      const list = ink.strokes.get(last.tabId) || [];
      const i = list.lastIndexOf(last.stroke);
      if (i >= 0) list.splice(i, 1);
    }
    inkSchedule();
  }

  function inkClear() {
    const tab = activeTab();
    if (!tab) return;
    const list = ink.strokes.get(tab.id);
    if (!list || !list.length) { showToast(t('本页还没有批画')); return; }
    ink.undo.push({ type: 'clear', tabId: tab.id, strokes: list.slice() });
    if (ink.undo.length > INK_MAX_UNDO) ink.undo.shift();
    ink.strokes.set(tab.id, []);
    inkSchedule();
    showToast(t('已清空本页批画，Ctrl+Z 可撤销'));
  }

  /** 标签页关掉后笔迹一并丢弃，避免 Map 一直攒已关闭的 id */
  function inkDropTab(id) {
    ink.strokes.delete(id);
    ink.undo = ink.undo.filter((u) => u.tabId !== id);
    if (ink.liveTab === id) {
      ink.live = null;
      ink.liveTab = null;
      ink.drawing = false;
    }
  }

  function setInk(on) {
    const next = !!on;
    if (ink.on === next) return;
    ink.on = next;

    els.webviews.classList.toggle('inking', next);
    document.body.classList.toggle('ink-on', next);
    const btn = $('btn-ink');
    if (btn) {
      btn.classList.toggle('on', next);
      btn.setAttribute('aria-pressed', next ? 'true' : 'false');
      btn.dataset.tt = next ? '退出批画' : '批画';
      btn.title = t(btn.dataset.tt);
      btn.setAttribute('aria-label', btn.title);
    }

    const bar = els.inkBar;
    if (next) {
      bar.hidden = false;
      inkApplyPen();
      requestAnimationFrame(() => {
        sizeInk();
        inkRedraw();
        bar.classList.add('show');
      });
      els.inkLayer.focus({ preventScroll: true });
      showToast(t('按住鼠标在网页上涂画 · E 橡皮 · Ctrl+Z 撤销 · Esc 退出'), 3000);
    } else {
      bar.classList.remove('show');
      setTimeout(() => { if (!ink.on) bar.hidden = true; }, 200);
      ink.drawing = false;
      ink.live = null;
      ink.liveTab = null;
    }
  }

  function bindInk() {
    const layer = els.inkLayer;
    if (!layer) return;

    layer.addEventListener('pointerdown', inkDown);
    layer.addEventListener('pointermove', inkMove);
    layer.addEventListener('pointerup', inkUp);
    layer.addEventListener('pointercancel', inkUp);
    layer.addEventListener('pointerleave', () => { if (ink.drawing) inkUp(); });
    layer.addEventListener('contextmenu', (e) => { if (ink.on) e.preventDefault(); });

    $('btn-ink').addEventListener('click', () => setInk(!ink.on));
    $('ink-done').addEventListener('click', () => setInk(false));

    $('ink-swatches').addEventListener('click', (e) => {
      const dot = e.target.closest('.ink-dot');
      if (!dot) return;
      ink.color = dot.dataset.color || '#4c8dff';
      ink.eraser = false;
      inkApplyPen();
      document.querySelectorAll('#ink-swatches .ink-dot').forEach((d) => d.classList.toggle('active', d === dot));
    });

    $('ink-sizes').addEventListener('click', (e) => {
      const b = e.target.closest('.ink-size');
      if (!b) return;
      ink.width = Number(b.dataset.w) || 4;
      document.querySelectorAll('#ink-sizes .ink-size').forEach((x) => x.classList.toggle('active', x === b));
    });

    $('ink-eraser').addEventListener('click', () => inkToggleEraser());
    $('ink-undo').addEventListener('click', inkUndo);
    $('ink-clear').addEventListener('click', inkClear);

    /* 画布里也有键盘焦点，Esc / Ctrl+Z / E 不必依赖主进程菜单 */
    layer.addEventListener('keydown', (e) => {
      if (!ink.on) return;
      const k = e.key.toLowerCase();
      if (e.key === 'Escape') { e.preventDefault(); setInk(false); return; }
      if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); inkUndo(); return; }
      if (!e.ctrlKey && !e.metaKey && !e.altKey && k === 'e') {
        e.preventDefault();
        if (e.shiftKey) inkClear();
        else inkToggleEraser();
      }
    });

    /* 容器尺寸变化（分屏、书签栏开关、窗口缩放）都要重算画布 */
    if (window.ResizeObserver) {
      new ResizeObserver(() => { if (ink.on) { sizeInk(); inkSchedule(); } }).observe(els.webviews);
    }
    window.addEventListener('resize', () => { if (ink.on) { sizeInk(); inkSchedule(); } });
  }


  function closeSplitPicker() {
    const box = $('split-picker');
    if (box) box.hidden = true;
  }

  function openSplitPicker() {
    const cur = activeTab();
    if (!cur) return;
    const items = state.tabs.filter((t) => t.id !== cur.id && t.url && t.url !== NEWTAB);
    const list = $('sp-list');
    list.innerHTML = '';

    if (!items.length) {
      list.innerHTML = `<div class="sp-empty">${t('没有其他可用的标签页<br/>先在另一个标签页打开网页，再回来分屏')}</div>`;
    } else {
      items.forEach((tab) => {
        const row = document.createElement('div');
        row.className = 'sp-row';
        row.title = tab.url;

        let ico;
        if (tab.map) {
          ico = document.createElement('div');
          ico.className = 'sp-ico blank';
          ico.innerHTML = SVG.pin;
        } else if (tab.pdf) {
          ico = document.createElement('div');
          ico.className = 'sp-ico blank';
          ico.innerHTML = SVG.doc;
        } else {
          ico = iconBox(tab.url, tab.title, 'sp-ico');
        }
        row.appendChild(ico);

        const main = document.createElement('div');
        main.className = 'sp-main';
        main.innerHTML = `<div class="sp-title">${escapeHtml(tab.title || prettyUrl(tab.url))}</div>
          <div class="sp-url">${escapeHtml(displayUrl(tab.url))}</div>`;
        row.appendChild(main);

        row.addEventListener('click', () => splitBegin(tab.id));
        list.appendChild(row);
      });
    }

    $('split-picker').hidden = false;
  }

  function splitBegin(id) {
    const cur = activeTab();
    const other = state.tabs.find((t) => t.id === id);
    if (!cur || !other || other.id === cur.id) return;
    if (!other.url || other.url === NEWTAB) {
      showToast(t('新标签页不能作为分屏页面'));
      return;
    }
    if (!other.pdfView && !other.mapView) {
      ensureView(other);
      if (!other.wcId) other.pendingUrl = other.url;
    }
    state.split = { a: cur.id, b: other.id, ratio: 0.5, focus: 'a' };
    state.activeId = cur.id;
    closeSplitPicker();
    applySplit();
    updateChrome();
    showToast(t('已进入分屏'));
  }

  function splitNewTab() {
    const home = state.settings.homepage;
    const url = home && home !== NEWTAB ? home : 'https://cn.bing.com/';
    closeSplitPicker();
    const tab = createTab({ url, activate: false });
    splitBegin(tab.id);
  }

  function exitSplit(notify) {
    if (!state.split) return;
    state.split = null;
    closeSplitPicker();
    applySplit();
    updateChrome();
    if (notify !== false) showToast(t('已退出分屏'));
  }

  function toggleSplit() {
    if (state.split) exitSplit();
    else openSplitPicker();
  }

  function requestSplitFor(tab) {
    if (state.split) { exitSplit(); return; }
    if (!tab) { openSplitPicker(); return; }
    if (tab.id === state.activeId) openSplitPicker();
    else splitBegin(tab.id);
  }

  /* ------------------------------ 标签页搜索 ------------------------------ */

  function openTabSearch() {
    if (tabSearch.open) { closeTabSearch(); return; }
    const box = $('tab-search');
    if (!box) return;
    tabSearch.open = true;
    tabSearch.index = 0;
    $('ts-input').value = '';
    box.hidden = false;
    renderTabSearch('');
    setTimeout(() => {
      try { $('ts-input').focus(); $('ts-input').select(); } catch { /* ignore */ }
    }, 20);
  }

  function closeTabSearch() {
    if (!tabSearch.open) return;
    tabSearch.open = false;
    const box = $('tab-search');
    if (box) box.hidden = true;
  }

  function markTabSearchActive() {
    const rows = document.querySelectorAll('#ts-list .ts-row');
    rows.forEach((r, i) => r.classList.toggle('active', i === tabSearch.index));
    const cur = rows[tabSearch.index];
    if (cur) cur.scrollIntoView({ block: 'nearest' });
  }

  function renderTabSearch(q) {
    const list = $('ts-list');
    if (!list) return;
    const raw = String(q || '').trim();
    const cmdMode = raw.startsWith('>');
    const wsMode = !cmdMode && raw.startsWith('@');
    const body = (cmdMode || wsMode) ? raw.slice(1).trim() : raw;
    const terms = body.toLowerCase().split(/\s+/).filter(Boolean);
    let hit;
    if (cmdMode) {
      hit = matchQuickCommands(body).map((cmd) => ({ __cmd: cmd, title: cmd.label, icon: cmd.icon }));
    } else if (wsMode) {
      hit = (ws.list || [])
        .filter((w) => {
          const hay = `${w.name || ''} ${w.id || ''}`.toLowerCase();
          return terms.every((x) => hay.includes(x));
        })
        .map((w) => ({ __ws: w, title: w.name || '工作区' }));
    } else {
      hit = state.tabs.filter((tab) => {
        const hay = `${tab.title || ''} ${tab.url || ''} ${displayUrl(tab.url)}`.toLowerCase();
        return terms.every((x) => hay.includes(x));
      });
    }
    tabSearch.items = hit;
    if (tabSearch.index >= hit.length) tabSearch.index = Math.max(0, hit.length - 1);
    if (tabSearch.index < 0) tabSearch.index = 0;

    const count = $('ts-count');
    if (count) {
      count.textContent = cmdMode
        ? t('输入 > 执行命令')
        : (wsMode ? t('{n} 个工作区', { n: (ws.list || []).length }) : t('{n} 个标签页', { n: state.tabs.length }));
    }

    list.innerHTML = '';
    if (!hit.length) {
      const empty = cmdMode ? '没有匹配的命令' : (wsMode ? '没有匹配的工作区' : '没有匹配的标签页');
      list.innerHTML = `<div class="ts-empty">${escapeHtml(t(empty))}</div>`;
      return;
    }

    hit.forEach((item, i) => {
      const row = document.createElement('div');
      row.className = 'ts-row' + (i === tabSearch.index ? ' active' : '');

      if (item.__cmd) {
        const ico = document.createElement('div');
        ico.className = 'ts-ico blank';
        ico.innerHTML = quickCommandIcon(item.icon);
        row.appendChild(ico);
        const main = document.createElement('div');
        main.className = 'ts-main';
        main.innerHTML = `<div class="ts-title">${escapeHtml(item.title)}</div><div class="ts-url">${escapeHtml('> ' + item.__cmd.id)}</div>`;
        row.appendChild(main);
        row.addEventListener('mousemove', () => {
          if (tabSearch.index !== i) { tabSearch.index = i; markTabSearchActive(); }
        });
        row.addEventListener('click', () => chooseTabSearch(item));
        list.appendChild(row);
        return;
      }

      if (item.__ws) {
        const ico = document.createElement('div');
        ico.className = 'ts-ico blank';
        ico.innerHTML = SVG.workspace;
        row.appendChild(ico);
        const main = document.createElement('div');
        main.className = 'ts-main';
        main.innerHTML = `<div class="ts-title">${escapeHtml(item.title)}</div><div class="ts-url">${escapeHtml('@ 切换工作区')}</div>`;
        row.appendChild(main);
        if (item.__ws.id === ws.activeId) {
          const tag = document.createElement('span');
          tag.className = 'ts-tag';
          tag.textContent = t('当前');
          row.appendChild(tag);
        }
        row.addEventListener('mousemove', () => {
          if (tabSearch.index !== i) { tabSearch.index = i; markTabSearchActive(); }
        });
        row.addEventListener('click', () => chooseTabSearch(item));
        list.appendChild(row);
        return;
      }

      const tab = item;
      row.title = tab.url && tab.url !== NEWTAB ? `${tab.title || ''}\n${tab.url}` : (tab.title || '');

      let ico;
      if (tab.map) {
        ico = document.createElement('div');
        ico.className = 'ts-ico blank';
        ico.innerHTML = SVG.pin;
      } else if (tab.pdf) {
        ico = document.createElement('div');
        ico.className = 'ts-ico blank';
        ico.innerHTML = SVG.doc;
      } else {
        ico = iconBox(tab.url, tab.title, 'ts-ico');
      }
      row.appendChild(ico);

      const main = document.createElement('div');
      main.className = 'ts-main';
      const title = (tab.title && tab.title !== tab.url ? tab.title : displayUrl(tab.url)) || t('新标签页');
      const sub = tab.url && tab.url !== NEWTAB ? displayUrl(tab.url) : '';
      main.innerHTML = `<div class="ts-title">${escapeHtml(title)}</div>` +
        (sub ? `<div class="ts-url">${escapeHtml(sub)}</div>` : '');
      row.appendChild(main);

      if (tab.pinned) {
        const tag = document.createElement('span');
        tag.className = 'ts-tag';
        tag.textContent = t('已固定');
        row.appendChild(tag);
      }
      if (tab.id === state.activeId) {
        const tag = document.createElement('span');
        tag.className = 'ts-tag';
        tag.textContent = t('当前');
        row.appendChild(tag);
      }

      row.addEventListener('mousemove', () => {
        if (tabSearch.index !== i) {
          tabSearch.index = i;
          markTabSearchActive();
        }
      });
      row.addEventListener('click', () => chooseTabSearch(tab));
      list.appendChild(row);
    });
  }

  function chooseTabSearch(item) {
    closeTabSearch();
    if (!item) return;
    if (item.__cmd) { item.__cmd.run(); return; }
    if (item.__ws) { switchWorkspace(item.__ws.id); return; }
    activateTab(item.id);
  }

  function initTabSearch() {
    const input = $('ts-input');
    if (!input) return;
    input.addEventListener('input', () => {
      tabSearch.index = 0;
      renderTabSearch(input.value);
    });
    input.addEventListener('keydown', (e) => {
      const n = tabSearch.items.length;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (n) { tabSearch.index = (tabSearch.index + 1) % n; markTabSearchActive(); }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (n) { tabSearch.index = (tabSearch.index - 1 + n) % n; markTabSearchActive(); }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        chooseTabSearch(tabSearch.items[tabSearch.index]);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeTabSearch();
      }
    });
    const box = $('tab-search');
    if (box) box.addEventListener('mousedown', (e) => { if (e.target === box) closeTabSearch(); });
    if ($('ts-close')) $('ts-close').addEventListener('click', closeTabSearch);
    if ($('btn-tab-search')) $('btn-tab-search').addEventListener('click', openTabSearch);
  }

  /* 标签拖拽重排 */

  /* 标签拖拽重排：悬浮克隆跟手（缓起放大 + 阴影）+ 相邻标签平滑让位 + 松手 FLIP 落位 */

  const TAB_DRAG_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const TAB_SHIFT_MS = 190;
  const TAB_DROP_MS = 280;
  const TAB_LIFT_SCALE = 0.04;

  function startTabDrag(e, tab) {
    if (!tab || !tab.el || e.button !== 0) return;
    const vertical = sidebarOn();
    const host = tabHost();
    const origin = tab.el;
    const startX = e.clientX;
    const startY = e.clientY;
    const rect0 = origin.getBoundingClientRect();
    const grabX = e.clientX - rect0.left;
    const grabY = e.clientY - rect0.top;
    const hostRect0 = host.getBoundingClientRect();

    /* 其它标签在宿主滚动内容里的原始槽位（拖动期间不变，用来算落点） */
    const others = state.tabs.filter((t) => t !== tab && !t.closing && t.el && t.el.parentElement === host);
    const origIdx = new Map(state.tabs.map((t, i) => [t, i]));
    const slots = new Map();
    others.forEach((t) => {
      const r = t.el.getBoundingClientRect();
      slots.set(t, {
        left: r.left - hostRect0.left + host.scrollLeft,
        top: r.top - hostRect0.top + host.scrollTop,
        width: r.width,
        height: r.height
      });
    });
    /* 间距：取前两个标签之间的实际空隙，兜底 2px */
    let gap = 2;
    if (others.length >= 2) {
      const a = slots.get(others[0]);
      const b = slots.get(others[1]);
      const g = vertical ? b.top - (a.top + a.height) : b.left - (a.left + a.width);
      if (g >= -1 && g < 40) gap = Math.max(0, g);
    }
    const stepX = rect0.width + gap;
    const stepY = rect0.height + gap;
    const cur = state.tabs.indexOf(tab);
    const pinnedCount = state.tabs.filter((t) => t.pinned).length;

    let moved = false;
    let pointer = { x: e.clientX, y: e.clientY };
    let target = -1;
    let ghost = null;
    let ghostX = rect0.left;
    let ghostY = rect0.top;
    let ghostScale = 1;
    let raf = 0;
    let startAt = 0;
    const shiftMap = new Map();

    const computeTarget = () => {
      const hr = host.getBoundingClientRect();
      const pos = vertical ? pointer.y - hr.top + host.scrollTop : pointer.x - hr.left + host.scrollLeft;
      let t = others.length;
      for (let i = 0; i < others.length; i += 1) {
        const s = slots.get(others[i]);
        const mid = vertical ? s.top + s.height / 2 : s.left + s.width / 2;
        if (pos < mid) { t = i; break; }
      }
      /* 固定标签只在固定区里移动，普通标签不能插到固定标签前面 */
      if (tab.pinned) t = Math.min(t, Math.max(0, pinnedCount - 1));
      else t = Math.max(t, pinnedCount);
      return t;
    };

    /* 让相邻标签平滑滑开，给拖动的标签腾出落点 */
    const applyShifts = (next) => {
      if (next === target) return;
      target = next;
      others.forEach((o) => {
        const oi = origIdx.get(o);
        let dir = 0;
        if (target > cur && oi > cur && oi <= target) dir = -1;
        else if (target < cur && oi >= target && oi < cur) dir = 1;
        const shift = dir === 0 ? '' : (vertical ? `translate3d(0, ${dir * stepY}px, 0)` : `translate3d(${dir * stepX}px, 0, 0)`);
        if ((shiftMap.get(o) || '') === shift) return;
        shiftMap.set(o, shift);
        o.el.style.transition = `transform ${TAB_SHIFT_MS}ms ${TAB_DRAG_EASE}`;
        o.el.style.transform = shift;
      });
    };

    const makeGhost = () => {
      ghost = origin.cloneNode(true);
      ghost.classList.remove('active', 'entering', 'closing', 'drag-origin', 'split-peer');
      ghost.classList.add('drag-ghost');
      ghost.removeAttribute('data-id');
      const cs = getComputedStyle(origin);
      const bg = cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' ? cs.backgroundColor : 'var(--tab-active)';
      Object.assign(ghost.style, {
        position: 'fixed',
        left: '0',
        top: '0',
        margin: '0',
        width: `${rect0.width}px`,
        height: `${rect0.height}px`,
        borderRadius: cs.borderRadius,
        background: bg,
        color: 'var(--text)',
        pointerEvents: 'none',
        zIndex: '9999',
        transformOrigin: 'center',
        willChange: 'transform',
        transition: 'none',
        boxShadow: '0 10px 24px rgba(0, 0, 0, 0.20), 0 2px 6px rgba(0, 0, 0, 0.12)'
      });
      document.body.appendChild(ghost);
    };

    const placeGhost = (scale) => {
      if (!ghost) return;
      ghostScale = scale;
      ghostX = pointer.x - grabX;
      ghostY = pointer.y - grabY;
      ghost.style.transform = `translate3d(${ghostX}px, ${ghostY}px, 0) scale(${scale})`;
    };

    const tick = () => {
      if (!moved) return;
      const now = performance.now();
      /* 抬起：140ms 内 1 → 1.04 缓出放大 */
      const k = Math.min(1, (now - startAt) / 140);
      const scale = 1 + TAB_LIFT_SCALE * (1 - Math.pow(1 - k, 3));
      /* 靠近宿主边缘自动滚动（标签很多、溢出时） */
      const hr = host.getBoundingClientRect();
      const EDGE = 26;
      if (vertical) {
        if (host.scrollHeight > host.clientHeight + 1) {
          if (pointer.y < hr.top + EDGE) host.scrollTop -= 10;
          else if (pointer.y > hr.bottom - EDGE) host.scrollTop += 10;
        }
      } else if (host.scrollWidth > host.clientWidth + 1) {
        if (pointer.x < hr.left + EDGE) host.scrollLeft -= 10;
        else if (pointer.x > hr.right - EDGE) host.scrollLeft += 10;
      }
      placeGhost(scale);
      if (!outsideTear) applyShifts(computeTarget());
      else applyShifts(origIdx.get(tab));
      raf = requestAnimationFrame(tick);
    };

    let outsideTear = false;
    let tearActive = false;
    let pollTimer = 0;
    let pollBusy = false;
    let dragEnded = false;

    const updateOutsideState = () => {
      if (!moved) { outsideTear = false; return; }
      const hr = host.getBoundingClientRect();
      outsideTear = vertical
        ? (pointer.x < hr.left - 60 || pointer.x > hr.right + 60 || pointer.y < hr.top - 48 || pointer.y > hr.bottom + 54)
        : (pointer.y < hr.top - 48 || pointer.y > hr.bottom + 58 || pointer.x < -44 || pointer.x > window.innerWidth + 44);
      if (outsideTear !== tearActive) {
        tearActive = outsideTear;
        origin.classList.toggle('drag-tearoff', tearActive);
        document.body.classList.toggle('tab-tearoff', tearActive);
        if (tearActive) {
          applyShifts(origIdx.get(tab));
          if (ghost) { ghost.style.transition = 'opacity .12s ease'; ghost.style.opacity = '0.72'; }
        } else if (ghost) {
          ghost.style.opacity = '1';
        }
      }
    };

    const onMove = (ev) => {
      if (dragEnded) return;
      pointer = { x: ev.clientX, y: ev.clientY };
      if (!moved) {
        const dist = vertical ? Math.abs(ev.clientY - startY) : Math.abs(ev.clientX - startX);
        if (dist < 5) return;
        moved = true;
        startAt = performance.now();
        origin.classList.add('drag-origin');
        document.body.classList.add('tab-dragging');
        host.classList.add('tabs-dragging');
        makeGhost();
        placeGhost(1);
        try { origin.setPointerCapture(e.pointerId); } catch { /* ignore */ }
        raf = requestAnimationFrame(tick);
        if (!pollTimer) {
          pollTimer = setInterval(() => {
            if (!moved || dragEnded || pollBusy) return;
            pollBusy = true;
            Promise.resolve(api.win.dragPoll()).then((p) => {
              pollBusy = false;
              if (!moved || dragEnded || !p) return;
              pointer = { x: p.sx - p.wx, y: p.sy - p.wy };
              updateOutsideState();
            }).catch(() => { pollBusy = false; });
          }, 70);
        }
      }
      updateOutsideState();
    };

    const cleanupDrag = () => {
      dragEnded = true;
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('blur', onBlur);
      if (pollTimer) { clearInterval(pollTimer); pollTimer = 0; }
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      if (ghost) { ghost.remove(); ghost = null; }
      others.forEach((o) => { o.el.style.transition = ''; o.el.style.transform = ''; });
      origin.classList.remove('drag-origin', 'drag-tearoff');
      document.body.classList.remove('tab-dragging', 'tab-tearoff');
      host.classList.remove('tabs-dragging');
    };

    const onUp = () => {
      if (dragEnded) return;
      const detachNow = moved && outsideTear && !tab.incognito;
      if (!moved || detachNow) {
        cleanupDrag();
        if (detachNow) detachTabToWindow(tab);
        return;
      }
      /* 记下所有标签此刻的视觉位置（相邻标签可能还在让位动画中途） */
      const before = new Map();
      state.tabs.forEach((t) => { if (t.el) before.set(t, t.el.getBoundingClientRect()); });
      before.set(tab, { left: ghostX - (rect0.width * (ghostScale - 1)) / 2, top: ghostY - (rect0.height * (ghostScale - 1)) / 2, width: rect0.width, height: rect0.height });
      cleanupDrag();

      /* 落位：更新 state 与 DOM 顺序 */
      const from = state.tabs.indexOf(tab);
      const fin = Math.max(0, Math.min(state.tabs.length - 1, target < 0 ? from : target));
      if (fin !== from) {
        state.tabs.splice(from, 1);
        state.tabs.splice(fin, 0, tab);
        const next = state.tabs[fin + 1];
        const ref = next && next.el && next.el.parentElement === host ? next.el : null;
        host.insertBefore(origin, ref);
      }

      /* FLIP：所有位移过的标签从视觉位置丝滑滑到最终槽位（拖动的那个带回弹感收尾） */
      const reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      if (!reduced) {
        state.tabs.forEach((t) => {
          if (!t.el) return;
          const a = before.get(t);
          if (!a) return;
          const b = t.el.getBoundingClientRect();
          const dx = a.left - b.left;
          const dy = a.top - b.top;
          if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
          const isDragged = t === tab;
          const anim = t.el.animate(
            [
              { transform: `translate3d(${dx}px, ${dy}px, 0) scale(${isDragged ? 1 + TAB_LIFT_SCALE : 1})` },
              { transform: 'none' }
            ],
            { duration: isDragged ? TAB_DROP_MS : TAB_SHIFT_MS, easing: TAB_DRAG_EASE }
          );
          if (anim && anim.finished && anim.finished.catch) anim.finished.catch(() => {});
        });
      }
      scheduleSessionSave();
    };

    // 窗口失焦（Alt-Tab 等）只结束本次拖动，绝不把标签拆出去
    const onBlur = () => {
      if (dragEnded) return;
      cleanupDrag();
      scheduleSessionSave();
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('blur', onBlur);
    e.preventDefault();
  }

  /* ------------------------------ 页面视图 ------------------------------ */

  function ensureView(tab) {
    if (tab.view) return tab.view;

    const view = document.createElement('webview');
    view.setAttribute('partition', tab.incognito ? 'aurora-private' : (state.partition || 'persist:aurora'));
    view.setAttribute('allowpopups', 'true');
    view.setAttribute('webpreferences', 'contextIsolation=yes,nodeIntegration=no');
    if (state.prefs && state.prefs.preload) view.setAttribute('preload', state.prefs.preload);
    view.setAttribute('src', 'about:blank');

    view.addEventListener('focus', () => focusPaneOf(tab));

    view.addEventListener('dom-ready', () => {
      try { tab.wcId = view.getWebContentsId(); state.wcMap.set(tab.wcId, tab); } catch { /* ignore */ }
      if (tab.muted) viewCall(tab, 'setAudioMuted', true);
      if (tab.pendingUrl) {
        const url = tab.pendingUrl;
        tab.pendingUrl = null;
        loadInView(tab, url);
      }
    });

    view.addEventListener('did-start-loading', () => {
      tab.loading = true;
      tab.icoTried = false;
      if (tab.wcId) { try { api.media.clear({ wcId: tab.wcId }); } catch { /* ignore */ } }
      hideSelBar();
      if (tts.tabId === tab.id) stopReadAloud(true);
      paintTab(tab);
      syncNav(tab);
      if (tab.id === state.activeId) {
        els.omnibox.classList.add('loading');
        paintReload(tab);
      }
    });

    view.addEventListener('did-stop-loading', () => {
      tab.loading = false;
      paintTab(tab);
      syncNav(tab);
      recordHistory(tab);
      checkAudible();
      if (tab.id === state.activeId) {
        els.omnibox.classList.remove('loading');
        updateChrome();
      }
    });

    view.addEventListener('did-navigate', (e) => {
      if (/^about:blank$/i.test(e.url)) return;
      tab.url = e.url;
      tab.error = null;
      tab.adcleanOn = false;
      tab.darkCssKey = '';
      tab.darkHost = '';
      tab.translated = false;
      tab.translateLang = '';
      tab.translateSrc = '';
      tab.pwdOn = false;
      tab.pwdAutoTried = false;
      if (adclean.tabId === tab.id) { adclean.picking = false; adclean.tabId = null; }
      if (pwd.prompt && pwd.prompt.tabId === tab.id) closePasswordPrompt();
      if (shotPick) cancelRegionShot();
      if (tab.id === state.activeId && translate.pop) closeTranslatePopover();
      if (tab.id === state.activeId) updateChrome();
      resetTabIcon(tab);
      tab.favicon = null;
      tab.favicons = [];
      if (tab.id === state.activeId) {
        els.error.classList.remove('show');
        els.start.hidden = true;
        tab.showStart = false;
      }
      paintTab(tab);
      syncNav(tab);
      if (tab.id === state.activeId) updateChrome();
      recordHistory(tab);
      applySiteZoom(tab);
      scheduleSessionSave();
    });

    view.addEventListener('did-navigate-in-page', (e) => {
      if (!e.isMainFrame) return;
      tab.url = e.url;
      if (tab.id === state.activeId) updateChrome();
      syncNav(tab);
      scheduleSessionSave();
      autoAdClean(tab);
      pwdAttach(tab);
      if (darkHostOf(tab) !== (tab.darkHost || '')) applyForceDark(tab);
    });

    view.addEventListener('did-finish-load', () => {
      autoAdClean(tab);
      pwdAttach(tab);
      applyForceDark(tab);
    });

    view.addEventListener('page-title-updated', (e) => {
      tab.title = e.title || tab.title;
      paintTab(tab);
      const top = state.history[0];
      if (top && top.url === tab.url && top.title !== tab.title) recordHistory(tab);
      scheduleSessionSave();
    });

    view.addEventListener('page-favicon-updated', (e) => {
      if (e.favicons && e.favicons.length) {
        tab.favicons = e.favicons.slice();
        tab.favicon = e.favicons[0];
        resetTabIcon(tab);
        paintTab(tab);
      }
    });

    view.addEventListener('did-fail-load', (e) => {
      if (!e.isMainFrame) return;
      if (e.errorCode === -3) return;
      if (tab.url === NEWTAB) return;
      tab.error = { code: e.errorCode, desc: e.errorDescription, url: e.validatedURL || tab.url };
      tab.loading = false;
      if (!tab.title || tab.title === '新标签页') tab.title = prettyUrl(tab.url) || tab.url;
      paintTab(tab);
      if (tab.id === state.activeId) {
        showError(tab.error);
        els.omnibox.classList.remove('loading');
      }
    });

    view.addEventListener('found-in-page', (e) => {
      if (!e.result) return;
      find.matches = e.result.matches || 0;
      find.index = e.result.activeMatchOrdinal || 0;
      updateFindBar();
    });

    view.addEventListener('enter-html-full-screen', () => view.classList.add('html-fullscreen'));
    view.addEventListener('leave-html-full-screen', () => view.classList.remove('html-fullscreen'));

    els.webviews.appendChild(view);
    tab.view = view;

    // 页面 preload 发回的划词 / 手势 / 拖拽消息
    view.addEventListener('ipc-message', (e) => {
      const ch = e.channel;
      if (ch === 'aurora-page') {
        const msg = (e.args && e.args[0]) || {};
        if (msg.type === 'selection') onPageSelection(tab, msg);
        else if (msg.type === 'selection-clear') hideSelBar();
        else if (msg.type === 'video-speed' && msg.host) {
          const rate = Math.max(0.25, Math.min(16, Number(msg.rate) || 1));
          const next = { ...((state.settings && state.settings.videoSpeedBySite) || {}), [String(msg.host)]: Math.round(rate * 100) / 100 };
          state.settings = { ...(state.settings || {}), videoSpeedBySite: next };
          try { api.store.setSettings({ videoSpeedBySite: next }); } catch { /* ignore */ }
        }
      } else if (ch === 'aurora-gesture') {
        const msg = (e.args && e.args[0]) || {};
        onMouseGesture(tab, msg);
      } else if (ch === 'aurora-drag') {
        const msg = (e.args && e.args[0]) || {};
        onSuperDrag(tab, msg);
      }
    });

    return view;
  }

  /* ------------------------------ 划词工具条 ------------------------------ */

  function hideSelBar() {
    const bar = $('sel-bar');
    if (bar && !bar.hidden) bar.hidden = true;
  }

  function onPageSelection(tab, msg) {
    if (jobActive()) { hideSelBar(); return; }
    if (tab.id !== state.activeId) return;
    if (state.settings.selectionTools === false) return;
    const text = String(msg.text || '').trim();
    if (!text) { hideSelBar(); return; }
    const bar = $('sel-bar');
    if (!bar) return;
    selBarCtx = { tabId: tab.id, text, url: msg.url || tab.url || '', title: msg.title || tab.title || '' };
    bar.innerHTML = '';
    const items = [
      ['复制', () => { copyText(text); showToast('已复制'); }],
      ['朗读', () => speakText(tab, text)],
      ['搜索', () => createTab({ url: searchUrl(text.slice(0, 120)), activate: true })],
      ['翻译', () => { translateSelection(tab, text); }, true],
      ['高亮', () => highlightSelection(tab)],
      ['稍后读', () => addCurrentToReadLater(tab, msg.url, msg.title, text)],
      ['笔记', () => { hideSelBar(); noteFromSelection(text, tab); }]
    ];
    for (const [label, fn, primary] of items) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      if (primary) b.className = 'primary';
      b.addEventListener('mousedown', (ev) => ev.preventDefault());
      b.addEventListener('click', (ev) => { ev.stopPropagation(); ev.preventDefault(); fn(); });
      bar.appendChild(b);
    }
    bar.hidden = false;
    // 定位：选区上方居中；上方放不下就放选区下方
    const rect = msg.rect || { left: 100, top: 100, width: 0, height: 20, right: 100, bottom: 120 };
    const viewRect = tab.view ? tab.view.getBoundingClientRect() : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
    const hostTop = document.querySelector('.tabstrip') ? 0 : 0;
    const cx = viewRect.left + rect.left + rect.width / 2;
    const by = viewRect.top + rect.top;
    const bb = viewRect.top + rect.bottom;
    const bw = bar.offsetWidth || 260;
    const bh = bar.offsetHeight || 32;
    let left = cx - bw / 2;
    left = Math.max(8, Math.min(window.innerWidth - bw - 8, left));
    let top = by - bh - 8;
    if (top < 8) top = Math.min(window.innerHeight - bh - 8, bb + 8);
    bar.style.left = `${Math.round(left)}px`;
    bar.style.top = `${Math.round(top)}px`;
  }
  let selBarCtx = null;

  async function translateSelection(tab, text) {
    if (!tab.view) return;
    const target = translateTargetLang ? translateTargetLang() : 'zh-CN';
    showToast('正在翻译选中内容…', 1600);
    try {
      const res = await api.translate.texts({ texts: [text], target, source: 'auto' });
      const out = res && Array.isArray(res.texts) ? res.texts[0] : (res && res.text) || '';
      if (!out) { showToast('翻译失败'); return; }
      if (tab.view && tab.view.executeJavaScript) {
        await tab.view.executeJavaScript(`(() => {
          try {
            const sel = window.getSelection();
            if (sel && sel.rangeCount) {
              const range = sel.getRangeAt(0);
              const box = document.createElement('div');
              box.className = '__aurora_sel_tip';
              box.textContent = ${JSON.stringify(`译文：${out}`)};
              box.style.cssText = 'position:fixed;z-index:2147483647;left:12px;right:12px;bottom:70px;max-height:40vh;overflow:auto;padding:12px 14px;border-radius:10px;background:#2b2a33;color:#fbfbfe;font:13px/1.6 system-ui,sans-serif;border:1px solid #56555f;box-shadow:0 8px 24px rgba(0,0,0,.35);white-space:pre-wrap;';
              const close = document.createElement('button');
              close.textContent = '关闭';
              close.style.cssText = 'margin-left:10px;padding:2px 8px;border:1px solid #56555f;background:transparent;color:#fbfbfe;border-radius:6px;font-size:12px;cursor:pointer;';
              close.onclick = () => box.remove();
              box.appendChild(close);
              document.documentElement.appendChild(box);
              setTimeout(() => { try { box.remove(); } catch {} }, 15000);
            }
          } catch {}
        })()`).catch(() => {});
      }
    } catch {
      showToast('翻译失败');
    }
  }

  function highlightSelection(tab) {
    if (!tab || !tab.view) return;
    try {
      tab.view.executeJavaScript(`(() => {
        try {
          document.execCommand('hiliteColor', false, '#ffe46b');
          window.getSelection()?.removeAllRanges();
        } catch {}
      })()`).catch(() => {});
      hideSelBar();
    } catch { /* ignore */ }
  }

  /* ------------------------------ 网页朗读（TTS） ------------------------------ */

  function ttsRate() {
    const r = Number(state.settings && state.settings.ttsRate);
    return Number.isFinite(r) && r >= 0.5 && r <= 2 ? r : 1;
  }

  function updateTtsBar() {
    const bar = $('tts-bar');
    const pause = $('tts-pause');
    if (!bar) return;
    if (!tts.speaking) { bar.hidden = true; return; }
    bar.hidden = false;
    if (pause) pause.textContent = tts.paused ? '继续' : '暂停';
    const label = $('tts-label');
    if (label) label.textContent = `正在朗读${tts.paused ? '（已暂停）' : ''}`;
  }

  function speakText(tab, text, label) {
    if (!tab || !tab.view) return;
    const content = String(text || '').trim();
    if (!content) { showToast('当前页面没有可朗读的文字'); return; }
    if (tts.tabId === tab.id && tts.speaking) { stopReadAloud(true); return; }
    if (tts.tabId) stopReadAloud(true);
    if (!('speechSynthesis' in window)) { showToast('当前系统不支持语音朗读'); return; }
    tts.tabId = tab.id; tts.speaking = true; tts.paused = false;
    updateTtsBar();
    const rate = ttsRate();
    const payload = JSON.stringify(content.slice(0, 8000));
    const rateVal = Number(rate) || 1;
    const lang = /[\u4e00-\u9fff]/.test(content) ? 'zh-CN' : 'en-US';
    const run = () => {
      try {
        return tab.view.executeJavaScript(`(() => {
          try {
            if (!('speechSynthesis' in window)) return 'no-synthesis';
            window.__auroraTtsStop = true;
            window.speechSynthesis.cancel();
            window.__auroraTtsStop = false;
            const text = ${payload};
            const u = new SpeechSynthesisUtterance(text);
            u.lang = ${JSON.stringify(lang)};
            u.rate = ${rateVal};
            const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
            const v = voices.find(x => /^${lang.slice(0,2)}\\b/i.test(x.lang)) || voices.find(x => /zh|cmn/i.test(x.lang));
            if (v) u.voice = v;
            u.onend = () => { if (!window.__auroraTtsStop) console.log('__AURORA_BRIDGE__' + JSON.stringify({ ch: 'tts-end' })); };
            u.onerror = () => { if (!window.__auroraTtsStop) console.log('__AURORA_BRIDGE__' + JSON.stringify({ ch: 'tts-end' })); };
            window.__auroraUtter = u;
            window.__auroraTtsStop = false;
            window.speechSynthesis.speak(u);
            return 'ok';
          } catch (err) { return 'err:' + err.message; }
        })()`);
      } catch { return Promise.resolve('err'); }
    };
    run();
    if (label) showToast(`开始朗读：${label}`, 1400);
  }

  function toggleReadAloud(tab) {
    if (!tab) tab = activeTab();
    if (!tab || !tab.view) { showToast('没有可朗读的页面'); return; }
    if (tts.tabId === tab.id && tts.speaking) { stopReadAloud(true); return; }
    tab.view.executeJavaScript(`(() => {
      try {
        let text = '';
        const sel = window.getSelection();
        if (sel && !sel.isCollapsed) text = sel.toString();
        if (!text) {
          const root = document.querySelector('article, main, [role="main"]') || document.body;
          text = root ? root.innerText || '' : '';
        }
        return String(text || '').replace(/\\s+/g, ' ').trim().slice(0, 6000);
      } catch { return ''; }
    })()`, true).then((text) => {
      if (!text) { showToast('当前页面没有可朗读的文字'); return; }
      speakText(tab, text);
    }).catch(() => showToast('无法读取页面文字'));
  }

  function stopReadAloud(silent) {
    const tab = state.tabs.find((t) => t.id === tts.tabId);
    if (tab && tab.view) {
      try {
        tab.view.executeJavaScript(`(() => { try { window.__auroraTtsStop = true; window.speechSynthesis && window.speechSynthesis.cancel(); } catch {} })()`).catch(() => {});
      } catch { /* ignore */ }
    }
    tts.tabId = null; tts.speaking = false; tts.paused = false;
    updateTtsBar();
    if (!silent) showToast('已停止朗读');
  }

  function toggleTtsPause() {
    if (!tts.speaking) return;
    const tab = state.tabs.find((t) => t.id === tts.tabId);
    if (!tab || !tab.view) return;
    if (tts.paused) {
      tts.paused = false;
      try { tab.view.executeJavaScript(`(() => { try { window.speechSynthesis && window.speechSynthesis.resume(); } catch {} })()`).catch(() => {}); } catch { /* ignore */ }
    } else {
      tts.paused = true;
      try { tab.view.executeJavaScript(`(() => { try { window.speechSynthesis && window.speechSynthesis.pause(); } catch {} })()`).catch(() => {}); } catch { /* ignore */ }
    }
    updateTtsBar();
  }

  function loadInView(tab, url) {
    const view = tab.view;
    if (!view) return;
    try {
      const p = view.loadURL(url);
      if (p && p.catch) p.catch(() => {});
    } catch {
      view.setAttribute('src', url);
    }
  }

  /* ------------------------------ PDF 阅读器 ------------------------------ */

  const PDF_QUERY = (url) => new URLSearchParams({
    src: url,
    lang: state.settings.language || 'zh-CN'
  }).toString();

  function isPdfUrl(url) {
    if (!url || url === NEWTAB) return false;
    if (/^aurora:\/\//i.test(url)) return false;
    try {
      const u = new URL(url);
      if (!/^(https?|file):$/i.test(u.protocol)) return false;
      return /\.pdf$/i.test(u.pathname || '');
    } catch {
      return false;
    }
  }

  function pdfTitle(url) {
    try {
      const u = new URL(url);
      const last = decodeURIComponent((u.pathname || '').split('/').filter(Boolean).pop() || '');
      return last || 'PDF';
    } catch {
      return 'PDF';
    }
  }

  function ensurePdfView(tab, src) {
    if (tab.pdfView) return tab.pdfView;
    // 内置文档视图：PDF 阅读器与办公文档编辑器共用同一个 webview 槽位，按类型选各自的 preload
    const cfg = tab.office ? state.office : state.pdf;
    if (!cfg) return null;

    const view = document.createElement('webview');
    view.setAttribute('partition', tab.incognito ? 'aurora-private' : (state.partition || 'persist:aurora'));
    view.setAttribute('preload', cfg.preload);
    view.setAttribute('webpreferences', 'contextIsolation=yes,nodeIntegration=no,sandbox=no');
    view.className = 'pdf-view';
    if (src) view.setAttribute('src', src);
    view.addEventListener('focus', () => focusPaneOf(tab));

    view.addEventListener('dom-ready', () => {
      try {
        tab.wcId = view.getWebContentsId();
        state.wcMap.set(tab.wcId, tab);
      } catch { /* ignore */ }
    });

    view.addEventListener('did-start-loading', () => {
      tab.loading = true;
      paintTab(tab);
    });

    view.addEventListener('did-stop-loading', () => {
      tab.loading = false;
      paintTab(tab);
      syncNav(tab);
    });

    view.addEventListener('page-title-updated', (e) => {
      if (!e.title) return;
      tab.title = e.title;
      paintTab(tab);
    });

    view.addEventListener('did-fail-load', (e) => {
      if (e.errorCode === -3) return;
      tab.loading = false;
      tab.error = { code: e.errorCode, desc: e.errorDescription, url: tab.pdfSrc || tab.url };
      paintTab(tab);
      if (tab.id === state.activeId) showError(tab.error);
    });

    // 文档内链接若尝试跳出阅读器，交给浏览器新建标签
    view.addEventListener('will-navigate', (e) => {
      if (!/^aurora:\/\/(pdf|office)\//i.test(e.url)) {
        e.preventDefault();
        if (/^https?:/i.test(e.url)) createTab({ url: e.url });
      }
    });

    // PDF 工具栏「转为可编辑文档」：把当前 PDF 交给内置 Word 编辑器打开并转换
    view.addEventListener('ipc-message', (e) => {
      if (!e || e.channel !== 'pdf-to-word') return;
      if (tab.pdfView !== view || !tab.pdf || tab.office) return;
      if (tab.pdfSrc) openOffice(tab, tab.pdfSrc, 'docx');
    });

    els.webviews.appendChild(view);
    tab.pdfView = view;
    return view;
  }

  function openPdf(tab, url) {
    if (!state.pdf) return false;
    if (tab.office) exitPdf(tab);
    tab.pdf = true;
    tab.pdfSrc = url;
    tab.url = url;
    tab.title = pdfTitle(url);
    tab.favicon = null;
    tab.favicons = [];
    resetTabIcon(tab);
    tab.error = null;
    tab.loading = true;
    tab.showStart = false;

    els.start.hidden = true;
    els.error.classList.remove('show');
    if (tab.view) tab.view.classList.remove('active');

    const target = `${state.pdf.viewer}?${PDF_QUERY(url)}`;
    let view = tab.pdfView;
    if (view) {
      try { view.loadURL(target); } catch { view.setAttribute('src', target); }
    } else {
      view = ensurePdfView(tab, target);
    }
    if (!view) return false;
    view.classList.add('active');

    activateTab(tab.id);
    paintTab(tab);
    updateChrome();
    if (!tab.incognito && /^https?:/i.test(url)) {
      api.store.addHistory({ url, title: tab.title });
    }
    return true;
  }

  function exitPdf(tab) {
    const pdfName = tab.pdfSrc ? pdfTitle(tab.pdfSrc) : '';
    tab.pdf = false;
    tab.pdfSrc = '';
    tab.office = false;
    tab.officeSrc = '';
    if (pdfName && tab.title === pdfName) tab.title = '';
    if (tab.pdfView) {
      try { tab.pdfView.remove(); } catch { /* ignore */ }
      tab.pdfView = null;
    }
  }

  function reloadPdf(tab) {
    if (tab.pdfView) {
      try { tab.pdfView.reload(); } catch { /* ignore */ }
    } else if (tab.pdfSrc) {
      if (tab.office) openOffice(tab, tab.officeSrc || tab.pdfSrc);
      else openPdf(tab, tab.pdfSrc);
    }
  }

  function runInPdf(tab, code) {
    if (!tab || !tab.pdfView) return;
    try {
      const p = tab.pdfView.executeJavaScript(code);
      if (p && p.catch) p.catch(() => {});
    } catch { /* ignore */ }
  }

  /* ------------------------------ 内置办公文档（Word / Excel / PPT） ------------------------------ */

  const OFFICE_KINDS = [
    ['docx', ['docx', 'doc', 'docm', 'dotx', 'dotm']],
    ['xlsx', ['xlsx', 'xls', 'xlsm', 'xltx', 'xltm', 'csv', 'ods', 'fods']],
    ['pptx', ['pptx', 'ppt', 'pptm', 'ppsx', 'ppsm', 'potx', 'potm']]
  ];

  function officeKindOf(url) {
    if (!url || url === NEWTAB) return '';
    if (/^aurora:\/\//i.test(url)) return '';
    try {
      const u = new URL(url);
      if (!/^(https?|file):$/i.test(u.protocol)) return '';
      const m = /\.([a-z0-9]+)$/i.exec(u.pathname || '');
      const ext = m ? m[1].toLowerCase() : '';
      for (const [kind, exts] of OFFICE_KINDS) {
        if (exts.includes(ext)) return kind;
      }
      return '';
    } catch {
      return '';
    }
  }

  function isOfficeUrl(url) {
    return !!officeKindOf(url);
  }

  function openOffice(tab, url, forceKind) {
    if (!state.office) return false;
    const kind = forceKind || officeKindOf(url);
    if (!kind) return false;
    if (tab.pdf && !tab.office) exitPdf(tab);

    tab.office = true;
    tab.officeSrc = url;
    tab.pdf = true; // 复用内置文档视图的显示 / 关闭 / 图标 / 快捷键逻辑
    tab.pdfSrc = url;
    tab.url = url;
    tab.title = pdfTitle(url);
    tab.favicon = null;
    tab.favicons = [];
    resetTabIcon(tab);
    tab.error = null;
    tab.loading = true;
    tab.showStart = false;

    els.start.hidden = true;
    els.error.classList.remove('show');
    if (tab.view) tab.view.classList.remove('active');

    const lang = (state.settings && state.settings.language) || 'zh-CN';
    const dark = document.documentElement.dataset.theme === 'dark';
    const qs = new URLSearchParams({ src: url, lang, theme: dark ? 'dark' : 'light', kind }).toString();
    const target = `${state.office.viewer}?${qs}`;
    let view = tab.pdfView;
    if (view) {
      try { view.loadURL(target); } catch { view.setAttribute('src', target); }
    } else {
      view = ensurePdfView(tab, target);
    }
    if (!view) return false;
    view.classList.add('active');

    activateTab(tab.id);
    paintTab(tab);
    updateChrome();
    if (!tab.incognito && /^https?:/i.test(url)) {
      api.store.addHistory({ url, title: tab.title });
    }
    return true;
  }

  /* ------------------------------ 内置地图 ------------------------------ */

  const MAP_URL = 'aurora://map';
  const GUIDE_URL = 'aurora://guide/';
  const SETTINGS_URL = 'aurora://settings/';

  function isMapUrl(url) {
    return /^aurora:\/\/map(\/|$)/i.test(String(url || ''));
  }

  function ensureMapView(tab) {
    if (tab.mapView) return tab.mapView;
    if (!state.map) return null;

    const view = document.createElement('webview');
    view.setAttribute('partition', tab.incognito ? 'aurora-private' : (state.partition || 'persist:aurora'));
    view.setAttribute('preload', state.map.preload);
    view.setAttribute('webpreferences', 'contextIsolation=yes,nodeIntegration=no,sandbox=no');
    view.className = 'map-view';
    view.setAttribute('src', state.map.viewer);
    view.addEventListener('focus', () => focusPaneOf(tab));

    view.addEventListener('dom-ready', () => {
      try {
        tab.wcId = view.getWebContentsId();
        state.wcMap.set(tab.wcId, tab);
      } catch { /* ignore */ }
    });

    view.addEventListener('did-start-loading', () => {
      tab.loading = true;
      paintTab(tab);
    });

    view.addEventListener('did-stop-loading', () => {
      tab.loading = false;
      paintTab(tab);
      syncNav(tab);
    });

    view.addEventListener('page-title-updated', (e) => {
      if (!e.title) return;
      tab.title = e.title;
      paintTab(tab);
    });

    view.addEventListener('did-fail-load', (e) => {
      if (e.errorCode === -3) return;
      tab.loading = false;
      tab.error = { code: e.errorCode, desc: e.errorDescription, url: MAP_URL };
      paintTab(tab);
      if (tab.id === state.activeId) showError(tab.error);
    });

    view.addEventListener('will-navigate', (e) => {
      if (isMapUrl(e.url)) return;
      e.preventDefault();
      if (/^https?:/i.test(e.url)) createTab({ url: e.url });
    });

    els.webviews.appendChild(view);
    tab.mapView = view;
    return view;
  }

  function openMap(tab) {
    if (!state.map) return false;
    tab.map = true;
    tab.url = MAP_URL;
    tab.title = t('地图');
    tab.favicon = null;
    tab.favicons = [];
    resetTabIcon(tab);
    tab.error = null;
    tab.loading = true;
    tab.showStart = false;

    els.start.hidden = true;
    els.error.classList.remove('show');
    if (tab.view) tab.view.classList.remove('active');

    const view = ensureMapView(tab);
    if (!view) return false;
    view.classList.add('active');

    activateTab(tab.id);
    paintTab(tab);
    updateChrome();
    return true;
  }

  /** 复用已有的地图标签页，没有就新建一个 */
  function openMapTab() {
    const exists = state.tabs.find((t) => t.map);
    if (exists) {
      const view = exists.mapView;
      if (!view) openMap(exists);
      else {
        exists.showStart = false;
        activateTab(exists.id);
      }
      return exists;
    }
    const tab = createTab({ url: NEWTAB });
    openMap(tab);
    return tab;
  }

  function isGuideUrl(url) {
    return /^aurora:\/\/guide(\/|$)/i.test(String(url || ''));
  }

  /** 指南页跟随当前主题与界面语言 */
  function guideUrl() {
    const theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
    const lang = state.settings.language || 'zh-CN';
    const v = (state.info && state.info.appVersion) || '';
    return `${GUIDE_URL}?lang=${encodeURIComponent(lang)}&theme=${theme}&v=${encodeURIComponent(v)}`;
  }

  /** 新手指南：已经开着就切过去，主题或语言变了就重载一次 */
  function openGuideTab() {
    const target = guideUrl();
    const exists = state.tabs.find((t) => isGuideUrl(t.url));
    if (exists) {
      if (exists.url !== target && exists.view) navigateTab(exists, target);
      else activateTab(exists.id);
      return exists;
    }
    return createTab({ url: target });
  }

  /* ---------------- 1.45.0 隐私体检页 / 护眼 / 视频增强控制 ---------------- */
  function isPrivacyUrl(url) {
    return /^aurora:\/\/privacy(\/|\?|#|$)/i.test(String(url || ''));
  }
  function privacyUrl() {
    const theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
    return `aurora://privacy/?theme=${theme}`;
  }
  function openPrivacyTab() {
    const exists = state.tabs.find((t) => isPrivacyUrl(t.url));
    if (exists) {
      activateTab(exists.id);
      return exists;
    }
    const tab = createTab({ url: privacyUrl() });
    tab.title = t('隐私体检');
    paintTab(tab);
    return tab;
  }
  function toggleEyeCare() {
    const next = !state.settings.eyeCare;
    saveSettings({ eyeCare: next });
    showToast(next ? '护眼暖色模式已开启' : '护眼暖色模式已关闭');
  }
  function guestVideoCmd(action, extra) {
    const tab = activeTab();
    if (!tab || !tab.view) { showToast('请先切到普通网页标签'); return; }
    try { tab.view.send('aurora:guest-cmd', Object.assign({ type: 'video', action }, extra || {})); } catch { /* ignore */ }
  }

  /* 标签拆成独立窗口 / 合并到指针所在窗口 */
  async function detachTabToWindow(tab) {
    if (!tab) return { ok: false, error: 'no-tab' };
    const info = {
      tab: {
        url: tab.url || NEWTAB,
        title: tab.title || '',
        pinned: !!tab.pinned,
        muted: !!tab.muted,
        groupId: tab.groupId || ''
      }
    };
    try {
      const r = await api.win.detachTab(info);
      if (r && r.ok) {
        tab.__detaching = true;
        closeTab(tab.id);
        scheduleSessionSave();
      }
      return r || { ok: false };
    } catch (err) {
      return { ok: false, error: String(err && err.message || err) };
    }
  }

  function isSettingsUrl(url) {
    const s = String(url || '').toLowerCase();
    return s === 'aurora://settings' || s.startsWith('aurora://settings/') || s.startsWith('aurora://settings?') || s.startsWith('aurora://settings#');
  }

  /** 完整设置页：已经开着就切过去，可定位到指定分区 */
  function openSettingsTab(section) {
    const exists = state.tabs.find((t) => isSettingsUrl(t.url));
    if (exists) {
      activateTab(exists.id);
      if (section && exists.view) {
        try {
          const p = exists.view.executeJavaScript(`window.__prefsGo && window.__prefsGo(${JSON.stringify(`sec-${section}`)})`);
          if (p && p.catch) p.catch(() => {});
        } catch { /* ignore */ }
      }
      return exists;
    }
    const tab = createTab({ url: `${SETTINGS_URL}${section ? `#sec-${section}` : ''}` });
    tab.title = t('设置');
    paintTab(tab);
    return tab;
  }

  const MUSIC_URL = 'aurora://music/';

  function isMusicUrl(url) {
    return /^aurora:\/\/music(\/|\?|#|$)/i.test(String(url || ''));
  }

  /** 内置音乐播放器：已经开着就切过去，没有就新开一个标签页 */
  function openMusicTab() {
    const exists = state.tabs.find((t) => isMusicUrl(t.url));
    if (exists) {
      activateTab(exists.id);
      return exists;
    }
    const tab = createTab({ url: MUSIC_URL });
    tab.title = t('音乐');
    paintTab(tab);
    return tab;
  }

  function exitMap(tab) {
    tab.map = false;
    if (tab.mapView) {
      try { tab.mapView.remove(); } catch { /* ignore */ }
      tab.mapView = null;
    }
  }

  
  function reloadMap(tab) {
    if (!tab || !tab.mapView) return;
    try { tab.mapView.reload(); } catch { /* ignore */ }
  }

  function navigateTab(tab, inputUrl) {
    if (!tab) return;
    const url = inputUrl === NEWTAB ? NEWTAB : toUrl(inputUrl);
    if (!url) return;
    if (reader.open && reader.tabId === tab.id) closeReader();
    if (url !== NEWTAB) setNtPopover(false);

    tab.error = null;
    els.error.classList.remove('show');

    if (url === NEWTAB) {
      exitPdf(tab);
      exitMap(tab);
      tab.url = NEWTAB;
      tab.title = '新标签页';
      tab.favicon = null;
      tab.favicons = [];
      resetTabIcon(tab);
      if (tab.view) tab.view.classList.remove('active');
      activateTab(tab.id);
      scheduleSessionSave();
      return;
    }

    if (isMapUrl(url) && openMap(tab)) return;
    if (isOfficeUrl(url) && openOffice(tab, url)) return;
    if (isPdfUrl(url) && openPdf(tab, url)) return;

    exitPdf(tab);
    exitMap(tab);
    ensureView(tab);
    tab.url = url;
    tab.showStart = false;
    els.start.hidden = true;
    tab.view.classList.add('active');

    if (tab.wcId) loadInView(tab, url);
    else tab.pendingUrl = url;

    activateTab(tab.id);
    syncNav(tab);
    scheduleSessionSave();
  }

  function syncNav(tab) {
    if (!tab || tab.id !== state.activeId) return;
    let back = tab.canBack;
    let forward = tab.canForward;
    if (tab.pdf || tab.map) {
      back = false;
      forward = false;
    } else if (tab.view) {
      try {
        back = tab.view.canGoBack();
        forward = tab.view.canGoForward();
      } catch { /* ignore */ }
    }
    tab.canBack = back;
    tab.canForward = forward;
    $('btn-back').disabled = !back;
    $('btn-forward').disabled = !forward;
  }

  function recordHistory(tab) {
    if (!tab.url || !/^https?:/i.test(tab.url) || tab.incognito) return;
    const title = tab.title && tab.title !== tab.url ? tab.title : prettyUrl(tab.url);
    const top = state.history[0];
    if (top && top.url === tab.url && top.title === title) return;

    api.store.addHistory({ url: tab.url, title });
    state.history = [
      { id: uid(), url: tab.url, title, time: Date.now(), count: 1 },
      ...state.history.filter((h) => h.url !== tab.url)
    ].slice(0, 400);
    if (!els.start.hidden) renderRecent();
  }

  /* ------------------------------ 工具栏同步 ------------------------------ */

  function updateChrome() {
    const tab = activeTab();
    if (!tab) return;

    const privBtn = $('btn-private');
    if (privBtn) privBtn.classList.toggle('on', !!tab.incognito);
    const ib = $('incog-bar');
    if (ib) {
      ib.hidden = !tab.incognito;
      const cnt = state.tabs.filter((x) => x.incognito).length;
      const c = $('incog-count');
      if (c) c.textContent = cnt > 1 ? `${cnt} 个无痕标签页` : '';
    }

    const focused = document.activeElement === els.addr;
    if (!focused) els.addr.value = displayUrl(tab.url);

    const isStart = !tab.url || tab.url === NEWTAB;
    if (tab.map) {
      els.security.className = 'omni-security';
      els.security.title = t('地图');
    } else if (tab.incognito) {
      els.security.className = 'omni-security private';
      els.security.title = t('无痕模式 · 不记录历史、Cookie 与缓存');
    } else if (/^https:/i.test(tab.url)) {
      els.security.className = 'omni-security secure';
      els.security.title = t('连接安全');
    } else if (isStart) {
      els.security.className = 'omni-security';
      els.security.title = t('新标签页');
    } else {
      els.security.className = 'omni-security warn';
      els.security.title = t('连接未加密');
    }

    $('btn-star').classList.toggle('on', state.bookmarks.some((b) => b.url === tab.url));

    /* 地址栏内的页面操作：阅读模式只在普通网页上出现，开启时高亮 */
    const rb = $('btn-reader');
    if (rb) {
      const canRead = !isStart && !tab.map && !tab.pdf && !!tab.view;
      const reading = reader.open && reader.tabId === tab.id;
      rb.hidden = !canRead;
      rb.classList.toggle('on', reading);
      rb.setAttribute('aria-pressed', reading ? 'true' : 'false');
    }

    /* 强制深色：普通网页可用，按站点记住；开启时月亮高亮 */
    const db = $('btn-dark');
    if (db) {
      const canDark = !isStart && !tab.pdf && !tab.map && /^https?:/i.test(tab.url || '');
      const darkOn = canDark && isForceDark(tab);
      db.hidden = !canDark;
      db.classList.toggle('on', darkOn);
      db.setAttribute('aria-pressed', darkOn ? 'true' : 'false');
      db.title = darkOn ? '恢复原网页配色' : '强制深色网页（按站点记住）';
      db.dataset.tt = db.title;
    }

    /* 广告净化：普通网页可用；正在手动选择元素或本页清理过广告时高亮 */
    const ab = $('btn-adclean');
    if (ab) {
      const canClean = !isStart && adCleanable(tab);
      const picking = adclean.picking && adclean.tabId === tab.id;
      ab.hidden = !canClean;
      ab.classList.toggle('on', picking || !!tab.adcleanOn);
      ab.setAttribute('aria-pressed', picking ? 'true' : 'false');
      ab.title = picking ? '正在选择要移除的元素（Esc 取消）' : '净化页面 · 识别并移除广告';
    }
    /* 网页翻译：普通网页可用，翻译中脉动，已翻译高亮 */
    const tb = $('btn-translate');
    let transVisible = false;
    if (tb) {
      const canTrans = !isStart && adCleanable(tab);
      transVisible = canTrans;
      const busy = translate.busy && translate.tabId === tab.id;
      tb.hidden = !canTrans;
      tb.classList.toggle('on', !!tab.translated);
      tb.classList.toggle('busy', busy);
      tb.setAttribute('aria-pressed', tab.translated ? 'true' : 'false');
      const curTarget = translateTargetLang();
      tb.title = busy
        ? '正在翻译…'
        : (tab.translated
          ? `显示原文（当前：${langLabel(tab.translateLang || curTarget)}） (Ctrl + Alt + T)`
          : `翻译网页为 ${langLabel(curTarget)} (Ctrl + Alt + T)`);
      tb.dataset.tt = tb.title;
    }
    const tm = $('btn-translate-more');
    if (tm) {
      tm.hidden = !transVisible;
      tm.title = `选择翻译语言（当前：${langLabel(translateTargetLang())}）`;
      tm.dataset.tt = tm.title;
      if (!transVisible && translate.pop) closeTranslatePopover();
    }
    paintReload(tab);
    syncNav(tab);
    updateZoomLabel(tab);
    paintViews();
  }

  /** 刷新按钮：加载中变成停止按钮（Firefox 的做法） */
  function paintReload(tab) {
    const btn = $('btn-reload');
    if (!btn) return;
    const loading = !!(tab && tab.loading && tab.view);
    const next = loading ? 'stop' : 'reload';
    if (btn.dataset.state === next) return;
    btn.dataset.state = next;
    btn.innerHTML = loading ? SVG.stop : SVG.reload;
    const label = loading ? t('停止加载') : t('刷新 (Ctrl + R)');
    btn.title = label;
    btn.setAttribute('aria-label', loading ? t('停止加载') : t('刷新'));
  }

  /* ------------------------------ 地址栏 ------------------------------ */

  function focusAddress() {
    els.addr.focus();
    els.addr.select();
  }

  function initAddress() {
    const input = els.addr;

    input.addEventListener('focus', () => {
      els.omnibox.classList.add('focus');
      const tab = activeTab();
      if (tab && tab.url !== NEWTAB) input.value = tab.url;
      input.select();
      buildSuggest(input.value);
    });

    input.addEventListener('blur', () => {
      setTimeout(() => {
        els.omnibox.classList.remove('focus');
        closeSuggest();
        const tab = activeTab();
        if (tab) input.value = displayUrl(tab.url);
      }, 120);
    });

    input.addEventListener('input', () => {
      buildSuggest(input.value);
      scheduleRemoteSuggest(input.value);
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const picked = suggestIndex >= 0 && suggestItems[suggestIndex] ? suggestItems[suggestIndex] : null;
        if (picked) {
          if (picked.disabled) return;
          closeSuggest();
          input.blur();
          if (typeof picked.run === 'function') picked.run();
          else navigateTab(activeTab(), picked.url);
          return;
        }
        const raw = input.value.trim();
        if (raw.startsWith('>')) {
          const cmd = suggestItems.find((x) => typeof x.run === 'function');
          if (cmd) {
            closeSuggest();
            input.blur();
            cmd.run();
          }
          return;
        }
        if (!raw) return;
        closeSuggest();
        input.blur();
        navigateTab(activeTab(), raw);
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if (!suggestItems.length) return;
        e.preventDefault();
        suggestIndex = e.key === 'ArrowDown'
          ? Math.min(suggestItems.length - 1, suggestIndex + 1)
          : Math.max(0, suggestIndex - 1);
        renderSuggestActive();
      } else if (e.key === 'Escape') {
        closeSuggest();
        input.blur();
      }
    });
  }

  function closeSuggest() {
    suggestItems = [];
    suggestIndex = -1;
    els.suggest.dataset.open = 'false';
    clearTimeout(suggestTimer);
    suggestSeq += 1;
    lastSuggestQuery = '';
    remoteSuggests = [];
  }

  function isLikelyUrl(value) {
    return /^(https?|file|about|aurora):/i.test(value) ||
      (/^[\w-]+(\.[\w-]+)+(\/.*)?$/.test(value) && !/\s/.test(value));
  }

  function scheduleRemoteSuggest(raw) {
    clearTimeout(suggestTimer);
    const value = String(raw || '').trim();
    const priv = !!activeTab()?.incognito;
    if (!value || value.startsWith('>') || isLikelyUrl(value) || value.length < 2 || priv) {
      suggestSeq += 1;
      lastSuggestQuery = '';
      remoteSuggests = [];
      return;
    }
    const seq = ++suggestSeq;
    const engine = state.settings.searchEngine || 'bing';
    suggestTimer = setTimeout(() => {
      if (!api.search || !api.search.suggest) return;
      api.search.suggest({ engine, q: value }).then((list) => {
        if (seq !== suggestSeq) return;
        lastSuggestQuery = value;
        remoteSuggests = Array.isArray(list) ? list.filter((x) => typeof x === 'string' && x.trim()).slice(0, 6) : [];
        if (document.activeElement === els.addr && els.addr.value.trim() === value) buildSuggest(els.addr.value);
      }).catch(() => {
        if (seq === suggestSeq) { lastSuggestQuery = value; remoteSuggests = []; }
      });
    }, 170);
  }

  function buildSuggest(raw) {
    const value = String(raw || '').trim();
    suggestItems = [];
    suggestIndex = -1;
    if (!value) { closeSuggest(); return; }

    // 快捷指令：> 开头
    if (value.startsWith('>')) {
      const q = value.slice(1).trim();
      const cmds = matchQuickCommands(q);
      if (cmds.length) {
        suggestItems = cmds.map((c) => ({
          title: c.label,
          sub: t('快捷指令'),
          icon: 'cmd',
          iconSvg: quickCommandIcon(c.icon),
          badge: t('指令'),
          run: c.run
        }));
      } else {
        suggestItems = [{ title: t('没有匹配的快捷指令'), sub: t('试试 >设置、>历史、>内存、>休眠'), icon: 'cmd', iconSvg: SVG.code, disabled: true }];
      }
      renderSuggest();
      return;
    }

    const lower = value.toLowerCase();
    if (/^(https?|file|about):/i.test(value)) {
      suggestItems.push({ title: value, sub: '打开此地址', url: value, icon: 'link' });
    } else if (/^[\w-]+(\.[\w-]+)+(\/.*)?$/.test(value) && !/\s/.test(value)) {
      suggestItems.push({ title: value, sub: '打开此地址', url: 'https://' + value, icon: 'link' });
    }

    const matches = [];
    for (const bm of state.bookmarks) {
      if (bm.url.toLowerCase().includes(lower) || (bm.title || '').toLowerCase().includes(lower)) {
        matches.push({ title: bm.title, sub: prettyUrl(bm.url), url: bm.url, icon: 'bookmark', badge: t('书签') });
      }
      if (matches.length >= 2) break;
    }
    for (const h of state.history) {
      if (activeTab()?.incognito) break;
      if (matches.length >= 4) break;
      if (h.url.toLowerCase().includes(lower) || (h.title || '').toLowerCase().includes(lower)) {
        if (matches.some((m) => m.url === h.url)) continue;
        matches.push({ title: h.title || prettyUrl(h.url), sub: prettyUrl(h.url), url: h.url, icon: 'history', badge: t('历史') });
      }
    }
    suggestItems.push(...matches);

    if (lastSuggestQuery === value && remoteSuggests.length && !activeTab()?.incognito) {
      remoteSuggests.slice(0, 5).forEach((s) => {
        if (suggestItems.some((m) => m.title === s)) return;
        suggestItems.push({ title: s, sub: t('搜索建议'), url: searchUrl(s), icon: 'suggest', badge: t('搜索') });
      });
    }

    suggestItems.push({
      title: value,
      sub: t('使用{engine}搜索', { engine: t(SEARCH_NAME[state.settings.searchEngine] || '必应'), q: value }),
      url: searchUrl(value),
      icon: 'search'
    });
    suggestItems = suggestItems.slice(0, 8);
    renderSuggest();
  }

  function renderSuggest() {
    els.suggest.innerHTML = '';
    suggestItems.slice(0, 8).forEach((item, i) => {
      const row = document.createElement('div');
      row.className = 'sg-item' + (i === suggestIndex ? ' active' : '') + (item.disabled ? ' disabled' : '');

      const icon = document.createElement('div');
      icon.className = 'sg-icon';
      if (item.iconSvg) icon.innerHTML = item.iconSvg;
      else if (item.icon === 'history') icon.innerHTML = SVG.clock;
      else if (item.icon === 'bookmark') icon.innerHTML = SVG.book;
      else if (item.icon === 'link') icon.innerHTML = SVG.external;
      else if (item.icon === 'suggest') icon.innerHTML = SVG.clock;
      else icon.innerHTML = '<svg viewBox="0 0 16 16" fill="none"><circle cx="7.2" cy="7.2" r="4.4" stroke="currentColor" stroke-width="1.3"/><path d="m10.5 10.5 2.7 2.7" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>';
      row.appendChild(icon);

      const text = document.createElement('div');
      text.className = 'sg-text';
      text.innerHTML = `<div class="sg-title">${escapeHtml(item.title || '')}</div>` +
        (item.sub ? `<div class="sg-sub">${escapeHtml(item.sub)}</div>` : '');
      row.appendChild(text);

      if (item.badge) {
        const badge = document.createElement('div');
        badge.className = 'sg-badge';
        badge.textContent = item.badge;
        row.appendChild(badge);
      }

      row.addEventListener('mousedown', (e) => {
        e.preventDefault();
        if (item.disabled) return;
        closeSuggest();
        els.addr.blur();
        if (typeof item.run === 'function') item.run();
        else navigateTab(activeTab(), item.url);
      });

      els.suggest.appendChild(row);
    });
    els.suggest.dataset.open = suggestItems.length ? 'true' : 'false';
  }

  function renderSuggestActive() {
    els.suggest.querySelectorAll('.sg-item').forEach((el, i) => {
      el.classList.toggle('active', i === suggestIndex);
    });
  }

  /* ------------------------------ 错误页 ------------------------------ */

  function showError(err) {
    $('err-code').textContent = `${err.url || ''}${err.code ? `　·　ERR ${err.code}` : ''}`;
    const map = {
      '-2': '无法找到服务器地址，请检查网络连接。',
      '-6': '无法解析该域名。',
      '-7': '连接超时，服务器没有响应。',
      '-101': '无法建立安全连接。',
      '-102': '服务器拒绝了连接。',
      '-105': '域名解析失败。',
      '-106': '当前没有网络连接。',
      '-109': '无法连接到服务器。',
      '-118': '连接超时。',
      '-202': '证书无效，连接不安全。',
      '-300': '页面重定向次数过多。'
    };
    $('err-desc').textContent = t(map[String(err.code)] || '页面加载失败，可能是网络或网址问题。');
    paintViews();
    if (!state.split) els.error.classList.add('show');
  }

  /* ------------------------------ 书签 ------------------------------ */

  function renderBookmarksBar() {
    els.bookmarkBar.hidden = !state.settings.bookmarkBar;
    els.bmItems.innerHTML = '';

    state.bookmarks.slice(0, 40).forEach((bm) => {
      const chip = document.createElement('div');
      chip.className = 'bm-chip';
      chip.dataset.id = bm.id;
      chip.title = `${bm.title}\n${bm.url}`;
      chip.appendChild(iconBox(bm.url, bm.title, 'fav'));
      const label = document.createElement('span');
      label.textContent = bm.title;
      chip.appendChild(label);
      chip.addEventListener('click', (e) => {
        if (Date.now() - lastChipDrag < 220) return;
        if (e.ctrlKey || e.metaKey) createTab({ url: bm.url, activate: false });
        else navigateTab(activeTab(), bm.url);
      });
      chip.addEventListener('auxclick', (e) => {
        if (e.button === 1) createTab({ url: bm.url, activate: false });
      });
      attachChipDrag(chip);
      els.bmItems.appendChild(chip);
    });

    if (!state.bookmarks.length) {
      const hint = document.createElement('div');
      hint.className = 'bm-chip hint';
      hint.textContent = t('用 Ctrl + D 收藏当前页面');
      els.bmItems.appendChild(hint);
    }
  }

  /* --------------------------- 书签拖动排序 --------------------------- */

  let lastChipDrag = 0;

  /* 让其余书签用 FLIP 平滑让位：记录旧左边界，插入后按差值播放位移动画 */
  function flipChips(before, skip) {
    const chips = els.bmItems.querySelectorAll('.bm-chip[data-id]');
    chips.forEach((c) => {
      if (c === skip) return;
      const old = before.get(c);
      if (old == null) return;
      const dx = old - c.getBoundingClientRect().left;
      if (Math.abs(dx) < 1) return;
      c.animate(
        [{ transform: `translateX(${dx}px)` }, { transform: 'none' }],
        { duration: 180, easing: 'cubic-bezier(0.16, 0.84, 0.44, 1)' }
      );
    });
  }

  function moveChip(chip, x) {
    const chips = [...els.bmItems.querySelectorAll('.bm-chip[data-id]')];
    let target = null;
    for (const c of chips) {
      if (c === chip) continue;
      const r = c.getBoundingClientRect();
      if (x < r.left + r.width / 2) { target = c; break; }
    }
    if (chip.nextElementSibling === target) return;

    const before = new Map();
    chips.forEach((c) => before.set(c, c.getBoundingClientRect().left));
    els.bmItems.insertBefore(chip, target);
    flipChips(before, chip);
  }

  function attachChipDrag(chip) {
    chip.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      const startX = e.clientX;
      const startY = e.clientY;
      let active = false;
      let ghost = null;
      let ghostRect = null;

      const onMove = (ev) => {
        if (!active) {
          if (Math.abs(ev.clientX - startX) < 4 && Math.abs(ev.clientY - startY) < 4) return;
          active = true;
          const rect = chip.getBoundingClientRect();
          ghost = chip.cloneNode(true);
          ghost.classList.add('bm-ghost');
          ghost.style.left = `${rect.left}px`;
          ghost.style.top = `${rect.top}px`;
          ghost.style.width = `${rect.width}px`;
          document.body.appendChild(ghost);
          chip.classList.add('bm-source');
          document.body.classList.add('bm-dragging');
          ev.preventDefault();
        }
        ghostRect = ghost.getBoundingClientRect();
        ghost.style.transform = `translate(${ev.clientX - startX}px, ${ev.clientY - startY}px) scale(1.04)`;
        moveChip(chip, ev.clientX);
      };

      const onUp = () => {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        window.removeEventListener('blur', onUp);
        if (!active) return;
        active = false;
        lastChipDrag = Date.now();
        document.body.classList.remove('bm-dragging');

        const end = chip.getBoundingClientRect();
        if (ghostRect) {
          const dx = ghostRect.left - end.left;
          const dy = ghostRect.top - end.top;
          chip.animate(
            [
              { transform: `translate(${dx}px, ${dy}px) scale(1.04)`, opacity: 0.9 },
              { transform: 'none', opacity: 1 }
            ],
            { duration: 180, easing: 'cubic-bezier(0.16, 0.84, 0.44, 1)' }
          );
        }
        if (ghost) ghost.remove();
        ghost = null;
        chip.classList.remove('bm-source');

        const ids = [...els.bmItems.querySelectorAll('.bm-chip[data-id]')].map((c) => c.dataset.id);
        if (ids.length) {
          api.store.reorderBookmarks(ids).then(() => {
            const rank = new Map(ids.map((id, i) => [id, i]));
            state.bookmarks.sort((a, b) => (rank.has(a.id) ? rank.get(a.id) : 1e6) - (rank.has(b.id) ? rank.get(b.id) : 1e6));
            renderTiles(false);
            if (state.panel === 'bookmarks') renderBookmarkList($('bm-search').value);
          });
        }
      };

      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
      window.addEventListener('blur', onUp);
    });
  }

  async function toggleBookmark() {
    const tab = activeTab();
    if (!tab || tab.url === NEWTAB) { showToast('当前页面无法收藏'); return; }
    const exists = state.bookmarks.find((b) => b.url === tab.url);
    if (exists) {
      await api.store.removeBookmark({ id: exists.id });
      state.bookmarks = state.bookmarks.filter((b) => b.id !== exists.id);
      showToast('已从书签中移除');
    } else {
      const res = await api.store.addBookmark({ url: tab.url, title: tab.title || tab.url });
      if (res.ok) state.bookmarks.unshift(res.bookmark);
      showToast('已添加书签');
    }
    renderBookmarksBar();
    renderStart();
    if (state.panel === 'bookmarks') renderBookmarkList($('bm-search').value);
    updateChrome();
  }

  /* ------------------------------ 新标签页 ------------------------------ */

  function updateGreeting() {
    const now = new Date();
    const h = now.getHours();
    const greet = h < 5 ? '夜深了' : h < 9 ? '早上好' : h < 12 ? '上午好' : h < 14 ? '中午好'
      : h < 18 ? '下午好' : h < 23 ? '晚上好' : '夜深了';
    $('start-greet').textContent = `${t(greet)} · ${dateText(now, { month: 'long', day: 'numeric', weekday: 'short' })}`;
  }

  function renderStart() {
    applyStartVisibility();
    if ($('start-engine')) $('start-engine').textContent = t(SEARCH_NAME[state.settings.searchEngine] || '必应');
    renderTiles();
    renderRecent();
  }

  /** 新标签页各区块按设置显隐 */
  function applyStartVisibility() {
    const s = state.settings || {};
    if ($('quick-section')) $('quick-section').hidden = s.newTabShowQuick === false;
    if ($('recent-section')) $('recent-section').hidden = s.newTabShowRecent === false;
    if ($('start-greet')) $('start-greet').hidden = s.newTabShowGreet === false;
  }

  function renderTiles(animate = true) {
    const grid = $('quick-grid');
    grid.innerHTML = '';
    grid.classList.toggle('no-anim', !animate);
    const items = state.bookmarks.length ? state.bookmarks.slice(0, 8) : QUICK_DEFAULT;

    items.forEach((site, i) => {
      const tile = document.createElement('div');
      tile.className = 'quick-tile';
      tile.style.animationDelay = `${Math.min(i, 8) * 14}ms`;
      tile.title = `${site.title}\n${site.url}`;

      const icon = iconBox(site.url, site.title, 'qt-icon');
      tile.appendChild(icon);

      const name = document.createElement('div');
      name.className = 'qt-name';
      name.textContent = site.title;
      tile.appendChild(name);

      tile.addEventListener('click', () => {
        const tab = activeTab();
        if (tab && (tab.url === NEWTAB || !tab.url)) navigateTab(tab, site.url);
        else createTab({ url: site.url });
      });
      grid.appendChild(tile);
    });

    if (items.length < 8) {
      const add = document.createElement('div');
      add.className = 'quick-tile qt-add';
      add.innerHTML = `<div class="qt-icon">${SVG.plus}</div><div class="qt-name">${escapeHtml(t('添加'))}</div>`;
      add.addEventListener('click', () => openPanel('bookmarks'));
      grid.appendChild(add);
    }
  }

  function whenLabel(ts) {
    const d = new Date(ts);
    const now = new Date();
    if (d.toDateString() === now.toDateString()) {
      return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    }
    const yesterday = new Date(now.getTime() - 86400000);
    if (d.toDateString() === yesterday.toDateString()) return t('昨天');
    if (now.getFullYear() === d.getFullYear()) return dateText(d, { month: 'short', day: 'numeric' });
    return dateText(d, { year: 'numeric', month: 'numeric', day: 'numeric' });
  }

  function renderRecent() {
    const list = $('recent-list');
    if (!list) return;
    list.innerHTML = '';

    const items = state.history.slice(0, 6);
    if (!items.length) {
      const empty = document.createElement('div');
      empty.className = 'recent-empty';
      empty.textContent = t('浏览过的页面会显示在这里。');
      list.appendChild(empty);
      return;
    }

    items.forEach((h, i) => {
      const row = document.createElement('div');
      row.className = 'recent-row';
      row.style.animationDelay = `${Math.min(i, 6) * 14}ms`;
      row.title = h.url;
      row.appendChild(iconBox(h.url, h.title, 'rr-icon'));

      const title = document.createElement('div');
      title.className = 'rr-title';
      title.textContent = h.title || prettyUrl(h.url);
      row.appendChild(title);

      const sub = document.createElement('div');
      sub.className = 'rr-sub';
      sub.textContent = safeHost(h.url) || prettyUrl(h.url);
      row.appendChild(sub);

      const time = document.createElement('div');
      time.className = 'rr-time';
      time.textContent = whenLabel(h.time);
      row.appendChild(time);

      row.addEventListener('click', () => {
        const tab = activeTab();
        if (tab && (tab.url === NEWTAB || !tab.url)) navigateTab(tab, h.url);
        else createTab({ url: h.url });
      });

      list.appendChild(row);
    });
  }

  /* ------------------------------ 插件 ------------------------------ */

  const EXT_GLYPHS = {
    moon: '<svg viewBox="0 0 16 16" fill="none"><path d="M13.4 9.8A5.6 5.6 0 0 1 6.2 2.6 5.6 5.6 0 1 0 13.4 9.8Z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>',
    book: '<svg viewBox="0 0 16 16" fill="none"><path d="M3.1 3.3h4.1c.8 0 1.4.6 1.4 1.4v8c0-.7-.6-1.2-1.3-1.2H3.1V3.3Z" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"/><path d="M12.9 3.3H8.8c-.8 0-1.4.6-1.4 1.4v8c0-.7.6-1.2 1.3-1.2h4.2V3.3Z" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"/></svg>',
    gauge: '<svg viewBox="0 0 16 16" fill="none"><path d="M2.6 11.4a5.6 5.6 0 1 1 10.8 0" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/><path d="M8 10.2 10.9 7" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><circle cx="8" cy="10.8" r="1.1" fill="currentColor"/></svg>',
    dropper: '<svg viewBox="0 0 16 16" fill="none"><path d="M10.1 2.9a1.7 1.7 0 0 1 2.4 2.4l-1 1 1 1-1.2 1.2-1-1-5 5-2.4.5.5-2.4 5-5-1-1L8.6 3.4l1 1 .5-.5Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>',
    layers: '<svg viewBox="0 0 16 16" fill="none"><path d="M8 2.5 2.7 5.3 8 8.1l5.3-2.8L8 2.5Z" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"/><path d="M2.7 8.9 8 11.7l5.3-2.8" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"/></svg>',
    hash: '<svg viewBox="0 0 16 16" fill="none"><path d="M6.3 2.7 5 13.3M11.1 2.7 9.8 13.3M2.8 6.2h10.4M2.4 9.9h10.4" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/></svg>',
    puzzle: '<svg viewBox="0 0 24 24" fill="none"><path d="M4 7h3a1 1 0 0 0 1-1V5a2 2 0 0 1 4 0v1a1 1 0 0 0 1 1h3a1 1 0 0 1 1 1v3a1 1 0 0 0 1 1h1a2 2 0 0 1 0 4h-1a1 1 0 0 0-1 1v3a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1v-1a2 2 0 0 0-4 0v1a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a2 2 0 0 0 0-4H5a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  const EXT_CATS = [
    ['all', '全部'],
    ['privacy', '隐私'],
    ['appearance', '外观'],
    ['translate', '翻译'],
    ['tools', '工具']
  ];

  function extMeta(id) {
    return state.ext.store.find((s) => s.id === id) || null;
  }

  /** 商店里有的插件，界面文案跟商店一致；本地加载的用 manifest 原文 */
  function extText(item, meta) {
    const zhUi = /^zh/.test(state.settings.language || 'zh');
    const en = meta && meta.en;
    if (!zhUi && en && (en.name || en.description)) {
      return {
        name: en.name || (meta && meta.name) || item.name,
        desc: en.description || (meta && meta.description) || item.description || ''
      };
    }
    if (meta && (meta.name || meta.description)) {
      return { name: meta.name || item.name, desc: meta.description || item.description || '' };
    }
    return { name: item.name, desc: item.description || '' };
  }

  function extIcon(meta, item) {
    const src = (item && item.icon) || (meta && meta.icon) || '';
    const accent = (meta && meta.accent) || '';
    const name = (item && item.name) || (meta && meta.name) || '?';
    const letter = escapeHtml(String(name).trim().charAt(0).toUpperCase() || '?');
    const tint = accent ? ` style="--tint:${escapeHtml(accent)}"` : '';
    const cls = `ext-ico${accent ? ' tint' : ''}${src ? ' has-img' : ''}`;
    const img = src
      ? `<img src="${escapeHtml(src)}" alt="" onerror="this.onerror=null;var p=this.parentNode;if(p)p.classList.remove('has-img');this.remove();">`
      : '';
    return `<div class="${cls}"${tint}>${img}<span class="ext-ico-letter">${letter}</span></div>`;
  }

  function extUsers(n) {
    if (!n) return '';
    if (/^zh/.test(state.settings.language || 'zh')) {
      return n >= 1e8 ? `${(n / 1e8).toFixed(1)} 亿用户` : n >= 1e4 ? `${Math.round(n / 1e4)} 万用户` : `${n} 用户`;
    }
    return n >= 1e6 ? `${(n / 1e6).toFixed(1)}M users` : n >= 1e3 ? `${Math.round(n / 1e3)}K users` : `${n} users`;
  }

  async function refreshExtensions() {
    try {
      const [list, store] = await Promise.all([api.ext.list(), api.ext.store()]);
      state.ext.list = Array.isArray(list) ? list : [];
      state.ext.store = Array.isArray(store) ? store : [];
    } catch (err) {
      state.ext.list = state.ext.list || [];
      state.ext.store = state.ext.store || [];
      showToast(`${t('插件列表读取失败')}：${shortErr(err)}`);
    }
    renderExtensions();
    renderExtStrip();
    const btn = $('btn-ext');
    if (btn) btn.classList.toggle('on', state.ext.list.some((x) => x.enabled));
  }

  /**
   * 工具栏上的插件图标（像 Edge 那样）：
   * 只放能点开界面的插件，多了就收进面板。
   */
  function renderExtStrip() {
    const strip = $('ext-strip');
    if (!strip) return;
    // 旧版（MV2）插件的后台跑不起来，点开只会是空白，所以只放进面板里列出
    const items = (state.ext.list || []).filter((x) => x.enabled && x.ui !== 'none' && !x.legacy);
    state.ext.strip = items;
    strip.innerHTML = '';
    strip.hidden = !items.length;

    items.slice(0, 4).forEach((item) => {
      const meta = extMeta(item.id);
      const b = document.createElement('button');
      b.className = `ext-pin${item.error ? ' broken' : ''}`;
      b.dataset.id = item.id;
      b.title = extText(item, meta).name;
      b.setAttribute('aria-label', b.title);
      b.innerHTML = `${extIcon(meta, item)}<span class="ext-num" hidden></span>`;
      const num = b.querySelector('.ext-num');
      const badge = state.ext.badges[item.id];
      if (badge) { num.hidden = false; num.textContent = badge; }
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        openExtPopup(item, b);
      });
      strip.appendChild(b);
    });
  }

  function paintBadge(id, text) {
    if (text) state.ext.badges[id] = text;
    else delete state.ext.badges[id];
    const pin = document.querySelector(`#ext-strip .ext-pin[data-id="${id}"]`);
    if (!pin) return;
    const num = pin.querySelector('.ext-num');
    if (!num) return;
    num.hidden = !text;
    if (text) num.textContent = text;
  }

  /** 打开插件自己的弹出窗（定位在点它的那个图标下面） */
  async function openExtPopup(item, anchor) {
    if (!item) return;
    if (item.legacy) {
      showToast(t('旧版插件（MV2）在当前内核下无法运行，建议换用新版'));
      return;
    }
    if (item.error) {
      showToast(`${t('插件没有加载成功')}：${item.error}`);
      return;
    }
    const el = anchor || document.querySelector(`#ext-strip .ext-pin[data-id="${item.id}"]`);
    const rect = el ? el.getBoundingClientRect() : { left: window.innerWidth - 60, top: 82, width: 30, height: 30 };
    const tab = activeTab();
    const tabs = state.tabs.map((x, i) => ({
      wcId: x.wcId || 0,
      url: x.url || '',
      title: x.title || '',
      active: x.id === state.activeId,
      index: i,
      pinned: !!x.pinned,
      incognito: !!x.incognito
    }));

    if (state.panel) closePanel();

    try {
      const res = await api.ext.popup({
        id: item.id,
        rect: { left: rect.left, top: rect.top, width: rect.width, height: rect.height },
        tabs,
        active: {
          wcId: (tab && tab.wcId) || 0,
          url: (tab && tab.url) || '',
          title: (tab && tab.title) || ''
        }
      });
      if (!res || res.ok !== false) {
        document.querySelectorAll('#ext-strip .ext-pin.open').forEach((x) => x.classList.remove('open'));
        if (res && res.type === 'popup' && el && el.classList) el.classList.add('open');
        return;
      }
      if (res.reason === 'no-ui') {
        showToast(t('这个插件没有可点开的界面'));
      } else {
        showToast(`${t('插件界面打不开')}：${res.reason || ''}`);
      }
    } catch (err) {
      showToast(`${t('插件界面打不开')}：${shortErr(err)}`);
    }
  }

  async function openExtOptions(item) {
    try {
      const res = await api.ext.options(item.id);
      if (res && res.ok === false) showToast(t('这个插件没有设置页'));
    } catch (err) {
      showToast(`${t('插件界面打不开')}：${shortErr(err)}`);
    }
  }

  function shortErr(err) {
    const raw = (err && (err.message || String(err))) || '';
    return raw.replace(/^Error invoking remote method '[^']+':\s*/, '').replace(/^Error:\s*/, '');
  }

  /** 静态分段控件套上 DawnUI 胶囊指示块（按钮原有事件不动，只用观察器跟随 .active） */
  function polishSegmented(root) {
    if (!root || root.dataset.dwnSeg === '1' || !window.DawnUI) return;
    root.dataset.dwnSeg = '1';
    const ind = document.createElement('span');
    ind.className = 'dwn-seg-ind';
    root.prepend(ind);
    let last = -1;
    const place = (animate) => {
      const btns = [...root.querySelectorAll('button')];
      const i = btns.findIndex((b) => b.classList.contains('active'));
      if (i < 0 || !root.clientWidth) return;
      const b = btns[i];
      const left = b.offsetLeft;
      const right = root.clientWidth - b.offsetLeft - b.offsetWidth;
      if (!animate || last < 0) {
        ind.style.transition = 'none';
        ind.style.left = `${left}px`;
        ind.style.right = `${right}px`;
        requestAnimationFrame(() => { ind.style.transition = ''; });
      } else {
        window.DawnUI.stretch(ind, left, right, i > last ? 1 : -1);
      }
      last = i;
    };
    root.__dwnPlace = place;
    new MutationObserver(() => place(true)).observe(root, {
      subtree: true,
      attributes: true,
      attributeFilter: ['class']
    });
    if (window.ResizeObserver) new ResizeObserver(() => place(false)).observe(root);
    requestAnimationFrame(() => place(false));
  }

  function polishAllSegmented() {
    document.querySelectorAll('.segmented').forEach((el) => {
      if (el.__dwnPlace) el.__dwnPlace(false);
      else polishSegmented(el);
    });
  }

  /** DawnUI 分段控制器：已安装 / 商店（语言变了重建一次，尺寸才对得上） */
  function buildExtSeg() {
    const host = $('ext-seg');
    if (!host || !window.DawnUI) return;
    if (state.ext.segLang === state.settings.language && host.childElementCount) return;
    host.innerHTML = '';
    state.ext.segLang = state.settings.language;
    host.appendChild(window.DawnUI.segmented({
      items: [{ key: 'installed', label: t('已安装') }, { key: 'store', label: t('商店') }],
      value: state.ext.tab,
      onChange: (key) => {
        state.ext.tab = key;
        renderExtensions();
      }
    }));
  }

  function renderExtensions() {
    const installedTab = state.ext.tab === 'installed';
    const list = $('ext-list');
    const store = $('ext-store');
    if (list) list.hidden = !installedTab;
    if (store) store.hidden = installedTab;
    buildExtSeg();
    const seg = $('ext-seg') && $('ext-seg').firstElementChild;
    if (seg && seg.setValue) seg.setValue(state.ext.tab);
    if (installedTab) renderExtInstalled();
    else renderExtStore();
  }

  function renderExtInstalled() {
    const list = $('ext-list');
    if (!list) return;
    const q = state.ext.q.trim().toLowerCase();
    const items = state.ext.list.filter((x) => !q
      || String(x.name).toLowerCase().includes(q)
      || String(x.description).toLowerCase().includes(q));
    list.innerHTML = '';

    if (!items.length) {
      list.innerHTML = `<div class="ext-empty"><b>${q ? t('没有匹配的插件') : t('还没有安装插件')}</b>${q ? t('换个关键词') : t('可从商店添加，或加载本地插件')}</div>`;
      return;
    }

    items.forEach((item) => {
      const meta = extMeta(item.id);
      const row = document.createElement('div');
      row.className = `ext-row${item.ui && item.ui !== 'none' && !item.legacy ? ' has-ui' : ''}`;
      row.dataset.id = item.id;
      row.innerHTML = `${extIcon(meta, item)}
        <div class="ext-main">
          <div class="ext-name">${escapeHtml(extText(item, meta).name)}
            <span class="ext-ver">v${escapeHtml((meta && meta.version) || item.version)}</span>
            <span class="ext-badges"></span>
          </div>
          <div class="ext-desc">${escapeHtml(extText(item, meta).desc || t('没有填写说明'))}</div>
          ${item.legacy ? `<div class="ext-hint">${t('旧版格式的插件在当前内核里后台无法运行，建议换用新版')}</div>` : (item.compat && item.compat.notes && item.compat.notes.length ? `<div class="ext-hint">${item.compat.notes.map((n) => escapeHtml(n)).join('；')}</div>` : '')}
          <div class="ext-actions"></div>
        </div>`;

      const badges = row.querySelector('.ext-badges');
      if (badges && window.DawnUI) {
        if (item.builtin) badges.appendChild(window.DawnUI.badge(t('内置')));
        if (!item.legacy && item.mv === 3) badges.appendChild(window.DawnUI.badge(item.compat && item.compat.dnr ? 'MV3 · DNR' : 'MV3'));
        if (item.legacy) badges.appendChild(window.DawnUI.badge('MV2', 'warn'));
        if (item.error) badges.appendChild(window.DawnUI.badge(t('加载失败')));
      }

      const actions = row.querySelector('.ext-actions');
      if ((item.ui === 'popup' && !item.legacy) || item.hasOptions) {
        const open = document.createElement('button');
        open.className = 'ext-link';
        open.textContent = item.ui === 'popup' && !item.legacy ? t('打开界面') : t('设置');
        open.addEventListener('click', () => {
          if (item.ui === 'popup' && !item.legacy) openExtPopup(item, row.querySelector('.ext-ico'));
          else openExtOptions(item);
        });
        actions.appendChild(open);

        const ico = row.querySelector('.ext-ico');
        if (ico && item.ui === 'popup' && !item.legacy) ico.addEventListener('click', () => openExtPopup(item, ico));
        const nameEl = row.querySelector('.ext-name');
        if (nameEl && item.ui === 'popup' && !item.legacy) nameEl.addEventListener('click', () => openExtPopup(item, ico || nameEl));
      }
      if (item.ui === 'popup' && item.hasOptions && !item.legacy) {
        const opt = document.createElement('button');
        opt.className = 'ext-link muted';
        opt.textContent = t('选项');
        opt.addEventListener('click', () => openExtOptions(item));
        actions.appendChild(opt);
      }
      if (item.action) {
        const run = document.createElement('button');
        run.className = 'ext-link';
        run.textContent = t(item.action.title || '运行');
        run.addEventListener('click', () => runExtAction(item));
        actions.appendChild(run);
      }
      const del = document.createElement('button');
      del.className = 'ext-link muted danger';
      del.textContent = t('移除');
      del.addEventListener('click', async () => {
        if (del.dataset.armed !== '1') {
          del.dataset.armed = '1';
          del.textContent = t('确认移除');
          setTimeout(() => {
            if (!del.isConnected) return;
            del.dataset.armed = '';
            del.textContent = t('移除');
          }, 2600);
          return;
        }
        await api.ext.remove(item.id);
        showToast(t('已移除插件'));
        refreshExtensions();
      });
      actions.appendChild(del);

      const knob = window.DawnUI && window.DawnUI.knob({
        on: item.enabled,
        title: item.enabled ? t('已启用') : t('已停用'),
        onChange: async (on) => {
          try {
            await api.ext.toggle({ id: item.id, enabled: on });
            showToast(on ? t('已启用 · 刷新页面后生效') : t('已停用'));
          } catch (err) {
            if (knob.setOn) knob.setOn(!on, false);
            showToast(`${t('操作失败')}：${shortErr(err)}`);
          }
          refreshExtensions();
        }
      });
      if (knob) row.appendChild(knob);

      list.appendChild(row);
    });
  }

  function renderExtStore() {
    const cats = $('ext-cats');
    const grid = $('ext-grid');
    if (!grid) return;

    if (cats) {
      cats.innerHTML = '';
      if (window.DawnUI) {
        cats.appendChild(window.DawnUI.chips({
          items: EXT_CATS.map(([key, label]) => ({ key, label: t(label) })),
          value: state.ext.cat,
          onChange: (key) => {
            state.ext.cat = key;
            renderExtStore();
          }
        }));
      }
    }

    const q = state.ext.q.trim().toLowerCase();
    const items = state.ext.store.filter((x) => {
      if (state.ext.cat !== 'all' && x.category !== state.ext.cat) return false;
      if (!q) return true;
      const hay = [x.name, x.description, x.en && x.en.name, x.en && x.en.description]
        .filter(Boolean).join(' ').toLowerCase();
      return hay.includes(q);
    });

    grid.innerHTML = '';
    if (!items.length) {
      grid.innerHTML = `<div class="ext-empty"><b>${t('没有匹配的插件')}</b>${t('换个分类或关键词')}</div>`;
      return;
    }

    items.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'ext-card';
      const tags = (item.tags || []).slice(0, 3)
        .map((tag) => `<span class="ext-tag">${escapeHtml(t(tag))}</span>`).join('');
      const pubBits = [item.developer, `v${item.version || '—'}`, extUsers(item.users)].filter(Boolean);
      card.innerHTML = `
        <div class="ext-card-top">
          ${extIcon(item)}
          <div class="ext-main">
            <div class="ext-name">${escapeHtml(extText(item, item).name)}</div>
            <div class="ext-pub">${escapeHtml(pubBits.join(' · '))}</div>
          </div>
        </div>
        <p class="ext-card-desc">${escapeHtml(extText(item, item).desc || '')}</p>
        <div class="ext-card-foot">
          <div class="ext-tags">${tags}</div>
        </div>`;

      const foot = card.querySelector('.ext-card-foot');

      const page = document.createElement('button');
      page.className = 'ext-link muted';
      page.textContent = t('商店页');
      page.title = t('在 Edge 扩展商店打开');
      page.addEventListener('click', () => {
        api.shell.openExternal(`https://microsoftedge.microsoft.com/addons/detail/${item.id}`);
      });
      foot.appendChild(page);

      const bar = window.DawnUI ? window.DawnUI.tide() : null;
      if (bar) card.appendChild(bar);

      const btn = window.DawnUI && window.DawnUI.follow({
        label: item.installed ? (item.enabled ? t('已安装') : t('已停用')) : t('添加'),
        doneLabel: t('已添加'),
        onClick: async () => {
          if (item.installed) {
            state.ext.tab = 'installed';
            renderExtensions();
            return;
          }
          btn.setBusy(true);
          btn.setLabel(t('正在安装…'), t('已添加'));
          if (bar) bar.start();
          try {
            await api.ext.installStore(item.id);
          } catch (err) {
            btn.setBusy(false);
            btn.setLabel(t('添加'), t('已添加'));
            if (bar) bar.stop();
            showToast(`${t('安装失败')}：${shortErr(err)}`);
            return;
          }
          if (bar) bar.stop();
          showToast(`${t('已添加')} ${extText(item, item).name}${t('，刷新页面后生效')}`);
          await refreshExtensions();
        }
      });
      if (btn) {
        if (item.installed) btn.setDone(true, false);
        foot.appendChild(btn);
      }
      grid.appendChild(card);
    });
  }

  async function runExtAction(item) {
    const tab = activeTab();
    if (!tab || !tab.wcId) {
      showToast(t('先打开一个网页再运行插件'));
      return;
    }
    try {
      const result = await api.ext.run({ id: item.id, wcId: tab.wcId });
      if (typeof result === 'number' && item.id === 'overlay-clean') {
        showToast(result > 0 ? `${t('清掉了')} ${result} ${t('个浮层')}` : t('这页没有需要清理的浮层'));
      }
    } catch (err) {
      showToast(`${t('运行失败')}：${shortErr(err)}`);
    }
  }

  async function installExtFrom(kind) {
    try {
      const r = kind === 'folder' ? await api.ext.installFolder() : await api.ext.installFile();
      if (!r) return;
      showToast(`${t('已安装')} ${r.name}`);
      await refreshExtensions();
    } catch (err) {
      showToast(`${t('安装失败')}：${shortErr(err)}`);
    }
  }

  /* ------------------------------ 侧边面板 ------------------------------ */

  function openPanel(name) {
    state.panel = name;
    els.panel.classList.add('open');
    document.querySelectorAll('#panel-tabs button').forEach((b) => {
      b.classList.toggle('active', b.dataset.panel === name);
      if (b.dataset.panel === name && b.scrollIntoView) {
        b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    });
    const notesBtn = $('btn-notes');
    if (notesBtn) notesBtn.classList.toggle('on', name === 'notes');
    document.querySelectorAll('.panel-view').forEach((v) => {
      v.hidden = v.dataset.view !== name;
    });
    if (name === 'bookmarks') renderBookmarkList($('bm-search').value);
    if (name === 'history') renderHistoryList($('hs-search').value);
    if (name === 'downloads') renderDownloadList();
    if (name === 'notes') renderNotes();
    if (name === 'passwords') { refreshPasswordData().then(() => renderPasswordList()); }
    if (name === 'readlater') { refreshReadLater().then(() => renderReadLaterList()).catch(() => renderReadLaterList()); }
    if (name === 'media') { refreshMediaItems().then(() => renderMediaList()).catch(() => renderMediaList()); }
    if (name === 'extensions') refreshExtensions();
    if (name === 'settings') syncSettingsUI();
  }

  function closePanel() {
    if (notes.current) flushNote();
    state.panel = null;
    els.panel.classList.remove('open');
    const notesBtn = $('btn-notes');
    if (notesBtn) notesBtn.classList.remove('on');
  }

  function renderBookmarkList(query = '') {
    const list = $('bm-list');
    list.innerHTML = '';
    const q = query.trim().toLowerCase();
    const items = state.bookmarks.filter((b) =>
      !q || (b.title || '').toLowerCase().includes(q) || b.url.toLowerCase().includes(q));

    if (!items.length) {
      list.innerHTML = `<div class="empty">${q ? escapeHtml(t('没有匹配的书签')) : t('还没有书签<br/>在页面上按 Ctrl + D 收藏')}</div>`;
      return;
    }

    items.forEach((bm) => {
      const row = document.createElement('div');
      row.className = 'row';
      row.title = `${bm.title}\n${bm.url}`;
      row.appendChild(iconBox(bm.url, bm.title, 'row-fav'));

      const main = document.createElement('div');
      main.className = 'row-main';
      main.innerHTML = `<div class="row-title">${escapeHtml(bm.title)}</div>
        <div class="row-sub">${escapeHtml(prettyUrl(bm.url))}</div>`;
      row.appendChild(main);

      const actions = document.createElement('div');
      actions.className = 'row-actions';
      const del = document.createElement('button');
      del.className = 'mini-btn';
      del.title = t('删除书签');
      del.innerHTML = '<svg viewBox="0 0 16 16" fill="none"><path d="M3.4 4.6h9.2M6.6 4.6V3.2h2.8v1.4M4.8 4.6l.6 8.2h5.2l.6-8.2" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      del.addEventListener('click', async (e) => {
        e.stopPropagation();
        await api.store.removeBookmark({ id: bm.id });
        state.bookmarks = state.bookmarks.filter((b) => b.id !== bm.id);
        renderBookmarkList($('bm-search').value);
        renderBookmarksBar();
        renderStart();
        updateChrome();
      });
      actions.appendChild(del);
      row.appendChild(actions);

      row.addEventListener('click', () => createTab({ url: bm.url }));
      list.appendChild(row);
    });
  }

  function renderHistoryList(query = '') {
    const list = $('hs-list');
    list.innerHTML = '';

    api.store.listHistory({ query, limit: 300 }).then((items) => {
      list.innerHTML = '';
      if (!items || !items.length) {
        list.innerHTML = `<div class="empty">${query ? escapeHtml(t('没有匹配的记录')) : t('还没有浏览记录')}</div>`;
        return;
      }
      let lastDay = '';
      items.forEach((h) => {
        const day = dayLabel(h.time);
        if (day !== lastDay) {
          lastDay = day;
          const head = document.createElement('div');
          head.className = 'list-head';
          head.textContent = day;
          list.appendChild(head);
        }

        const row = document.createElement('div');
        row.className = 'row';
        row.title = h.url;
        row.appendChild(iconBox(h.url, h.title, 'row-fav'));

        const main = document.createElement('div');
        main.className = 'row-main';
        main.innerHTML = `<div class="row-title">${escapeHtml(h.title || prettyUrl(h.url))}</div>
          <div class="row-sub">${escapeHtml(safeHost(h.url) || prettyUrl(h.url))} · ${timeLabel(h.time)}</div>`;
        row.appendChild(main);

        const actions = document.createElement('div');
        actions.className = 'row-actions';
        const del = document.createElement('button');
        del.className = 'mini-btn';
        del.title = t('删除这条记录');
        del.innerHTML = SVG.close;
        del.addEventListener('click', async (e) => {
          e.stopPropagation();
          await api.store.removeHistory({ id: h.id });
          renderHistoryList($('hs-search').value);
        });
        actions.appendChild(del);
        row.appendChild(actions);

        row.addEventListener('click', () => createTab({ url: h.url }));
        list.appendChild(row);
      });
    });
  }

  function dayLabel(ts) {
    const d = new Date(ts);
    const today = new Date();
    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
    const diff = startOfToday - new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    const days = Math.round(diff / 86400000);
    if (days === 0) return t('今天');
    if (days === 1) return t('昨天');
    if (days < 7) return t('{n} 天前', { n: days });
    return dateText(d, { year: 'numeric', month: 'long', day: 'numeric' });
  }

  function timeLabel(ts) {
    const d = new Date(ts);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  function dlStateText(d) {
    if (d.state === 'completed') return t('已完成');
    if (d.state === 'paused') return t('已暂停');
    if (d.state === 'interrupted') return t('已中断');
    if (d.state === 'cancelled') return t('已取消');
    return t('下载中');
  }

  function fmtEta(sec) {
    const s = Math.max(0, Math.round(Number(sec) || 0));
    if (!s) return '';
    if (s < 60) return `${s} 秒`;
    const m = Math.floor(s / 60);
    const r = s % 60;
    if (m < 60) return r ? `${m} 分 ${r} 秒` : `${m} 分钟`;
    const h = Math.floor(m / 60);
    return `${h} 小时 ${m % 60} 分`;
  }

  function dlSubText(d) {
    const parts = [dlStateText(d)];
    const total = Number(d.totalBytes) || 0;
    const got = Number(d.received) || 0;
    const pct = total ? Math.min(100, Math.round((got / total) * 100)) : 0;
    if (d.state === 'progressing') {
      if (total) parts.push(`${pct}%`);
      parts.push(total ? `${fmtBytes(got)} / ${fmtBytes(total)}` : fmtBytes(got));
      if (d.speed > 0) parts.push(`${fmtBytes(d.speed)}/s`);
      if (d.eta > 0) parts.push(`剩余 ${fmtEta(d.eta)}`);
    } else if (d.state === 'paused') {
      parts.push(total ? `${pct}%` : '');
      if (total) parts.push(`${fmtBytes(got)} / ${fmtBytes(total)}`);
    } else if (d.state === 'interrupted' && total) {
      parts.push(`${fmtBytes(got)} / ${fmtBytes(total)}`);
    } else if (d.state === 'completed' && total) {
      parts.push(fmtBytes(total));
    }
    return parts.filter(Boolean).join(' · ');
  }

  function dlActionBtn(icon, title, onClick) {
    const btn = document.createElement('button');
    btn.className = 'mini-btn dl-act';
    btn.title = t(title);
    btn.setAttribute('aria-label', btn.title);
    btn.innerHTML = icon;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      onClick();
    });
    return btn;
  }

  function renderDownloadList() {
    const list = $('dl-list');
    list.innerHTML = '';

    if (!state.downloads.length) {
      list.innerHTML = `<div class="empty">${t('还没有下载内容<br/>网页中的下载会保存到系统下载文件夹')}</div>`;
      return;
    }

    state.downloads.forEach((d) => {
      const row = document.createElement('div');
      row.className = 'row dl-row';
      row.dataset.id = d.id;
      row.dataset.state = d.state || '';

      const box = document.createElement('div');
      box.className = 'row-fav neutral' + (d.state === 'paused' ? ' paused' : '');
      box.innerHTML = d.state === 'paused' ? SVG.pause
        : d.state === 'interrupted' || d.state === 'cancelled' ? SVG.reload
          : '<svg viewBox="0 0 16 16" fill="none" style="width:13px;height:13px"><path d="M8 2.9v7.3M5 7.3 8 10.3l3-3" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M3.2 12.2h9.6" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>';
      row.appendChild(box);

      const main = document.createElement('div');
      main.className = 'row-main';
      const total = Number(d.totalBytes) || 0;
      const got = Number(d.received) || 0;
      const pct = total ? Math.min(100, Math.round((got / total) * 100)) : 0;
      const showBar = d.state === 'progressing' || d.state === 'paused';
      main.innerHTML = `<div class="row-title">${escapeHtml(d.filename)}</div>
        <div class="row-sub dl-sub">${escapeHtml(dlSubText(d))}</div>
        ${showBar ? `<div class="dl-bar ${d.state === 'paused' ? 'paused' : ''}"><i style="width:${pct}%"></i></div>` : ''}`;
      row.appendChild(main);

      const actions = document.createElement('div');
      actions.className = 'row-actions dl-actions';
      if (d.state === 'progressing') {
        actions.appendChild(dlActionBtn(SVG.pause, '暂停', async () => {
          const r = await api.store.pauseDownload({ id: d.id }).catch(() => null);
          if (r && r.ok) updateDownload(d.id, { state: 'paused', paused: true, speed: 0, eta: 0 });
          else showToast('当前下载无法暂停');
        }));
        actions.appendChild(dlActionBtn(SVG.close, '取消下载', async () => {
          const r = await api.store.cancelDownload({ id: d.id }).catch(() => null);
          if (!r || !r.ok) showToast('当前下载无法取消');
        }));
      } else if (d.state === 'paused') {
        actions.appendChild(dlActionBtn(SVG.play, '继续下载', async () => {
          const r = await api.store.resumeDownload({ id: d.id }).catch(() => null);
          if (r && r.ok) updateDownload(d.id, { state: 'progressing', paused: false });
          else showToast('当前下载无法继续');
        }));
        actions.appendChild(dlActionBtn(SVG.close, '取消下载', async () => {
          const r = await api.store.cancelDownload({ id: d.id }).catch(() => null);
          if (!r || !r.ok) showToast('当前下载无法取消');
        }));
      } else if (d.state === 'interrupted' || d.state === 'cancelled') {
        actions.appendChild(dlActionBtn(SVG.retry, '重试下载', async () => {
          if (!d.url) { showToast('缺少下载地址，无法重试'); return; }
          const r = await api.store.retryDownload({ id: d.id }).catch(() => null);
          if (r && r.ok) {
            state.downloads = state.downloads.filter((x) => x.id !== d.id);
            renderDownloadList();
            showToast('正在重新下载…');
          } else showToast('重试失败');
        }));
      } else if (d.state === 'completed') {
        actions.appendChild(dlActionBtn(SVG.external, '打开文件', () => api.store.openDownload({ path: d.path })));
        actions.appendChild(dlActionBtn(SVG.sidebar, '在文件夹中显示', () => api.store.showDownload({ path: d.path })));
      }
      row.appendChild(actions);

      row.addEventListener('click', () => {
        if (d.state === 'completed') api.store.openDownload({ path: d.path });
        else if (d.state === 'progressing' || d.state === 'paused' || d.state === 'interrupted') {
          if (d.path) api.store.showDownload({ path: d.path });
        }
      });

      list.appendChild(row);
    });
  }

  function updateDownload(id, patch) {
    const d = state.downloads.find((x) => x.id === id);
    if (!d) return;
    Object.assign(d, patch);
    if (state.panel === 'downloads') renderDownloadList();
  }

  /* ------------------------------ 笔记 ------------------------------ */

  const NOTE_SAVE_DELAY = 650;
  const TRASH_ICON = '<svg viewBox="0 0 16 16" fill="none"><path d="M3.4 4.6h9.2M6.6 4.6V3.2h2.8v1.4M4.8 4.6l.6 8.2h5.2l.6-8.2" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  const notes = {
    items: [],
    current: null,
    timer: 0,
    dirty: false,
    query: '',
    confirmAt: 0
  };

  function noteTime(ts) {
    const d = new Date(ts || Date.now());
    const now = new Date();
    if (d.toDateString() === now.toDateString()) return timeLabel(d.getTime());
    const yest = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    if (d.toDateString() === yest.toDateString()) return t('昨天');
    return dateText(d, { month: 'numeric', day: 'numeric' });
  }

  function noteHeading(n) {
    const title = String((n && n.title) || '').trim();
    if (title) return title;
    const first = String((n && n.body) || '').split('\n').map((s) => s.trim()).find(Boolean) || '';
    return first.slice(0, 64) || t('无标题笔记');
  }

  function renderNotes() {
    const list = $('notes-list');
    if (!list) return;
    const q = notes.query.trim().toLowerCase();
    const items = notes.items
      .slice()
      .sort((a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0))
      .filter((n) => !q
        || (n.title || '').toLowerCase().includes(q)
        || (n.body || '').toLowerCase().includes(q)
        || (n.site || '').toLowerCase().includes(q));

    if (!items.length) {
      list.innerHTML = `<div class="empty">${q
        ? escapeHtml(t('没有匹配的笔记'))
        : t('还没有笔记<br/>点右上角 + 新建，或在网页选中文字后右键「记到笔记」')}</div>`;
      return;
    }

    list.innerHTML = '';
    items.forEach((n) => {
      const row = document.createElement('div');
      row.className = 'note-item';
      row.dataset.id = n.id;
      const preview = String(n.body || '').replace(/\s+/g, ' ').trim().slice(0, 160);
      const host = n.url ? safeHost(n.url) : '';
      row.innerHTML = `
        <div class="note-item-head">
          <span class="note-item-title">${escapeHtml(noteHeading(n))}</span>
          <span class="note-item-time">${escapeHtml(noteTime(n.updatedAt || n.createdAt))}</span>
        </div>
        ${preview ? `<div class="note-item-preview">${escapeHtml(preview)}</div>` : ''}
        ${host ? `<div class="note-item-src">${SVG.link}<span>${escapeHtml(n.site || host)}</span></div>` : ''}`;
      row.addEventListener('click', () => openNote(n.id));
      list.appendChild(row);
    });
  }

  function setNoteState(kind) {
    const el = $('note-state');
    if (!el) return;
    el.classList.toggle('saving', kind === 'saving');
    el.classList.toggle('saved', kind === 'saved');
    if (kind === 'saving') el.textContent = t('保存中…');
    else if (kind === 'saved') el.textContent = `${t('已保存')} · ${timeLabel(Date.now())}`;
    else el.textContent = t('自动保存');
  }

  function updateNoteCount() {
    const body = $('note-body');
    if (body) $('note-count').textContent = t('{n} 字', { n: body.value.length });
  }

  async function openNote(id) {
    const note = notes.items.find((n) => n.id === id);
    if (!note) return;
    if (notes.current && notes.current.id !== id) await flushNote();
    notes.current = note;
    notes.dirty = false;
    clearTimeout(notes.timer);
    $('note-title').value = note.title || '';
    $('note-body').value = note.body || '';
    $('note-body').scrollTop = 0;
    $('notes-list').hidden = true;
    $('note-edit').hidden = false;
    disarmNoteDelete();
    setNoteState('idle');
    updateNoteCount();
    const target = note.title ? $('note-body') : $('note-title');
    setTimeout(() => target.focus(), 40);
  }

  async function flushNote() {
    clearTimeout(notes.timer);
    const cur = notes.current;
    if (!cur || !notes.dirty) return;
    notes.dirty = false;
    setNoteState('saving');
    const saved = await api.notes.save({
      id: cur.id,
      title: $('note-title').value,
      body: $('note-body').value,
      url: cur.url || '',
      site: cur.site || ''
    });
    const i = notes.items.findIndex((n) => n.id === saved.id);
    if (i >= 0) notes.items[i] = saved;
    else notes.items.unshift(saved);
    if (notes.current && notes.current.id === saved.id) notes.current = saved;
    setNoteState('saved');
  }

  function schedNoteSave() {
    if (!notes.current) return;
    notes.dirty = true;
    setNoteState('saving');
    clearTimeout(notes.timer);
    notes.timer = setTimeout(() => flushNote(), NOTE_SAVE_DELAY);
    updateNoteCount();
  }

  async function closeNoteEditor() {
    await flushNote();
    notes.current = null;
    notes.dirty = false;
    $('note-edit').hidden = true;
    $('notes-list').hidden = false;
    renderNotes();
  }

  async function newNote(seed) {
    if (notes.current) await flushNote();
    const tab = activeTab();
    const hasPage = tab && tab.url && tab.url !== NEWTAB;
    const saved = await api.notes.save({
      title: (seed && seed.title) || '',
      body: (seed && seed.body) || '',
      url: seed && seed.url !== undefined ? seed.url : (hasPage ? tab.url : ''),
      site: seed && seed.site !== undefined ? seed.site : (hasPage ? tab.title : '')
    });
    notes.items.unshift(saved);
    if (state.panel !== 'notes') openPanel('notes');
    renderNotes();
    openNote(saved.id);
    return saved;
  }

  async function noteFromSelection(text, tab) {
    const clean = String(text || '').trim();
    if (!clean) return;
    const title = (tab && tab.title ? tab.title : t('摘录')).slice(0, 100);
    const quote = clean.split('\n').map((line) => `> ${line}`).join('\n');
    await newNote({
      title,
      body: `${quote}\n\n${(tab && tab.url) || ''}\n`,
      url: (tab && tab.url) || '',
      site: (tab && tab.title) || ''
    });
    showToast(t('已保存到笔记'));
  }

  async function noteFromTab(tab) {
    if (!tab || !tab.url || tab.url === NEWTAB) {
      showToast(t('当前页面无法记录'));
      return;
    }
    await newNote({
      title: tab.title || prettyUrl(tab.url),
      body: `${tab.url}\n`,
      url: tab.url,
      site: tab.title || ''
    });
    showToast(t('已保存到笔记'));
  }

  function insertPageRef() {
    const tab = activeTab();
    if (!tab || !tab.url || tab.url === NEWTAB) { showToast(t('当前页面无法插入')); return; }
    const body = $('note-body');
    const snippet = `${tab.title || tab.url}\n${tab.url}`;
    const start = body.selectionStart == null ? body.value.length : body.selectionStart;
    const end = body.selectionEnd == null ? start : body.selectionEnd;
    const before = body.value.slice(0, start);
    const after = body.value.slice(end);
    const lead = before && !/\n$/.test(before) ? '\n' : '';
    const text = `${lead}${snippet}\n`;
    body.value = before + text + after;
    const pos = (before + text).length;
    body.focus();
    body.setSelectionRange(pos, pos);
    schedNoteSave();
  }

  function disarmNoteDelete() {
    notes.confirmAt = 0;
    const btn = $('note-del');
    if (btn) {
      btn.classList.remove('armed');
      btn.innerHTML = TRASH_ICON;
    }
  }

  async function deleteNoteNow() {
    const cur = notes.current;
    if (!cur) return;
    clearTimeout(notes.timer);
    notes.dirty = false;
    await api.notes.remove({ id: cur.id });
    notes.items = notes.items.filter((n) => n.id !== cur.id);
    notes.current = null;
    disarmNoteDelete();
    $('note-edit').hidden = true;
    $('notes-list').hidden = false;
    renderNotes();
    showToast(t('笔记已删除'));
  }

  function armNoteDelete() {
    const btn = $('note-del');
    if (!btn) return;
    if (Date.now() - notes.confirmAt < 2800) {
      deleteNoteNow();
      return;
    }
    notes.confirmAt = Date.now();
    btn.classList.add('armed');
    btn.textContent = t('确认删除');
    setTimeout(() => {
      if (Date.now() - notes.confirmAt >= 2700) disarmNoteDelete();
    }, 2800);
  }

  function openNotesPanel() {
    openPanel('notes');
  }

  /* ------------------------------ 设置 ------------------------------ */

  /* ------------------------------ 主题自定义 ------------------------------ */

  function renderAccentSwatches() {
    const host = $('set-accent');
    if (!host) return;
    const cur = resolveAccent();
    host.innerHTML = '';

    ACCENTS.forEach((a) => {
      const b = document.createElement('button');
      b.className = 'swatch' + (cur.id === a.id ? ' active' : '');
      b.style.background = a.hex;
      b.setAttribute('aria-label', a.id);
      b.addEventListener('click', () => saveSettings({ accent: a.id }));
      host.appendChild(b);
    });

    const custom = document.createElement('label');
    custom.className = 'swatch swatch-custom' + (cur.custom ? ' active' : '');
    custom.title = t('自定义颜色');
    const input = document.createElement('input');
    input.type = 'color';
    input.value = cur.custom ? cur.hex : cur.hex || '#0060df';
    input.addEventListener('input', (e) => {
      state.settings.accent = e.target.value.toUpperCase();
      applyTheme();
    });
    input.addEventListener('change', (e) => saveSettings({ accent: e.target.value.toUpperCase() }));
    custom.appendChild(input);
    host.appendChild(custom);
  }

  function renderNtColors() {
    fillNtColors('set-nt-color');
    fillNtColors('ntp-colors');
  }

  function fillNtColors(hostId) {
    const host = $(hostId);
    if (!host) return;
    const cur = (state.settings.newTabBgColor || NT_COLORS[0]).toUpperCase();
    host.innerHTML = '';

    NT_COLORS.forEach((c) => {
      const b = document.createElement('button');
      b.className = 'swatch' + (cur === c.toUpperCase() ? ' active' : '');
      b.style.background = c;
      b.setAttribute('aria-label', c);
      b.addEventListener('click', () => saveSettings({ newTabBgColor: c }));
      host.appendChild(b);
    });

    const custom = document.createElement('label');
    custom.className = 'swatch swatch-custom' + (NT_COLORS.includes(cur) ? '' : ' active');
    custom.title = t('自定义颜色');
    const input = document.createElement('input');
    input.type = 'color';
    input.value = /^#[0-9a-fA-F]{6}$/.test(cur) ? cur : NT_COLORS[0];
    input.addEventListener('input', (e) => {
      state.settings.newTabBgColor = e.target.value.toUpperCase();
      applyTheme();
    });
    input.addEventListener('change', (e) => saveSettings({ newTabBgColor: e.target.value.toUpperCase() }));
    custom.appendChild(input);
    host.appendChild(custom);
  }

  function syncNewTabUI() {
    const type = state.settings.newTabBgType || 'default';
    document.querySelectorAll('#set-nt-type button').forEach((b) => {
      b.classList.toggle('active', b.dataset.value === type);
    });
    if ($('row-nt-color')) $('row-nt-color').hidden = type !== 'color';
    if ($('row-nt-image')) $('row-nt-image').hidden = type !== 'image';
    if ($('nt-clear')) $('nt-clear').disabled = !state.settings.newTabBgImage;
  }

  /* ---------- 新标签页右上角的设置面板 ---------- */

  function syncNtPopover() {
    const type = state.settings.newTabBgType || 'default';
    document.querySelectorAll('#ntp-type button').forEach((b) => {
      b.classList.toggle('active', b.dataset.value === type);
    });
    if ($('ntp-row-color')) $('ntp-row-color').hidden = type !== 'color';
    if ($('ntp-row-image')) $('ntp-row-image').hidden = type !== 'image';
    if ($('ntp-clear')) $('ntp-clear').disabled = !state.settings.newTabBgImage;
    if ($('ntp-quick')) $('ntp-quick').checked = state.settings.newTabShowQuick !== false;
    if ($('ntp-recent')) $('ntp-recent').checked = state.settings.newTabShowRecent !== false;
    if ($('ntp-greet')) $('ntp-greet').checked = state.settings.newTabShowGreet !== false;
    if ($('ntp-search')) $('ntp-search').value = state.settings.searchEngine || 'bing';
  }

  function setNtPopover(open) {
    const pop = $('nt-pop');
    const gear = $('nt-gear');
    if (!pop || !gear) return;
    if (open) syncNtPopover();
    pop.hidden = !open;
    gear.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  async function pickNewTabImage() {
    const picked = await api.theme?.pickImage?.();
    if (!picked) return;
    await saveSettings({ newTabBgImage: picked, newTabBgType: 'image' });
    syncNewTabUI();
    showToast(t('已应用背景图'));
  }

  function syncSettingsUI() {
    applyTheme();
    renderAccentSwatches();
    renderNtColors();
    syncNewTabUI();
    $('set-bookmarkbar').checked = !!state.settings.bookmarkBar;
    $('set-sidebar').checked = !!state.settings.sidebar;
    if ($('set-nt-quick')) $('set-nt-quick').checked = state.settings.newTabShowQuick !== false;
    if ($('set-nt-recent')) $('set-nt-recent').checked = state.settings.newTabShowRecent !== false;
    if ($('set-nt-greet')) $('set-nt-greet').checked = state.settings.newTabShowGreet !== false;
    if ($('set-lang')) $('set-lang').value = state.settings.language || 'zh-CN';
    if ($('set-map-provider')) $('set-map-provider').value = state.settings.mapProvider || 'amap';
    if ($('set-weather')) $('set-weather').checked = state.settings.weather !== false;
    document.querySelectorAll('#set-wx-unit button').forEach((b) => {
      b.classList.toggle('active', b.dataset.value === wxUnitOf());
    });
    if ($('set-wx-model')) fillWxModels();
    if ($('set-calendar')) $('set-calendar').checked = state.settings.calendar !== false;
    document.querySelectorAll('#set-cal-week button').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.value) === calWeekStart());
    });
    document.querySelectorAll('#set-cal-view button').forEach((b) => {
      b.classList.toggle('active', b.dataset.value === (state.settings.calendarView === 'week' ? 'week' : 'month'));
    });
    $('set-search').value = state.settings.searchEngine;
    $('set-home').value = state.settings.homepage;
    if ($('set-startup')) $('set-startup').value = state.settings.restoreSession === false ? 'new' : 'restore';
    $('about-version').textContent = `${t('版本')} ${state.info.appVersion || '—'} · ${AUTHOR}`;
    $('about-engine').textContent = `${t('内核')} Chromium ${state.info.chromeVersion || '—'}`;
    $('about-path').textContent = state.info.dataPath || '';
  }

  async function saveSettings(patch) {
    const langChanged = patch.language !== undefined && patch.language !== state.settings.language;
    state.settings = await api.store.setSettings(patch);
    applyTheme();
    applyLayout();
    if (langChanged) applyLang();
    if ('theme' in patch || 'mapProvider' in patch || 'accent' in patch || 'language' in patch) {
      // 地图页在加载时读取主题与图源，变更后重新载入一次
      state.tabs.forEach((t) => { if (t.mapView) reloadMap(t); });
    }
    if ('accent' in patch) renderAccentSwatches();
    if ('newTabBgColor' in patch || 'newTabBgImage' in patch || 'newTabBgType' in patch) {
      renderNtColors();
      syncNewTabUI();
    }
    syncNtPopover();
    renderBookmarksBar();
    renderStart();
    $('start-engine').textContent = t(SEARCH_NAME[state.settings.searchEngine] || '必应');
  }

  /** 完整设置页（或其他来源）改了设置后，主界面实时跟上 */
  function applyExternalSettings(next) {
    if (!next || typeof next !== 'object') return;
    const prev = state.settings || {};
    const langChanged = next.language !== prev.language;
    state.settings = { ...next };
    applyTheme();
    applyLayout();
    if (langChanged) applyLang();
    else syncSettingsUI();

    if (prev.mapProvider !== next.mapProvider) {
      state.tabs.forEach((t) => { if (t.mapView) reloadMap(t); });
    }
    if (prev.defaultZoom !== next.defaultZoom) {
      state.tabs.forEach((t) => { if (t.view && !t.pdf && !t.map) applySiteZoom(t); });
      updateZoomLabel(activeTab());
    }
    if (prev.weather !== next.weather) {
      initWeather();
    } else if (next.weather !== false && (prev.weatherUnit !== next.weatherUnit || prev.weatherModel !== next.weatherModel)) {
      if (prev.weatherModel !== next.weatherModel) wx.data = null;
      loadWeather(true);
    }
    if (prev.calendar !== next.calendar) {
      initCalendar();
    } else if (prev.calendarWeekStart !== next.calendarWeekStart || prev.calendarView !== next.calendarView) {
      cal.view = next.calendarView === 'week' ? 'week' : 'month';
      renderCalendar();
    }

    renderBookmarksBar();
    renderStart();
    syncNtPopover();
    updateChrome();
    const eng = $('start-engine');
    if (eng) eng.textContent = t(SEARCH_NAME[next.searchEngine] || '必应');
  }

  /* ------------------------------ 天气 ------------------------------ */

  /* WMO 天气代码 → 图形类型 + 文案键 */
  const WX_KINDS = {
    0: ['clear', '晴'],
    1: ['partly', '晴间多云'],
    2: ['partly', '多云'],
    3: ['cloudy', '阴'],
    45: ['fog', '雾'],
    48: ['fog', '雾'],
    51: ['drizzle', '毛毛雨'],
    53: ['drizzle', '毛毛雨'],
    55: ['drizzle', '毛毛雨'],
    56: ['sleet', '冻雨'],
    57: ['sleet', '冻雨'],
    66: ['sleet', '冻雨'],
    67: ['sleet', '冻雨'],
    61: ['rain', '小雨'],
    63: ['rain', '中雨'],
    65: ['rain', '大雨'],
    71: ['snow', '小雪'],
    73: ['snow', '中雪'],
    75: ['snow', '大雪'],
    77: ['snow', '雪粒'],
    80: ['rain', '阵雨'],
    81: ['rain', '强阵雨'],
    82: ['rain', '暴雨'],
    85: ['snow', '阵雪'],
    86: ['snow', '强阵雪'],
    95: ['thunder', '雷阵雨'],
    96: ['thunder', '雷暴冰雹'],
    99: ['thunder', '雷暴冰雹']
  };

  const WX_COLOR = {
    sun: 'var(--wx-sun)',
    moon: 'var(--wx-moon)',
    cloud: 'var(--wx-cloud)',
    rain: 'var(--wx-rain)',
    snow: 'var(--wx-snow)',
    bolt: 'var(--wx-bolt)'
  };

  const WX_CLOUD = 'M7.3 18.1h9.5a3.15 3.15 0 0 0 .3-6.25 5.1 5.1 0 0 0-9.65-1.1A3.4 3.4 0 0 0 7.3 18.1Z';

  /** 天气图形：中性灰云 + 少量低饱和点缀色，深浅主题下都成立 */
  function wxIcon(kind, size) {
    const C = WX_COLOR;
    const cloud = `<path d="${WX_CLOUD}" fill="${C.cloud}"/>`;
    const cloudSoft = `<path d="${WX_CLOUD}" fill="${C.cloud}" opacity=".42" transform="translate(2.4 -2.4) scale(0.78)"/>`;
    const sun = (cx, cy, r) => {
      const rays = [[0, -1], [0, 1], [-1, 0], [1, 0], [-0.72, -0.72], [0.72, 0.72], [0.72, -0.72], [-0.72, 0.72]]
        .map(([dx, dy]) => {
          const x1 = cx + dx * (r + 1.5);
          const y1 = cy + dy * (r + 1.5);
          const x2 = cx + dx * (r + 3.7);
          const y2 = cy + dy * (r + 3.7);
          return `M${x1.toFixed(2)} ${y1.toFixed(2)}L${x2.toFixed(2)} ${y2.toFixed(2)}`;
        })
        .join('');
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${C.sun}"/>`
        + `<g stroke="${C.sun}" stroke-width="1.5" stroke-linecap="round"><path d="${rays}"/></g>`;
    };
    const moon = (tx, ty, sc) => `<path d="M15.3 3.9a8.5 8.5 0 1 0 4.9 12.6A9.3 9.3 0 0 1 15.3 3.9Z" fill="${C.moon}" transform="translate(${tx} ${ty}) scale(${sc})"/>`;

    const drops = [[8.4, 19.3], [12, 20.2], [15.6, 19.3]]
      .map(([x, y]) => `<path d="M${x} ${y}l-1.1 2.6" stroke="${C.rain}" stroke-width="1.5" stroke-linecap="round"/>`).join('');
    const flakes = [[8.4, 20.6], [12, 21.4], [15.6, 20.6]]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1" fill="${C.snow}"/>`).join('');
    const dots = [[8.6, 20.1], [12, 20.9], [15.4, 20.1]]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".95" fill="${C.rain}"/>`).join('');
    const bolt = `<path d="M12.6 17.2l-3 3.9h2.3l-1.1 2.9 3.7-4.4h-2.3l1-2.4z" fill="${C.bolt}"/>`;
    const fogLines = [[19, 16], [19, 19.2]]
      .map(([w, y], i) => `<path d="M${(24 - w) / 2} ${y}h${w}" stroke="${C.cloud}" stroke-width="1.6" stroke-linecap="round" opacity="${i ? 0.55 : 0.85}"/>`).join('');

    let body = '';
    switch (kind) {
      case 'clear': body = sun(12, 12, 4.5); break;
      case 'clear-n': body = moon(0, 0, 1); break;
      case 'partly': body = sun(9.2, 8.4, 3.2) + `<g transform="translate(1.5 3.6) scale(0.85)">${cloud}</g>`; break;
      case 'partly-n': body = moon(-1.4, -1.6, 0.6) + `<g transform="translate(1.5 3.6) scale(0.85)">${cloud}</g>`; break;
      case 'cloudy': body = cloudSoft + cloud; break;
      case 'fog': body = cloud + fogLines; break;
      case 'drizzle': body = cloud + dots; break;
      case 'rain': body = cloud + drops; break;
      case 'snow': body = cloud + flakes; break;
      case 'sleet': body = cloud + drops;
        body += `<circle cx="12" cy="21.2" r="1" fill="${C.snow}"/>`;
        break;
      case 'thunder': body = cloud + bolt; break;
      default: body = cloud;
    }

    const px = size ? ` width="${size}" height="${size}"` : '';
    return `<svg viewBox="0 0 24 24" fill="none"${px} aria-hidden="true">${body}</svg>`;
  }

  function wxMeta(code, day) {
    const hit = WX_KINDS[code] || ['cloudy', '多云'];
    const night = day ? '' : '-n';
    const kind = hit[0] === 'clear' || hit[0] === 'partly' ? hit[0] + night : hit[0];
    return { kind, desc: hit[1] };
  }

  const wx = {
    data: null,
    error: '',
    loading: false,
    open: false,
    bound: false,
    findSeq: 0,
    findTimer: 0,
    timer: 0
  };

  /* 可选预报模型（Open-Meteo 托管，全部免 Key） */
  const WX_MODELS = [
    { id: 'best_match', name: '自动（综合）', hint: '多模式加权，日常最稳', rec: false },
    { id: 'ecmwf_ifs025', name: 'ECMWF', hint: '欧洲中期 · 全球最准', rec: true },
    { id: 'cma_grapes_global', name: 'CMA', hint: '中国气象局 · 国内更贴合', rec: false },
    { id: 'icon_seamless', name: 'ICON', hint: '德国气象局 · 高分辨率', rec: false },
    { id: 'jma_seamless', name: 'JMA', hint: '日本气象厅 · 东亚区域', rec: false },
    { id: 'gfs_seamless', name: 'GFS', hint: '美国 NOAA · 全球', rec: false }
  ];
  const wxModelOf = () => {
    const id = state.settings.weatherModel;
    return WX_MODELS.some((m) => m.id === id) ? id : 'best_match';
  };
  const wxModelMeta = (id) => WX_MODELS.find((m) => m.id === (id || wxModelOf())) || WX_MODELS[0];
  const wxModelName = (id) => t(wxModelMeta(id).name);

  const wxUnitOf = () => (state.settings.weatherUnit === 'f' ? 'f' : 'c');
  const wxSym = (u) => (u === 'f' ? '°F' : '°C');
  const wxNum = (v) => (Number.isFinite(v) ? String(Math.round(v)) : '—');
  const wxTemp = (v) => (Number.isFinite(v) ? `${Math.round(v)}°` : '—');

  function wxTodayLabel(i, dateStr) {
    if (i === 0) return t('今天');
    if (i === 1) return t('明天');
    const [Y, M, D] = String(dateStr || '').split('-').map(Number);
    if (!Y || !M || !D) return '—';
    const day = new Date(Y, M - 1, D);
    try {
      return new Intl.DateTimeFormat(localeOf(state.settings.language), { weekday: 'short' }).format(day);
    } catch {
      return t(WEEK[day.getDay()]);
    }
  }

  function renderWeather() {
    const on = state.settings.weather !== false;
    const box = $('weather');
    if (!box) return;
    box.hidden = !on;
    if (!on) return;

    const d = wx.data;
    if (!d) {
      $('wx-pill-ico').innerHTML = wxIcon('cloudy');
      $('wx-pill-temp').textContent = '--°';
      $('wx-pill-temp').classList.add('loading');
      $('wx-pill').title = t('天气');
    } else {
      const m = wxMeta(d.current.code, d.current.day !== 0);
      $('wx-pill-ico').innerHTML = wxIcon(m.kind);
      $('wx-pill-temp').textContent = wxTemp(d.current.temp);
      $('wx-pill-temp').classList.remove('loading');
      const where = d.place && d.place.name ? d.place.name : t('我的位置');
      $('wx-pill').title = `${where} · ${t(m.desc)} ${wxTemp(d.current.temp)}`;
    }
    if (wx.open) renderWxPop();
  }

  function renderWxPop() {
    const d = wx.data;
    const unit = d ? d.unit : wxUnitOf();

    $('wx-unit').textContent = unit === 'f' ? '°C' : '°F';
    $('wx-credit').textContent = d && d.model
      ? `Open-Meteo · ${wxModelName(d.model)}`
      : 'Open-Meteo';

    if (!d) {
      $('wx-place').textContent = wx.error ? t(wx.error) : t('正在获取天气');
      $('wx-hero-ico').innerHTML = wxIcon('cloudy');
      $('wx-temp').textContent = '--';
      $('wx-desc').textContent = wx.error ? t('天气暂时不可用') : t('正在获取天气');
      $('wx-range').textContent = '';
      $('wx-feels').textContent = '—';
      $('wx-hum').textContent = '—';
      $('wx-wind').textContent = '—';
      $('wx-hours').innerHTML = '';
      $('wx-days').innerHTML = '';
      return;
    }

    const cur = d.current || {};
    const meta = wxMeta(cur.code, cur.day !== 0);
    $('wx-place').textContent = (d.place && d.place.name) || t('我的位置');
    $('wx-hero-ico').innerHTML = wxIcon(meta.kind);
    $('wx-temp').textContent = wxNum(cur.temp);
    $('wx-desc').textContent = t(meta.desc);

    const today = (d.daily && d.daily[0]) || null;
    $('wx-range').textContent = today
      ? `${t('最高')} ${wxTemp(today.max)} · ${t('最低')} ${wxTemp(today.min)}`
      : '';

    $('wx-feels').textContent = wxTemp(cur.feels);
    $('wx-hum').textContent = Number.isFinite(cur.humidity) ? `${Math.round(cur.humidity)}%` : '—';
    $('wx-wind').textContent = Number.isFinite(cur.wind)
      ? `${Math.round(cur.wind)} ${unit === 'f' ? 'mph' : 'km/h'}`
      : '—';

    // 逐小时
    const hours = Array.isArray(d.hourly) ? d.hourly.slice(0, 8) : [];
    $('wx-hours').innerHTML = hours.map((h, i) => {
      const hm = wxMeta(h.code, h.day !== 0);
      const hh = String(h.time || '').slice(11, 13);
      const label = i === 0 ? t('现在') : `${hh}:00`;
      return `<div class="wx-hour${i === 0 ? ' now' : ''}">
        ${wxIcon(hm.kind)}
        <span class="h-t">${escapeHtml(label)}</span>
        <span class="h-v">${wxTemp(h.temp)}</span>
      </div>`;
    }).join('');

    // 未来几天
    const days = Array.isArray(d.daily) ? d.daily.slice(0, 5) : [];
    let lo = Infinity;
    let hi = -Infinity;
    days.forEach((day) => {
      if (Number.isFinite(day.min)) lo = Math.min(lo, day.min);
      if (Number.isFinite(day.max)) hi = Math.max(hi, day.max);
    });
    const span = hi > lo ? hi - lo : 1;

    $('wx-days').innerHTML = days.map((day, i) => {
      const dm = wxMeta(day.code, true);
      const left = Number.isFinite(day.min) ? ((day.min - lo) / span) * 100 : 0;
      const width = Number.isFinite(day.max) && Number.isFinite(day.min)
        ? Math.max(6, ((day.max - day.min) / span) * 100)
        : 0;
      return `<div class="wx-day${i === 0 ? ' today' : ''}">
        <span class="d-name">${escapeHtml(wxTodayLabel(i, day.date))}</span>
        ${wxIcon(dm.kind)}
        <span class="d-bar"><i style="left:${left.toFixed(1)}%;width:${width.toFixed(1)}%"></i></span>
        <span class="d-temp"><b>${wxNum(day.max)}°</b><span>${wxNum(day.min)}°</span></span>
      </div>`;
    }).join('');
  }

  async function loadWeather(force) {
    if (wx.loading) return;
    wx.loading = true;
    try {
      const res = await api.weather.load({ force: !!force });
      if (res && res.ok) {
        wx.data = res;
        wx.error = '';
      } else {
        wx.error = res && res.error === 'locate' ? '获取位置失败' : '网络不可用';
        if (!wx.data) wx.data = null;
      }
    } catch {
      wx.error = '网络不可用';
    } finally {
      wx.loading = false;
      renderWeather();
    }
  }

  function setWeatherOpen(open) {
    wx.open = !!open;
    $('wx-pop').hidden = !wx.open;
    $('wx-pill').setAttribute('aria-expanded', wx.open ? 'true' : 'false');
    if (wx.open) {
      if (state.panel) closePanel();
      if (cal.open) setCalOpen(false);
      setWeatherFind(false);
      setWeatherModels(false);
      renderWxPop();
    }
  }

  function setWeatherFind(open) {
    $('wx-find').hidden = !open;
    $('wx-foot').hidden = !!open;
    if (open) {
      $('wx-models').hidden = true;
      const q = $('wx-q');
      q.value = '';
      $('wx-find-list').innerHTML = '';
      setTimeout(() => q.focus(), 30);
    }
  }

  function setWeatherModels(open) {
    $('wx-models').hidden = !open;
    $('wx-foot').hidden = !!open;
    if (open) {
      setWeatherFind(false);
      $('wx-foot').hidden = true;
      renderWxModels();
    }
  }

  function renderWxModels() {
    const cur = wxModelOf();
    $('wx-model-list').innerHTML = WX_MODELS.map((m) => `
      <div class="wx-model-row${m.id === cur ? ' active' : ''}" data-id="${m.id}" role="button" tabindex="0">
        <span class="m-name">${escapeHtml(t(m.name))}</span>
        <em class="m-hint">${escapeHtml(t(m.hint))}</em>
        ${m.rec ? `<span class="m-rec">${escapeHtml(t('推荐'))}</span>` : ''}
        <svg class="m-check" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.4 8.3l3 3 6.2-6.4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </div>`).join('');
    $('wx-model-list').querySelectorAll('.wx-model-row').forEach((row) => {
      row.addEventListener('click', () => setWxModel(row.dataset.id));
      row.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setWxModel(row.dataset.id);
        }
      });
    });
  }

  function fillWxModels() {
    const sel = $('set-wx-model');
    if (!sel) return;
    sel.innerHTML = WX_MODELS.map((m) =>
      `<option value="${m.id}">${escapeHtml(t(m.name))}${m.rec ? ` · ${escapeHtml(t('推荐'))}` : ''}</option>`
    ).join('');
    sel.value = wxModelOf();
  }

  async function setWxModel(id) {
    if (!WX_MODELS.some((m) => m.id === id)) return;
    setWeatherModels(false);
    if (id === wxModelOf()) return;
    await saveSettings({ weatherModel: id });
    fillWxModels();
    wx.data = null;
    loadWeather(true);
  }

  /* ------------------------------ 日历 ------------------------------ */

  const cal = {
    items: [],
    loaded: false,
    open: false,
    view: 'month',
    cursor: null,     // 当前显示月份（Date，指向 1 号）
    selected: '',     // YYYY-MM-DD
    today: '',
    editing: null,
    seg: null,
    segLang: null,
    add: null,
    bound: false,
    timer: 0
  };

  const pad2 = (n) => String(n).padStart(2, '0');
  const ymdOf = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  function parseYmd(s) {
    const [y, m, d] = String(s || '').split('-').map(Number);
    return (y && m && d) ? new Date(y, m - 1, d) : new Date();
  }
  const calWeekStart = () => (Number(state.settings.calendarWeekStart) === 0 ? 0 : 1);
  function calFmt(opts) {
    try {
      return new Intl.DateTimeFormat(localeOf(state.settings.language), opts);
    } catch {
      return new Intl.DateTimeFormat('zh-CN', opts);
    }
  }
  const calItemsOf = (date) => cal.items
    .filter((e) => e && e.date === date)
    .sort((a, b) => (a.time || '99:99').localeCompare(b.time || '99:99') || (a.createdAt || 0) - (b.createdAt || 0));

  function buildCalSeg() {
    const host = $('cal-seg');
    if (!host || !window.DawnUI) return;
    if (cal.seg && cal.segLang === state.settings.language && host.childElementCount) {
      cal.seg.setValue(cal.view);
      return;
    }
    host.innerHTML = '';
    cal.segLang = state.settings.language;
    cal.seg = window.DawnUI.segmented({
      items: [{ key: 'month', label: t('月') }, { key: 'week', label: t('周') }],
      value: cal.view,
      onChange: (key) => {
        if (cal.editing) stopEdit(true);
        cal.view = key;
        renderCalPop();
        saveSettings({ calendarView: key });
      }
    });
    host.appendChild(cal.seg);
  }

  function buildCalAdd() {
    const host = $('cal-add');
    if (!host || !window.DawnUI || cal.add) return;
    cal.add = window.DawnUI.follow({
      label: t('添加'),
      doneLabel: t('已添加'),
      onClick: () => submitCalEvent()
    });
    host.appendChild(cal.add);
  }

  function renderCalendar() {
    const box = $('cal');
    if (!box) return;
    const on = state.settings.calendar !== false;
    box.hidden = !on;
    if (!on) {
      if (cal.open) setCalOpen(false);
      return;
    }

    const now = new Date();
    const todayKey = ymdOf(now);
    cal.today = todayKey;
    if (!cal.selected) cal.selected = todayKey;
    if (!cal.cursor) cal.cursor = new Date(now.getFullYear(), now.getMonth(), 1);

    const todayItems = calItemsOf(todayKey);
    $('cal-pill-txt').textContent = `${now.getMonth() + 1}/${now.getDate()}`;
    $('cal-pill').classList.toggle('has-ev', todayItems.length > 0);
    $('cal-pill').title = calFmt({ month: 'long', day: 'numeric', weekday: 'long' }).format(now);

    if (cal.open) renderCalPop();
  }

  function renderCalPop() {
    buildCalSeg();
    buildCalAdd();

    const cur = cal.cursor || new Date();
    $('cal-month').textContent = calFmt({ year: 'numeric', month: 'long' }).format(cur);

    /* 星期表头：按「每周起始」排列，窄格式随语言变化 */
    const start = calWeekStart();
    const base = new Date(2024, 0, 7); // 2024-01-07 是周日
    const dow = [];
    for (let i = 0; i < 7; i += 1) {
      const wd = (start + i) % 7;
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + wd);
      dow.push({ label: calFmt({ weekday: 'narrow' }).format(d), we: wd === 0 || wd === 6 });
    }
    $('cal-dow').innerHTML = dow
      .map((d) => `<span${d.we ? ' class="we"' : ''}>${escapeHtml(d.label)}</span>`)
      .join('');

    /* 月网格：从当月起首周补足到周一/周日 */
    const first = new Date(cur.getFullYear(), cur.getMonth(), 1);
    const lead = (first.getDay() - start + 7) % 7;
    const cells = [];
    for (let i = 0; i < 42; i += 1) {
      cells.push(new Date(first.getFullYear(), first.getMonth(), 1 - lead + i));
    }
    const rows = cells[35].getMonth() === first.getMonth() ? 6 : 5;
    const selKey = cal.selected;
    const todayKey = cal.today || ymdOf(new Date());
    $('cal-grid').innerHTML = cells.slice(0, rows * 7).map((d) => {
      const key = ymdOf(d);
      const own = d.getMonth() === cur.getMonth();
      const has = calItemsOf(key).length > 0;
      const cls = ['cal-cell'];
      if (!own) cls.push('out');
      if (key === todayKey) cls.push('today');
      if (key === selKey) cls.push('sel');
      return `<button type="button" class="${cls.join(' ')}" data-date="${key}" aria-label="${key}">
        <span class="cal-num">${d.getDate()}</span>
        <span class="cal-marks">${has ? '<i></i>' : ''}</span>
      </button>`;
    }).join('');

    /* 周视图：以选中日所在的周为窗口 */
    const anchor = parseYmd(selKey);
    const weekStart = new Date(anchor.getFullYear(), anchor.getMonth(),
      anchor.getDate() - ((anchor.getDay() - start + 7) % 7));
    const weekDays = [];
    for (let i = 0; i < 7; i += 1) {
      weekDays.push(new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + i));
    }
    $('cal-week').innerHTML = weekDays.map((d) => {
      const key = ymdOf(d);
      const items = calItemsOf(key);
      const cls = ['cal-wrow'];
      if (key === todayKey) cls.push('today');
      if (key === selKey) cls.push('sel');
      const body = items.length
        ? items.slice(0, 2).map((e) => `<span class="w-ev"><b>${escapeHtml(e.time || t('全天'))}</b><span>${escapeHtml(e.title)}</span></span>`).join('')
          + (items.length > 2 ? `<span class="w-more">${escapeHtml(t('还有 {n} 项', { n: items.length - 2 }))}</span>` : '')
        : '';
      return `<button type="button" class="${cls.join(' ')}" data-date="${key}">
        <span class="w-date"><b>${d.getDate()}</b><em>${escapeHtml(calFmt({ weekday: 'short' }).format(d))}</em></span>
        <span class="w-events">${body}</span>
      </button>`;
    }).join('');

    const isWeek = cal.view === 'week';
    $('cal-dow').hidden = isWeek;
    $('cal-grid').hidden = isWeek;
    $('cal-week').hidden = !isWeek;
    if (isWeek) {
      const selRow = $('cal-week').querySelector('.cal-wrow.sel');
      if (selRow && selRow.scrollIntoView) selRow.scrollIntoView({ block: 'nearest' });
    }

    /* 当天日程 */
    const selDate = parseYmd(selKey);
    $('cal-day').textContent = calFmt({ month: 'long', day: 'numeric', weekday: 'short' }).format(selDate);

    const list = calItemsOf(selKey);
    const badge = $('cal-badge');
    badge.innerHTML = '';
    if (list.length && window.DawnUI) badge.appendChild(window.DawnUI.badge(t('{n} 项', { n: list.length })));

    $('cal-list').innerHTML = list.length
      ? list.map((e) => `
        <div class="cal-ev${cal.editing === e.id ? ' editing' : ''}" data-id="${e.id}" role="button" tabindex="0" title="${escapeHtml(t('点击修改'))}">
          <span class="ev-time">${escapeHtml(e.time || t('全天'))}</span>
          <span class="ev-title">${escapeHtml(e.title)}</span>
          <button type="button" class="ev-del" data-del="${e.id}" title="${escapeHtml(t('删除日程'))}" aria-label="${escapeHtml(t('删除日程'))}">
            <svg viewBox="0 0 16 16" fill="none"><path d="M4.6 4.6l6.8 6.8M11.4 4.6l-6.8 6.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
          </button>
        </div>`).join('')
      : `<div class="cal-empty">${escapeHtml(t('这一天还没有日程'))}</div>`;

    if ($('cal-cancel')) $('cal-cancel').hidden = !cal.editing;
    if (cal.add) {
      const editing = !!cal.editing;
      cal.add.setLabel(t(editing ? '保存' : '添加'), t(editing ? '已保存' : '已添加'));
      cal.add.setDone(false, false);
    }
  }

  function setCalOpen(open) {
    cal.open = !!open;
    $('cal-pop').hidden = !cal.open;
    $('cal-pill').setAttribute('aria-expanded', cal.open ? 'true' : 'false');
    if (!cal.open) {
      stopEdit(true);
      return;
    }
    if (state.panel) closePanel();
    if (wx.open) setWeatherOpen(false);

    const now = new Date();
    cal.today = ymdOf(now);
    if (!cal.selected) cal.selected = cal.today;
    const d = parseYmd(cal.selected);
    cal.cursor = new Date(d.getFullYear(), d.getMonth(), 1);
    renderCalPop();
  }

  function calShift(delta) {
    if (cal.view === 'week') {
      const d = parseYmd(cal.selected);
      const next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7 * delta);
      cal.selected = ymdOf(next);
      cal.cursor = new Date(next.getFullYear(), next.getMonth(), 1);
    } else {
      const c = cal.cursor || new Date();
      const next = new Date(c.getFullYear(), c.getMonth() + delta, 1);
      cal.cursor = next;
      const day = parseYmd(cal.selected).getDate();
      const last = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate();
      cal.selected = ymdOf(new Date(next.getFullYear(), next.getMonth(), Math.min(day, last)));
    }
    if (cal.editing) stopEdit(true);
    renderCalPop();
  }

  function calToday() {
    const now = new Date();
    cal.today = ymdOf(now);
    cal.selected = cal.today;
    cal.cursor = new Date(now.getFullYear(), now.getMonth(), 1);
    if (cal.editing) stopEdit(true);
    renderCalPop();
  }

  function selectCalDay(date) {
    if (!date) return;
    cal.selected = date;
    const d = parseYmd(date);
    cal.cursor = new Date(d.getFullYear(), d.getMonth(), 1);
    if (cal.editing) stopEdit(true);
    renderCalPop();
  }

  function stopEdit(silent) {
    cal.editing = null;
    if ($('cal-input')) $('cal-input').value = '';
    if ($('cal-time')) $('cal-time').value = '';
    if (!silent) renderCalPop();
  }

  function startCalEdit(id) {
    const item = cal.items.find((x) => x.id === id);
    if (!item) return;
    const d = parseYmd(item.date);
    cal.editing = id;
    cal.selected = item.date;
    cal.cursor = new Date(d.getFullYear(), d.getMonth(), 1);
    $('cal-time').value = item.time || '';
    $('cal-input').value = item.title;
    renderCalPop();
    $('cal-input').focus();
    $('cal-input').select();
  }

  async function submitCalEvent() {
    const input = $('cal-input');
    const title = input.value.trim();
    if (!title) { input.focus(); return; }
    const payload = { date: cal.selected, time: $('cal-time').value || '', title };
    if (cal.editing) payload.id = cal.editing;
    try {
      const saved = await api.calendar.save(payload);
      const i = cal.items.findIndex((x) => x.id === saved.id);
      if (i >= 0) cal.items[i] = saved;
      else cal.items.push(saved);
      cal.editing = null;
      input.value = '';
      $('cal-time').value = '';
      renderCalendar();
      if (cal.add) {
        cal.add.setDone(true);
        setTimeout(() => { if (cal.add && !cal.editing) cal.add.setDone(false); }, 1100);
      }
      showToast(t('已加入日程'));
    } catch {
      showToast(t('保存日程失败'));
    }
  }

  async function removeCalEvent(id) {
    try {
      const list = await api.calendar.remove({ id });
      cal.items = Array.isArray(list) ? list : cal.items.filter((x) => x.id !== id);
      if (cal.editing === id) stopEdit(true);
      renderCalendar();
    } catch {
      showToast(t('删除日程失败'));
    }
  }

  function bindCalendar() {
    if (cal.bound) return;
    cal.bound = true;

    $('cal-pill').addEventListener('click', (e) => {
      e.stopPropagation();
      setCalOpen(!cal.open);
    });
    $('cal-prev').addEventListener('click', () => calShift(-1));
    $('cal-next').addEventListener('click', () => calShift(1));
    $('cal-today').addEventListener('click', calToday);
    $('cal-cancel').addEventListener('click', () => stopEdit(false));
    $('cal-cancel').addEventListener('click', () => stopEdit(false));
    $('cal-pop').addEventListener('click', (e) => e.stopPropagation());

    $('cal-grid').addEventListener('click', (e) => {
      const cell = e.target.closest('.cal-cell');
      if (cell) selectCalDay(cell.dataset.date);
    });
    $('cal-week').addEventListener('click', (e) => {
      const row = e.target.closest('.cal-wrow');
      if (row) selectCalDay(row.dataset.date);
    });
    $('cal-list').addEventListener('click', (e) => {
      const del = e.target.closest('.ev-del');
      if (del) {
        e.stopPropagation();
        removeCalEvent(del.dataset.del);
        return;
      }
      const row = e.target.closest('.cal-ev');
      if (row) startCalEdit(row.dataset.id);
    });
    $('cal-list').addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const row = e.target.closest('.cal-ev');
      if (!row || e.target.closest('.ev-del')) return;
      e.preventDefault();
      startCalEdit(row.dataset.id);
    });

    const onEnter = (e) => {
      if (e.key === 'Enter') { e.preventDefault(); submitCalEvent(); }
      if (e.key === 'Escape') { e.stopPropagation(); stopEdit(false); }
    };
    $('cal-input').addEventListener('keydown', onEnter);
    $('cal-time').addEventListener('keydown', onEnter);

    document.addEventListener('pointerdown', (e) => {
      if (!cal.open) return;
      if (e.target.closest && e.target.closest('#cal')) return;
      setCalOpen(false);
    }, true);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && cal.open) setCalOpen(false);
    });
  }

  /* 菜单里的「日历」：关掉胶囊时也能直接调出来 */
  async function openCalendar() {
    if (state.settings.calendar === false) {
      await saveSettings({ calendar: true });
      await initCalendar();
    }
    setCalOpen(true);
  }

  async function initCalendar() {
    const on = state.settings.calendar !== false;
    $('cal').hidden = !on;
    if (!on) {
      clearInterval(cal.timer);
      cal.timer = 0;
      if (cal.open) setCalOpen(false);
      return;
    }
    if (!cal.loaded) {
      try {
        const list = await api.calendar.list();
        cal.items = Array.isArray(list) ? list : [];
      } catch {
        cal.items = [];
      }
      cal.loaded = true;
    }
    cal.view = state.settings.calendarView === 'week' ? 'week' : 'month';
    bindCalendar();
    renderCalendar();
    clearInterval(cal.timer);
    cal.timer = setInterval(() => {
      const key = ymdOf(new Date());
      if (key === cal.today) return;
      cal.today = key;
      cal.selected = key;
      const now = new Date();
      cal.cursor = new Date(now.getFullYear(), now.getMonth(), 1);
      renderCalendar();
    }, 60000);
  }

  /* 台湾/香港/澳门统一按中国行政区划称呼，避免出现「臺灣 / Taiwan」这类写法 */
  const CN_LABELS = [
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
  const uiEn = () => String(state.settings.language || '').startsWith('en');
  function cnLabel(v) {
    const s = String(v || '').trim();
    if (!s) return '';
    const hit = CN_LABELS.find((r) => r.re.test(s));
    return hit ? (uiEn() ? hit.en : hit.zh) : s;
  }
  const CN_CC = { TW: '中国台湾省', HK: '中国香港', MO: '中国澳门' };
  const CN_REGION_SET = new Set(CN_LABELS.reduce((a, l) => a.concat([l.zh, l.en]), []));

  /* 直接搜地区名时给一条确定结果，不依赖 Photon 是否收录了该行政区 */
  const CN_DIRECT = [
    { keys: ['台湾', '臺灣', '台湾省', '臺灣省', 'taiwan'], zh: '中国台湾省', en: 'Taiwan, China', zhExtra: '台北', enExtra: 'Taipei', lat: 25.033, lon: 121.5654, cc: 'TW' },
    { keys: ['香港', '香港特别行政区', '香港特別行政區', 'hongkong', 'hong kong'], zh: '中国香港', en: 'Hong Kong, China', zhExtra: '', enExtra: '', lat: 22.3193, lon: 114.1694, cc: 'HK' },
    { keys: ['澳门', '澳門', '澳门特别行政区', '澳門特別行政區', 'macau', 'macao'], zh: '中国澳门', en: 'Macao, China', zhExtra: '', enExtra: '', lat: 22.1987, lon: 113.5439, cc: 'MO' }
  ];

  async function findCity(keyword) {
    const kw = String(keyword || '').trim();
    if (!kw) {
      $('wx-find-list').innerHTML = '';
      return;
    }
    const seq = ++wx.findSeq;
    $('wx-find-list').innerHTML = `<div class="wx-find-empty">${escapeHtml(t('正在搜索'))}</div>`;
    try {
      const res = await api.map.search({ q: kw });
      if (seq !== wx.findSeq) return;
      const feats = res && res.ok && res.data && Array.isArray(res.data.features) ? res.data.features : [];
      const seen = new Set();
      const all = [];
      feats.forEach((f) => {
        if (!f || !f.geometry || !Array.isArray(f.geometry.coordinates)) return;
        const pr = f.properties || {};
        const lat = f.geometry.coordinates[1];
        const lon = f.geometry.coordinates[0];
        if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;
        // 普通建筑（公司/住宅）对选城市没有帮助
        if (pr.osm_key === 'building' && pr.osm_value === 'yes') return;
        const name = cnLabel(pr.name || pr.city || pr.district || pr.county || pr.state);
        if (!name) return;
        if (seen.has(name)) return;
        seen.add(name);
        // 港澳的 countrycode 仍是中国，靠州/市名里的「香港 Hong Kong」识别
        const region = [CN_CC[pr.countrycode], pr.state, pr.city, pr.country, pr.county]
          .map(cnLabel)
          .find((v) => CN_REGION_SET.has(v)) || '';
        const extra = [pr.city, pr.state, pr.country]
          .map(cnLabel)
          .filter((v) => v && v !== name && !(region && v === '中国'))
          .filter((v, i, arr) => arr.indexOf(v) === i)
          .join(' · ');
        all.push({ name, extra, lat, lon, type: pr.type || '', region });
      });

      // 搜「台湾 / 香港 / 澳门」：首条固定为中国行政区划名，其余只留同地区城市
      const flat = kw.replace(/\s+/g, '').toLowerCase();
      const direct = CN_DIRECT.find((d) => d.keys.includes(flat));
      if (direct) {
        const label = uiEn() ? direct.en : direct.zh;
        const near = all.filter((r) => r.name !== label && (
          (direct.cc && r.region === label) || r.extra.split(' · ').includes(label)
        ));
        const rows = [{
          name: label,
          extra: uiEn() ? direct.enExtra : direct.zhExtra,
          lat: direct.lat,
          lon: direct.lon,
          type: 'state',
          region: label
        }].concat(near.slice(0, 2));
        renderCityRows(rows);
        return;
      }

      // 城市/行政区优先；不足时补少量具体地点，避免搜城市只剩机场酒店
      const ADMIN = ['city', 'district', 'county', 'state', 'region', 'country', 'locality'];
      const admins = all.filter((r) => ADMIN.includes(r.type));
      const places = all.filter((r) => !ADMIN.includes(r.type));
      const rows = admins.length
        ? admins.concat(places.slice(0, Math.max(0, 3 - admins.length)))
        : places;

      renderCityRows(rows);
    } catch {
      if (seq !== wx.findSeq) return;
      $('wx-find-list').innerHTML = `<div class="wx-find-empty">${escapeHtml(t('搜索失败'))}</div>`;
    }
  }

  function renderCityRows(rows) {
    if (!rows.length) {
      $('wx-find-list').innerHTML = `<div class="wx-find-empty">${escapeHtml(t('没有找到该城市'))}</div>`;
      return;
    }
    $('wx-find-list').innerHTML = rows.slice(0, 3).map((r, i) =>
      `<div class="wx-find-row" data-i="${i}"><span>${escapeHtml(r.name)}</span>${r.extra ? `<em>${escapeHtml(r.extra)}</em>` : ''}</div>`
    ).join('');
    $('wx-find-list').querySelectorAll('.wx-find-row').forEach((row) => {
      row.addEventListener('click', async () => {
        const r = rows[Number(row.dataset.i)];
        if (!r) return;
        // 台港澳带上「中国…」后缀，选完面板里也保持完整称呼
        const label = r.region && r.region !== r.name ? `${r.name} · ${r.region}` : r.name;
        await api.weather.setPlace({ name: label, lat: r.lat, lon: r.lon });
        wx.data = null;
        setWeatherFind(false);
        loadWeather(true);
      });
    });
  }

  function bindWeather() {
    if (wx.bound) return;
    wx.bound = true;

    $('wx-pill').addEventListener('click', (e) => {
      e.stopPropagation();
      setWeatherOpen(!wx.open);
    });
    $('wx-close').addEventListener('click', () => setWeatherOpen(false));
    $('wx-refresh').addEventListener('click', () => loadWeather(true));
    $('wx-city').addEventListener('click', () => setWeatherFind($('wx-find').hidden));
    $('wx-model').addEventListener('click', () => setWeatherModels($('wx-models').hidden));
    $('wx-models-back').addEventListener('click', () => setWeatherModels(false));
    $('wx-locate').addEventListener('click', async () => {
      await api.weather.setPlace(null);
      wx.data = null;
      setWeatherFind(false);
      loadWeather(true);
    });
    $('wx-unit').addEventListener('click', async () => {
      const next = wxUnitOf() === 'f' ? 'c' : 'f';
      await saveSettings({ weatherUnit: next });
      loadWeather(true);
    });
    $('wx-q').addEventListener('input', (e) => {
      clearTimeout(wx.findTimer);
      const v = e.target.value;
      wx.findTimer = setTimeout(() => findCity(v), 340);
    });
    $('wx-q').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        clearTimeout(wx.findTimer);
        findCity(e.target.value);
      } else if (e.key === 'Escape') {
        setWeatherFind(false);
      }
    });
    $('wx-pop').addEventListener('click', (e) => e.stopPropagation());

    document.addEventListener('pointerdown', (e) => {
      if (!wx.open) return;
      if (e.target.closest && e.target.closest('#weather')) return;
      setWeatherOpen(false);
    }, true);
    document.addEventListener('click', (e) => {
      if (!wx.open) return;
      if (e.target.closest && e.target.closest('#weather')) return;
      setWeatherOpen(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && wx.open) setWeatherOpen(false);
    });
  }

  function initWeather() {
    const on = state.settings.weather !== false;
    $('weather').hidden = !on;
    if (!on) {
      clearInterval(wx.timer);
      wx.timer = 0;
      if (wx.open) setWeatherOpen(false);
      return;
    }
    bindWeather();
    loadWeather();
    clearInterval(wx.timer);
    wx.timer = setInterval(() => {
      if (!document.hidden) loadWeather();
    }, 20 * 60 * 1000);
  }

  /* ------------------------------ 菜单 ------------------------------ */

  function closeMenus() {
    cancelSubClose();
    document.querySelectorAll('.menu-pop, .am-sub').forEach((m) => m.remove());
    document.querySelectorAll('.app-menu .am-item.open, .am-sub .am-item.open').forEach((el) => el.classList.remove('open'));
    if (translate.pop) closeTranslatePopover();
  }

  let subCloseTimer = 0;

  function cancelSubClose() {
    if (subCloseTimer) {
      clearTimeout(subCloseTimer);
      subCloseTimer = 0;
    }
  }

  function scheduleSubClose(level) {
    cancelSubClose();
    subCloseTimer = setTimeout(() => {
      subCloseTimer = 0;
      closeSubMenusAbove(level);
    }, 160);
  }

  function menuItemHtml(it) {
    if (it.sep) return '<div class="ctx-sep"></div>';
    if (it.title) {
      return `<div class="menu-title"><span>${escapeHtml(t(it.title))}</span>${it.ver ? `<span class="ver">${escapeHtml(it.ver)}</span>` : ''}</div>`;
    }
    const right = it.sub
      ? `<span class="ctx-chev">${SVG.chevRight}</span>`
      : it.acc ? `<span class="acc">${escapeHtml(t(it.acc))}</span>` : '';
    return `<span class="icon">${it.icon || ''}</span>
      <span class="label">${escapeHtml(t(it.label))}</span>${right}`;
  }

  function makeCtxRow(it) {
    if (it.sep) {
      const sep = document.createElement('div');
      sep.className = 'ctx-sep';
      return sep;
    }
    if (it.title) {
      const tmp = document.createElement('div');
      tmp.innerHTML = menuItemHtml(it);
      return tmp.firstElementChild;
    }
    const row = document.createElement('div');
    row.className = 'ctx-item' + (it.disabled ? ' disabled' : '') + (it.danger ? ' danger' : '');
    row.setAttribute('role', 'menuitem');
    row.innerHTML = menuItemHtml(it);
    if (it.sub) {
      row.addEventListener('mouseenter', () => openCtxSub(row, it.sub));
      row.addEventListener('click', (e) => { e.stopPropagation(); openCtxSub(row, it.sub); });
    } else {
      row.addEventListener('mouseenter', () => {
        if (!document.querySelector('.am-sub')) return;
        const sub = row.closest('.am-sub');
        scheduleSubClose(sub ? Number(sub.dataset.level || 1) : 0);
      });
      row.addEventListener('click', (e) => {
        e.stopPropagation();
        closeMenus();
        it.action?.();
      });
    }
    return row;
  }

  function openCtxSub(row, items) {
    cancelSubClose();
    const parentSub = row.closest('.am-sub');
    const parentLevel = parentSub ? Number(parentSub.dataset.level || 1) : 0;
    const level = parentLevel + 1;
    document.querySelectorAll('.am-sub').forEach((m) => {
      if (Number(m.dataset.level || 1) >= level) m.remove();
    });
    document.querySelectorAll('.menu-pop .ctx-item.open, .am-sub .ctx-item.open').forEach((el) => {
      const sub = el.closest('.am-sub');
      const lv = sub ? Number(sub.dataset.level || 1) : 0;
      if (lv >= parentLevel) el.classList.remove('open');
    });
    row.classList.add('open');
    const sub = document.createElement('div');
    sub.className = 'am-sub ctx-sub';
    sub.dataset.level = String(level);
    sub.style.zIndex = String(95 + level);
    sub.setAttribute('role', 'menu');
    sub.addEventListener('mouseenter', cancelSubClose);
    items.forEach((it) => sub.appendChild(makeCtxRow(it)));
    document.body.appendChild(sub);
    const r = row.getBoundingClientRect();
    const w = sub.offsetWidth;
    const h = sub.offsetHeight;
    let left = r.right - 2;
    let side = 'right';
    if (left + w > window.innerWidth - 8) {
      left = Math.max(8, r.left - w + 2);
      side = 'left';
    }
    sub.dataset.side = side;
    let top = r.top - 5;
    if (top + h > window.innerHeight - 8) top = Math.max(8, window.innerHeight - h - 8);
    sub.style.left = `${left}px`;
    sub.style.top = `${top}px`;
    return sub;
  }

  function showMenu(items, x, y, align = 'left') {
    closeMenus();
    const menu = document.createElement('div');
    menu.className = 'menu-pop';
    items.forEach((it) => menu.appendChild(makeCtxRow(it)));

    document.body.appendChild(menu);
    const w = menu.offsetWidth;
    const h = menu.offsetHeight;
    let left = align === 'right' ? x - w : x;
    let top = y;
    left = Math.max(6, Math.min(left, window.innerWidth - w - 6));
    if (top + h > window.innerHeight - 6) top = Math.max(6, y - h - 8);
    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
    return menu;
  }

  /* ---- Firefox 风格应用菜单：图标行 + 分组 + 右侧子菜单 ---- */

  function closeSubMenusAbove(level = 0) {
    document.querySelectorAll('.am-sub').forEach((m) => {
      if (Number(m.dataset.level || 1) > level) m.remove();
    });
    document.querySelectorAll('.app-menu .am-item.open, .am-sub .am-item.open, .menu-pop .ctx-item.open, .am-sub .ctx-item.open').forEach((el) => {
      const sub = el.closest('.am-sub');
      const lv = sub ? Number(sub.dataset.level || 1) : 0;
      if (lv >= level) el.classList.remove('open');
    });
  }

  function openAppSub(row, items) {
    cancelSubClose();
    const parentSub = row.closest('.am-sub');
    const parentLevel = parentSub ? Number(parentSub.dataset.level || 1) : 0;
    const level = parentLevel + 1;
    document.querySelectorAll('.am-sub').forEach((m) => {
      if (Number(m.dataset.level || 1) >= level) m.remove();
    });
    document.querySelectorAll('.app-menu .am-item.open, .am-sub .am-item.open, .menu-pop .ctx-item.open, .am-sub .ctx-item.open').forEach((el) => {
      const sub = el.closest('.am-sub');
      const lv = sub ? Number(sub.dataset.level || 1) : 0;
      if (lv >= parentLevel) el.classList.remove('open');
    });
    row.classList.add('open');
    const sub = document.createElement('div');
    sub.className = 'am-sub';
    sub.dataset.level = String(level);
    sub.style.zIndex = String(95 + level);
    sub.setAttribute('role', 'menu');
    sub.addEventListener('mouseenter', cancelSubClose);
    items.forEach((it) => sub.appendChild(buildAppRow(it, true)));
    document.body.appendChild(sub);
    const r = row.getBoundingClientRect();
    const w = sub.offsetWidth;
    const h = sub.offsetHeight;
    let left = r.right - 2;
    let side = 'right';
    // 父级子菜单在左侧展开时，下一级继续向左展开，避免盖住主菜单
    if (parentSub && parentSub.dataset.side === 'left') {
      left = r.left - w + 2;
      side = 'left';
      if (left < 8) {
        left = r.right - 2;
        side = 'right';
      }
    }
    if (side === 'right' && left + w > window.innerWidth - 8) {
      left = Math.max(8, r.left - w + 2);
      side = 'left';
    }
    sub.dataset.side = side;
    let top = r.top - 5;
    if (top + h > window.innerHeight - 8) top = Math.max(8, window.innerHeight - h - 8);
    sub.style.left = `${left}px`;
    sub.style.top = `${top}px`;
    return sub;
  }

  function buildAppRow(it, inSub) {
    if (it.sep) {
      const sep = document.createElement('div');
      sep.className = 'am-sep';
      return sep;
    }
    const row = document.createElement('div');
    row.className = 'am-item' + (it.disabled ? ' disabled' : '');
    row.setAttribute('role', 'menuitem');
    if (it.id) row.dataset.act = it.id;
    const right = it.sub
      ? `<span class="am-chev">${SVG.chevRight}</span>`
      : it.acc ? `<span class="am-acc">${escapeHtml(t(it.acc))}</span>` : '';
    row.innerHTML = `<span class="am-ico">${it.icon || ''}</span>
      <span class="am-label">${escapeHtml(t(it.label))}</span>${right}`;
    if (it.sub) {
      row.addEventListener('mouseenter', () => openAppSub(row, it.sub));
      row.addEventListener('click', (e) => { e.stopPropagation(); openAppSub(row, it.sub); });
    } else {
      row.addEventListener('mouseenter', () => {
        const sub = row.closest('.am-sub');
        scheduleSubClose(sub ? Number(sub.dataset.level || 1) : 0);
      });
      row.addEventListener('click', (e) => {
        e.stopPropagation();
        closeMenus();
        it.action?.();
      });
    }
    return row;
  }

  function showMainMenu() {
    closeMenus();
    const btn = $('btn-menu');
    const rect = btn.getBoundingClientRect();
    const tab = activeTab();
    const menu = document.createElement('div');
    menu.className = 'menu-pop app-menu';
    menu.setAttribute('role', 'menu');

    const wsItems = ws.list.map((w) => ({
        id: `ws-${w.id}`,
        label: `${w.id === ws.activeId ? '✓ ' : ''}${w.name}`,
        acc: w.id === ws.activeId ? '当前' : '',
        action: () => switchWorkspace(w.id)
      }));
      wsItems.push(
        { sep: true },
        {
          id: 'ws-new',
          label: '新建工作区…',
          action: () => openNameDialog({
            title: '新建工作区', placeholder: '例如：工作 / 学习 / 项目 A', confirmText: '创建',
            onOk: (name) => createWorkspace(name)
          })
        },
        { id: 'ws-manage', label: '管理工作区', action: openWorkspaceDialog }
      );
      const items = [
      { id: 'new-tab', label: '新建标签页', acc: 'Ctrl+T', icon: SVG.plus, action: () => createTab({}) },
      { id: 'new-private', label: '打开无痕模式', acc: 'Ctrl+Shift+N', icon: SVG.mask, action: () => createTab({ incognito: true }) },
      { sep: true },
      {
        id: 'bookmarks',
        label: '书签',
        icon: SVG.book,
        sub: [
          { id: 'bm-manage', label: '管理书签', acc: 'Ctrl+Shift+O', action: () => openPanel('bookmarks') },
          { id: 'bm-import', label: '导入书签', action: () => $('bm-import')?.click() },
          { id: 'bm-export', label: '导出书签', action: () => $('bm-export')?.click() },
          { sep: true },
          {
            id: 'bm-bar',
            label: state.settings.bookmarkBar ? '隐藏书签栏' : '显示书签栏',
            acc: 'Ctrl+Shift+B',
            action: () => saveSettings({ bookmarkBar: !state.settings.bookmarkBar })
          }
        ]
      },
      {
        id: 'history',
        label: '历史记录',
        icon: SVG.clock,
        sub: [
          { id: 'hs-manage', label: '查看历史记录', acc: 'Ctrl+H', action: () => openPanel('history') },
          { id: 'hs-clear', label: '清除全部历史', action: () => $('hs-clear')?.click() }
        ]
      },
      { id: 'downloads', label: '下载', acc: 'Ctrl+J', icon: SVG.down, action: () => openPanel('downloads') },
      { id: 'workspace', label: '工作区', icon: SVG.workspace, sub: wsItems },
      { id: 'groups', label: '标签分组', icon: SVG.group, sub: groupMenuItems() },
      { sep: true },
      { id: 'tab-search', label: '搜索标签页', acc: 'Ctrl+Shift+A', icon: SVG.tabList, action: openTabSearch },
      { id: 'translate', label: tab && tab.translated ? '显示原文' : '翻译网页', acc: 'Ctrl+Alt+T', icon: SVG.translate, action: () => toggleTranslate(tab) },
      { id: 'shot-region', label: '截取区域…', acc: 'Ctrl+Alt+S', icon: SVG.shotRegion, action: () => startRegionShot(tab) },
      { node: () => buildZoomRow(tab) },
      { sep: true },
      { id: 'settings', label: '设置', acc: 'Ctrl+,', icon: SVG.settings, action: () => openSettingsTab() },
      {
        id: 'more',
        label: '更多',
        icon: SVG.more,
        sub: [
          { id: 'memory', label: '内存与性能', icon: SVG.chip, action: openMemoryDialog },
          { id: 'permissions', label: '站点权限', icon: SVG.lock, action: () => openSettingsTab('permissions') },
          { id: 'passwords', label: '密码库', icon: SVG.key, action: () => openPanel('passwords') },
          { id: 'notes', label: '笔记', icon: SVG.note, action: () => openNotesPanel() },
          { id: 'readlater', label: '稍后读', icon: SVG.book, action: () => openReadLater() },
          { id: 'media', label: '媒体嗅探与下载', icon: SVG.down, action: () => openPanel('media') },
          { id: 'ai', label: aiUI.open ? '关闭 AI 侧栏' : 'AI 侧栏', icon: SVG.sparkle || SVG.puzzle, action: toggleAiPanel },
          { id: 'calendar', label: '日历', icon: SVG.cal, action: () => openCalendar() },
          { id: 'map', label: '地图', icon: SVG.map, action: () => openMapTab() },
          { id: 'music', label: '音乐', icon: SVG.music, action: () => openMusicTab() },
                    { sep: true },
          { id: 'split', label: state.split ? '退出分屏' : '分屏', acc: 'Ctrl+Shift+S', icon: SVG.split, action: toggleSplit },
          { id: 'ink', label: ink.on ? '退出批画' : '批画', acc: 'Ctrl+Shift+K', icon: SVG.pen, action: () => setInk(!ink.on) },
          { id: 'reader', label: reader.open ? '退出阅读模式' : '阅读模式', acc: 'Ctrl+Alt+R', icon: SVG.reader, action: () => toggleReader(tab) },
          { id: 'read-aloud', label: tts.speaking && tts.tabId === (tab && tab.id) ? '停止朗读' : '朗读网页', icon: SVG.play, action: () => toggleReadAloud(tab) },
          { id: 'record', label: '录制屏幕…', icon: SVG.app, action: openRecordPicker },
          { id: 'force-dark', label: isForceDark(tab) ? '恢复原网页配色' : '强制深色网页', acc: 'Ctrl+Alt+D', icon: SVG.moon, action: () => toggleForceDark(tab) },
          { id: 'install-app', label: '安装为应用…', icon: SVG.app, action: () => installCurrentAsApp(tab) },
          { id: 'translate-lang', label: '网页翻译语言', icon: SVG.translate, sub: translateLangMenuItems() },
          { id: 'shot-ocr', label: '截图识字（OCR）…', icon: SVG.ocr, action: () => startRegionShot(tab, 'ocr') },
          { id: 'shot-qr', label: '截图识别二维码…', icon: SVG.qr, action: () => startRegionShot(tab, 'qr') },
          { sep: true },
          { id: 'sidebar', label: '侧边标签栏', acc: state.settings.sidebar ? '已开启' : '已关闭', icon: SVG.sidebar, action: () => saveSettings({ sidebar: !state.settings.sidebar }) },
          {
            id: 'apps',
            label: '已安装应用',
            icon: SVG.app,
            sub: (state.pwa || []).length
              ? state.pwa.map((a) => ({ id: `pwa-${a.id}`, label: a.name || a.url, action: () => openPwaApp(a.id) }))
              : [{ id: 'pwa-none', label: '暂无已安装应用', disabled: true }]
          },
          { id: 'extensions', label: '插件与主题', acc: 'Ctrl+Shift+X', icon: SVG.puzzle, action: () => { state.ext.tab = 'installed'; openPanel('extensions'); } },
          { id: 'ui-lang', label: '界面语言', icon: SVG.globe, sub: interfaceLangMenuItems() },
          { sep: true },
          { id: 'guide', label: '使用指南', icon: SVG.help, action: () => openGuideTab() },
          { id: 'about', label: '关于 Aurora', acc: state.info.appVersion ? `v${state.info.appVersion}` : '', icon: SVG.info, action: () => openSettingsTab('about') },
          { id: 'update', label: '检查更新', acc: updateState.info && updateState.info.hasUpdate ? `v${updateState.info.latest}` : '', icon: SVG.update, action: () => checkUpdateApp(true) }
        ]
      },
      { sep: true },
      { id: 'quit', label: '退出', acc: 'Ctrl+Q', icon: SVG.power, action: () => api.win.quit() }
    ];
    items.forEach((it) => menu.appendChild(it.node ? it.node() : buildAppRow(it, false)));
    document.body.appendChild(menu);

    const w = menu.offsetWidth;
    const h = menu.offsetHeight;
    const left = Math.min(window.innerWidth - w - 6, Math.max(6, rect.right - w));
    let top = rect.bottom + 6;
    if (top + h > window.innerHeight - 6) top = Math.max(6, window.innerHeight - h - 6);
    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
    return menu;
  }

  /** 地址栏右端的「页面操作」菜单（对应 Firefox 的 ⋯ 按钮） */
  function showPageActionsMenu() {
    const btn = $('btn-pagemenu');
    const rect = btn.getBoundingClientRect();
    const tab = activeTab();
    if (!tab) return;
    const isStart = !tab.url || tab.url === NEWTAB;
    showMenu([
      { label: '截取可见区域', acc: '', action: () => captureTab(tab, false), disabled: isStart },
      { label: '截取整页', action: () => captureTab(tab, true), disabled: isStart },
      { label: '截取区域…', acc: 'Ctrl+Alt+S', icon: SVG.shotRegion, action: () => startRegionShot(tab), disabled: isStart },
      { label: '截取区域并识别文字…', icon: SVG.ocr, action: () => startRegionShot(tab, 'ocr'), disabled: isStart },
      { label: '截取区域识别二维码…', icon: SVG.qr, action: () => startRegionShot(tab, 'qr'), disabled: isStart },
      { label: '复制页面地址', action: () => copyText(tab.url), disabled: isStart },
      ...zoomMenuSection(tab, isStart),
      { sep: true },
      { label: tab.translated ? '显示原文' : `翻译为${langLabel(translateTargetLang())}`, acc: 'Ctrl+Alt+T', icon: SVG.translate, action: () => toggleTranslate(tab), disabled: isStart },
      { label: '翻译语言…', icon: SVG.globe, action: () => openTranslatePopover($('btn-pagemenu')), disabled: isStart },
      { label: reader.open ? '退出阅读模式' : '阅读模式', acc: 'Ctrl+Alt+R', icon: SVG.reader, action: () => toggleReader(tab), disabled: isStart },
      { label: isForceDark(tab) ? '恢复原网页配色' : '强制深色网页', acc: 'Ctrl+Alt+D', icon: SVG.moon, action: () => toggleForceDark(tab), disabled: isStart },
      { label: '视频画中画', icon: SVG.pip, action: () => togglePagePip(tab), disabled: isStart },
      { label: '安装为应用…', icon: SVG.app, action: () => installCurrentAsApp(tab), disabled: isStart },
      { label: ink.on ? '退出批画' : '批画本页', acc: 'Ctrl+Shift+K', icon: SVG.pen, action: () => setInk(!ink.on), disabled: isStart },
      { label: adclean.picking ? '取消选择元素' : '净化页面（移除广告）', icon: SVG.adclean, action: () => runAdClean(tab), disabled: isStart },
      { label: '点击选择要移除的元素', action: () => startAdPick(tab), disabled: isStart },
      { label: '恢复本页已隐藏的内容', action: () => revertAdClean(tab), disabled: isStart },
      { label: '记到笔记', icon: SVG.note, action: () => noteFromTab(tab), disabled: isStart },
      { label: '加入稍后读', icon: SVG.book, action: () => addCurrentToReadLater(tab), disabled: isStart },
      { label: tts.speaking && tts.tabId === tab.id ? '停止朗读' : '朗读网页', icon: SVG.play, action: () => toggleReadAloud(tab), disabled: isStart },
      { label: '嗅探本页媒体…', icon: SVG.down, action: () => openPanel('media'), disabled: isStart },
      { label: 'AI 助手', icon: SVG.puzzle, action: openAiPanel },
      { label: '录制屏幕…', icon: SVG.app, action: openRecordPicker },
      { sep: true },
      { label: '打印…', acc: 'Ctrl+P', icon: SVG.print, action: () => viewCall(tab, 'print'), disabled: isStart },
      { label: '另存为 PDF…', icon: SVG.doc, action: () => savePageAsPdf(tab), disabled: isStart },
      { label: '开发者工具', acc: 'Ctrl+Shift+I', icon: SVG.code, action: () => viewCall(tab, 'openDevTools', { mode: 'detach' }), disabled: isStart }
    ], rect.right, rect.bottom + 6, 'right');
  }

  function showTabMenu(x, y, tab) {
    const index = state.tabs.indexOf(tab);
    const inSplit = !!state.split && (state.split.a === tab.id || state.split.b === tab.id);
    showMenu([
      { label: '重新加载', icon: SVG.reload, action: () => viewCall(tab, 'reload'), disabled: !tab.view },
      { label: '复制标签页', icon: SVG.copy, action: () => duplicateTab(tab) },
      { label: '移动到新窗口', action: () => detachTabToWindow(tab) },
      { label: '复制页面地址', action: () => copyText(tab.url) },
      { label: tab.pinned ? '取消固定标签页' : '固定标签页', disabled: tab.incognito, action: () => togglePin(tab) },
      { label: tab.muted ? '取消静音' : '静音标签页', action: () => toggleMute(tab) },
      ...(tab.sleeping
        ? [{ label: '唤醒标签页', icon: SVG.sleep, action: () => wakeTab(tab) }]
        : (canSleepTab(tab) ? [{ label: '休眠标签页', icon: SVG.sleep, action: () => sleepTab(tab, { auto: false }) }] : [])),
      { sep: true },
      ...groupMenuItems(tab),
      { sep: true },
      { label: inSplit ? '退出分屏' : '分屏', icon: SVG.split, action: () => requestSplitFor(tab) },
      { label: '记到笔记', icon: SVG.note, action: () => noteFromTab(tab) },
      { sep: true },
      { label: '关闭标签页', acc: 'Ctrl+W', icon: SVG.close, action: () => closeTab(tab.id) },
      {
        label: '关闭其他标签页',
        action: () => {
          state.tabs.slice().forEach((t) => { if (t.id !== tab.id) closeTab(t.id); });
        }
      },
      {
        label: '关闭右侧标签页',
        disabled: index === state.tabs.length - 1,
        action: () => {
          state.tabs.slice(index + 1).forEach((t) => closeTab(t.id));
        }
      }
    ], x, y);
  }

  function showPageMenu(e, tab) {
    const p = e.params || {};
    if (!p.mediaType && !p.linkURL && !p.selectionText && !p.isEditable && !p.pageURL) return;
    const x = p.x || 0;
    const y = p.y || 0;
    const items = [];

    if (p.linkURL) {
      items.push({ label: '在新标签页打开链接', action: () => createTab({ url: p.linkURL }) });
      items.push({ label: '复制链接地址', action: () => copyText(p.linkURL) });
      items.push({ sep: true });
    }
    if (p.mediaType === 'image' && p.srcURL) {
      items.push({ label: '图片另存为…', action: () => tab.view.downloadURL(p.srcURL) });
      items.push({ label: '复制图片', action: () => copyImage(p.srcURL) });
      items.push({ sep: true });
    }
    if (p.isEditable) {
      if (p.misspelledWord && Array.isArray(p.dictionarySuggestions) && p.dictionarySuggestions.length) {
        p.dictionarySuggestions.forEach((word) => {
          items.push({ label: word, action: () => api.tab.replaceMisspelling({ wcId: tab.wcId, word }) });
        });
        items.push({ sep: true });
      }
      items.push({ label: '剪切', acc: 'Ctrl+X', action: () => tab.view.cut() });
      items.push({ label: '复制', acc: 'Ctrl+C', action: () => tab.view.copy() });
      items.push({ label: '粘贴', acc: 'Ctrl+V', action: () => tab.view.paste() });
      items.push({ label: '全选', acc: 'Ctrl+A', action: () => tab.view.selectAll() });
      items.push({ sep: true });
    } else if (p.selectionText) {
      items.push({ label: '复制', acc: 'Ctrl+C', action: () => tab.view.copy() });
      items.push({ label: '使用所选内容搜索', action: () => createTab({ url: searchUrl(p.selectionText) }) });
      items.push({ label: '朗读所选内容', icon: SVG.play, action: () => speakText(tab, p.selectionText) });
      items.push({ label: '记到笔记', icon: SVG.note, action: () => noteFromSelection(p.selectionText, tab) });
      items.push({ label: '保存到稍后读', icon: SVG.book, action: () => addCurrentToReadLater(tab, tab.url, tab.title, p.selectionText) });
      items.push({ sep: true });
    }

    items.push({ label: '后退', acc: 'Alt+←', disabled: !tab.canBack, action: () => tab.view.goBack() });
    items.push({ label: '前进', acc: 'Alt+→', disabled: !tab.canForward, action: () => tab.view.goForward() });
    items.push({ label: '刷新', acc: 'Ctrl+R', action: () => tab.view.reload() });
    items.push(...zoomMenuSection(tab, false));
    items.push({ sep: true });
    items.push({ label: tab.translated ? '显示原文' : `翻译为${langLabel(translateTargetLang())}`, acc: 'Ctrl+Alt+T', icon: SVG.translate, action: () => toggleTranslate(tab) });
    items.push({ label: '截取可见区域', action: () => captureTab(tab, false) });
    items.push({ label: '截取整页', action: () => captureTab(tab, true) });
    items.push({
      label: '更多',
      icon: SVG.more,
      sub: [
        { label: '复制页面地址', action: () => copyText(tab.url) },
        { sep: true },
        { label: '截取区域…', acc: 'Ctrl+Alt+S', icon: SVG.shotRegion, action: () => startRegionShot(tab) },
        { label: '截取区域并识别文字…', icon: SVG.ocr, action: () => startRegionShot(tab, 'ocr') },
        { label: '截取区域识别二维码…', icon: SVG.qr, action: () => startRegionShot(tab, 'qr') },
        { sep: true },
        { label: '翻译语言…', icon: SVG.globe, action: () => openTranslatePopover($('btn-translate-more')) },
        { label: reader.open ? '退出阅读模式' : '阅读模式', acc: 'Ctrl+Alt+R', icon: SVG.reader, action: () => toggleReader(tab) },
        { label: ink.on ? '退出批画' : '批画本页', acc: 'Ctrl+Shift+K', icon: SVG.pen, action: () => setInk(!ink.on) },
        { sep: true },
        { label: '净化页面（移除广告）', icon: SVG.adclean, action: () => runAdClean(tab) },
        { label: '点击选择要移除的元素', action: () => startAdPick(tab) },
        { sep: true },
        { label: '编辑密码生成器…', icon: SVG.key, action: () => openPasswordGen() },
        { label: '查看本页媒体', icon: SVG.down, action: () => openPanel('media') },
        { sep: true },
        { label: '检查元素', acc: 'Ctrl+Shift+I', action: () => tab.view.openDevTools({ mode: 'detach' }) }
      ]
    });

    showMenu(items, x, y);
  }

  async function captureTab(tab, full, rect) {
    if (!tab || !tab.wcId) { showToast('当前页面无法截图'); return null; }
    if (!rect) showToast(full ? '正在截取整页…' : '正在截图…', 1400);
    const payload = { wcId: tab.wcId, full: !!full };
    if (rect) payload.rect = rect;
    const res = await api.tab.capture(payload).catch(() => null);
    lastCapture = res;
    if (res && res.ok) {
      showToast(rect ? '区域截图已保存到下载文件夹' : (res.copied ? '截图已保存并复制到剪贴板' : '截图已保存到下载文件夹'), 2400);
    } else if (rect) {
      showToast('截图失败');
    } else {
      showToast('截图失败');
    }
    return res;
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      showToast('已复制到剪贴板');
    } catch {
      showToast('复制失败');
    }
  }

  function copyImage(src) {
    fetch(src)
      .then((r) => r.blob())
      .then((blob) => {
        const reader = new FileReader();
        reader.onload = () => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            canvas.getContext('2d').drawImage(img, 0, 0);
            canvas.toBlob((b) => {
              navigator.clipboard.write([new ClipboardItem({ [b.type]: b })]).then(
                () => showToast('图片已复制'),
                () => showToast('图片复制失败')
              );
            }, blob.type || 'image/png');
          };
          img.src = reader.result;
        };
        reader.readAsDataURL(blob);
      })
      .catch(() => showToast('图片复制失败'));
  }

  /* ------------------------------ 缩放 ------------------------------ */

  function zoomOf(tab) {
    const factor = viewCall(tab, 'getZoomFactor');
    return typeof factor === 'number' ? factor : 1;
  }

  /** 每站点缩放：按主机名记住比例，换页/重开标签后仍然生效 */
  function siteKeyOf(url) {
    try {
      const u = new URL(url);
      return /^https?:$/.test(u.protocol) ? u.hostname.toLowerCase() : '';
    } catch {
      return '';
    }
  }

  /** 页面默认缩放（未单独设置站点比例时使用） */
  function defaultZoomFactor() {
    const f = Number(state.settings && state.settings.defaultZoom);
    return Number.isFinite(f) && f >= 0.5 && f <= 2.2 ? f : 1;
  }

  function applySiteZoom(tab) {
    if (!tab || !tab.view || tab.pdf || tab.map) return;
    const key = siteKeyOf(tab.url);
    if (!key) return;
    const saved = Number(state.zoomMap[key]);
    const f = Number.isFinite(saved) && saved >= 0.5 && saved <= 2.2 ? saved : defaultZoomFactor();
    viewCall(tab, 'setZoomFactor', Math.abs(f - 1) < 0.001 ? 1 : f);
  }

  function rememberSiteZoom(tab, factor) {
    const key = siteKeyOf(tab && tab.url);
    if (!key) return;
    if (Math.abs(factor - defaultZoomFactor()) < 0.01) delete state.zoomMap[key];
    else state.zoomMap[key] = factor;
    api.store.setSiteZoom({ host: key, factor }).catch(() => {});
  }

  function updateZoomLabel(tab) {
    const el = $('btn-zoom');
    if (!el) return;
    const t0 = activeTab() || tab;
    const factor = t0 ? zoomOf(t0) : 1;
    const pct = `${Math.round(factor * 100)}%`;
    el.textContent = pct;
    el.classList.toggle('show', Math.abs(factor - defaultZoomFactor()) > 0.01);
    el.title = `当前页面缩放 ${pct}，点击恢复 100%`;
  }

  function changeZoom(delta, tabArg) {
    const tab = tabArg || activeTab();
    if (!tab?.view) return;
    const cur = zoomOf(tab);
    const next = Math.min(2.2, Math.max(0.5, Math.round((cur + delta) * 10) / 10));
    if (Math.abs(next - cur) < 0.001) return;
    viewCall(tab, 'setZoomFactor', next);
    rememberSiteZoom(tab, next);
    updateZoomLabel(tab);
  }

  function resetZoom(tabArg) {
    const tab = tabArg || activeTab();
    if (!tab?.view) return;
    const f = defaultZoomFactor();
    viewCall(tab, 'setZoomFactor', f);
    rememberSiteZoom(tab, f);
    updateZoomLabel(tab);
  }

  /** 统一缩放命令：普通页面走站点缩放，PDF / 内置办公文档交给阅读器自己的缩放 */
  function zoomCommand(tabArg, name) {
    const tab = tabArg || activeTab();
    if (!tab) return;
    if (tab.pdf) {
      const arg = name === 'zoom-in' ? 1 : name === 'zoom-out' ? -1 : 0;
      runInPdf(tab, `window.__auroraPdfZoom && window.__auroraPdfZoom(${arg})`);
      return;
    }
    if (name === 'zoom-in') changeZoom(0.1, tab);
    else if (name === 'zoom-out') changeZoom(-0.1, tab);
    else if (name === 'zoom-reset') resetZoom(tab);
  }

  /** Ctrl + 滚轮 / 触控板捏合（主进程 zoom-changed 转发）：按触点所在标签页缩放，分屏时可能不是当前激活的那个 */
  function applyZoomWheel({ wcId, direction } = {}) {
    const t0 = (state.wcMap && state.wcMap.get(wcId)) || activeTab();
    if (!t0 || t0.pdf) return;
    zoomCommand(t0, direction > 0 ? 'zoom-in' : 'zoom-out');
  }

  /** 页面操作菜单 / 网页右键菜单里的「页面缩放」分组 */
  function zoomMenuSection(tab, isStart) {
    if (!tab) return [];
    const isPdf = !!tab.pdf;
    const canZoom = isPdf || (!isStart && !!tab.view);
    const f = canZoom && !isPdf ? zoomOf(tab) : 1;
    const pct = `${Math.round(f * 100)}%`;
    const atDefault = Math.abs(f - defaultZoomFactor()) < 0.01;
    return [
      { sep: true },
      { title: isPdf ? '页面缩放' : `页面缩放 · ${pct}` },
      { label: '放大', acc: 'Ctrl + =', icon: SVG.zoomIn, action: () => zoomCommand(tab, 'zoom-in'), disabled: !canZoom || (!isPdf && f >= 2.199) },
      { label: '缩小', acc: 'Ctrl + -', icon: SVG.zoomOut, action: () => zoomCommand(tab, 'zoom-out'), disabled: !canZoom || (!isPdf && f <= 0.501) },
      { label: '恢复 100%', acc: 'Ctrl + 0', action: () => zoomCommand(tab, 'zoom-reset'), disabled: !canZoom || (!isPdf && atDefault) }
    ];
  }

  /** 汉堡菜单里的火狐风格缩放步进行：−  110%  +（点百分比恢复 100%） */
  function buildZoomRow(tab) {
    const canZoom = !!(tab && tab.view && !tab.pdf);
    const row = document.createElement('div');
    row.className = 'am-zoom' + (canZoom ? '' : ' disabled');
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', t('页面缩放'));
    row.innerHTML = `<span class="am-ico">${SVG.zoomIn}</span>
      <span class="am-label">${escapeHtml(t('页面缩放'))}</span>
      <span class="am-zstep">
        <button type="button" class="am-zbtn" data-z="out" title="${escapeHtml(t('缩小 (Ctrl + -)'))}" aria-label="${escapeHtml(t('缩小'))}">−</button>
        <button type="button" class="am-zval" data-z="reset" title="${escapeHtml(t('点击恢复 100%'))}">100%</button>
        <button type="button" class="am-zbtn" data-z="in" title="${escapeHtml(t('放大 (Ctrl + =)'))}" aria-label="${escapeHtml(t('放大'))}">+</button>
      </span>`;
    const pctBtn = row.querySelector('.am-zval');
    const outBtn = row.querySelector('[data-z="out"]');
    const inBtn = row.querySelector('[data-z="in"]');
    const paint = () => {
      const f = canZoom ? zoomOf(tab) : 1;
      pctBtn.textContent = `${Math.round(f * 100)}%`;
      pctBtn.title = Math.abs(f - defaultZoomFactor()) > 0.01 ? t('点击恢复 100%') : t('当前为默认缩放');
      outBtn.disabled = !canZoom || f <= 0.501;
      inBtn.disabled = !canZoom || f >= 2.199;
      pctBtn.disabled = !canZoom;
    };
    row.addEventListener('click', (e) => e.stopPropagation());
    if (canZoom) {
      outBtn.addEventListener('click', () => { zoomCommand(tab, 'zoom-out'); paint(); setTimeout(paint, 80); });
      inBtn.addEventListener('click', () => { zoomCommand(tab, 'zoom-in'); paint(); setTimeout(paint, 80); });
      pctBtn.addEventListener('click', () => { zoomCommand(tab, 'zoom-reset'); paint(); setTimeout(paint, 80); });
    }
    paint();
    return row;
  }

  /* ------------------------------ 查找 ------------------------------ */

  const findBar = document.createElement('div');
  findBar.className = 'find-bar';
  findBar.hidden = true;
  findBar.innerHTML = `
    <input id="find-input" type="text" placeholder="在页面中查找" />
    <span class="find-count" id="find-count">0/0</span>
    <button class="mini-btn" id="find-prev" title="上一个">${'<svg viewBox="0 0 16 16" fill="none"><path d="M4.6 9.6 8 6.2l3.4 3.4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>'}</button>
    <button class="mini-btn" id="find-next" title="下一个"><svg viewBox="0 0 16 16" fill="none"><path d="M4.6 6.4 8 9.8l3.4-3.4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
    <button class="mini-btn" id="find-close" title="关闭">${SVG.close}</button>`;
  els.viewport.appendChild(findBar);

  function openFind() {
    const tab = activeTab();
    if (!tab?.view) return;
    find.open = true;
    findBar.hidden = false;
    setTimeout(() => findBar.querySelector('#find-input').focus(), 20);
  }

  function closeFind() {
    find.open = false;
    findBar.hidden = true;
    find.matches = 0;
    find.index = 0;
    viewCall(activeTab(), 'stopFindInPage', 'clearSelection');
  }

  function updateFindBar() {
    findBar.querySelector('#find-count').textContent = `${find.index}/${find.matches}`;
  }

  function doFind(back) {
    const tab = activeTab();
    const text = findBar.querySelector('#find-input').value;
    if (!tab?.view || !text) return;
    viewCall(tab, 'findInPage', text, { forward: !back, findNext: true });
  }

  /* ------------------------------ 网页强制深色 ------------------------------ */

  const FORCE_DARK_CSS = `
    html { filter: invert(0.92) hue-rotate(180deg) !important; background: #fff !important; }
    html img, html video, html canvas, html picture, html svg image,
    html [style*="background-image"] { filter: invert(0.92) hue-rotate(180deg) !important; }
  `;

  function darkHostOf(tab) {
    if (!tab || !/^https?:/i.test(tab.url || '')) return '';
    return safeHost(tab.url);
  }

  function isForceDark(tab) {
    const host = darkHostOf(tab);
    if (!host) return false;
    const map = state.settings.forceDarkSites || {};
    return map[host] === true;
  }

  async function applyForceDark(tab) {
    if (!tab || !tab.view) return false;
    if (tab.darkCssKey) {
      try { await tab.view.removeInsertedCSS(tab.darkCssKey); } catch { /* page already navigated */ }
      tab.darkCssKey = '';
    }
    const host = darkHostOf(tab);
    tab.darkHost = host;
    if (!host || !isForceDark(tab)) {
      if (tab.id === state.activeId) updateChrome();
      return false;
    }
    try {
      tab.darkCssKey = await tab.view.insertCSS(FORCE_DARK_CSS);
    } catch {
      tab.darkCssKey = '';
    }
    if (tab.id === state.activeId) updateChrome();
    return !!tab.darkCssKey;
  }

  async function toggleForceDark(tab) {
    if (!tab || !tab.view || !/^https?:/i.test(tab.url || '')) {
      showToast('当前页面不支持强制深色');
      return false;
    }
    const host = safeHost(tab.url);
    if (!host) return false;
    const map = { ...(state.settings.forceDarkSites || {}) };
    const next = !(map[host] === true);
    if (next) map[host] = true;
    else delete map[host];
    await saveSettings({ forceDarkSites: map });
    await applyForceDark(tab);
    showToast(next ? `已为 ${host} 开启强制深色` : `已恢复 ${host} 原网页配色`);
    return next;
  }

  /* ------------------------------ 视频画中画 ------------------------------ */

  const PIP_CODE = `(async () => {
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
        return { ok: true, action: 'exit' };
      }
      const vids = [...document.querySelectorAll('video')].filter((v) => {
        const r = v.getBoundingClientRect();
        return v.readyState > 0 && (v.videoWidth > 0 || v.videoHeight > 0) && r.width > 40 && r.height > 40;
      });
      if (!vids.length) return { ok: false, reason: 'none' };
      const v = vids.find((x) => !x.paused && !x.ended)
        || vids.sort((a, b) => (b.clientWidth * b.clientHeight) - (a.clientWidth * a.clientHeight))[0];
      if (v.disablePictureInPicture) return { ok: false, reason: 'disabled' };
      await v.requestPictureInPicture();
      return { ok: true, action: 'enter' };
    } catch (err) {
      return { ok: false, reason: String((err && err.message) || err || 'error') };
    }
  })()`;

  async function togglePagePip(tab) {
    if (!tab || !tab.view || tab.pdf || tab.map) {
      showToast('当前页面无法使用画中画');
      return false;
    }
    let res = null;
    try {
      res = await tab.view.executeJavaScript(PIP_CODE, true);
    } catch (err) {
      res = { ok: false, reason: String((err && err.message) || err) };
    }
    if (!res || !res.ok) {
      const reason = res && res.reason;
      showToast(reason === 'none'
        ? '页面里没有找到可播放的视频'
        : (reason === 'disabled' ? '这个视频不支持画中画' : '这个视频暂时无法进入画中画'));
      return false;
    }
    showToast(res.action === 'exit' ? '已退出画中画' : '已进入画中画');
    return true;
  }

  /* ------------------------------ 网页应用（PWA） ------------------------------ */

  function pwaDefaultName(tab) {
    const title = String((tab && tab.title) || '').replace(/\s*[-–—|·]\s*[^-–—|·]{1,24}$/, '').trim();
    if (title && title !== tab.url) return title.slice(0, 40);
    return safeHost(tab && tab.url) || 'Aurora 应用';
  }

  async function installPwaFromTab(tab, inputName) {
    if (!tab || !/^https?:/i.test(tab.url || '')) return { ok: false, error: '仅支持 http / https 网页' };
    const url = tab.url;
    const name = inputName || pwaDefaultName(tab);
    const icon = tab.icoSrc && /^data:image\//i.test(tab.icoSrc) ? tab.icoSrc : '';
    const res = await api.pwa.install({ name, url, icon }).catch(() => null);
    if (!res || !res.ok) return res || { ok: false, error: '安装应用失败' };
    state.pwa = Array.isArray(state.pwa) ? state.pwa : [];
    state.pwa.unshift(res.app);
    return res;
  }

  async function installCurrentAsApp(tab) {
    if (!tab || !/^https?:/i.test(tab.url || '')) {
      showToast('只能把 http / https 网页安装为应用');
      return false;
    }
    const name = pwaDefaultName(tab);
    openNameDialog({
      title: '安装为应用',
      hint: '将作为独立窗口打开，并在桌面创建快捷方式',
      value: name,
      placeholder: '应用名称',
      confirmText: '安装',
      onOk: async (inputName) => {
        const res = await installPwaFromTab(tab, inputName || name);
        if (!res || !res.ok) {
          showToast((res && res.error) || '安装应用失败');
          return;
        }
        showToast(res.shortcut ? `已安装「${res.app.name}」，桌面快捷方式已创建` : `已安装「${res.app.name}」`);
      }
    });
    return true;
  }

  async function openPwaApp(id) {
    const res = await api.pwa.open(id).catch(() => null);
    if (!res || !res.ok) showToast('应用不存在或无法打开');
    return !!(res && res.ok);
  }

  /* ------------------------------ 阅读模式 ------------------------------ */

  const reader = { open: false, tabId: null, size: 18, title: '', site: '', blocks: [] };

  const READER_EXTRACT = `(() => {
    const clean = (s) => String(s || '').replace(/\\s+/g, ' ').trim();
    const drop = 'script,style,noscript,iframe,svg,canvas,nav,header,footer,aside,form,button,input,select,textarea,figure,[role="navigation"],[role="banner"],[role="contentinfo"],[aria-hidden="true"]';
    if (!document.body) return { ok: false };
    const score = (el) => {
      let n = 0;
      el.querySelectorAll('p').forEach((p) => { n += (p.innerText || '').length; });
      return n;
    };
    let best = document.body;
    let bestScore = 0;
    const all = [document.body, ...document.querySelectorAll('article, main, [role="main"], section, div')].slice(0, 500);
    for (const el of all) {
      if (el.closest('nav, header, footer, aside')) continue;
      const s = score(el);
      if (s > bestScore) { bestScore = s; best = el; }
    }
    if (bestScore < 160) return { ok: false };
    const clone = best.cloneNode(true);
    clone.querySelectorAll(drop).forEach((n) => n.remove());
    const blocks = [];
    clone.querySelectorAll('h1, h2, h3, h4, p, li, blockquote').forEach((n) => {
      const tag = n.tagName.toLowerCase();
      if (tag === 'p' && n.closest('li')) return;
      const text = clean(n.textContent);
      if (!text) return;
      if (tag === 'p' || tag === 'li') {
        if (text.length < 12) return;
        blocks.push({ t: 'p', x: text });
      } else if (tag === 'blockquote') {
        blocks.push({ t: 'q', x: text });
      } else {
        if (text.length > 140) { blocks.push({ t: 'p', x: text }); return; }
        blocks.push({ t: 'h', x: text });
      }
    });
    if (blocks.length < 3) {
      const raw = String(best.innerText || '').split(/\\n{2,}/).map(clean).filter((x) => x.length > 24);
      if (raw.length >= 3) {
        blocks.length = 0;
        raw.forEach((x) => blocks.push({ t: 'p', x }));
      }
    }
    const dedup = [];
    blocks.forEach((b) => { if (!dedup.length || dedup[dedup.length - 1].x !== b.x) dedup.push(b); });
    if (dedup.length < 3) return { ok: false };
    return { ok: true, title: clean(document.title), site: location.hostname, blocks: dedup.slice(0, 260) };
  })()`;

  function renderReader() {
    const box = $('reader-article');
    if (!box) return;
    box.style.setProperty('--reader-size', `${reader.size}px`);
    box.innerHTML = '';
    const h = document.createElement('h1');
    h.textContent = reader.title;
    box.appendChild(h);
    reader.blocks.forEach((b) => {
      const el = document.createElement(b.t === 'h' ? 'h2' : b.t === 'q' ? 'blockquote' : 'p');
      el.textContent = b.x;
      box.appendChild(el);
    });
  }

  function closeReader() {
    if (!reader.open) return;
    reader.open = false;
    reader.tabId = null;
    const box = $('reader');
    if (box) box.hidden = true;
    const rb = $('btn-reader');
    if (rb) { rb.classList.remove('on'); rb.setAttribute('aria-pressed', 'false'); }
  }

  async function toggleReader(tab) {
    if (reader.open) { closeReader(); return; }
    if (!tab || !tab.view || tab.pdf || tab.map) { showToast('当前页面无法进入阅读模式'); return; }
    let data = null;
    try {
      data = await tab.view.executeJavaScript(READER_EXTRACT, true);
    } catch {
      data = null;
    }
    if (!data || !data.ok) { showToast('没有识别到正文'); return; }
    reader.open = true;
    reader.tabId = tab.id;
    reader.title = data.title || tab.title || '';
    reader.site = data.site || '';
    reader.blocks = Array.isArray(data.blocks) ? data.blocks : [];
    $('reader-title').textContent = reader.title;
    $('reader-site').textContent = reader.site;
    renderReader();
    $('reader').hidden = false;
    $('reader-scroll').scrollTop = 0;
    const rb = $('btn-reader');
    if (rb) { rb.classList.add('on'); rb.setAttribute('aria-pressed', 'true'); }
  }

  function adjustReaderSize(delta) {
    reader.size = Math.min(26, Math.max(14, reader.size + delta));
    const box = $('reader-article');
    if (box) box.style.setProperty('--reader-size', `${reader.size}px`);
  }

  function initReader() {
    if ($('reader-close')) $('reader-close').addEventListener('click', closeReader);
    if ($('reader-smaller')) $('reader-smaller').addEventListener('click', () => adjustReaderSize(-1));
    if ($('reader-bigger')) $('reader-bigger').addEventListener('click', () => adjustReaderSize(1));
  }

  /* ------------------------------ 广告净化 ------------------------------ */

  /** 在页面内执行的广告识别 / 手动圈选脚本（自动装好 window.__auroraAdClean） */
  const ADCLEAN_CODE = `(() => {
    const KEY = 'aurora-adclean-v1';
    const HIDE = '__aurora_ad_hidden';
    const host = location.hostname || 'file';
    const read = () => { try { const d = JSON.parse(localStorage.getItem(KEY) || '{}'); return d && typeof d === 'object' ? d : {}; } catch { return {}; } };
    const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch {} };
    const cssEsc = (s) => (window.CSS && CSS.escape) ? CSS.escape(s) : String(s).replace(/[^a-zA-Z0-9_-]/g, '\\\\$&');
    const ensureStyle = () => {
      let st = document.getElementById('__aurora_adclean_style');
      if (!st) { st = document.createElement('style'); st.id = '__aurora_adclean_style'; (document.head || document.documentElement).appendChild(st); }
      const all = read()[host];
      const list = Array.isArray(all) ? all.filter((s) => typeof s === 'string' && s.length > 0 && s.length < 300 && !/[{};<>]/.test(s)) : [];
      st.textContent = '.' + HIDE + '{display:none!important}' + list.map((s) => s + '{display:none!important}').join('\\n');
      return list;
    };
    const hideEl = (el) => {
      if (!el || el.nodeType !== 1 || el === document.body || el === document.documentElement) return false;
      if (el.classList.contains(HIDE)) return false;
      el.classList.add(HIDE);
      try { el.style.setProperty('display', 'none', 'important'); } catch {}
      return true;
    };
    const EXPR = [
      'ins.adsbygoogle', '[class*="adsbygoogle"]', '[id^="google_ads"]', '[id*="google_ads_iframe"]', '[id*="ad_iframe"]', '[id*="adframe"]',
      '[data-ad]', '[data-ad-slot]', '[data-ad-client]', '[data-ad-format]', '[data-ads]', '[data-adunit]', '[data-ad-unit]', '[data-google-query-id]',
      '[data-testid="ad"]', '[data-testid*="ad-slot"]', '[data-testid*="advert"]', '[aria-label*="广告"]', '[aria-label*="advert" i]',
      'iframe[src*="doubleclick"]', 'iframe[src*="googlesyndication"]', 'iframe[src*="googleadservices"]', 'iframe[src*="amazon-adsystem"]',
      'iframe[src*="taboola"]', 'iframe[src*="outbrain"]', 'iframe[src*="criteo"]', 'iframe[src*="adnxs"]', 'iframe[src*="pubmatic"]',
      'iframe[src*="adsterra"]', 'iframe[src*="propellerads"]', 'iframe[src*="adserver"]', 'iframe[src*="ad-delivery"]', 'iframe[src*="/ads/"]',
      'iframe[src*="ads."]', 'iframe[src*="guanggao"]', 'iframe[id*="ad_"]', 'iframe[id^="google_ads"]', 'iframe[name^="google_ads"]',
      'iframe[src*="adservice"]', 'iframe[src*="/ad_"]', 'iframe[src*="/ad-"]', 'iframe[src*="/adv/"]', 'iframe[src*="advertisement"]'
    ].join(',');
    const WORD = /(^|[\\s_-])(ad|ads|advert|adverts|advertisement|advertising|adbox|adslot|adbanner|adframe|adunit|adwrap|adwrapper|sponsor|sponsored|sponsors|dfp|adsense|guanggao|tuiguang)([\\s_-]|$)/i;
    const STATE = /(^|[-_])(ad|ads|advert|adverts|advertisement|advertising)[-_](showing|interrupting|playing|paused|loaded|loading|enabled|disabled|hidden|visible|active|inactive|open|closed|free|blocked|started|ended|break|expanded|collapsed|muted|unmuted)$/i;
    const PLAYER = '.html5-video-player,#movie_player,ytd-player,.video-js,.plyr,.jwplayer,.bpx-player-container,#bilibili-player,[class*="video-player"],[class*="media-player"],[class*="player-container"]';
    const PROTECT_SELF = 'main,article,[role="main"],video,audio,canvas,form,nav,header,footer,ytd-watch-metadata,ytd-comments,ytd-watch-flexy,.html5-video-player,.html5-video-container,#movie_player,ytd-player,.video-js,.plyr,.jwplayer,.bpx-player-container,#bilibili-player';
    const PROTECT_DESC = 'main,article,[role="main"],video,audio,canvas,form,nav,ytd-watch-metadata,ytd-comments,ytd-watch-flexy,.html5-video-player,.html5-video-container,#movie_player,ytd-player,.video-js,.plyr,.jwplayer,.bpx-player-container,#bilibili-player,iframe[allowfullscreen]';
    const hasAdName = (el) => {
      const cls = typeof el.className === 'string' ? el.className : (el.getAttribute('class') || '');
      const raw = (el.id || '') + ' ' + cls;
      for (const tok of raw.split(/\\s+/)) {
        if (!tok || !WORD.test(tok)) continue;
        if (STATE.test(tok)) continue;
        return true;
      }
      return false;
    };
    const guard = (el) => {
      if (!el || el.nodeType !== 1) return false;
      const tag = el.tagName;
      if (tag === 'HTML' || tag === 'BODY' || tag === 'MAIN' || tag === 'HEAD') return false;
      if (tag === 'VIDEO' || tag === 'AUDIO' || tag === 'CANVAS' || tag === 'FORM' || tag === 'NAV' || tag === 'HEADER' || tag === 'FOOTER') return false;
      try { if (el.matches(PROTECT_SELF) || el.closest(PLAYER)) return false; } catch {}
      try { if (el.querySelector(PROTECT_DESC)) return false; } catch {}
      if ((el.innerText || '').length > 1600) return false;
      if (el.children && el.children.length > 30) return false;
      try { if (el.querySelectorAll('*').length > 80) return false; } catch {}
      try {
        const r = el.getBoundingClientRect();
        const vw = Math.max(window.innerWidth || 0, document.documentElement.clientWidth || 0);
        const vh = Math.max(window.innerHeight || 0, document.documentElement.clientHeight || 0);
        if (r && r.width > 0 && r.height > 0 && vw > 0 && vh > 0 && (r.width * r.height) > vw * vh * 0.35) return false;
      } catch {}
      return true;
    };
    const scan = () => {
      ensureStyle();
      const set = new Set();
      try { document.querySelectorAll(EXPR).forEach((el) => set.add(el)); } catch {}
      const all = document.body ? document.body.querySelectorAll('*') : [];
      for (const el of all) {
        if (set.has(el) || !hasAdName(el)) continue;
        set.add(el);
      }
      const list = [...set].filter((el) => guard(el) && !el.classList.contains(HIDE));
      list.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1);
      let n = 0;
      for (const el of list) {
        if (el.closest('.' + HIDE)) continue;
        if (hideEl(el)) n++;
      }
      return n;
    };
    const applyStored = () => {
      const list = ensureStyle();
      let n = 0;
      for (const s of list) {
        try { document.querySelectorAll(s).forEach((el) => { if (hideEl(el)) n++; }); } catch {}
      }
      return n;
    };
    const remember = (selector) => {
      const d = read();
      const list = Array.isArray(d[host]) ? d[host] : [];
      if (!list.includes(selector)) list.push(selector);
      d[host] = list.slice(-150);
      write(d);
      ensureStyle();
    };
    const selectorFor = (el) => {
      if (el.id) { const s = '#' + cssEsc(el.id); try { if (document.querySelectorAll(s).length === 1) return s; } catch {} }
      const parts = [];
      let cur = el;
      while (cur && cur.nodeType === 1 && parts.length < 9) {
        let p = cur.tagName.toLowerCase();
        if (cur.id) p = '#' + cssEsc(cur.id);
        else if (cur !== document.body && cur.parentElement) {
          let nth = 1;
          let sib = cur;
          while ((sib = sib.previousElementSibling)) if (sib.tagName === cur.tagName) nth++;
          let total = 0;
          for (const x of cur.parentElement.children) if (x.tagName === cur.tagName) total++;
          if (total > 1) p += ':nth-of-type(' + nth + ')';
        }
        parts.unshift(p);
        if (cur === document.body) break;
        cur = cur.parentElement;
      }
      return parts.join(' > ');
    };
    const revert = () => {
      const d = read();
      delete d[host];
      write(d);
      const st = document.getElementById('__aurora_adclean_style');
      if (st) st.remove();
      const els = [...document.querySelectorAll('.' + HIDE)];
      els.forEach((el) => {
        el.classList.remove(HIDE);
        try { if (el.style.getPropertyValue('display') === 'none') el.style.removeProperty('display'); } catch {}
      });
      return els.length;
    };
    const pick = () => {
      if (window.__auroraAdvPick) { try { window.__auroraAdvPick.cancel(); } catch {} return Promise.resolve({ cancelled: true }); }
      return new Promise((resolve) => {
        const overlay = document.createElement('div');
        overlay.setAttribute('data-aurora-pick', '1');
        overlay.style.cssText = 'position:fixed;z-index:2147483647;pointer-events:none;box-sizing:border-box;border:2px solid #0060df;background:rgba(0,96,223,.16);border-radius:3px;display:none;';
        const tip = document.createElement('div');
        tip.setAttribute('data-aurora-pick', '1');
        tip.textContent = '点击要移除的元素 · Esc 取消';
        tip.style.cssText = 'position:fixed;left:50%;top:22px;transform:translateX(-50%);z-index:2147483647;pointer-events:none;background:rgba(17,17,20,.92);color:#fff;font:600 13px/1 "Segoe UI","Microsoft YaHei",sans-serif;padding:10px 16px;border-radius:999px;box-shadow:0 8px 24px rgba(0,0,0,.35);white-space:nowrap;';
        const root = document.documentElement;
        root.appendChild(overlay);
        root.appendChild(tip);
        let cur = null;
        const isOurs = (t) => !!(t && t.closest && t.closest('[data-aurora-pick]'));
        const move = (e) => {
          const el = document.elementFromPoint(e.clientX, e.clientY);
          if (!el || isOurs(el)) return;
          cur = el;
          const r = el.getBoundingClientRect();
          overlay.style.display = 'block';
          overlay.style.left = r.left + 'px';
          overlay.style.top = r.top + 'px';
          overlay.style.width = r.width + 'px';
          overlay.style.height = r.height + 'px';
        };
        const stop = (e) => { if (!isOurs(e.target)) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); } };
        const cleanup = () => {
          window.removeEventListener('mousemove', move, true);
          window.removeEventListener('mousedown', stop, true);
          window.removeEventListener('mouseup', stop, true);
          window.removeEventListener('click', click, true);
          window.removeEventListener('keydown', key, true);
          overlay.remove();
          tip.remove();
          delete window.__auroraAdvPick;
        };
        const click = (e) => {
          if (isOurs(e.target)) return;
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          const target = cur || document.elementFromPoint(e.clientX, e.clientY);
          cleanup();
          if (!target || isOurs(target) || target === document.body || target === document.documentElement) { resolve({ ok: false, reason: 'invalid' }); return; }
          const selector = selectorFor(target);
          hideEl(target);
          try { remember(selector); } catch {}
          resolve({ ok: true, selector, tag: target.tagName.toLowerCase() });
        };
        const key = (e) => {
          if (e.key !== 'Escape') return;
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          cleanup();
          resolve({ cancelled: true });
        };
        window.addEventListener('mousemove', move, true);
        window.addEventListener('mousedown', stop, true);
        window.addEventListener('mouseup', stop, true);
        window.addEventListener('click', click, true);
        window.addEventListener('keydown', key, true);
        try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch {}
        window.__auroraAdvPick = { cancel: () => { cleanup(); resolve({ cancelled: true }); } };
      });
    };
    window.__auroraAdClean = { scan, pick, revert, applyStored, host };
    const stored = applyStored();
    const removed = scan();
    if (removed > 0 || stored > 0) {
      setTimeout(() => { try { scan(); } catch {} }, 1400);
      setTimeout(() => { try { scan(); } catch {} }, 3200);
    }
    const hidden = document.body ? document.querySelectorAll('.' + HIDE).length : 0;
    return { ok: true, host, stored, removed, hidden };
  })()`;

  const adclean = { picking: false, tabId: null };

  function adCleanable(tab) {
    return !!(tab && tab.view && !tab.pdf && !tab.map && /^(https?:|file:)/i.test(tab.url || ''));
  }

  async function adCleanEval(tab, code, gesture = true) {
    if (!tab || !tab.view) return null;
    try { return await tab.view.executeJavaScript(code, !!gesture); } catch (err) { return { error: String((err && err.message) || err) }; }
  }

  /** 页面加载后静默运行：应用本机记住的规则 + 自动识别并隐藏广告 */
  async function autoAdClean(tab) {
    if (!adCleanable(tab)) return null;
    const res = await adCleanEval(tab, ADCLEAN_CODE, false);
    if (res && res.ok && (res.removed > 0 || res.stored > 0 || res.hidden > 0)) {
      tab.adcleanOn = true;
      if (tab.id === state.activeId) updateChrome();
    }
    return res;
  }

  /** 工具栏按钮：识别到广告直接移除；没识别到就进入手动点击选择 */
  async function runAdClean(tab) {
    if (!adCleanable(tab)) { showToast('当前页面不支持广告清理'); return; }
    if (adclean.picking) { cancelAdPick(tab); return; }
    const res = await adCleanEval(tab, ADCLEAN_CODE, true);
    if (!res || res.error) { showToast('无法分析当前页面'); return; }
    if (res.removed > 0) {
      tab.adcleanOn = true;
      if (tab.id === state.activeId) updateChrome();
      showToast(`已识别并移除 ${res.removed} 处广告`);
      return;
    }
    if (res.hidden > 0) {
      tab.adcleanOn = true;
      if (tab.id === state.activeId) updateChrome();
      showToast(`本页已清理 ${res.hidden} 处广告`);
      return;
    }
    startAdPick(tab);
  }

  async function startAdPick(tab) {
    if (!adCleanable(tab) || adclean.picking) return;
    adclean.picking = true;
    adclean.tabId = tab.id;
    if (tab.id === state.activeId) updateChrome();
    showToast('未识别到广告，请在页面上点击要移除的元素（Esc 取消）', 3200);
    let res = null;
    try {
      res = await tab.view.executeJavaScript('window.__auroraAdClean ? window.__auroraAdClean.pick() : ({ ok: false, reason: "noapi" })', true);
    } catch (err) {
      res = { error: String((err && err.message) || err) };
    }
    const current = adclean.tabId === tab.id;
    if (current) { adclean.picking = false; adclean.tabId = null; }
    if (tab.id === state.activeId) updateChrome();
    if (!current) return;
    if (res && res.ok) {
      tab.adcleanOn = true;
      if (tab.id === state.activeId) updateChrome();
      showToast('已移除所选元素');
    } else if (res && res.cancelled) {
      showToast('已取消');
    } else if (res && res.reason === 'invalid') {
      showToast('无法移除该元素，请选择更具体的区域');
    } else if (res && res.error) {
      showToast('操作失败，请重试');
    }
  }

  function cancelAdPick(tab) {
    if (tab && tab.view) tab.view.executeJavaScript('window.__auroraAdvPick && window.__auroraAdvPick.cancel()').catch(() => {});
  }

  async function revertAdClean(tab) {
    if (!adCleanable(tab)) return;
    const res = await adCleanEval(tab, 'window.__auroraAdClean ? window.__auroraAdClean.revert() : 0', true);
    tab.adcleanOn = false;
    if (tab.id === state.activeId) updateChrome();
    showToast(typeof res === 'number' && res > 0 ? `已恢复 ${res} 处隐藏的内容` : '本页没有已隐藏的内容');
  }

  /* ------------------------------ 密码库 ------------------------------ */

  /** 页面内脚本：识别登录表单的账号/密码框，提交时通过 console 桥回传，支持自动填充 */
  const PWD_CODE = `(() => {
    const KEY = '__auroraPwd';
    const BR = '__AURORA_BRIDGE__';
    const post = (msg) => { try { console.log(BR + JSON.stringify(msg)); } catch (e) {} };
    const visible = (el) => {
      if (!el || el.disabled || el.readOnly) return false;
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return r.width > 1 && r.height > 1 && cs.visibility !== 'hidden' && cs.display !== 'none' && cs.opacity !== '0';
    };
    const pwdInputs = () => Array.prototype.slice.call(document.querySelectorAll('input[type="password"]')).filter(visible);
    const nativeSet = (el, val) => {
      try {
        const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        const desc = Object.getOwnPropertyDescriptor(proto, 'value');
        if (desc && desc.set) desc.set.call(el, val); else el.value = val;
      } catch (e) { el.value = val; }
      try { el.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {}
      try { el.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) {}
    };
    const userOf = (pw) => {
      const scope = pw.form || (pw.closest && pw.closest('form')) || document;
      const sel = 'input[autocomplete="username"], input[autocomplete="email"], input[type="email"], input[type="text"], input[type="tel"], input[name*="user" i], input[name*="email" i], input[name*="login" i], input[name*="account" i], input[id*="user" i], input[id*="email" i], input[id*="login" i], input[id*="account" i]';
      let list = [];
      try { list = Array.prototype.slice.call(scope.querySelectorAll(sel)).filter(visible); } catch (e) { list = []; }
      let best = null;
      for (const el of list) {
        try { if (el.compareDocumentPosition(pw) & Node.DOCUMENT_POSITION_FOLLOWING) best = el; } catch (e) {}
      }
      return best || list[0] || null;
    };
    window[KEY] = {
      status: () => {
        const list = pwdInputs();
        if (!list.length) return { fields: 0, username: '' };
        const u = userOf(list[0]);
        return { fields: list.length, username: u ? String(u.value || '') : '' };
      },
      fill: (username, password) => {
        const list = pwdInputs();
        const all = list.length ? list : Array.prototype.slice.call(document.querySelectorAll('input[type="password"]'));
        const pw = all[0];
        if (!pw) return { ok: false, reason: 'no-password-field' };
        const u = userOf(pw);
        if (u && username) nativeSet(u, String(username));
        nativeSet(pw, String(password));
        try { pw.focus({ preventScroll: true }); } catch (e) {}
        return { ok: true, fields: all.length };
      },
      peek: () => {
        const list = pwdInputs();
        const pw = list[0] || document.querySelector('input[type="password"]');
        if (!pw) return null;
        const u = userOf(pw);
        return { username: u ? String(u.value || '') : '', length: String(pw.value || '').length };
      }
    };
    if (!window.__auroraPwdBound) {
      window.__auroraPwdBound = true;
      const seen = new Map();
      const capture = (pw) => {
        if (!pw) return;
        const userEl = userOf(pw);
        const username = userEl ? String(userEl.value || '').trim().slice(0, 200) : '';
        const password = String(pw.value || '');
        if (!password || password.length > 300) return;
        if (!username && password.length < 4) return;
        const sig = String(location.hostname || '') + '|' + username + '|' + password.length;
        const now = Date.now();
        if (seen.get(sig) && now - seen.get(sig) < 5000) return;
        seen.set(sig, now);
        post({ ch: 'pwd', type: 'capture', origin: location.hostname || '', username: username, password: password });
      };
      document.addEventListener('submit', (e) => {
        const form = e.target;
        if (!form || !form.querySelectorAll) return;
        Array.prototype.slice.call(form.querySelectorAll('input[type="password"]')).forEach(capture);
      }, true);
      document.addEventListener('click', (e) => {
        const t0 = e.target;
        const btn = t0 && t0.closest ? t0.closest('button, input[type="submit"], [role="button"], a') : null;
        if (!btn) return;
        const form = btn.form || (btn.closest ? btn.closest('form') : null);
        const list = form ? Array.prototype.slice.call(form.querySelectorAll('input[type="password"]')) : pwdInputs();
        if (!list.length) return;
        setTimeout(() => { list.forEach(capture); }, 50);
      }, true);
    }
    const fields = pwdInputs().length;
    const u0 = fields ? userOf(pwdInputs()[0]) : null;
    return { ok: true, fields: fields, username: u0 ? String(u0.value || '') : '' };
  })()`;

  const pwd = { prompt: null, layer: null };
  const pwdPanel = { items: [], never: [], secure: false, shown: new Set() };

  function pwdUsable(tab) {
    return !!(tab && tab.view && !tab.incognito && !tab.pdf && !tab.map && /^https?:/i.test(tab.url || ''));
  }

  function pwdHostOf(tab) {
    try { return new URL(tab.url).hostname.toLowerCase(); } catch { return ''; }
  }

  function closePasswordPrompt() {
    if (pwd.layer) { try { pwd.layer.remove(); } catch { /* ignore */ } }
    pwd.layer = null;
    pwd.prompt = null;
  }

  /** 页面加载后注入密码助手：有匹配账号则自动填充 */
  async function pwdAttach(tab) {
    if (!pwdUsable(tab)) return null;
    if (state.settings.savePasswords === false) return null;
    const res = await adCleanEval(tab, PWD_CODE, false);
    if (!res || !res.ok || !res.fields) return res;
    tab.pwdFields = res.fields;
    if (tab.pwdAutoTried) return res;
    tab.pwdAutoTried = true;
    const host = pwdHostOf(tab);
    const list = await api.passwords.match({ origin: host }).catch(() => []);
    if (!Array.isArray(list) || !list.length) return res;
    const hit = list[0];
    const filled = await adCleanEval(tab, `window.__auroraPwd ? window.__auroraPwd.fill(${JSON.stringify(hit.username)}, ${JSON.stringify(hit.password)}) : null`, false);
    if (filled && filled.ok) {
      tab.pwdOn = true;
      tab.pwdUser = hit.username || '';
      if (tab.id === state.activeId) updateChrome();
      showToast(t('已自动填充保存的密码'));
    }
    return res;
  }

  /** 页面提交登录表单 → 询问是否保存到本机密码库 */
  async function handlePwdCapture(msg) {
    const origin = String(msg.origin || '').trim().toLowerCase();
    const username = String(msg.username || '').trim().slice(0, 200);
    const password = String(msg.password || '');
    if (!origin || !password) return;
    const tab = state.tabs.find((x) => x.wcId === msg.wcId) || null;
    if (tab && tab.incognito) return;
    if (state.settings.savePasswords === false) return;
    const key = `${origin}|${username}|${password.length}`;
    if (pwd.prompt && pwd.prompt.key === key) return;
    const info = await api.passwords.list().catch(() => null);
    if (info && Array.isArray(info.never)) {
      if (info.never.some((h) => h === origin || origin.endsWith('.' + h) || h.endsWith('.' + origin))) return;
    }
    const existing = await api.passwords.match({ origin }).catch(() => []);
    if (Array.isArray(existing) && existing.some((p) => (p.username || '') === username && p.password === password)) return;
    openPasswordPrompt({ tabId: tab ? tab.id : null, origin, username, password, key });
  }

  function openPasswordPrompt(data) {
    closePasswordPrompt();
    pwd.prompt = data;
    const layer = document.createElement('div');
    layer.className = 'pwd-pop' + (state.panel ? ' with-panel' : '');
    layer.id = 'pwd-pop';
    layer.setAttribute('role', 'dialog');
    layer.setAttribute('aria-label', t('保存密码'));
    layer.innerHTML = `<div class="pwd-pop-head">
        <div class="pwd-pop-badge">${SVG.key}</div>
        <div style="min-width:0">
          <div class="pwd-pop-title">${t('保存密码？')}</div>
          <div class="pwd-pop-site">${escapeHtml(data.origin)}</div>
        </div>
        <button class="pwd-pop-x" id="pwd-pop-x" type="button" title="${escapeHtml(t('暂不保存'))}" aria-label="${escapeHtml(t('关闭'))}">${SVG.close}</button>
      </div>
      <div class="pwd-pop-fields">
        <input class="pwd-pop-input" id="pwd-pop-user" type="text" spellcheck="false" autocomplete="off" placeholder="${escapeHtml(t('用户名（可选）'))}" value="${escapeHtml(data.username)}" />
        <div class="pwd-pop-dots" id="pwd-pop-pw">${'•'.repeat(Math.min(16, Math.max(8, data.password.length)))}</div>
      </div>
      <div class="pwd-pop-actions">
        <button class="btn ghost" id="pwd-pop-never" type="button">${t('永不保存')}</button>
        <button class="btn primary" id="pwd-pop-save" type="button">${t('保存')}</button>
      </div>`;
    document.body.appendChild(layer);
    pwd.layer = layer;

    $('pwd-pop-x').addEventListener('click', closePasswordPrompt);
    $('pwd-pop-never').addEventListener('click', async () => {
      const cur = pwd.prompt;
      if (!cur) return;
      await api.passwords.never({ origin: cur.origin, add: true }).catch(() => {});
      if (state.panel === 'passwords') { await refreshPasswordData(); renderPasswordList(); }
      closePasswordPrompt();
      showToast(t('不会再提示保存此网站的密码'));
    });
    $('pwd-pop-save').addEventListener('click', async () => {
      const cur = pwd.prompt;
      if (!cur) return;
      const userInput = $('pwd-pop-user');
      const username = (userInput ? userInput.value : '').trim();
      const res = await api.passwords.save({ origin: cur.origin, username, password: cur.password }).catch(() => null);
      const tab = cur.tabId ? state.tabs.find((x) => x.id === cur.tabId) : null;
      closePasswordPrompt();
      if (res && res.ok) {
        if (tab) { tab.pwdOn = true; tab.pwdUser = username; if (tab.id === state.activeId) updateChrome(); }
        showToast(res.updated ? t('已更新保存的密码') : t('密码已保存'));
        if (state.panel === 'passwords') { await refreshPasswordData(); renderPasswordList(); }
      } else {
        showToast(t('保存失败'));
      }
    });
    setTimeout(() => {
      const input = $('pwd-pop-user');
      if (input && !data.username) input.focus();
    }, 30);
  }

  async function refreshPasswordData() {
    const data = await api.passwords.list().catch(() => null);
    if (!data) return;
    pwdPanel.items = data.items || [];
    pwdPanel.never = data.never || [];
    pwdPanel.secure = !!data.secure;
    pwdPanel.shown = new Set([...pwdPanel.shown].filter((id) => pwdPanel.items.some((x) => x.id === id)));
  }

  function renderPasswordList(query) {
    const list = $('pwd-list');
    if (!list) return;
    const q = String(query != null ? query : (($('pwd-search') && $('pwd-search').value) || '')).trim().toLowerCase();
    const hint = $('pwd-hint');
    if (hint) hint.textContent = `${pwdPanel.secure ? t('系统加密保存在本机') : t('保存在本机')} · ${pwdPanel.items.length} ${t('个账号')}`;
    const sw = $('pwd-autosave');
    if (sw) sw.checked = state.settings.savePasswords !== false;
    const items = pwdPanel.items.filter((p) => !q || (p.origin || '').toLowerCase().includes(q) || (p.username || '').toLowerCase().includes(q));
    list.innerHTML = '';
    if (!items.length) {
      list.innerHTML = `<div class="empty">${q ? escapeHtml(t('没有匹配的密码')) : t('还没有保存的密码<br/>登录后会自动提示保存')}</div>`;
      return;
    }
    items.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'row pwd-row' + (pwdPanel.shown.has(item.id) ? ' reveal' : '');
      row.dataset.id = item.id;
      row.title = `${item.origin}\n${item.username || ''}`;
      row.appendChild(iconBox(`https://${item.origin}/`, item.origin, 'row-fav'));

      const main = document.createElement('div');
      main.className = 'row-main';
      const userText = item.username || t('未填写用户名');
      const shown = pwdPanel.shown.has(item.id) ? pwdPanel.secrets?.get?.(item.id) : '';
      const secretEl = document.createElement('span');
      secretEl.className = 'pwd-secret-text';
      secretEl.textContent = shown || '••••••••••';
      const userEl = document.createElement('span');
      userEl.className = 'pwd-secret-user';
      userEl.textContent = userText;
      const titleEl = document.createElement('div');
      titleEl.className = 'pwd-user';
      titleEl.textContent = item.origin;
      const subEl = document.createElement('div');
      subEl.className = 'pwd-secret';
      subEl.appendChild(secretEl);
      subEl.appendChild(userEl);
      main.appendChild(titleEl);
      main.appendChild(subEl);
      row.appendChild(main);

      const actions = document.createElement('div');
      actions.className = 'row-actions';

      const revealBtn = document.createElement('button');
      revealBtn.className = 'mini-btn pwd-eye';
      revealBtn.title = pwdPanel.shown.has(item.id) ? t('隐藏密码') : t('显示密码');
      revealBtn.innerHTML = pwdPanel.shown.has(item.id) ? SVG.eyeOff : SVG.eye;
      revealBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        if (pwdPanel.shown.has(item.id)) {
          pwdPanel.shown.delete(item.id);
        } else {
          if (!pwdPanel.secrets) pwdPanel.secrets = new Map();
          if (!pwdPanel.secrets.has(item.id)) {
            const r = await api.passwords.get({ id: item.id }).catch(() => null);
            if (r && r.ok) pwdPanel.secrets.set(item.id, r.password);
          }
          if (pwdPanel.secrets.has(item.id)) pwdPanel.shown.add(item.id);
        }
        renderPasswordList();
      });
      actions.appendChild(revealBtn);

      const copyBtn = document.createElement('button');
      copyBtn.className = 'mini-btn pwd-copy';
      copyBtn.title = t('复制密码');
      copyBtn.innerHTML = SVG.copy;
      copyBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        if (!pwdPanel.secrets) pwdPanel.secrets = new Map();
        if (!pwdPanel.secrets.has(item.id)) {
          const r = await api.passwords.get({ id: item.id }).catch(() => null);
          if (r && r.ok) pwdPanel.secrets.set(item.id, r.password);
        }
        const pw = pwdPanel.secrets.get(item.id);
        if (!pw) { showToast(t('读取失败')); return; }
        try {
          await navigator.clipboard.writeText(pw);
          showToast(t('密码已复制到剪贴板'));
        } catch { showToast(t('复制失败')); }
      });
      actions.appendChild(copyBtn);

      const delBtn = document.createElement('button');
      delBtn.className = 'mini-btn pwd-del';
      delBtn.title = t('删除密码');
      delBtn.innerHTML = SVG.trash;
      delBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        await api.passwords.remove({ id: item.id }).catch(() => {});
        pwdPanel.shown.delete(item.id);
        if (pwdPanel.secrets) pwdPanel.secrets.delete(item.id);
        await refreshPasswordData();
        renderPasswordList();
        showToast(t('已删除保存的密码'));
      });
      actions.appendChild(delBtn);

      row.appendChild(actions);
      list.appendChild(row);
    });
  }

  function initPasswordPanel() {
    const search = $('pwd-search');
    if (search) search.addEventListener('input', () => renderPasswordList(search.value));
    const sw = $('pwd-autosave');
    if (sw) {
      sw.addEventListener('change', () => {
        const on = !!sw.checked;
        saveSettings({ savePasswords: on });
        if (!on) closePasswordPrompt();
        showToast(on ? t('已开启密码自动填充') : t('已关闭密码保存与自动填充'));
      });
    }
    const clearBtn = $('pwd-clear');
    if (clearBtn) {
      let armed = 0;
      clearBtn.addEventListener('click', async () => {
        if (!pwdPanel.items.length) { showToast(t('密码库是空的')); return; }
        if (!armed) {
          armed = setTimeout(() => { armed = 0; clearBtn.textContent = t('清空全部密码'); }, 2600);
          clearBtn.textContent = t('再点一次确认清空');
          return;
        }
        clearTimeout(armed);
        armed = 0;
        clearBtn.textContent = t('清空全部密码');
        await api.passwords.clear().catch(() => {});
        pwdPanel.shown.clear();
        if (pwdPanel.secrets) pwdPanel.secrets.clear();
        await refreshPasswordData();
        renderPasswordList();
        showToast(t('已清空全部密码'));
      });
    }
    const resetBtn = $('pwd-reset-never');
    if (resetBtn) {
      resetBtn.addEventListener('click', async () => {
        await api.passwords.resetNever().catch(() => {});
        await refreshPasswordData();
        renderPasswordList();
        showToast(t('已恢复保存密码提示'));
      });
    }
  }

  /* ------------------------------ 网页翻译 ------------------------------ */

  /** 页面内脚本：收集可见文本与可译属性，替换为译文并可一键还原 */
  const TRANS_CODE = `(() => {
    if (window.__auroraTrans) return { ok: true, ready: true, translated: !!window.__auroraTrans.isTranslated() };
    const SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, CODE: 1, PRE: 1, TEXTAREA: 1, OPTION: 1, SELECT: 1, SVG: 1, CANVAS: 1, MATH: 1, KBD: 1, SAMP: 1 };
    const state = { storage: [], attrStorage: [], translated: false, plan: null, titleBackup: null };
    const visibleEl = (el) => {
      if (!el || el.nodeType !== 1) return false;
      try {
        if (el.closest('.__aurora_ad_hidden, [data-aurora-no-trans], [contenteditable="true"], [translate="no"], .notranslate, .__aurora_trans_bar')) return false;
      } catch (e) {}
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') return false;
      return el.getClientRects().length > 0;
    };
    const useful = (s) => {
      const t0 = s.replace(/\\s+/g, ' ').trim();
      if (t0.length < 2) return false;
      if (/^[\\d\\s.,:;!?%()\\[\\]{}<>+\\-=\\/\\\\|_~^*&@#$"'’“”]+$/.test(t0)) return false;
      if (/^https?:\\/\\//i.test(t0) || /^www\\./i.test(t0) || /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(t0)) return false;
      if (!/[A-Za-z\\u00C0-\\u024F\\u0400-\\u04FF\\u3040-\\u30ff\\uac00-\\ud7af\\u3400-\\u9fff]/.test(t0)) return false;
      return true;
    };
    const collect = () => {
      const uniq = new Map();
      const items = [];
      const attrItems = [];
      if (!document.body) return { texts: [], htmlLang: '', nodes: 0, attrs: 0 };
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          const parent = node.parentElement;
          if (!parent || SKIP[parent.tagName]) return NodeFilter.FILTER_REJECT;
          if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
          if (!visibleEl(parent)) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      let node;
      while ((node = walker.nextNode())) {
        const raw = node.nodeValue;
        if (!useful(raw)) continue;
        const key = raw.replace(/\\s+/g, ' ').trim();
        if (!uniq.has(key)) uniq.set(key, uniq.size);
        items.push({ node: node, raw: raw, key: key });
        if (items.length >= 1500) break;
      }
      const attrs = ['placeholder', 'title', 'aria-label', 'alt'];
      let all = [];
      try { all = document.body.querySelectorAll('input[placeholder], textarea[placeholder], [title], [aria-label], img[alt]'); } catch (e) { all = []; }
      for (let i = 0; i < all.length && attrItems.length < 400; i++) {
        const el = all[i];
        if (!visibleEl(el)) continue;
        for (const a of attrs) {
          const v = el.getAttribute(a);
          if (!v || !useful(v)) continue;
          const key = v.replace(/\\s+/g, ' ').trim();
          if (!uniq.has(key)) uniq.set(key, uniq.size);
          attrItems.push({ el: el, attr: a, raw: v, key: key });
        }
      }
      const titleRaw = String(document.title || '');
      let titleKey = '';
      if (useful(titleRaw)) {
        titleKey = titleRaw.replace(/\\s+/g, ' ').trim();
        if (!uniq.has(titleKey)) uniq.set(titleKey, uniq.size);
      }
      let keys = Array.from(uniq.keys());
      if (keys.length > 600) {
        keys = keys.slice(0, 600);
        if (titleKey && keys.indexOf(titleKey) < 0) keys[599] = titleKey;
      }
      state.plan = { items: items, attrItems: attrItems, keys: keys, docTitle: titleKey ? { raw: titleRaw, key: titleKey } : null };
      return { texts: state.plan.keys, htmlLang: (document.documentElement.getAttribute('lang') || '').slice(0, 20), nodes: items.length, attrs: attrItems.length };
    };
    const apply = (map) => {
      const plan = state.plan;
      if (!plan) return { ok: false, applied: 0 };
      let applied = 0;
      for (const it of plan.items.slice()) {
        if (!it.node || !it.node.parentNode) continue;
        const tr = map[it.key];
        if (typeof tr !== 'string' || !tr) continue;
        const lead = (it.raw.match(/^\\s*/) || [''])[0];
        const trail = (it.raw.match(/\\s*$/) || [''])[0];
        state.storage.push({ node: it.node, raw: it.raw });
        it.node.nodeValue = lead + tr + trail;
        applied++;
      }
      for (const at of plan.attrItems.slice()) {
        const tr = map[at.key];
        if (typeof tr !== 'string' || !tr) continue;
        state.attrStorage.push({ el: at.el, attr: at.attr, raw: at.raw });
        try { at.el.setAttribute(at.attr, tr); applied++; } catch (e) {}
      }
      if (plan.docTitle && typeof map[plan.docTitle.key] === 'string' && map[plan.docTitle.key] && document.title === plan.docTitle.raw) {
        state.titleBackup = plan.docTitle.raw;
        document.title = map[plan.docTitle.key];
        applied++;
      }
      state.translated = applied > 0;
      return { ok: true, applied: applied };
    };
    const restore = () => {
      let n = 0;
      for (let i = state.storage.length - 1; i >= 0; i--) {
        const s = state.storage[i];
        try { if (s.node) { s.node.nodeValue = s.raw; n++; } } catch (e) {}
      }
      for (let i = state.attrStorage.length - 1; i >= 0; i--) {
        const s = state.attrStorage[i];
        try { if (s.el) { s.el.setAttribute(s.attr, s.raw); n++; } } catch (e) {}
      }
      if (state.titleBackup != null) {
        try { document.title = state.titleBackup; n++; } catch (e) {}
        state.titleBackup = null;
      }
      state.storage = [];
      state.attrStorage = [];
      state.translated = false;
      state.plan = null;
      return n;
    };
    window.__auroraTrans = { collect: collect, apply: apply, restore: restore, isTranslated: () => state.translated };
    return { ok: true, ready: true, translated: false };
  })()`;

  /** 支持的目标语言（与主进程 normalizeTranslateLang 保持一致） */
  const TRANS_LANGS = [
    { code: 'zh-CN', label: '简体中文' },
    { code: 'zh-TW', label: '繁體中文' },
    { code: 'en', label: 'English' },
    { code: 'ja', label: '日本語' },
    { code: 'ko', label: '한국어' },
    { code: 'fr', label: 'Français' },
    { code: 'de', label: 'Deutsch' },
    { code: 'es', label: 'Español' },
    { code: 'ru', label: 'Русский' },
    { code: 'pt', label: 'Português' },
    { code: 'it', label: 'Italiano' },
    { code: 'ar', label: 'العربية' },
    { code: 'th', label: 'ไทย' },
    { code: 'vi', label: 'Tiếng Việt' },
    { code: 'tr', label: 'Türkçe' },
    { code: 'nl', label: 'Nederlands' }
  ];

  const translate = { busy: false, tabId: null, pop: null };
  let lastTranslate = null;

  function normLang(code) {
    const raw = String(code || '').trim();
    if (!raw) return '';
    const k = raw.toLowerCase().replace(/_/g, '-');
    const alias = {
      zh: 'zh-CN', 'zh-cn': 'zh-CN', 'zh-hans': 'zh-CN', 'zh-sg': 'zh-CN', 'zh-hans-cn': 'zh-CN',
      'zh-tw': 'zh-TW', 'zh-hk': 'zh-TW', 'zh-mo': 'zh-TW', 'zh-hant': 'zh-TW', 'zh-hant-tw': 'zh-TW',
      'pt-br': 'pt', 'pt-pt': 'pt', 'en-us': 'en', 'en-gb': 'en'
    };
    if (alias[k]) return alias[k];
    const exact = TRANS_LANGS.find((x) => x.code.toLowerCase() === k);
    if (exact) return exact.code;
    const base = k.split('-')[0];
    const hit = TRANS_LANGS.find((x) => x.code.toLowerCase() === base || x.code.toLowerCase().split('-')[0] === base);
    return hit ? hit.code : '';
  }

  function langLabel(code) {
    const c = normLang(code) || String(code || '');
    const hit = TRANS_LANGS.find((x) => x.code === c);
    return hit ? hit.label : (c ? c.toUpperCase() : t('自动'));
  }

  function translateTargetLang() {
    return normLang(state.settings && state.settings.translateTarget) || 'zh-CN';
  }

  function guessSourceLang(texts, htmlLang) {
    const html = normLang(htmlLang);
    if (html) return html;
    const sample = (texts || []).slice(0, 40).join(' ').slice(0, 800);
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

  /* ---- 语言选择浮层 ---- */

  function closeTranslatePopover() {
    if (translate.pop) {
      try { translate.pop.remove(); } catch { /* ignore */ }
      translate.pop = null;
    }
    const more = $('btn-translate-more');
    if (more) more.classList.remove('open');
  }

  function openTranslatePopover(anchor) {
    if (translate.pop) { closeTranslatePopover(); return null; }
    closeMenus();
    const cur = translateTargetLang();
    const pop = document.createElement('div');
    pop.className = 'trans-pop';
    pop.id = 'trans-pop';
    pop.setAttribute('role', 'menu');
    pop.setAttribute('aria-label', t('选择翻译语言'));
    pop.innerHTML = `<div class="trans-pop-head">
        <div class="trans-pop-title">${escapeHtml(t('翻译为'))}</div>
        <div class="trans-pop-cur">${escapeHtml(t('当前'))} · ${escapeHtml(langLabel(cur))}</div>
      </div>
      <div class="trans-pop-grid">
        ${TRANS_LANGS.map((l) => `<div class="trans-pop-item${l.code === cur ? ' on' : ''}" role="menuitemradio" aria-checked="${l.code === cur ? 'true' : 'false'}" data-lang="${l.code}"><span class="lang">${escapeHtml(l.label)}</span><span class="code">${escapeHtml(l.code)}</span></div>`).join('')}
      </div>
      <div class="trans-pop-foot">${escapeHtml(t('点击切换目标语言，当前页已翻译时直接重译为新语言。'))}</div>`;
    document.body.appendChild(pop);
    translate.pop = pop;

    let r = null;
    if (anchor && anchor.getBoundingClientRect) r = anchor.getBoundingClientRect();
    if (!r) {
      const more = $('btn-translate-more');
      if (more && !more.hidden) r = more.getBoundingClientRect();
      else if ($('btn-pagemenu')) r = $('btn-pagemenu').getBoundingClientRect();
    }
    const pw = pop.offsetWidth;
    const ph = pop.offsetHeight;
    let left = r ? r.right - pw : window.innerWidth - pw - 16;
    let top = r ? r.bottom + 10 : 104;
    left = Math.max(8, Math.min(left, window.innerWidth - pw - 8));
    if (top + ph > window.innerHeight - 8) top = Math.max(8, r ? r.top - ph - 10 : window.innerHeight - ph - 8);
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;
    const more = $('btn-translate-more');
    if (more) more.classList.add('open');

    pop.querySelectorAll('.trans-pop-item').forEach((row) => {
      row.addEventListener('click', (e) => {
        e.stopPropagation();
        switchTranslateTarget(row.dataset.lang);
      });
    });
    return pop;
  }

  function translatePopState() {
    const pop = document.querySelector('.trans-pop');
    if (!pop) return { open: false };
    const b = pop.getBoundingClientRect();
    return {
      open: true,
      rect: { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) },
      cur: (pop.querySelector('.trans-pop-cur') || {}).textContent || '',
      items: [...pop.querySelectorAll('.trans-pop-item')].map((x) => ({
        code: x.dataset.lang,
        label: (x.querySelector('.lang') || {}).textContent || '',
        on: x.classList.contains('on')
      }))
    };
  }

  function translateLangMenuItems() {
    const cur = translateTargetLang();
    return TRANS_LANGS.map((l) => ({
      id: 'tl-' + l.code,
      label: `${l.code === cur ? '✓ ' : ''}${l.label}`,
      action: () => switchTranslateTarget(l.code)
    }));
  }

  /* ---- 翻译 / 切换目标语言 ---- */

  async function switchTranslateTarget(code) {
    const target = normLang(code);
    if (!target) return '';
    closeTranslatePopover();
    await saveSettings({ translateTarget: target });
    const tab = activeTab();
    if (tab && tab.translated && !translate.busy) {
      if ((tab.translateLang || '') === target) {
        showToast(`${t('当前已是')}${langLabel(target)}`, 1600);
      } else {
        await translateTab(tab, target);
      }
    } else {
      showToast(`${t('翻译语言')}：${langLabel(target)}`, 1600);
    }
    updateChrome();
    return target;
  }

  async function translateTab(tab, targetPref) {
    if (!adCleanable(tab)) { showToast(t('当前页面不支持翻译')); return { ok: false }; }
    if (translate.busy) return { ok: false };
    translate.busy = true;
    translate.tabId = tab.id;
    if (tab.id === state.activeId) updateChrome();
    try {
      await adCleanEval(tab, TRANS_CODE, true);
      if (tab.translated) {
        await adCleanEval(tab, 'window.__auroraTrans ? window.__auroraTrans.restore() : 0', true);
        tab.translated = false;
      }
      const info = await adCleanEval(tab, 'window.__auroraTrans ? window.__auroraTrans.collect() : null', true);
      if (!info || !Array.isArray(info.texts) || !info.texts.length) {
        showToast(t('这一页没有需要翻译的文字'));
        return { ok: false };
      }
      const pref = normLang(targetPref) || translateTargetLang();
      const src = guessSourceLang(info.texts, info.htmlLang);
      let target = pref;
      let reversed = false;
      if (src === pref) {
        target = pref === 'en' ? 'zh-CN' : 'en';
        reversed = true;
      }
      const res = await api.translate.texts({ texts: info.texts, target, source: src }).catch(() => null);
      const detected = normLang(res && res.detected) || src;
      lastTranslate = {
        ok: !!(res && res.ok),
        target,
        src,
        detected,
        reversed,
        count: info.texts.length,
        provider: res && res.provider
      };
      if (!res || !res.ok) {
        showToast(t('翻译失败，请检查网络后重试'), 2600);
        return { ok: false };
      }
      const map = {};
      for (let i = 0; i < info.texts.length; i++) map[info.texts[i]] = res.texts[i];
      const applied = await adCleanEval(tab, `window.__auroraTrans.apply(${JSON.stringify(map)})`, true);
      if (applied && applied.applied > 0) {
        tab.translated = true;
        tab.translateLang = target;
        tab.translateSrc = detected;
        if (reversed) {
          showToast(`${t('原文已是')}${langLabel(pref)}，${t('已译为')}${langLabel(target)} · ${applied.applied} ${t('处')}`, 2600);
        } else {
          showToast(`${t('已翻译')}：${langLabel(detected)} → ${langLabel(target)} · ${applied.applied} ${t('处')}`, 2400);
        }
        return { ok: true, target, detected, applied: applied.applied };
      }
      showToast(t('这一页没有需要翻译的文字'));
      return { ok: false };
    } finally {
      translate.busy = false;
      translate.tabId = null;
      if (tab.id === state.activeId) updateChrome();
    }
  }

  async function toggleTranslate(tab) {
    if (!adCleanable(tab)) { showToast(t('当前页面不支持翻译')); return { ok: false }; }
    if (translate.busy) return { ok: false };
    if (tab.translated) {
      closeTranslatePopover();
      const res = await adCleanEval(tab, 'window.__auroraTrans ? window.__auroraTrans.restore() : 0', true);
      tab.translated = false;
      tab.translateLang = '';
      tab.translateSrc = '';
      if (tab.id === state.activeId) updateChrome();
      showToast(typeof res === 'number' && res > 0 ? t('已还原为原文') : t('已显示原文'));
      return { ok: false };
    }
    return translateTab(tab);
  }

  /* ------------------------------ 框选截图 ------------------------------ */

  let shotPick = null;
  let lastCapture = null;

  function cancelRegionShot() {
    if (!shotPick) return;
    const p = shotPick;
    shotPick = null;
    try { p.overlay.remove(); } catch { /* ignore */ }
    window.removeEventListener('keydown', p.onKey, true);
  }

  async function finishRegionShot(rect) {
    const tab = shotPick && shotPick.tab ? shotPick.tab : activeTab();
    const mode = (shotPick && shotPick.mode) || '';
    cancelRegionShot();
    if (!tab) return null;
    const res = await captureTab(tab, false, rect);
    if (res && res.ok && mode && res.path) {
      setTimeout(() => { runVisionOnFile(mode, res.path).catch(() => {}); }, 140);
    }
    return res;
  }

  function startRegionShot(tab, mode = '') {
    if (shotPick) { cancelRegionShot(); return; }
    if (!tab || !tab.view || !tab.wcId || !adCleanable(tab)) { showToast(t('当前页面无法截图')); return; }
    const host = els.webviews;
    const vr = tab.view.getBoundingClientRect();
    const hr = host.getBoundingClientRect();
    if (vr.width < 4 || vr.height < 4) { showToast(t('当前页面无法截图')); return; }
    const overlay = document.createElement('div');
    overlay.className = 'shot-overlay';
    overlay.id = 'shot-overlay';
    overlay.style.left = `${vr.left - hr.left}px`;
    overlay.style.top = `${vr.top - hr.top}px`;
    overlay.style.width = `${vr.width}px`;
    overlay.style.height = `${vr.height}px`;
    const hint = document.createElement('div');
    hint.className = 'shot-hint';
    hint.textContent = mode === 'ocr'
      ? t('拖动鼠标框选要识别的文字区域 · Esc 取消')
      : mode === 'qr' ? t('拖动鼠标框选二维码所在区域 · Esc 取消') : t('拖动鼠标框选截图区域 · Esc 取消');
    overlay.appendChild(hint);
    const box = document.createElement('div');
    box.className = 'shot-box';
    box.hidden = true;
    overlay.appendChild(box);
    const sizeTag = document.createElement('div');
    sizeTag.className = 'shot-size';
    sizeTag.hidden = true;
    overlay.appendChild(sizeTag);
    host.appendChild(overlay);

    const rect = { w: vr.width, h: vr.height };
    let sx = 0, sy = 0, dragging = false, dirty = false;
    const clampPos = (e) => {
      const r = overlay.getBoundingClientRect();
      return {
        x: Math.max(0, Math.min(rect.w, e.clientX - r.left)),
        y: Math.max(0, Math.min(rect.h, e.clientY - r.top))
      };
    };
    const sel = (e) => {
      const p = clampPos(e);
      return {
        x: Math.min(sx, p.x),
        y: Math.min(sy, p.y),
        w: Math.abs(p.x - sx),
        h: Math.abs(p.y - sy)
      };
    };
    const paint = (s) => {
      box.hidden = false;
      box.style.left = `${s.x}px`;
      box.style.top = `${s.y}px`;
      box.style.width = `${s.w}px`;
      box.style.height = `${s.h}px`;
      sizeTag.hidden = false;
      sizeTag.textContent = `${Math.round(s.w)} × ${Math.round(s.h)}`;
      const left = Math.min(Math.max(4, s.x + 6), Math.max(4, rect.w - 96));
      const top = s.y > 30 ? s.y - 27 : Math.min(rect.h - 26, s.y + s.h + 8);
      sizeTag.style.left = `${left}px`;
      sizeTag.style.top = `${top}px`;
    };
    const onMove = (e) => {
      if (!dragging) return;
      const s = sel(e);
      if (s.w > 0 || s.h > 0) dirty = true;
      paint(s);
    };
    const onUp = (e) => {
      if (!dragging) return;
      dragging = false;
      const s = sel(e);
      if (s.w < 6 || s.h < 6) {
        if (dirty) { box.hidden = true; sizeTag.hidden = true; }
        return;
      }
      finishRegionShot({
        x: Math.round(s.x),
        y: Math.round(s.y),
        width: Math.max(1, Math.round(s.w)),
        height: Math.max(1, Math.round(s.h))
      });
    };
    const onDown = (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      const p = clampPos(e);
      sx = p.x; sy = p.y;
      dragging = true;
      dirty = false;
      paint({ x: sx, y: sy, w: 0, h: 0 });
    };
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cancelRegionShot(); }
    };
    overlay.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('keydown', onKey, true);
    shotPick = { tab, overlay, onKey, rect, mode };
  }

  /* ------------------------------ 截图识字 / 二维码识别 ------------------------------ */

  function closeVisionModal() {
    if (!visionModal) return;
    const layer = visionModal;
    visionModal = null;
    if (layer._onKey) window.removeEventListener('keydown', layer._onKey, true);
    try { layer.remove(); } catch { /* ignore */ }
  }

  function visionCopy(text, btn) {
    copyText(text).then(() => {
      if (btn) {
        const old = btn.textContent;
        btn.textContent = t('已复制');
        setTimeout(() => { if (btn.isConnected) btn.textContent = old; }, 1200);
      }
    });
  }

  function renderVisionResult(layer, mode, res) {
    const body = layer.querySelector('.vis-body');
    const foot = layer.querySelector('.vis-foot');
    if (!body || !foot) return;
    const ok = !!(res && res.ok);
    if (mode === 'ocr') {
      const text = ok ? String(res.text || '').trim() : '';
      if (ok && text) {
        body.innerHTML = `
          <div class="vis-meta">${escapeHtml(t('识别到 {n} 个字符', { n: text.length }))}${res.lang ? ` · ${escapeHtml(res.lang)}` : ''}</div>
          <textarea class="vis-text" readonly spellcheck="false">${escapeHtml(text)}</textarea>`;
        const copyBtn = document.createElement('button');
        copyBtn.className = 'btn primary sm';
        copyBtn.textContent = t('复制全部文字');
        copyBtn.addEventListener('click', () => visionCopy(text, copyBtn));
        foot.innerHTML = '';
        foot.appendChild(copyBtn);
        const again = document.createElement('button');
        again.className = 'btn ghost sm';
        again.textContent = t('重新框选');
        again.addEventListener('click', () => { closeVisionModal(); startRegionShot(activeTab(), 'ocr'); });
        foot.appendChild(again);
        const done = document.createElement('button');
        done.className = 'btn ghost sm';
        done.textContent = t('关闭');
        done.addEventListener('click', closeVisionModal);
        foot.appendChild(done);
      } else {
        body.innerHTML = `<div class="vis-empty">${escapeHtml(ok ? t('没有识别到文字，换一块更清晰的区域试试') : t('文字识别失败：{err}', { err: (res && res.error) || '未知错误' }))}</div>`;
        const again = document.createElement('button');
        again.className = 'btn primary sm';
        again.textContent = t('重新框选');
        again.addEventListener('click', () => { closeVisionModal(); startRegionShot(activeTab(), 'ocr'); });
        const done = document.createElement('button');
        done.className = 'btn ghost sm';
        done.textContent = t('关闭');
        done.addEventListener('click', closeVisionModal);
        foot.innerHTML = '';
        foot.appendChild(again);
        foot.appendChild(done);
      }
      return;
    }

    // 二维码
    const text = ok ? String(res.text || '') : '';
    if (ok && text) {
      const isUrl = /^https?:\/\//i.test(text);
      body.innerHTML = `
        <div class="vis-meta">${escapeHtml(t('识别结果'))}</div>
        <div class="vis-qr-text">${escapeHtml(text)}</div>`;
      foot.innerHTML = '';
      if (isUrl) {
        const open = document.createElement('button');
        open.className = 'btn primary sm';
        open.textContent = t('打开链接');
        open.addEventListener('click', () => { closeVisionModal(); createTab({ url: text }); });
        foot.appendChild(open);
      }
      const copyBtn = document.createElement('button');
      copyBtn.className = isUrl ? 'btn ghost sm' : 'btn primary sm';
      copyBtn.textContent = t('复制内容');
      copyBtn.addEventListener('click', () => visionCopy(text, copyBtn));
      foot.appendChild(copyBtn);
      const again = document.createElement('button');
      again.className = 'btn ghost sm';
      again.textContent = t('重新框选');
      again.addEventListener('click', () => { closeVisionModal(); startRegionShot(activeTab(), 'qr'); });
      foot.appendChild(again);
      const done = document.createElement('button');
      done.className = 'btn ghost sm';
      done.textContent = t('关闭');
      done.addEventListener('click', closeVisionModal);
      foot.appendChild(done);
    } else {
      const notFound = res && res.error === 'not-found';
      body.innerHTML = `<div class="vis-empty">${escapeHtml(notFound ? t('没有识别到二维码，换一张更清晰的截图试试') : t('二维码识别失败：{err}', { err: (res && res.error) || '未知错误' }))}</div>`;
      const again = document.createElement('button');
      again.className = 'btn primary sm';
      again.textContent = t('重新框选');
      again.addEventListener('click', () => { closeVisionModal(); startRegionShot(activeTab(), 'qr'); });
      const done = document.createElement('button');
      done.className = 'btn ghost sm';
      done.textContent = t('关闭');
      done.addEventListener('click', closeVisionModal);
      foot.innerHTML = '';
      foot.appendChild(again);
      foot.appendChild(done);
    }
  }

  async function runVisionOnFile(mode, filePath) {
    closeVisionModal();
    const layer = document.createElement('div');
    layer.className = 'vis-backdrop';
    layer.innerHTML = `
      <div class="vis-card" role="dialog" aria-modal="true">
        <div class="vis-head">
          <div class="vis-ico">${mode === 'ocr' ? SVG.ocr : SVG.qr}</div>
          <div class="vis-head-text">
            <div class="vis-title">${mode === 'ocr' ? escapeHtml(t('文字识别')) : escapeHtml(t('二维码识别'))}</div>
            <div class="vis-sub">${escapeHtml(mode === 'ocr' ? t('正在识别截图中的文字…') : t('正在查找截图中的二维码…'))}</div>
          </div>
          <button class="mini-btn vis-close" title="${escapeHtml(t('关闭'))}">${SVG.close}</button>
        </div>
        <div class="vis-body"><div class="vis-loading"><span class="vis-spinner"></span>${escapeHtml(t('识别中…'))}</div></div>
        <div class="vis-foot"></div>
      </div>`;
    document.body.appendChild(layer);
    visionModal = layer;
    const close = () => { if (visionModal === layer) closeVisionModal(); };
    layer.addEventListener('mousedown', (e) => { if (e.target === layer) close(); });
    layer.querySelector('.vis-close').addEventListener('click', close);
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    };
    layer._onKey = onKey;
    window.addEventListener('keydown', onKey, true);

    lastVision = { mode, path: filePath, status: 'loading', result: null };
    let res = null;
    try {
      res = mode === 'ocr' ? await api.vision.ocr({ path: filePath }) : await api.vision.qr({ path: filePath });
    } catch (err) {
      res = { ok: false, error: (err && err.message) || 'failed' };
    }
    lastVision = { mode, path: filePath, status: res && res.ok ? 'done' : 'error', result: res };
    if (visionModal !== layer) return res;
    const sub = layer.querySelector('.vis-sub');
    if (sub) sub.textContent = mode === 'ocr'
      ? (res && res.ok && String(res.text || '').trim() ? t('识别完成，可直接复制或继续框选') : t('识别完成'))
      : t('识别完成');
    renderVisionResult(layer, mode, res);
    return res;
  }

  /* ------------------------------ 自动更新 ------------------------------ */

  const updateState = { info: null, checking: false, downloading: false, ready: false, progress: 0, received: 0, total: 0, error: '', dialog: null };

  function fmtBytes(n) {
    const v = Number(n) || 0;
    if (v >= 1024 * 1024 * 1024) return `${(v / (1024 * 1024 * 1024)).toFixed(2)} GB`;
    if (v >= 1024 * 1024) return `${(v / (1024 * 1024)).toFixed(1)} MB`;
    if (v >= 1024) return `${Math.round(v / 1024)} KB`;
    return `${v} B`;
  }

  function setMenuUpdateDot(on) {
    const btn = $('btn-menu');
    if (btn) btn.classList.toggle('has-update', !!on);
  }

  function closeUpdateDialog() {
    if (updateState.dialog) {
      try { updateState.dialog.remove(); } catch { /* ignore */ }
      updateState.dialog = null;
    }
  }

  function paintUpdateDialog() {
    const info = updateState.info;
    if (!updateState.dialog || !info) return;
    const prog = $('upd-progress');
    const fill = $('upd-bar-fill');
    const status = $('upd-prog-status');
    const pct = $('upd-prog-pct');
    const err = $('upd-err');
    const go = $('upd-go');
    const later = $('upd-later');
    const cancel = $('upd-cancel');
    const showProg = updateState.downloading || updateState.ready || updateState.progress > 0;
    if (prog) prog.hidden = !showProg;
    if (fill) fill.style.width = `${Math.max(0, Math.min(100, updateState.progress))}%`;
    if (pct) pct.textContent = updateState.downloading || updateState.ready || updateState.progress > 0 ? `${updateState.progress}%` : '';
    if (status) {
      if (updateState.downloading) {
        status.textContent = `${t('正在下载…')} ${fmtBytes(updateState.received)}${updateState.total ? ' / ' + fmtBytes(updateState.total) : ''}`;
      } else if (updateState.ready) status.textContent = t('下载完成，准备安装');
      else status.textContent = '';
    }
    if (err) {
      err.hidden = !updateState.error;
      err.textContent = updateState.error || '';
    }
    const canAuto = !!(info.asset && /\.exe$/i.test(info.asset.name || ''));
    if (go) {
      go.hidden = updateState.downloading;
      go.textContent = updateState.ready ? t('重启并安装') : updateState.error ? t('重试下载') : (canAuto ? t('下载并安装') : t('前往下载'));
    }
    if (later) later.hidden = updateState.downloading;
    if (cancel) cancel.hidden = !updateState.downloading;
  }

  function showUpdateDialog(info) {
    closeUpdateDialog();
    updateState.info = info;
    updateState.error = '';
    const wrap = document.createElement('div');
    wrap.className = 'upd-backdrop';
    wrap.id = 'upd-backdrop';
    const sizeText = info.asset && info.asset.size ? fmtBytes(info.asset.size) : '';
    const notes = String(info.notes || '').trim();
    wrap.innerHTML = `<div class="upd-card" role="dialog" aria-modal="true" aria-label="${escapeHtml(t('软件更新'))}">
        <div class="upd-head">
          <div class="upd-badge">${SVG.update}</div>
          <div style="min-width:0">
            <div class="upd-title">${escapeHtml(t('发现新版本'))}<span class="upd-ver">v${escapeHtml(info.latest)}</span></div>
            <div class="upd-sub">${escapeHtml(t('当前版本'))} v${escapeHtml(info.current)}${sizeText ? ` · ${escapeHtml(sizeText)}` : ''}</div>
          </div>
        </div>
        ${notes ? `<div class="upd-notes">${escapeHtml(notes)}</div>` : ''}
        <div class="upd-progress" id="upd-progress" hidden>
          <div class="upd-bar"><i id="upd-bar-fill"></i></div>
          <div class="upd-prog-text"><span id="upd-prog-status"></span><span id="upd-prog-pct"></span></div>
        </div>
        <div class="upd-err" id="upd-err" hidden></div>
        <div class="upd-foot">
          <button class="btn ghost" id="upd-release" type="button">${escapeHtml(t('打开发布页'))}</button>
          <button class="btn ghost" id="upd-cancel" type="button" hidden>${escapeHtml(t('取消下载'))}</button>
          <span class="spacer"></span>
          <button class="btn ghost" id="upd-later" type="button">${escapeHtml(t('稍后'))}</button>
          <button class="btn primary" id="upd-go" type="button"></button>
        </div>
      </div>`;
    document.body.appendChild(wrap);
    updateState.dialog = wrap;

    $('upd-later').addEventListener('click', () => { if (!updateState.downloading) closeUpdateDialog(); });
    $('upd-release').addEventListener('click', () => { api.update.openRelease({ url: info.page }).catch(() => {}); });
    $('upd-cancel').addEventListener('click', async () => { await api.update.cancel().catch(() => {}); });
    $('upd-go').addEventListener('click', async () => {
      if (updateState.ready) {
        const res = await api.update.install().catch(() => null);
        if (res && res.ok) {
          showToast(res.simulated ? t('模拟安装已触发') : t('正在启动安装程序…'));
          if (!res.simulated) closeUpdateDialog();
        } else if (res && res.error === 'dev-mode') {
          showToast(t('开发模式下不会自动安装，请在安装版中体验'), 2600);
        } else {
          showToast(t('启动安装程序失败'));
        }
        return;
      }
      startUpdateDownload(info);
    });
    wrap.addEventListener('mousedown', (e) => {
      if (e.target === wrap && !updateState.downloading) closeUpdateDialog();
    });
    paintUpdateDialog();
  }

  async function startUpdateDownload(info) {
    if (!info) return;
    if (!info.asset) {
      api.update.openRelease({ url: info.page }).catch(() => {});
      return;
    }
    if (updateState.downloading) return;
    updateState.downloading = true;
    updateState.ready = false;
    updateState.error = '';
    updateState.progress = 0;
    updateState.received = 0;
    updateState.total = Number(info.asset.size) || 0;
    paintUpdateDialog();
    const res = await api.update.download({ url: info.asset.url, name: info.asset.name, size: info.asset.size }).catch(() => null);
    updateState.downloading = false;
    if (res && res.ok) {
      updateState.ready = true;
      updateState.progress = 100;
      updateState.received = Number(res.bytes) || updateState.received;
    } else if (res && res.error === 'cancelled') {
      updateState.progress = 0;
    } else {
      updateState.error = t('下载失败，请检查网络后重试');
    }
    paintUpdateDialog();
  }

  async function checkUpdateApp(interactive = true) {
    if (updateState.checking) return updateState.info;
    updateState.checking = true;
    if (interactive) showToast(t('正在检查更新…'), 1500);
    const res = await api.update.check().catch(() => null);
    updateState.checking = false;
    if (!res || !res.ok) {
      if (interactive) showToast(t('检查更新失败，请检查网络'), 2400);
      return null;
    }
    updateState.info = res;
    setMenuUpdateDot(!!res.hasUpdate);
    if (res.hasUpdate) {
      showUpdateDialog(res);
    } else if (interactive) {
      showToast(`${t('已是最新版本')} · v${res.current}`, 2200);
    }
    return res;
  }

  /* ==========================================================================
   1.44.0 新增功能：鼠标手势 / 超级拖拽 / 标签预览 / 稍后读 / 媒体嗅探 /
   录屏 / 密码生成器 / AI 侧栏 / 另存为 PDF
   ========================================================================== */

  const GESTURES = {
    L: { name: '后退', run: (tab) => { if (tab && tab.canBack) viewCall(tab, 'goBack'); } },
    R: { name: '前进', run: (tab) => { if (tab && tab.canForward) viewCall(tab, 'goForward'); } },
    U: { name: '回到顶部', run: (tab) => runInPage(tab, 'window.scrollTo({top:0,behavior:"smooth"})') },
    D: { name: '滚动到底部', run: (tab) => runInPage(tab, 'window.scrollTo({top:document.documentElement.scrollHeight,behavior:"smooth"})') },
    UD: { name: '刷新页面', run: (tab) => viewCall(tab, 'reload') },
    DU: { name: '刷新页面', run: (tab) => viewCall(tab, 'reload') },
    LR: { name: '关闭当前标签页', run: (tab) => { if (tab) closeTab(tab.id); } },
    RL: { name: '新建标签页', run: () => createTab({}) },
    DR: { name: '关闭当前标签页', run: (tab) => { if (tab) closeTab(tab.id); } },
    RD: { name: '恢复刚关闭的标签页', run: () => reopenTab() },
    LU: { name: '恢复刚关闭的标签页', run: () => reopenTab() }
  };

  function runInPage(tab, code) {
    if (!tab || !tab.view) return;
    try { tab.view.executeJavaScript(code).catch(() => {}); } catch { /* ignore */ }
  }

  function jobActive() {
    try {
      if (typeof shotPick !== 'undefined' && shotPick) return true;
      if (adclean && adclean.picking) return true;
    } catch { /* ignore */ }
    return false;
  }

  function onMouseGesture(tab, msg) {
    const pattern = String(msg.pattern || '');
    const g = GESTURES[pattern];
    if (msg.phase === 'move') {
      if (g) showToast(`手势：${g.name}`, 800);
      else if (pattern) showToast(`手势：${pattern}`, 800);
      return;
    }
    if (msg.phase !== 'end' || !pattern) return;
    hideSelBar();
    if (!g) {
      if (pattern.length >= 2) showToast(`未定义的手势：${pattern}`, 1600);
      return;
    }
    showToast(`手势：${g.name}`, 1200);
    try { g.run(tab); } catch { /* ignore */ }
  }

  function onSuperDrag(tab, msg) {
    if (state.settings.superDrag === false) return;
    if (msg && msg.url && /^https?:\/\//i.test(msg.url)) {
      createTab({ url: msg.url, activate: false });
      showToast('已在新标签页打开链接（后台）', 1500);
      return;
    }
    if (msg && msg.text) {
      const q = String(msg.text).trim();
      if (!q) return;
      createTab({ url: searchUrl(q.slice(0, 200)) });
      showToast('已用选中文字搜索', 1500);
    }
  }

  /* ------------------------------ 标签悬停预览 ------------------------------ */

  function hideTabPreview() {
    clearTimeout(tabPreviewTimer);
    tabPreviewTimer = 0;
    tabPreviewTabId = null;
    const el = $('tab-preview');
    if (el) el.hidden = true;
  }

  async function showTabPreview(tabEl, tab) {
    const box = $('tab-preview');
    if (!box || !tab || !tabEl || !document.body.contains(tabEl)) return;
    const img = $('tab-preview-img');
    const tt = $('tab-preview-title');
    const tu = $('tab-preview-url');
    tabPreviewTabId = tab.id;
    if (tt) tt.textContent = tab.title || tab.url || '';
    if (tu) tu.textContent = prettyUrl(tab.url || '');
    if (img) { img.hidden = true; img.removeAttribute('src'); }
    box.hidden = false;
    const rect = tabEl.getBoundingClientRect();
    const w = 228;
    const h = box.offsetHeight || 120;
    let left = Math.min(window.innerWidth - w - 8, Math.max(8, rect.left + rect.width / 2 - w / 2));
    let top = rect.bottom + 6;
    if (top + h > window.innerHeight - 8) top = Math.max(8, rect.top - h - 6);
    box.style.left = `${Math.round(left)}px`;
    box.style.top = `${Math.round(top)}px`;
    // 抓一帧缩略图
    if (tab.view && !tab.sleeping && !tab.pendingUrl && typeof tab.view.capturePage === 'function') {
      try {
        const shot = await tab.view.capturePage();
        if (tabPreviewTabId !== tab.id || !shot || shot.isEmpty()) return;
        const url = shot.resize({ width: 456 }).toDataURL();
        if (!url) return;
        img.src = url;
        img.hidden = false;
        // 缩略图加载后高度变化，重新校正位置
        const newH = box.offsetHeight || h;
        if (top + newH > window.innerHeight - 8) {
          box.style.top = `${Math.max(8, rect.top - newH - 6)}px`;
        }
      } catch { /* 抓帧失败只显示标题与网址 */ }
    }
  }

  function initTabPreview() {
    [els.tabs, els.sideTabs].forEach((box) => {
      if (!box) return;
      box.addEventListener('mouseover', (e) => {
        const tabEl = e.target.closest ? e.target.closest('.tab') : null;
        if (!tabEl) return;
        if (tabPreviewTabId === tabEl.dataset.id) { clearTimeout(tabPreviewTimer); return; }
        const tab = state.tabs.find((t) => t.id === tabEl.dataset.id);
        clearTimeout(tabPreviewTimer);
        if (!tab || tab.id === state.activeId || tab.sleeping || !tab.view) { hideTabPreview(); return; }
        tabPreviewTimer = setTimeout(() => showTabPreview(tabEl, tab), 420);
      });
      box.addEventListener('mouseout', (e) => {
        const from = e.target.closest ? e.target.closest('.tab') : null;
        if (!from) return;
        const to = e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest('.tab') : null;
        if (to !== from) hideTabPreview();
      });
      box.addEventListener('scroll', hideTabPreview, true);
      box.addEventListener('mouseleave', hideTabPreview);
      box.addEventListener('mousedown', hideTabPreview, true);
    });
    window.addEventListener('blur', hideTabPreview);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hideTabPreview(); }, true);
  }

  /* ------------------------------ 稍后读 ------------------------------ */

  async function refreshReadLater() {
    try {
      const list = await api.readLater.list();
      readLater.list = Array.isArray(list) ? list : [];
    } catch { readLater.list = []; }
    return readLater.list;
  }

  function renderReadLaterList(query = readLater.query) {
    const box = $('rl-list');
    if (!box) return;
    const q = String(query || '').trim().toLowerCase();
    const items = readLater.list.filter((r) => !q || (r.title || '').toLowerCase().includes(q) || (r.url || '').toLowerCase().includes(q));
    box.innerHTML = '';
    if (!items.length) {
      box.innerHTML = `<div class="empty">${q ? t('没有匹配的条目') : t('还没有稍后读<br/>在网页上选中文字后用划词条保存，或点下方“收藏当前页”')}</div>`;
      return;
    }
    items.forEach((it) => {
      const row = document.createElement('div');
      row.className = 'row' + (it.read ? ' rl-read' : '');
      row.title = `${it.title}\n${it.url}`;
      row.appendChild(iconBox(it.url, it.title, 'row-fav'));
      const main = document.createElement('div');
      main.className = 'row-main';
      main.innerHTML = `<div class="row-title">${escapeHtml(it.title || it.url)}</div>
        <div class="row-sub">${escapeHtml(prettyUrl(it.url))}</div>
        ${it.excerpt ? `<div class="rl-excerpt">${escapeHtml(it.excerpt)}</div>` : ''}`;
      row.appendChild(main);
      const actions = document.createElement('div');
      actions.className = 'row-actions';
      const mark = document.createElement('button');
      mark.className = 'mini-btn';
      mark.title = it.read ? t('标记为未读') : t('标记为已读');
      mark.innerHTML = it.read
        ? '<svg viewBox="0 0 16 16" fill="none"><path d="M3.2 8.2 6.4 11.4 12.8 4.6" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>'
        : '<svg viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="5" stroke="currentColor" stroke-width="1.2"/></svg>';
      mark.addEventListener('click', async (e) => {
        e.stopPropagation();
        await api.readLater.mark({ id: it.id, read: !it.read }).catch(() => {});
        await refreshReadLater();
        renderReadLaterList();
      });
      const del = document.createElement('button');
      del.className = 'mini-btn';
      del.title = t('移除');
      del.innerHTML = '<svg viewBox="0 0 16 16" fill="none"><path d="M3.4 4.6h9.2M6.6 4.6V3.2h2.8v1.4M4.8 4.6l.6 8.2h5.2l.6-8.2" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      del.addEventListener('click', async (e) => {
        e.stopPropagation();
        await api.readLater.remove({ id: it.id }).catch(() => {});
        await refreshReadLater();
        renderReadLaterList();
      });
      actions.appendChild(mark);
      actions.appendChild(del);
      row.appendChild(actions);
      row.addEventListener('click', () => {
        hideTabPreview();
        createTab({ url: it.url });
      });
      box.appendChild(row);
    });
  }

  async function addCurrentToReadLater(tab, urlArg, titleArg, excerpt) {
    const url = urlArg || (tab && tab.url) || '';
    if (!/^https?:\/\//i.test(url)) { showToast('当前页面不能加入稍后读'); return; }
    const res = await api.readLater.add({
      url,
      title: titleArg || (tab && tab.title) || url,
      excerpt: String(excerpt || '').slice(0, 400)
    }).catch(() => null);
    hideSelBar();
    if (!res || !res.ok) { showToast((res && res.error) || '加入稍后读失败'); return; }
    await refreshReadLater();
    if (state.panel === 'readlater') renderReadLaterList();
    showToast(res.duplicated ? '已在稍后读中' : '已加入稍后读', 1600);
  }

  function openReadLater() {
    openPanel('readlater');
    refreshReadLater().then(() => renderReadLaterList()).catch(() => renderReadLaterList());
  }

  /* ------------------------------ 网页媒体嗅探 / 下载 ------------------------------ */

  const mediaCache = new Map(); // wcId -> Map(url -> item)

  function mediaBucket(wcId) {
    let b = mediaCache.get(wcId);
    if (!b) { b = new Map(); mediaCache.set(wcId, b); }
    return b;
  }

  function handleMediaFound(payload) {
    if (!payload || !payload.item || payload.wcId == null) return;
    const bucket = mediaBucket(payload.wcId);
    if (bucket.size >= 80 && !bucket.has(payload.item.url)) return;
    bucket.set(payload.item.url, payload.item);
    if (state.panel === 'media' && activeTab() && activeTab().wcId === payload.wcId) renderMediaList();
    const badge = $('media-count');
    if (badge) {
      const total = bucket.size;
      badge.textContent = total ? String(total) : '';
      badge.hidden = !total;
    }
  }

  function niceMediaName(url, mime) {
    try {
      const u = new URL(url);
      let base = decodeURIComponent((u.pathname.split('/').filter(Boolean).pop() || u.hostname));
      base = base.replace(/[?#].*$/, '');
      if (!/\.(m3u8|mp4|webm|flv|mov|mkv|mp3|m4a|aac|ogg|wav)$/i.test(base)) {
        const ext = /mpegurl/i.test(mime || '') ? '.m3u8' : /audio\//.test(mime || '') ? '.mp3' : '.mp4';
        base += ext;
      }
      return base.length > 60 ? base.slice(0, 56) + base.slice(-4) : base;
    } catch { return 'media'; }
  }

  function fmtBytes(n) {
    n = Number(n) || 0;
    if (n <= 0) return '';
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    if (n < 1024 * 1024 * 1024) return `${(n / 1024 / 1024).toFixed(1)} MB`;
    return `${(n / 1024 / 1024 / 1024).toFixed(2)} GB`;
  }

  async function refreshMediaItems() {
    const tab = activeTab();
    if (!tab || tab.wcId == null) { mediaUI.items = []; return []; }
    mediaUI.wcId = tab.wcId;
    try {
      const list = await api.media.list({ wcId: tab.wcId });
      mediaUI.items = Array.isArray(list) ? list : [];
    } catch { mediaUI.items = []; }
    return mediaUI.items;
  }

  function renderMediaList() {
    const box = $('media-list');
    if (!box) return;
    const tab = activeTab();
    const q = String(($('media-search') && $('media-search').value) || '').trim().toLowerCase();
    const wcId = tab && tab.wcId != null ? tab.wcId : null;
    const fromCache = wcId != null ? [...mediaBucket(wcId).values()] : [];
    const merged = new Map();
    fromCache.forEach((it) => merged.set(it.url, it));
    if (wcId === mediaUI.wcId) mediaUI.items.forEach((it) => merged.set(it.url, it));
    const items = [...merged.values()]
      .filter((it) => !q || (it.url || '').toLowerCase().includes(q) || (it.mime || '').toLowerCase().includes(q))
      .sort((a, b) => (b.size || 0) - (a.size || 0) || (b.ts || 0) - (a.ts || 0));
    box.innerHTML = '';
    const hint = $('media-hint');
    if (!items.length) {
      if (hint) hint.hidden = false;
      box.innerHTML = `<div class="empty">${t('本页暂未嗅探到媒体<br/>先播放视频/音乐，再点“重新嗅探”')}</div>`;
      return;
    }
    if (hint) hint.hidden = true;
    items.forEach((it) => {
      const row = document.createElement('div');
      row.className = 'row media-item';
      row.title = it.url;
      const kind = it.hls ? 'HLS' : (it.kind === 'audio' ? '音频' : '视频');
      const main = document.createElement('div');
      main.className = 'row-main';
      const name = niceMediaName(it.url, it.mime);
      const subParts = [safeHost(it.url) || prettyUrl(it.url)];
      if (it.size) subParts.push(fmtBytes(it.size));
      if (it.mime) subParts.push(it.mime);
      main.innerHTML = `<div class="row-title">${escapeHtml(name)}<span class="media-badge">${kind}</span></div>
        <div class="row-sub">${escapeHtml(subParts.filter(Boolean).join(' · '))}</div>`;
      row.appendChild(main);
      const actions = document.createElement('div');
      actions.className = 'row-actions';
      const prog = mediaUI.progress[it.url];
      if (prog && !prog.done) {
        const p = document.createElement('span');
        p.className = 'row-sub';
        p.textContent = prog.total ? `${Math.round((prog.received / prog.total) * 100)}%` : '…';
        actions.appendChild(p);
      } else {
        const dl = document.createElement('button');
        dl.className = 'mini-btn';
        dl.title = t('下载');
        dl.innerHTML = SVG.down;
        dl.addEventListener('click', (e) => {
          e.stopPropagation();
          downloadMediaItem(it, tab);
        });
        actions.appendChild(dl);
      }
      const copy = document.createElement('button');
      copy.className = 'mini-btn';
      copy.title = t('复制媒体地址');
      copy.innerHTML = SVG.copy;
      copy.addEventListener('click', (e) => { e.stopPropagation(); copyText(it.url); });
      actions.appendChild(copy);
      row.appendChild(actions);
      box.appendChild(row);
    });
  }

  async function downloadMediaItem(item, tab) {
    if (!item || !item.url) return;
    const name = niceMediaName(item.url, item.mime).replace(/\.[a-z0-9]+$/i, '');
    if (item.hls) {
      mediaUI.progress[item.url] = { received: 0, total: 0, done: false };
      renderMediaList();
      const res = await api.media.downloadHls({ url: item.url, name, referer: item.referer || (tab && tab.url) || '' }).catch(() => null);
      if (!res || !res.ok) {
        delete mediaUI.progress[item.url];
        renderMediaList();
        showToast((res && res.error) || 'HLS 下载启动失败', 2400);
        return;
      }
      showToast('开始下载 m3u8 流，完成后保存到 下载/Aurora-Video', 2400);
      return;
    }
    const owner = tab || state.tabs.find((x) => x.wcId === mediaUI.wcId) || activeTab();
    if (!owner || !owner.view) { showToast('找不到当前页面，无法下载'); return; }
    try {
      owner.view.downloadURL(item.url);
      showToast('已交给下载管理器', 1600);
    } catch {
      showToast('下载失败');
    }
  }

  /* ------------------------------ 录屏 ------------------------------ */

  function fmtRecTime(ms) {
    const s = Math.max(0, Math.floor(ms / 1000));
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }

  async function openRecordPicker() {
    if (rec.active) { showToast('正在录制中，先停止当前录制', 1600); return; }
    const modal = $('rec-modal');
    const box = $('rec-sources');
    if (!modal || !box) return;
    box.innerHTML = '<div class="rec-empty">正在读取可录制的屏幕与窗口…</div>';
    modal.hidden = false;
    let sources = [];
    try { sources = await api.record.sources(); } catch { sources = []; }
    box.innerHTML = '';
    if (!sources.length) {
      box.innerHTML = '<div class="rec-empty">没有找到可录制的屏幕或窗口</div>';
      return;
    }
    sources.forEach((src) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rec-source';
      btn.title = src.name;
      btn.innerHTML = `${src.thumbnail ? `<img src="${src.thumbnail}" alt="" draggable="false">` : ''}<span>${escapeHtml(src.name)}</span>`;
      btn.addEventListener('click', () => {
        modal.hidden = true;
        startRecordingWithSource(src);
      });
      box.appendChild(btn);
    });
  }

  async function startRecordingWithSource(src) {
    try {
      await api.record.select({ id: src.id }).catch(() => {});
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: false });
      const types = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
      const mimeType = types.find((mt) => window.MediaRecorder && MediaRecorder.isTypeSupported(mt)) || '';
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 6_000_000 }) : new MediaRecorder(stream);
      rec.active = true;
      rec.stream = stream;
      rec.recorder = recorder;
      rec.chunks = [];
      rec.startedAt = Date.now();
      recorder.ondataavailable = (ev) => { if (ev.data && ev.data.size) rec.chunks.push(ev.data); };
      recorder.onstop = async () => {
        stopRecordTimer();
        const blob = new Blob(rec.chunks, { type: 'video/webm' });
        const streamRef = rec.stream;
        rec.active = false; rec.recorder = null; rec.stream = null; rec.chunks = [];
        try { streamRef && streamRef.getTracks().forEach((tr) => tr.stop()); } catch { /* ignore */ }
        const bar = $('rec-bar'); if (bar) bar.hidden = true;
        if (!blob.size) { showToast('录屏内容为空'); return; }
        showToast('正在保存录屏…', 1800);
        try {
          const buf = await blob.arrayBuffer();
          const res = await api.record.save({ data: buf });
          if (res && res.ok) showToast(`录屏已保存：${res.path}`, 4000);
          else showToast(`保存失败：${(res && res.error) || ''}`, 2800);
        } catch (err) {
          showToast('保存录屏失败', 2400);
        }
      };
      stream.getVideoTracks().forEach((tr) => {
        tr.addEventListener('ended', () => { if (rec.active && rec.recorder && rec.recorder.state !== 'inactive') rec.recorder.stop(); });
      });
      recorder.start(1000);
      const bar = $('rec-bar');
      const timeEl = $('rec-time');
      if (bar) bar.hidden = false;
      if (timeEl) timeEl.textContent = '00:00';
      stopRecordTimer();
      rec.timer = setInterval(() => {
        const el = $('rec-time');
        if (el) el.textContent = fmtRecTime(Date.now() - rec.startedAt);
      }, 500);
      showToast('开始录屏', 1400);
    } catch (err) {
      showToast(`无法开始录屏：${(err && err.message) || '未授权'}`, 2400);
    }
  }

  function stopRecordTimer() {
    if (rec.timer) { clearInterval(rec.timer); rec.timer = 0; }
  }

  function stopRecording() {
    if (!rec.active || !rec.recorder) return;
    try {
      if (rec.recorder.state !== 'inactive') rec.recorder.stop();
    } catch { rec.active = false; }
  }

  /* ------------------------------ 密码生成器 ------------------------------ */

  function secureRandInt(max) {
    if (max <= 1) return 0;
    const arr = new Uint32Array(1);
    const limit = Math.floor(0xffffffff / max) * max;
    let v = 0;
    do { crypto.getRandomValues(arr); v = arr[0]; } while (v >= limit);
    return v % max;
  }

  function generatePasswordValue() {
    const lenEl = $('pwdgen-len');
    const len = Math.max(8, Math.min(64, parseInt(lenEl && lenEl.value, 10) || 16));
    const sets = [];
    if ($('pwdgen-upper') && $('pwdgen-upper').checked) sets.push('ABCDEFGHJKLMNPQRSTUVWXYZ');
    if ($('pwdgen-lower') && $('pwdgen-lower').checked) sets.push('abcdefghijkmnopqrstuvwxyz');
    if ($('pwdgen-number') && $('pwdgen-number').checked) sets.push('23456789');
    if ($('pwdgen-symbol') && $('pwdgen-symbol').checked) sets.push('!@#$%^&*()-_=+[]{};:,.?');
    if (!sets.length) sets.push('abcdefghijkmnopqrstuvwxyz', '23456789');
    const all = sets.join('');
    const chars = [];
    sets.forEach((set) => { chars.push(set[secureRandInt(set.length)]); });
    while (chars.length < len) chars.push(all[secureRandInt(all.length)]);
    for (let i = chars.length - 1; i > 0; i--) {
      const j = secureRandInt(i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    return chars.slice(0, len).join('');
  }

  function refreshPasswordGen() {
    const out = $('pwdgen-value');
    const lenLabel = $('pwdgen-len-label');
    const lenEl = $('pwdgen-len');
    if (lenLabel && lenEl) lenLabel.textContent = String(lenEl.value);
    if (out) out.value = generatePasswordValue();
  }

  function openPasswordGen() {
    const modal = $('pwdgen-modal');
    if (!modal) return;
    refreshPasswordGen();
    modal.hidden = false;
    setTimeout(() => { try { $('pwdgen-value').select(); } catch { /* ignore */ } }, 30);
  }

  function closePasswordGen() {
    const modal = $('pwdgen-modal');
    if (modal) modal.hidden = true;
  }

  /* ------------------------------ AI 侧栏 ------------------------------ */

  const AI_SYSTEM_PROMPT = '你是集成在 Aurora 浏览器里的 AI 助手。回答简洁、准确，使用与用户相同的语言（默认简体中文）；总结页面时抓住要点、给出清晰的条目。';

  function aiHasKey() {
    return !!(state.settings && String(state.settings.aiKey || '').trim());
  }

  function syncAiConfigInputs(showConfig) {
    const ep = $('ai-endpoint');
    const key = $('ai-key');
    const model = $('ai-model');
    if (ep) ep.value = (state.settings && state.settings.aiEndpoint) || 'https://api.openai.com/v1/chat/completions';
    if (key) key.value = (state.settings && state.settings.aiKey) || '';
    if (model) model.value = (state.settings && state.settings.aiModel) || 'gpt-4o-mini';
    const cfg = $('ai-config');
    if (cfg && showConfig) cfg.hidden = !showConfig;
  }

  function renderAiMessages() {
    const box = $('ai-msgs');
    if (!box) return;
    box.innerHTML = '';
    if (!aiUI.messages.length) {
      const welcome = document.createElement('div');
      welcome.className = 'ai-welcome';
      welcome.textContent = aiHasKey()
        ? '可以直接提问，或点上方“总结当前页面 / 翻译当前正文”。模型只能看到你主动发送的页面文字。'
        : '这是可选的 AI 侧栏，需要先点右上角“接口设置”填写 OpenAI 兼容接口地址、API Key 和模型。';
      box.appendChild(welcome);
      return;
    }
    aiUI.messages.forEach((m) => {
      const div = document.createElement('div');
      div.className = `ai-msg ${m.role === 'error' ? 'error' : m.role === 'assistant' ? 'assistant' : 'user'}${m.pending ? ' pending' : ''}`;
      div.textContent = m.display || m.content || '';
      box.appendChild(div);
    });
    box.scrollTop = box.scrollHeight;
  }

  function openAiPanel(showConfig = false) {
    const panel = $('ai-panel');
    if (!panel) return;
    aiUI.open = true;
    panel.hidden = false;
    syncAiConfigInputs(showConfig || !aiHasKey());
    renderAiMessages();
    setTimeout(() => { try { $('ai-input').focus(); } catch { /* ignore */ } }, 40);
  }

  function closeAiPanel() {
    aiUI.open = false;
    const panel = $('ai-panel');
    if (panel) panel.hidden = true;
  }

  function toggleAiPanel() {
    if (aiUI.open) closeAiPanel();
    else openAiPanel();
  }

  async function getPageTextForAi() {
    const tab = activeTab();
    if (!tab || !tab.view || !tab.wcId || !tab.url || tab.url === NEWTAB) return { ok: false, error: '当前没有可读取的网页' };
    if (/^aurora:\/\//i.test(tab.url || '')) return { ok: false, error: '内置页面不支持读取正文' };
    try {
      const text = await tab.view.executeJavaScript(`(() => {
        try {
          const root = document.querySelector('article, main, [role="main"]') || document.body;
          const t = root ? root.innerText || '' : '';
          return { text: String(t || '').replace(/\\n{3,}/g, '\\n\\n').trim().slice(0, 12000), title: document.title || '' };
        } catch { return { text: '', title: '' }; }
      })()`, true);
      if (!text || !text.text) return { ok: false, error: '没有读取到页面正文' };
      return { ok: true, text: text.text, title: text.title || tab.title || '' };
    } catch {
      return { ok: false, error: '无法读取当前页面正文' };
    }
  }

  async function aiSendMessage(rawText, opts = {}) {
    if (aiUI.busy) { showToast('AI 正在回复，请稍候', 1400); return; }
    const text = String(rawText || '').trim();
    if (!text) return;
    if (!aiHasKey()) {
      syncAiConfigInputs(true);
      const cfg = $('ai-config'); if (cfg) cfg.hidden = false;
      showToast('请先填写 AI 接口地址和 API Key', 2200);
      return;
    }
    aiUI.busy = true;
    const userMsg = { role: 'user', content: opts.fullContent || text, display: opts.display || text };
    if (aiUI.messages.length && aiUI.messages[aiUI.messages.length - 1].role === 'error') aiUI.messages.pop();
    aiUI.messages.push(userMsg);
    const pending = { role: 'assistant', content: '正在思考…', pending: true };
    const pendingIndex = aiUI.messages.length;
    aiUI.messages.push(pending);
    renderAiMessages();
    const sendList = [{ role: 'system', content: AI_SYSTEM_PROMPT }]
      .concat(aiUI.messages.filter((m) => m.role === 'user' || (m.role === 'assistant' && !m.pending && !m.error)).map((m) => ({ role: m.role, content: m.content })));
    const res = await api.ai.chat({ messages: sendList, timeoutMs: 90000 }).catch((err) => ({ ok: false, error: String(err && err.message || err) }));
    aiUI.busy = false;
    if (res && res.ok) {
      aiUI.messages[pendingIndex] = { role: 'assistant', content: res.text };
    } else {
      aiUI.messages.splice(pendingIndex, 1);
      aiUI.messages.push({ role: 'error', content: (res && res.error) || '请求失败，请检查接口配置与网络' });
      if (res && /API Key|配置|接口地址/.test(String(res.error || ''))) syncAiConfigInputs(true);
    }
    renderAiMessages();
  }

  async function aiSummarizePage() {
    if (aiUI.busy) return;
    if (!aiHasKey()) { syncAiConfigInputs(true); showToast('请先填写 AI 接口地址和 API Key', 2200); return; }
    showToast('正在读取页面正文…', 1400);
    const page = await getPageTextForAi();
    if (!page.ok) { showToast(page.error); return; }
    aiSendMessage('总结当前页面', {
      display: `总结当前页面：${page.title || ''}`,
      fullContent: `请用简体中文总结下面这个网页的主要内容和要点（分点列出，最后给一句结论）：\n\n标题：${page.title}\n\n${page.text}`
    });
  }

  async function aiTranslatePage() {
    if (aiUI.busy) return;
    if (!aiHasKey()) { syncAiConfigInputs(true); showToast('请先填写 AI 接口地址和 API Key', 2200); return; }
    showToast('正在读取页面正文…', 1400);
    const page = await getPageTextForAi();
    if (!page.ok) { showToast(page.error); return; }
    const toEn = /[\u4e00-\u9fff]/.test(page.text.slice(0, 400));
    aiSendMessage('翻译当前正文', {
      display: toEn ? `翻译当前正文：${page.title || ''}` : `Translate page: ${page.title || ''}`,
      fullContent: toEn
        ? `请把下面的网页正文翻译成自然流畅的简体中文，保留段落和标题结构：\n\n${page.text}`
        : `请把下面的网页正文翻译成自然流畅的中文（简体），保留段落和标题结构：\n\n${page.text}`
    });
  }

  /* ------------------------------ 另存为 PDF ------------------------------ */

  async function savePageAsPdf(tab) {
    tab = tab || activeTab();
    if (!tab || !tab.wcId || !tab.url || tab.url === NEWTAB || /^aurora:\/\//i.test(tab.url || '')) {
      showToast('当前页面不能另存为 PDF', 1800);
      return;
    }
    showToast('正在导出 PDF…', 1800);
    const res = await api.tab.savePdf({ wcId: tab.wcId, title: tab.title || 'page' }).catch((e) => ({ ok: false, error: String(e && e.message || e) }));
    if (res && res.ok) showToast(`已保存为 PDF：${res.path}`, 3600);
    else if (res && res.canceled) { /* 用户取消 */ }
    else showToast(`导出失败${res && res.error ? `：${res.error}` : ''}`, 2600);
  }

  /* ------------------------------ 新功能事件绑定 ------------------------------ */

  function initNewFeatureUI() {
    // 朗读控制条
    const ttsStop = $('tts-stop');
    if (ttsStop) ttsStop.addEventListener('click', () => stopReadAloud());
    const ttsPause = $('tts-pause');
    if (ttsPause) ttsPause.addEventListener('click', toggleTtsPause);

    // 划词条：点击页面空白或滚动时收起
    window.addEventListener('mousedown', (e) => {
      const bar = $('sel-bar');
      if (!bar || bar.hidden) return;
      if (!e.target.closest || !e.target.closest('#sel-bar')) hideSelBar();
    }, true);
    window.addEventListener('resize', hideSelBar);

    // 密码生成器
    const pwdGenBtn = $('pwd-gen');
    if (pwdGenBtn) pwdGenBtn.addEventListener('click', openPasswordGen);
    const pgClose = $('pwdgen-close');
    if (pgClose) pgClose.addEventListener('click', closePasswordGen);
    const pgModal = $('pwdgen-modal');
    if (pgModal) pgModal.addEventListener('mousedown', (e) => { if (e.target === pgModal) closePasswordGen(); });
    const pgLen = $('pwdgen-len');
    if (pgLen) pgLen.addEventListener('input', refreshPasswordGen);
    ['pwdgen-upper', 'pwdgen-lower', 'pwdgen-number', 'pwdgen-symbol'].forEach((id) => {
      const el = $(id);
      if (el) el.addEventListener('change', refreshPasswordGen);
    });
    const pgRegen = $('pwdgen-regen');
    if (pgRegen) pgRegen.addEventListener('click', refreshPasswordGen);
    const pgCopy = $('pwdgen-copy');
    if (pgCopy) pgCopy.addEventListener('click', async () => {
      const v = $('pwdgen-value') ? $('pwdgen-value').value : '';
      if (!v) return;
      try { await navigator.clipboard.writeText(v); showToast('密码已复制', 1600); } catch { showToast('复制失败'); }
    });

    // 录屏
    const recStop = $('rec-stop');
    if (recStop) recStop.addEventListener('click', stopRecording);
    const recCancel = $('rec-cancel');
    if (recCancel) recCancel.addEventListener('click', () => { const m = $('rec-modal'); if (m) m.hidden = true; });
    const recModal = $('rec-modal');
    if (recModal) recModal.addEventListener('mousedown', (e) => { if (e.target === recModal) recModal.hidden = true; });

    // 稍后读面板
    const rlSearch = $('rl-search');
    if (rlSearch) rlSearch.addEventListener('input', () => { readLater.query = rlSearch.value; renderReadLaterList(); });
    const rlAdd = $('rl-add-current');
    if (rlAdd) rlAdd.addEventListener('click', () => { const tab = activeTab(); hideTabPreview(); addCurrentToReadLater(tab); });
    const rlClear = $('rl-clear');
    if (rlClear) rlClear.addEventListener('click', async () => {
      await api.readLater.clear().catch(() => {});
      readLater.list = [];
      renderReadLaterList();
    });

    // 媒体面板
    const mediaSearch = $('media-search');
    if (mediaSearch) mediaSearch.addEventListener('input', renderMediaList);
    const mediaRefresh = $('media-refresh');
    if (mediaRefresh) mediaRefresh.addEventListener('click', async () => { await refreshMediaItems(); renderMediaList(); showToast('已刷新媒体列表', 1400); });
    const mediaClear = $('media-clear');
    if (mediaClear) mediaClear.addEventListener('click', async () => {
      const tab = activeTab();
      if (tab && tab.wcId != null) {
        await api.media.clear({ wcId: tab.wcId }).catch(() => {});
        mediaCache.delete(tab.wcId);
      }
      mediaUI.items = [];
      mediaUI.progress = {};
      renderMediaList();
    });

    // AI 侧栏
    const aiClose = $('ai-close');
    if (aiClose) aiClose.addEventListener('click', closeAiPanel);
    const aiClear = $('ai-clear');
    if (aiClear) aiClear.addEventListener('click', () => { aiUI.messages = []; renderAiMessages(); });
    const aiSet = $('ai-settings-toggle');
    if (aiSet) aiSet.addEventListener('click', () => {
      const cfg = $('ai-config');
      if (!cfg) return;
      cfg.hidden = !cfg.hidden;
      if (!cfg.hidden) syncAiConfigInputs(true);
    });
    const aiSave = $('ai-config-save');
    if (aiSave) aiSave.addEventListener('click', async () => {
      const endpoint = ($('ai-endpoint') && $('ai-endpoint').value || '').trim() || 'https://api.openai.com/v1/chat/completions';
      const key = ($('ai-key') && $('ai-key').value || '').trim();
      const model = ($('ai-model') && $('ai-model').value || '').trim() || 'gpt-4o-mini';
      state.settings = { ...state.settings, aiEndpoint: endpoint, aiKey: key, aiModel: model };
      try { await api.store.setSettings({ aiEndpoint: endpoint, aiKey: key, aiModel: model }); } catch { /* ignore */ }
      const cfg = $('ai-config');
      if (cfg) cfg.hidden = true;
      renderAiMessages();
      showToast(key ? 'AI 接口已保存' : '已保存（还没填写 API Key）', 1800);
    });
    const aiSum = $('ai-summarize');
    if (aiSum) aiSum.addEventListener('click', aiSummarizePage);
    const aiTr = $('ai-translate');
    if (aiTr) aiTr.addEventListener('click', aiTranslatePage);
    const aiSendBtn = $('ai-send');
    if (aiSendBtn) aiSendBtn.addEventListener('click', () => {
      const input = $('ai-input');
      if (!input) return;
      const v = input.value.trim();
      if (!v) return;
      input.value = '';
      aiSendMessage(v);
    });
    const aiInput = $('ai-input');
    if (aiInput) aiInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        const v = aiInput.value.trim();
        if (!v) return;
        aiInput.value = '';
        aiSendMessage(v);
      }
    });

    // 主进程媒体嗅探事件
    api.on('media:found', (payload) => handleMediaFound(payload));
    api.on('media:progress', (p) => {
      if (!p || !p.url) return;
      const rec0 = mediaUI.progress[p.url] || { received: 0, total: 0 };
      mediaUI.progress[p.url] = { received: p.received || 0, total: p.total || rec0.total || 0, done: !!p.done, error: p.error || '' };
      if (p.done) {
        if (p.error) showToast(`媒体下载失败：${p.error}`, 3600);
        else if (p.path) showToast(`已保存到：${p.path}`, 3600);
      }
      if (state.panel === 'media') renderMediaList();
    });
    api.on('readlater:changed', (list) => {
      if (Array.isArray(list)) {
        readLater.list = list;
        if (state.panel === 'readlater') renderReadLaterList();
      }
    });
  }

  /* ------------------------------ 命令 ------------------------------ */

  function handleCommand(name) {
    const tab = activeTab();

    if (name.startsWith('translate-to:')) {
      switchTranslateTarget(name.slice('translate-to:'.length));
      return;
    }
    if (/^tab-\d+$/.test(name)) {
      const idx = parseInt(name.slice(4), 10) - 1;
      if (state.tabs[idx]) activateTab(state.tabs[idx].id);
      return;
    }

    if (typeof name === 'string' && name.startsWith('open-settings-')) {
      openSettingsTab(name.slice('open-settings-'.length));
      return;
    }

    switch (name) {
      case 'new-tab': createTab({}); break;
      case 'new-window': api.win.create(); break;
      case 'privacy-checkup': openPrivacyTab(); break;
      case 'eye-care': toggleEyeCare(); break;
      case 'video-speed-up': guestVideoCmd('speed-up'); break;
      case 'video-speed-down': guestVideoCmd('speed-down'); break;
      case 'video-speed-normal': guestVideoCmd('speed-normal'); break;
      case 'video-shot': guestVideoCmd('shot'); break;
      case 'new-private-tab': createTab({ incognito: true }); break;
      case 'close-tab': if (tab) closeTab(tab.id); break;
      case 'reopen-tab': reopenTab(); break;
      case 'focus-address': focusAddress(); break;
      case 'find':
        if (tab?.pdf) runInPdf(tab, 'window.__auroraPdfFind && window.__auroraPdfFind()');
        else openFind();
        break;
      case 'reload':
        if (tab?.pdf) reloadPdf(tab);
        else if (tab?.map) reloadMap(tab);
        else if (tab?.view) viewCall(tab, 'reload');
        else if (tab) navigateTab(tab, tab.url);
        break;
      case 'force-reload': viewCall(tab, 'reloadIgnoringCache'); break;
      case 'back': if (tab?.canBack) viewCall(tab, 'goBack'); break;
      case 'forward': if (tab?.canForward) viewCall(tab, 'goForward'); break;
      case 'home': navigateTab(tab, state.settings.homepage || NEWTAB); break;
      case 'bookmark': toggleBookmark(); break;
      case 'toggle-bookmark-bar': saveSettings({ bookmarkBar: !state.settings.bookmarkBar }); break;
      case 'toggle-sidebar': saveSettings({ sidebar: !state.settings.sidebar }); break;
      case 'open-bookmarks': openPanel('bookmarks'); break;
      case 'open-history': openPanel('history'); break;
      case 'open-downloads': openPanel('downloads'); break;
      case 'open-notes': openNotesPanel(); break;
      case 'open-extensions': state.ext.tab = 'installed'; openPanel('extensions'); break;
      case 'open-readlater': openReadLater(); break;
      case 'open-media': openPanel('media'); break;
      case 'read-aloud': toggleReadAloud(tab); break;
      case 'stop-read-aloud': stopReadAloud(); break;
      case 'toggle-ai': toggleAiPanel(); break;
      case 'start-record': openRecordPicker(); break;
      case 'save-pdf': savePageAsPdf(tab); break;
      case 'open-pwdgen': openPasswordGen(); break;
      case 'open-ext-store': state.ext.tab = 'store'; openPanel('extensions'); break;
      case 'new-note': newNote(); break;
      case 'tab-search': openTabSearch(); break;
      case 'screenshot': captureTab(tab, false); break;
      case 'screenshot-full': captureTab(tab, true); break;
      case 'screenshot-region': startRegionShot(tab); break;
      case 'translate': toggleTranslate(tab); break;
      case 'translate-lang': openTranslatePopover($('btn-translate-more')); break;
      case 'check-update': checkUpdateApp(true); break;
      case 'reader': toggleReader(tab); break;
      case 'toggle-force-dark': toggleForceDark(tab); break;
      case 'toggle-split': toggleSplit(); break;
      case 'toggle-ink': setInk(!ink.on); break;
      case 'ink-undo': inkUndo(); break;
      case 'ink-clear': inkClear(); break;
      case 'open-settings': openSettingsTab(); break;
      case 'open-guide': openGuideTab(); break;
      case 'open-map': openMapTab(); break;
      case 'open-music': openMusicTab(); break;
      case 'print':
        if (tab?.pdf) runInPdf(tab, 'window.__auroraPdfPrint && window.__auroraPdfPrint()');
        else viewCall(tab, 'print');
        break;
      case 'zoom-in':
      case 'zoom-out':
      case 'zoom-reset':
        zoomCommand(tab, name);
        break;
      case 'fullscreen': api.win.toggleFullscreen(); break;
      case 'devtools': viewCall(tab, 'openDevTools', { mode: 'detach' }); break;
      case 'next-tab': cycleTab(1); break;
      case 'prev-tab': cycleTab(-1); break;
      default: break;
    }
  }

  function cycleTab(delta) {
    const idx = state.tabs.findIndex((t) => t.id === state.activeId);
    const next = (idx + delta + state.tabs.length) % state.tabs.length;
    if (state.tabs[next]) activateTab(state.tabs[next].id);
  }

  /* ------------------------------ 事件绑定 ------------------------------ */

  function bindUI() {
    document.querySelectorAll('[data-win]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.win;
        if (act === 'min') api.win.minimize();
        else if (act === 'max') api.win.toggleMaximize();
        else if (act === 'close') api.win.close();
      });
    });

    els.titlebar.addEventListener('dblclick', (e) => {
      if (e.target.closest('button, .tab')) return;
      api.win.toggleMaximize();
    });

    $('btn-new-tab').addEventListener('click', () => createTab({}));
    $('btn-private')?.addEventListener('click', () => createTab({ incognito: true }));
    $('incog-close-all')?.addEventListener('click', closeAllPrivateTabs);
    $('btn-back').addEventListener('click', () => viewCall(activeTab(), 'goBack'));
    $('btn-forward').addEventListener('click', () => viewCall(activeTab(), 'goForward'));
    $('btn-reload').addEventListener('click', () => {
      const tab = activeTab();
      if (tab?.pdf) { reloadPdf(tab); return; }
      if (!tab?.view) return;
      viewCall(tab, tab.loading ? 'stop' : 'reload');
    });

    $('btn-star').addEventListener('click', toggleBookmark);
    $('btn-reader').addEventListener('click', () => toggleReader(activeTab()));
    if ($('btn-dark')) $('btn-dark').addEventListener('click', () => toggleForceDark(activeTab()));
    if ($('btn-translate')) {
      $('btn-translate').addEventListener('click', (e) => {
        e.stopPropagation();
        if (translate.pop) closeTranslatePopover();
        toggleTranslate(activeTab());
      });
      $('btn-translate').addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openTranslatePopover($('btn-translate'));
      });
    }
    if ($('btn-translate-more')) {
      $('btn-translate-more').addEventListener('click', (e) => {
        e.stopPropagation();
        openTranslatePopover($('btn-translate-more'));
      });
    }
    if ($('btn-adclean')) $('btn-adclean').addEventListener('click', () => runAdClean(activeTab()));
    $('btn-pagemenu').addEventListener('click', (e) => {
      e.stopPropagation();
      showPageActionsMenu();
    });
    $('btn-zoom').addEventListener('click', resetZoom);
    $('btn-map').addEventListener('click', () => openMapTab());
    $('btn-split').addEventListener('click', toggleSplit);
    $('btn-notes').addEventListener('click', () => {
      if (state.panel === 'notes') closePanel();
      else openNotesPanel();
    });
    $('btn-bookmarks').addEventListener('click', () => openPanel('bookmarks'));
    $('btn-history').addEventListener('click', () => openPanel('history'));
    $('btn-downloads').addEventListener('click', () => openPanel('downloads'));
    $('btn-ext').addEventListener('click', () => {
      if (state.panel === 'extensions' && state.ext.tab === 'installed') closePanel();
      else { state.ext.tab = 'installed'; openPanel('extensions'); }
    });
    $('btn-menu').addEventListener('click', showMainMenu);
    $('bm-all').addEventListener('click', () => openPanel('bookmarks'));

    // 标签条滚动（横向 / 侧边栏纵向）
    [els.tabs, els.sideTabs].forEach((box) => {
      box.addEventListener('wheel', (e) => {
        if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
        if (box === els.sideTabs) box.scrollTop += e.deltaY;
        else box.scrollLeft += e.deltaY;
        e.preventDefault();
      }, { passive: false });
    });

    // 侧边标签栏
    $('side-add').addEventListener('click', () => createTab({}));
    $('side-new').addEventListener('click', () => createTab({}));
    els.sideResizer.addEventListener('mousedown', (e) => {
      if (!sidebarOn()) return;
      e.preventDefault();
      const startX = e.clientX;
      const startW = Math.max(180, Math.min(430, Number(state.settings.sidebarWidth) || 232));
      let width = startW;
      const onMove = (ev) => {
        width = Math.max(180, Math.min(430, startW + ev.clientX - startX));
        document.documentElement.style.setProperty('--side-w', `${width}px`);
      };
      const onUp = () => {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        document.body.classList.remove('resizing');
        if (width !== startW) saveSettings({ sidebarWidth: width });
      };
      document.body.classList.add('resizing');
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    });

    // 面板
    $('panel-close').addEventListener('click', closePanel);
    $('panel-tabs').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-panel]');
      if (btn) openPanel(btn.dataset.panel);
    });

    $('bm-search').addEventListener('input', (e) => renderBookmarkList(e.target.value));
    if ($('bm-import')) {
      $('bm-import').addEventListener('click', async () => {
        const r = await api.store.importBookmarks().catch(() => null);
        if (!r || r.canceled) return;
        if (!r.ok) { showToast('导入书签失败'); return; }
        state.bookmarks = r.bookmarks || state.bookmarks;
        renderBookmarkList($('bm-search').value || '');
        renderBookmarksBar();
        renderStart();
        updateChrome();
        if (r.added > 0) showToast(t('已导入 {n} 个书签', { n: r.added }));
        else showToast('没有可导入的书签');
      });
    }
    if ($('bm-export')) {
      $('bm-export').addEventListener('click', async () => {
        const r = await api.store.exportBookmarks().catch(() => null);
        if (!r || r.canceled) return;
        if (r.ok) showToast(t('已导出 {n} 个书签', { n: r.count }));
        else showToast('导出书签失败');
      });
    }

    // 插件面板（分段控制器由 DawnUI 构建，回调里自己刷新）
    const extSearch = $('ext-search');
    if (extSearch) {
      extSearch.addEventListener('input', (e) => {
        state.ext.q = e.target.value;
        if (state.ext.tab === 'installed') renderExtInstalled();
        else renderExtStore();
      });
    }
    const extDir = $('ext-open-dir');
    if (extDir) extDir.addEventListener('click', () => api.ext.openFolder());
    const extFolder = $('ext-dev-folder');
    if (extFolder) extFolder.addEventListener('click', () => installExtFrom('folder'));
    const extFile = $('ext-dev-file');
    if (extFile) extFile.addEventListener('click', () => installExtFrom('file'));
    $('hs-search').addEventListener('input', (e) => renderHistoryList(e.target.value));
    $('hs-clear').addEventListener('click', async () => {
      await api.store.clearHistory();
      state.history = [];
      renderHistoryList('');
      renderRecent();
      showToast('历史记录已清除');
    });

    $('dl-folder').addEventListener('click', () => api.shell.showDownloads());
    $('dl-clear').addEventListener('click', async () => {
      state.downloads = await api.store.clearDownloads({});
      renderDownloadList();
    });

    // 分屏
    $('split-bar').addEventListener('mousedown', (e) => {
      if (!state.split || e.target.closest('#split-exit')) return;
      e.preventDefault();
      const rect = els.viewport.getBoundingClientRect();
      const onMove = (ev) => {
        if (!state.split) return;
        const ratio = Math.max(0.22, Math.min(0.78, (ev.clientX - rect.left) / rect.width));
        state.split.ratio = ratio;
        els.viewport.style.setProperty('--split-x', `${(ratio * 100).toFixed(2)}%`);
        /* 分界线移动后 pane 宽度变了，笔迹要按新宽度重算，否则会错位 */
        if (ink.on) inkSchedule();
      };
      const onUp = () => {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        document.body.classList.remove('resizing');
        if (ink.on) inkRedraw();
      };
      document.body.classList.add('resizing');
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    });
    $('split-exit').addEventListener('click', () => exitSplit());
    $('sp-close').addEventListener('click', () => closeSplitPicker());
    $('sp-new').addEventListener('click', () => splitNewTab());
    $('split-picker').addEventListener('mousedown', (e) => {
      if (e.target === $('split-picker')) closeSplitPicker();
    });

    // 笔记
    $('note-new').addEventListener('click', () => newNote());
    $('note-search').addEventListener('input', (e) => {
      notes.query = e.target.value;
      renderNotes();
    });
    $('note-back').addEventListener('click', () => closeNoteEditor());
    $('note-title').addEventListener('input', () => schedNoteSave());
    $('note-body').addEventListener('input', () => schedNoteSave());
    $('note-copy').addEventListener('click', () => {
      if (!notes.current) return;
      copyText(`${$('note-title').value}\n\n${$('note-body').value}`.trim());
    });
    $('note-anchor').addEventListener('click', () => insertPageRef());
    $('note-del').addEventListener('click', () => armNoteDelete());

    document.addEventListener('keydown', (e) => {
      if (!(e.ctrlKey || e.metaKey) || String(e.key).toLowerCase() !== 's') return;
      if (!notes.current || $('note-edit').hidden) return;
      e.preventDefault();
      flushNote();
    });

    // 设置
    if ($('open-settings-page')) {
      $('open-settings-page').addEventListener('click', () => {
        closePanel();
        openSettingsTab();
      });
    }
    $('set-theme').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-value]');
      if (btn) saveSettings({ theme: btn.dataset.value });
    });
    $('set-bookmarkbar').addEventListener('change', (e) => saveSettings({ bookmarkBar: e.target.checked }));
    $('set-calendar').addEventListener('change', async (e) => {
      await saveSettings({ calendar: e.target.checked });
      initCalendar();
    });
    $('set-cal-week').addEventListener('click', async (e) => {
      const btn = e.target.closest('button[data-value]');
      if (!btn) return;
      await saveSettings({ calendarWeekStart: Number(btn.dataset.value) });
      syncSettingsUI();
      renderCalendar();
    });
    $('set-cal-view').addEventListener('click', async (e) => {
      const btn = e.target.closest('button[data-value]');
      if (!btn) return;
      cal.view = btn.dataset.value === 'week' ? 'week' : 'month';
      await saveSettings({ calendarView: cal.view });
      syncSettingsUI();
      renderCalendar();
    });
    $('set-nt-quick').addEventListener('change', (e) => saveSettings({ newTabShowQuick: e.target.checked }));
    $('set-nt-recent').addEventListener('change', (e) => saveSettings({ newTabShowRecent: e.target.checked }));
    $('set-nt-greet').addEventListener('change', (e) => saveSettings({ newTabShowGreet: e.target.checked }));
    $('set-sidebar').addEventListener('change', (e) => saveSettings({ sidebar: e.target.checked }));
    $('set-nt-type').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-value]');
      if (!btn) return;
      if (btn.dataset.value === 'image' && !state.settings.newTabBgImage) {
        pickNewTabImage();
        return;
      }
      saveSettings({ newTabBgType: btn.dataset.value });
    });
    $('nt-pick').addEventListener('click', pickNewTabImage);
    $('nt-clear').addEventListener('click', () => saveSettings({ newTabBgImage: '' }));
    $('set-lang').addEventListener('change', (e) => saveSettings({ language: e.target.value }));
    $('set-map-provider').addEventListener('change', (e) => saveSettings({ mapProvider: e.target.value }));
    $('set-weather').addEventListener('change', async (e) => {
      await saveSettings({ weather: e.target.checked });
      initWeather();
    });
    $('set-wx-unit').addEventListener('click', async (e) => {
      const btn = e.target.closest('button[data-value]');
      if (!btn) return;
      await saveSettings({ weatherUnit: btn.dataset.value });
      syncSettingsUI();
      if (state.settings.weather !== false) loadWeather(true);
    });
    $('set-wx-model').addEventListener('change', async (e) => {
      await saveSettings({ weatherModel: e.target.value });
      syncSettingsUI();
      if (state.settings.weather !== false) {
        wx.data = null;
        loadWeather(true);
      }
    });
    $('map-open').addEventListener('click', () => {
      closePanel();
      openMapTab();
    });
    if ($('open-guide')) {
      $('open-guide').addEventListener('click', () => {
        closePanel();
        openGuideTab();
      });
    }
    $('set-search').addEventListener('change', (e) => saveSettings({ searchEngine: e.target.value }));
    $('set-home').addEventListener('change', (e) => saveSettings({ homepage: e.target.value }));
    if ($('set-startup')) {
      $('set-startup').addEventListener('change', (e) => saveSettings({ restoreSession: e.target.value !== 'new' }));
    }
    $('set-clear').addEventListener('click', async () => {
      await api.store.clearData({ history: true, cookies: true, cache: true });
      state.history = [];
      renderRecent();
      showToast('浏览数据已清除');
    });

    // 新标签页
    const startInput = $('start-input');
    const go = () => {
      const value = startInput.value.trim();
      if (!value) return;
      const tab = activeTab();
      navigateTab(tab, value);
      startInput.value = '';
    };
    $('start-go').addEventListener('click', go);
    startInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); go(); }
    });
    $('quick-manage').addEventListener('click', () => openPanel('bookmarks'));
    $('recent-more').addEventListener('click', () => openPanel('history'));

    // 新标签页右上角设置
    $('nt-gear').addEventListener('click', (e) => {
      e.stopPropagation();
      setNtPopover($('nt-pop').hidden);
    });
    $('nt-pop-close').addEventListener('click', () => {
      setNtPopover(false);
      $('nt-gear').focus();
    });
    $('ntp-full').addEventListener('click', () => {
      setNtPopover(false);
      openSettingsTab();
    });
    $('ntp-type').addEventListener('click', async (e) => {
      const btn = e.target.closest('button[data-value]');
      if (!btn) return;
      if (btn.dataset.value === 'image' && !state.settings.newTabBgImage) {
        await pickNewTabImage();
        syncNtPopover();
        return;
      }
      await saveSettings({ newTabBgType: btn.dataset.value });
      syncNtPopover();
    });
    $('ntp-pick').addEventListener('click', async () => {
      await pickNewTabImage();
      syncNtPopover();
    });
    $('ntp-clear').addEventListener('click', async () => {
      await saveSettings({ newTabBgType: 'default', newTabBgImage: '' });
      syncNtPopover();
    });
    $('ntp-quick').addEventListener('change', (e) => saveSettings({ newTabShowQuick: e.target.checked }));
    $('ntp-recent').addEventListener('change', (e) => saveSettings({ newTabShowRecent: e.target.checked }));
    $('ntp-greet').addEventListener('change', (e) => saveSettings({ newTabShowGreet: e.target.checked }));
    $('ntp-search').addEventListener('change', (e) => saveSettings({ searchEngine: e.target.value }));

    document.addEventListener('pointerdown', (e) => {
      if ($('nt-pop').hidden) return;
      if (e.target.closest && (e.target.closest('#nt-pop') || e.target.closest('#nt-gear'))) return;
      setNtPopover(false);
    }, true);
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || $('nt-pop').hidden) return;
      setNtPopover(false);
      $('nt-gear').focus();
      e.stopPropagation();
    }, true);

    // 错误页
    $('err-retry').addEventListener('click', () => {
      const tab = activeTab();
      if (!tab) return;
      els.error.classList.remove('show');
      tab.error = null;
      if (tab.view) { tab.view.classList.add('active'); tab.view.reload(); }
    });
    $('err-back').addEventListener('click', () => {
      const tab = activeTab();
      if (!tab) return;
      els.error.classList.remove('show');
      tab.error = null;
      if (tab.view?.canGoBack()) tab.view.goBack();
      else navigateTab(tab, NEWTAB);
    });

    // 查找
    findBar.querySelector('#find-input').addEventListener('input', () => doFind(false));
    findBar.querySelector('#find-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); doFind(e.shiftKey); }
      if (e.key === 'Escape') closeFind();
    });
    findBar.querySelector('#find-prev').addEventListener('click', () => doFind(true));
    findBar.querySelector('#find-next').addEventListener('click', () => doFind(false));
    findBar.querySelector('#find-close').addEventListener('click', closeFind);

    els.viewport.addEventListener('mousedown', (e) => {
      if (!e.target.closest('.panel, .menu-pop, .am-sub, .find-bar, .trans-pop')) {
        if (state.panel) closePanel();
        closeMenus();
      }
    });

    document.addEventListener('mousedown', (e) => {
      if (!e.target.closest('.menu-pop, .am-sub, .trans-pop, #btn-translate-more')) closeMenus();
    });

    window.addEventListener('blur', closeMenus);

    window.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (translate.pop) { closeTranslatePopover(); return; }
      if ($('split-picker') && !$('split-picker').hidden) { closeSplitPicker(); return; }
      if (document.querySelector('.menu-pop')) { closeMenus(); return; }
      if (find.open) closeFind();
      else if (state.panel) closePanel();
    });

    // 拖入文件：本地 PDF → 内置阅读器，Word/Excel/PPT → 内置办公编辑器，其余按普通本地文件打开
    window.addEventListener('dragover', (e) => e.preventDefault());
    window.addEventListener('drop', (e) => {
      e.preventDefault();
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (!file) return;
      const p = (api.filePath && api.filePath(file)) || file.path || '';
      if (!p) return;
      createTab({ url: toFileUrl(p) });
    });

    // 主进程事件
    api.on('command', handleCommand);
    api.on('zoom-wheel', (payload) => applyZoomWheel(payload));
    api.on('ext:changed', () => {
      api.ext.newTab().then((v) => { state.ext.newTab = v || null; }).catch(() => {});
      if (state.panel === 'extensions') refreshExtensions();
      else api.ext.list().then((list) => {
        state.ext.list = Array.isArray(list) ? list : [];
        renderExtStrip();
        const btn = $('btn-ext');
        if (btn) btn.classList.toggle('on', state.ext.list.some((x) => x.enabled));
      }).catch(() => {});
    });
    // 插件改了徽标（比如拦截数量）→ 画到工具栏图标上
    api.on('ext:action', ({ id, badge }) => {
      if (id && typeof badge === 'string') paintBadge(id, badge);
    });
    api.on('ext:popup-closed', ({ id } = {}) => {
      document.querySelectorAll('#ext-strip .ext-pin.open').forEach((el) => el.classList.remove('open'));
      if (id) paintBadge(id, state.ext.badges[id]);
    });
    api.on('ext:popup-error', ({ message } = {}) => {
      showToast(`${t('插件界面打开失败')}${message ? `：${message}` : ''}`);
    });
    api.on('window-open', (payload) => {
      if (payload?.url) createTab({ url: payload.url, activate: !payload.background, incognito: !!payload.incognito });
    });
    api.on('pdf:detected', ({ wcId, url }) => {
      const tab = state.wcMap.get(wcId);
      if (!tab || !url) return;
      tab.loading = false;
      openPdf(tab, url);
    });
    api.on('win:state', ({ maximized }) => {
      const btn = document.querySelector('[data-win="max"]');
      btn.innerHTML = maximized
        ? '<svg viewBox="0 0 16 16"><rect x="3.6" y="3.6" width="8" height="8" rx="1" fill="none" stroke="currentColor" stroke-width="1"/><path d="M5.4 3.4h6.2a1 1 0 0 1 1 1v6.2" fill="none" stroke="currentColor" stroke-width="1"/></svg>'
        : '<svg viewBox="0 0 16 16"><rect x="3.5" y="3.5" width="9" height="9" rx="1.2" fill="none" stroke="currentColor" stroke-width="1"/></svg>';
    });
    api.on('download:new', (entry) => {
      state.downloads.unshift(entry);
      if (state.panel === 'downloads') renderDownloadList();
      showToast(t('开始下载：{name}', { name: entry.filename }));
    });
    api.on('download:progress', ({ id, received, totalBytes, state: st, paused, speed, eta }) => {
      updateDownload(id, {
        received,
        totalBytes,
        state: st,
        paused: !!paused,
        speed: Number(speed) || 0,
        eta: Number(eta) || 0
      });
    });
    api.on('download:done', ({ id, state: st, path, received, totalBytes }) => {
      const cur = state.downloads.find((d) => d.id === id);
      updateDownload(id, {
        state: st,
        path: path || (cur && cur.path),
        received: received !== undefined ? received : (cur && cur.received),
        totalBytes: totalBytes !== undefined ? totalBytes : (cur && cur.totalBytes),
        speed: 0,
        eta: 0,
        paused: st === 'paused'
      });
      if (st === 'completed') showToast(t('下载完成：{name}', { name: state.downloads.find((d) => d.id === id)?.filename || '' }));
      else if (st === 'interrupted') showToast('下载中断');
      else if (st === 'cancelled') showToast(t('已取消下载'));
    });

    api.on('permission:ask', (req) => onPermissionAsk(req));
    api.on('permission:resolved', ({ id } = {}) => onPermissionResolved(id));
    api.on('permissions:changed', (rows) => { state.permissions = Array.isArray(rows) ? rows : []; });

    api.on('context-menu', (params) => {
      const tab = state.tabs.find((t) => t.wcId === params.wcId) || activeTab();
      if (tab) showPageMenu({ params }, tab);
    });

    api.on('guest:html-fullscreen', (on) => {
      activeTab()?.view?.classList.toggle('html-fullscreen', !!on);
    });

    api.on('guest:crashed', () => showToast('页面崩溃，已重新加载'));
    api.on('guest:msg', (msg) => {
      if (!msg || typeof msg !== 'object') return;
      if (msg.ch === 'pwd' && msg.type === 'capture') handlePwdCapture(msg);
      if (msg.ch === 'tts-end') {
        const tab = state.tabs.find((t) => t.wcId === msg.wcId);
        if (!tab || tab.id === tts.tabId) { tts.tabId = null; tts.speaking = false; tts.paused = false; updateTtsBar(); }
      }
    });
    api.on('update:progress', (p) => {
      if (!p || typeof p !== 'object') return;
      updateState.received = Number(p.received) || 0;
      updateState.total = Number(p.total) || updateState.total;
      updateState.progress = Math.max(0, Math.min(100, Number(p.percent) || 0));
      paintUpdateDialog();
    });
    api.on('popup:close', () => { closeMenus(); closeSuggest(); });
    api.on('settings:changed', (s) => applyExternalSettings(s));
    api.on('data:cleared', () => { state.history = []; renderRecent(); });
    api.on('tabs:merge-in', (info) => {
      if (!info || !info.url) return;
      createTab({ url: info.url, pinned: !!info.pinned, muted: !!info.muted, groupId: info.groupId || '' });
      showToast('已从其他窗口并入标签页');
    });
    api.on('data:changed', async (changes) => {
      try {
        const fresh = await api.store.load();
        if (!changes || changes.bookmarks !== false && (changes.bookmarks || !changes.history && !changes.passwords)) {
          state.bookmarks = fresh.bookmarks || [];
          try { renderBookmarksBar(); } catch { /* ignore */ }
        }
        if (!changes || changes.history || (!changes.bookmarks && !changes.passwords)) {
          state.history = fresh.history || [];
          try { renderRecent(); } catch { /* ignore */ }
        }
        if (els.panel && els.panel.classList.contains('open') && ['bookmarks', 'history', 'passwords'].includes(state.panel)) {
          openPanel(state.panel);
        }
      } catch { /* ignore */ }
    });
  }

  /* ------------------------------ 启动 ------------------------------ */

  async function boot() {
    const data = await api.store.load();
    try { state.ext.newTab = await api.ext.newTab(); } catch { state.ext.newTab = null; }
    state.settings = data.settings;
    state.bookmarks = data.bookmarks || [];
    state.history = data.history || [];
    state.downloads = data.downloads || [];
    notes.items = data.notes || [];
    state.pwa = Array.isArray(data.pwa) ? data.pwa : [];
    state.zoomMap = data.zoomBySite || {};
    state.info = data;
    state.partition = data.partition || 'persist:aurora';
    readLater.list = Array.isArray(data.readLater) ? data.readLater : [];
    state.prefs = { preload: data.prefsPreload || '' };
    initWorkspaces(data.workspaces);
    refreshPermissions();

    try {
      const cfg = await api.pdf.config();
      if (cfg && cfg.viewer && cfg.preload) state.pdf = { viewer: cfg.viewer, preload: cfg.preload };
      console.log('[pdf] config', JSON.stringify(cfg));
    } catch (err) {
      console.warn('[pdf] config failed', err && err.message);
      state.pdf = null;
    }

    try {
      const cfg = api.office && api.office.config ? await api.office.config() : null;
      if (cfg && cfg.viewer && cfg.preload) state.office = { viewer: cfg.viewer, preload: cfg.preload };
      console.log('[office] config', JSON.stringify(cfg));
    } catch (err) {
      console.warn('[office] config failed', err && err.message);
      state.office = null;
    }

    try {
      const cfg = await api.map.config();
      if (cfg && cfg.viewer && cfg.preload) state.map = { viewer: cfg.viewer, preload: cfg.preload };
    } catch (err) {
      console.warn('[map] config failed', err && err.message);
      state.map = null;
    }

    if (state.info.platform) document.documentElement.dataset.platform = state.info.platform;

    applyTheme();
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

    buildLangSelect();
    applyLang();
    renderBookmarksBar();
    updateGreeting();
    greetTimer = setInterval(updateGreeting, 30000);
    renderStart();
    initAddress();
    bindUI();
    bindInk();
    applyLayout();
    initWeather();
    initCalendar();
    polishAllSegmented();
    initTabSearch();
    initReader();
    initPasswordPanel();
    initNewFeatureUI();
    initTabPreview();
    setInterval(checkAudible, 1200);
    setInterval(autoSleepTick, 20000);
    window.addEventListener('beforeunload', () => {
      clearTimeout(sessionTimer);
      clearTimeout(wsSaveTimer);
      saveSessionNow();
      try { api.store.saveWorkspaces(workspacesPayload()); } catch { /* ignore */ }
    });

    /* 会话恢复：按上次保存的顺序重建标签页（固定 / 静音状态一并恢复） */
    const sess = data.session;
    const savedTabs = state.settings.restoreSession !== false && sess && Array.isArray(sess.tabs)
      ? sess.tabs.filter((t) => t && typeof t.url === 'string' && t.url && !/^javascript:/i.test(t.url)).slice(0, 30)
      : [];
    if (savedTabs.length) {
      savedTabs.forEach((s) => {
        createTab({ url: s.url, activate: false, pinned: !!s.pinned, muted: !!s.muted, groupId: s.groupId || '' });
      });
      const idx = Math.min(Math.max(0, Number(sess.active) || 0), state.tabs.length - 1);
      if (state.tabs[idx]) activateTab(state.tabs[idx].id);
    } else {
      createTab({ url: NEWTAB });
    }

    // 调试入口（自动化截图与手测用）
    window.__aurora = {
      open: (url) => { navigateTab(activeTab(), url); return true; },
      toUrl: (s) => toUrl(s),
      openPrivacy: () => { const tb = openPrivacyTab(); return tb ? tb.id : ''; },
      command: (name) => { handleCommand(name); return true; },
      tabsInfo: () => state.tabs.map((t) => ({ id: t.id, url: t.url, title: t.title, pinned: !!t.pinned })),
      activeTabId: () => state.activeId,
      newTab: (opts) => { const tb = createTab(opts || {}); return tb ? tb.id : ''; },
      closeTab: (id) => { closeTab(id); return true; },
      detachTab: (id) => { const t = state.tabs.find((x) => x.id === id); return t ? detachTabToWindow(t) : Promise.resolve({ ok: false }); },
      openPath: (p) => { createTab({ url: toFileUrl(p) }); return true; },
      pdfState: () => {
        const tab = activeTab();
        return tab ? { pdf: !!tab.pdf, url: tab.url, title: tab.title, hasView: !!tab.pdfView } : null;
      },
      officeState: () => {
        const tab = activeTab();
        return tab ? { office: !!tab.office, pdf: !!tab.pdf, url: tab.url, title: tab.title, hasView: !!tab.pdfView, src: tab.officeSrc || '' } : null;
      },
      officeEval: (code) => {
        const tab = activeTab();
        if (!tab || !tab.office || !tab.pdfView) return Promise.resolve(null);
        return tab.pdfView.executeJavaScript(code).catch((e) => ({ error: String(e) }));
      },
      pdfEval: (code) => {
        const tab = activeTab();
        if (!tab || !tab.pdf || tab.office || !tab.pdfView) return Promise.resolve(null);
        return tab.pdfView.executeJavaScript(code).catch((e) => ({ error: String(e) }));
      },
      officeKinds: (url) => officeKindOf(url),
      // 模拟“把本地文件拖进窗口”：走真实 drop 事件 → webUtils 取路径 → createTab
      dropFile: (file) => {
        const dt = new DataTransfer();
        dt.items.add(file);
        window.dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true }));
        return true;
      },
      debug: (url) => ({ cfg: !!state.pdf, isPdf: isPdfUrl(url), total: state.tabs.length }),
      splitState: () => (state.split
        ? { on: true, a: state.split.a, b: state.split.b, active: state.activeId, ratio: state.split.ratio }
        : { on: false, active: state.activeId }),
      noteState: () => ({
        count: notes.items.length,
        open: !!notes.current,
        editing: !$('note-edit').hidden,
        title: notes.current ? $('note-title').value : '',
        body: notes.current ? $('note-body').value : ''
      }),
      openSplit: () => openSplitPicker(),
      extState: () => ({
        tab: state.ext.tab,
        cat: state.ext.cat,
        list: state.ext.list.map((x) => ({ id: x.id, name: x.name, enabled: x.enabled, loaded: x.loaded, error: x.error, action: !!(x.action && x.action.title) })),
        store: state.ext.store.map((x) => ({ id: x.id, installed: x.installed, category: x.category })),
        rows: document.querySelectorAll('#ext-list .ext-row').length,
        cards: document.querySelectorAll('#ext-grid .ext-card').length
      }),
      startSplit: (id) => { splitBegin(id); return true; },
      inkState: () => ({
        on: ink.on,
        color: ink.color,
        width: ink.width,
        eraser: ink.eraser,
        strokes: state.tabs.reduce((n, t) => n + ((ink.strokes.get(t.id) || []).length), 0),
        undo: ink.undo.length,
        barVisible: !!els.inkBar && !els.inkBar.hidden && els.inkBar.classList.contains('show'),
        canvasW: els.inkLayer ? els.inkLayer.getBoundingClientRect().width : 0
      }),
      toggleInk: (on) => { setInk(typeof on === 'boolean' ? on : !ink.on); return ink.on; },
      inkDetail: () => state.tabs.map((t) => ({
        id: t.id,
        title: t.title,
        active: t.id === state.activeId,
        strokes: (ink.strokes.get(t.id) || []).length
      })),
      inkPointAt: (x, y, from) => {
        const r = els.inkLayer.getBoundingClientRect();
        const t0 = from || activeTab();
        const g = t0 ? inkGeom(t0.id) : null;
        if (!g) return null;
        return [Math.min(1, Math.max(0, (x - r.left - g.x) / g.w)), Math.min(1, Math.max(0, (y - r.top - g.y) / g.h))];
      },
      calState: () => ({
        open: cal.open,
        view: cal.view,
        selected: cal.selected,
        editing: !!cal.editing,
        items: cal.items.length,
        cells: document.querySelectorAll('#cal-grid .cal-cell').length,
        rows: document.querySelectorAll('#cal-list .cal-ev').length,
        pill: $('cal-pill-txt') ? $('cal-pill-txt').textContent : '',
        month: $('cal-month') ? $('cal-month').textContent : ''
      }),
      calOpen: (on) => { setCalOpen(typeof on === 'boolean' ? on : !cal.open); return cal.open; },
      calSelect: (date) => { selectCalDay(date); return cal.selected; },
      calView: (v) => { cal.view = v === 'week' ? 'week' : 'month'; renderCalPop(); return cal.view; },
      calAdd: (title, time) => {
        $('cal-input').value = title || '';
        $('cal-time').value = time || '';
        submitCalEvent();
        return true;
      },
      calEvents: () => cal.items.map((e) => ({ id: e.id, date: e.date, time: e.time, title: e.title, cat: e.cat })),
      newTab: (url, opts) => createTab({ url: url || NEWTAB, ...(opts || {}) }).id,
      closeTabAt: (i) => {
        const t = state.tabs[Number(i)];
        if (t) closeTab(t.id);
        return state.tabs.length;
      },
      activateTabAt: (i) => {
        const t = state.tabs[Number(i)];
        if (t) activateTab(t.id);
        return state.activeId;
      },
      saveSessionNow: () => { saveSessionNow(); return true; },
      tabDragState: () => {
        const g = document.querySelector('.drag-ghost');
        const gr = g ? g.getBoundingClientRect() : null;
        const host = tabHost();
        return {
          ghost: !!g,
          ghostRect: gr ? { x: Math.round(gr.x), y: Math.round(gr.y), w: Math.round(gr.width), h: Math.round(gr.height) } : null,
          origin: !!document.querySelector('.tab.drag-origin'),
          bodyClass: document.body.classList.contains('tab-dragging'),
          shifted: [...host.querySelectorAll('.tab')].filter((el) => (el.style.transform || '').includes('translate3d')).length,
          anims: document.getAnimations ? document.getAnimations().length : 0,
          dom: [...host.querySelectorAll('.tab')].map((el) => (el.querySelector('.tab-title') || {}).textContent || '')
        };
      },
      tabsState: () => state.tabs.map((t) => ({
        id: t.id,
        title: t.title,
        url: t.url,
        pinned: !!t.pinned,
        muted: !!t.muted,
        audible: !!t.audible,
        sleeping: !!t.sleeping,
        groupId: t.groupId || '',
        memoryBytes: t.memoryBytes || 0,
        active: t.id === state.activeId,
        wcId: t.wcId,
        pinnedClass: !!(t.el && t.el.classList.contains('pinned')),
        audioShown: !!(t.el && t.el.querySelector('.tab-audio') && !t.el.querySelector('.tab-audio').hidden)
      })),
      tabSearchState: () => ({
        open: tabSearch.open,
        count: tabSearch.items.length,
        index: tabSearch.index,
        total: state.tabs.length,
        rows: document.querySelectorAll('#ts-list .ts-row').length,
        activeRow: (() => {
          const rows = [...document.querySelectorAll('#ts-list .ts-row')];
          return rows.findIndex((r) => r.classList.contains('active'));
        })(),
        titles: [...document.querySelectorAll('#ts-list .ts-title')].map((x) => x.textContent)
      }),
      openTabSearch: () => { openTabSearch(); return tabSearch.open; },
      closeTabSearch: () => { closeTabSearch(); return tabSearch.open; },
      tabSearchType: (q) => {
        const input = $('ts-input');
        if (input) { input.value = String(q || ''); input.dispatchEvent(new Event('input')); }
        return tabSearch.items.length;
      },
      tabSearchPick: (i) => { chooseTabSearch(tabSearch.items[Number(i) || 0]); return state.activeId; },
      openAppMenu: () => { showMainMenu(); return !!document.querySelector('.app-menu'); },
      appMenuState: () => {
        const m = document.querySelector('.app-menu');
        const sub = document.querySelector('.am-sub');
        return {
          open: !!m,
          rows: m ? m.querySelectorAll('.am-item').length : 0,
          labels: m ? [...m.querySelectorAll('.am-label')].map((x) => x.textContent) : [],
          subOpen: !!sub,
          subLabels: sub ? [...sub.querySelectorAll('.am-label')].map((x) => x.textContent) : []
        };
      },
      appMenuSub: (label) => {
        const row = [...document.querySelectorAll('.app-menu .am-item')].find((r) => r.querySelector('.am-label')?.textContent === label);
        if (!row) return false;
        row.dispatchEvent(new MouseEvent('mouseenter'));
        return !!document.querySelector('.am-sub');
      },
      openPageActions: () => { showPageActionsMenu(); return !!document.querySelector('.menu-pop:not(.app-menu)'); },
      openPageContext: (params) => {
        const tab = activeTab();
        if (!tab) return false;
        showPageMenu({ params: { pageURL: tab.url || 'https://example.com', x: 260, y: 180, ...(params || {}) } }, tab);
        return !!document.querySelector('.menu-pop:not(.app-menu)');
      },
      openFind: () => { openFind(); return find.open; },
      findState: () => {
        const bar = document.querySelector('.find-bar');
        const r = bar ? bar.getBoundingClientRect() : null;
        return { open: find.open, hidden: bar ? bar.hidden : true, rect: r ? { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } : null };
      },
      pageMenuState: () => {
        const m = document.querySelector('.menu-pop:not(.app-menu)');
        const sub = document.querySelector('.am-sub.ctx-sub');
        return {
          open: !!m,
          labels: m ? [...m.querySelectorAll('.ctx-item .label')].map((x) => x.textContent) : [],
          subOpen: !!sub,
          subLabels: sub ? [...sub.querySelectorAll('.ctx-item .label')].map((x) => x.textContent) : []
        };
      },
      chromeState: () => {
        const q = (s) => document.querySelector(s);
        const r = (el) => { const b = el && el.getBoundingClientRect(); return b ? { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) } : null; };
        const tabs = [...document.querySelectorAll('#tabs .tab')];
        const active = q('#tabs .tab.active');
        const visibleTools = [...document.querySelectorAll('.tool-group > .icon-btn, .nav-group > .icon-btn')]
          .filter((b) => b.offsetParent !== null).map((b) => b.id);
        return {
          tabs: tabs.map((t) => ({ w: Math.round(t.getBoundingClientRect().width), active: t.classList.contains('active') })),
          activeTabBg: active ? getComputedStyle(active).backgroundColor : '',
          toolbarBg: getComputedStyle(q('.toolbar')).backgroundColor,
          tabBefore: active ? getComputedStyle(active, '::before').display : '',
          tabRadius: active ? getComputedStyle(active).borderTopLeftRadius : '',
          visibleTools,
          readerHidden: q('#btn-reader') ? q('#btn-reader').hidden : null,
          readerOn: q('#btn-reader') ? q('#btn-reader').classList.contains('on') : null,
          reloadState: q('#btn-reload') ? q('#btn-reload').dataset.state : '',
          omnibox: r(q('#omnibox')),
          search: r(q('#start-search')),
          brand: r(q('.start-brand')),
          findBar: r(q('.find-bar')),
          winBtn: r(q('.win-btn')),
          theme: document.documentElement.dataset.theme
        };
      },
      togglePin: (i) => {
        const t = state.tabs[Number(i) || 0];
        if (t) togglePin(t);
        return t ? !!t.pinned : null;
      },
      toggleMute: (i) => {
        const t = state.tabs[Number(i) || 0];
        if (t) toggleMute(t);
        return t ? !!t.muted : null;
      },
      capture: (full) => captureTab(activeTab(), !!full),
      readerState: () => ({
        open: reader.open,
        size: reader.size,
        title: reader.title,
        site: reader.site,
        blocks: reader.blocks.length,
        hidden: document.getElementById('reader').hidden,
        heading: (document.querySelector('#reader-article h1') || {}).textContent || '',
        first: (document.querySelector('#reader-article p') || {}).textContent || '',
        paragraphs: document.querySelectorAll('#reader-article p').length
      }),
      toggleReader: () => toggleReader(activeTab()),
      readerSize: (delta) => { adjustReaderSize(Number(delta) || 0); return reader.size; },
      adCleanState: () => {
        const tab = activeTab();
        const ab = $('btn-adclean');
        return {
          on: !!(tab && tab.adcleanOn),
          picking: adclean.picking,
          tabId: adclean.tabId,
          btnOn: !!(ab && ab.classList.contains('on')),
          btnHidden: ab ? ab.hidden : null,
          btnTitle: ab ? ab.title : '',
          toast: (document.querySelector('.toast.show, .toast:not([hidden])') || {}).textContent || ''
        };
      },
      pageEval: (code) => {
        const tab = activeTab();
        if (!tab || !tab.view) return Promise.resolve(null);
        return tab.view.executeJavaScript(code, true).catch((e) => ({ error: String((e && e.message) || e) }));
      },
      runAdClean: () => runAdClean(activeTab()),
      startAdPick: () => startAdPick(activeTab()),
      revertAdClean: () => revertAdClean(activeTab()),
      zoomState: () => ({
        map: { ...state.zoomMap },
        factor: activeTab() ? zoomOf(activeTab()) : 1,
        label: $('btn-zoom') ? $('btn-zoom').textContent : '',
        show: $('btn-zoom') ? $('btn-zoom').classList.contains('show') : false,
        title: $('btn-zoom') ? $('btn-zoom').title : ''
      }),
      setZoom: (delta) => { changeZoom(Number(delta) || 0); return zoomOf(activeTab()); },
      resetZoom: () => { resetZoom(); return zoomOf(activeTab()); },
      zoomWheel: (direction, wcId) => {
        applyZoomWheel({ wcId: wcId || (activeTab() && activeTab().wcId), direction: Number(direction) || 0 });
        return activeTab() ? zoomOf(activeTab()) : 1;
      },
      zoomRowState: () => {
        const r = document.querySelector('.app-menu .am-zoom');
        if (!r) return null;
        const b = r.querySelector('[data-z="out"]');
        const v = r.querySelector('.am-zval');
        const i = r.querySelector('[data-z="in"]');
        return {
          val: v ? v.textContent : '',
          outOff: !!(b && b.disabled),
          inOff: !!(i && i.disabled),
          valOff: !!(v && v.disabled),
          disabled: r.classList.contains('disabled')
        };
      },
      zoomMenuState: () => {
        const m = document.querySelector('.menu-pop:not(.app-menu)');
        if (!m) return null;
        return {
          title: m.querySelector('.menu-title span') ? m.querySelector('.menu-title span').textContent : '',
          labels: [...m.querySelectorAll('.ctx-item .label')].map((x) => x.textContent),
          accs: [...m.querySelectorAll('.ctx-item .acc')].map((x) => x.textContent)
        };
      },
      openSettingsTab: (section) => {
        const t0 = openSettingsTab(section);
        return t0 ? t0.id : null;
      },
      settingsTabState: () => {
        const t0 = state.tabs.find((x) => isSettingsUrl(x.url));
        return t0 ? { id: t0.id, url: t0.url, title: t0.title, active: t0.id === state.activeId, hasView: !!t0.view } : null;
      },
      settingsEval: async (code) => {
        const t0 = state.tabs.find((x) => isSettingsUrl(x.url));
        if (!t0 || !t0.view) return null;
        try {
          return await t0.view.executeJavaScript(code);
        } catch (err) {
          return { error: String((err && err.message) || err) };
        }
      },
      settingsState: () => ({ ...state.settings }),
      openMusicTab: () => { const t0 = openMusicTab(); return t0 ? t0.id : null; },
      musicEval: async (code) => {
        const t0 = state.tabs.find((x) => isMusicUrl(x.url));
        if (!t0 || !t0.view) return null;
        try { return await t0.view.executeJavaScript(code, true); } catch (err) { return { error: String((err && err.message) || err) }; }
      },
            command: (name) => { handleCommand(String(name || '')); return true; },
      // 1.40.0：密码 / 翻译 / 截图 / 更新 测试入口
      passwordState: () => ({
        prompt: pwd.prompt ? { origin: pwd.prompt.origin, username: pwd.prompt.username, tabId: pwd.prompt.tabId, layer: !!pwd.layer } : null,
        panel: { count: pwdPanel.items.length, never: pwdPanel.never.length, secure: pwdPanel.secure },
        activeOn: !!(activeTab() && activeTab().pwdOn),
        popRect: document.querySelector('.pwd-pop') ? (() => { const b = document.querySelector('.pwd-pop').getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; })() : null,
        popText: document.querySelector('.pwd-pop') ? document.querySelector('.pwd-pop').innerText.replace(/\s+/g, ' ').trim() : ''
      }),
      passwordList: () => ({
        items: [...document.querySelectorAll('#pwd-list .pwd-row')].map((r) => r.innerText.replace(/\s+/g, ' ').trim()),
        hint: $('pwd-hint') ? $('pwd-hint').textContent : '',
        empty: $('pwd-list') ? !!$('pwd-list').querySelector('.empty') : false,
        panelOpen: state.panel === 'passwords'
      }),
      passwordPromptSave: (username) => {
        if (username != null && $('pwd-pop-user')) $('pwd-pop-user').value = String(username);
        const b = $('pwd-pop-save'); if (b) b.click();
        return !!b;
      },
      passwordPromptNever: () => { const b = $('pwd-pop-never'); if (b) b.click(); return !!b; },
      passwordPromptClose: () => { closePasswordPrompt(); return true; },
      passwordOpenPanel: () => { openPanel('passwords'); return true; },
      passwordResetNever: () => { const b = $('pwd-reset-never'); if (b) b.click(); return !!b; },
      passwordClearClick: () => { const b = $('pwd-clear'); if (b) b.click(); return !!b; },
      passwordRevealFirst: () => { const b = document.querySelector('#pwd-list .pwd-eye'); if (b) b.click(); return !!b; },
      passwordDeleteFirst: () => { const b = document.querySelector('#pwd-list .pwd-del'); if (b) b.click(); return !!b; },
      passwordEval: (code) => { const tab = activeTab(); return tab && tab.view ? adCleanEval(tab, code, true) : Promise.resolve(null); },
      translateState: () => {
        const tab = activeTab();
        return {
          busy: translate.busy,
          translated: !!(tab && tab.translated),
          lang: tab ? (tab.translateLang || '') : '',
          src: tab ? (tab.translateSrc || '') : '',
          target: translateTargetLang(),
          btnHidden: $('btn-translate') ? $('btn-translate').hidden : null,
          btnOn: $('btn-translate') ? $('btn-translate').classList.contains('on') : null,
          btnTitle: $('btn-translate') ? $('btn-translate').title : '',
          moreHidden: $('btn-translate-more') ? $('btn-translate-more').hidden : null,
          moreTitle: $('btn-translate-more') ? $('btn-translate-more').title : '',
          last: lastTranslate
        };
      },
      translateLanguages: () => TRANS_LANGS.map((x) => x.code),
      translateLangLabel: (code) => langLabel(code),
      translatePopState: () => translatePopState(),
      openTranslatePopover: () => { const p = openTranslatePopover($('btn-translate-more')); return !!p; },
      closeTranslatePopover: () => { closeTranslatePopover(); return !translate.pop; },
      translatePopClick: (code) => {
        const row = document.querySelector(`.trans-pop-item[data-lang="${String(code || '').replace(/"/g, '')}"]`);
        if (row) row.click();
        return !!row;
      },
      setTranslateTarget: (code) => switchTranslateTarget(code),
      toggleTranslate: () => { const p = toggleTranslate(activeTab()); return Promise.resolve(p).then(() => ({ translated: !!(activeTab() && activeTab().translated), lang: activeTab() ? activeTab().translateLang || '' : '', last: lastTranslate })); },
      regionState: () => ({
        picking: !!shotPick,
        overlay: !!document.querySelector('.shot-overlay'),
        rect: shotPick ? shotPick.rect : null,
        overlayRect: document.querySelector('.shot-overlay') ? (() => { const b = document.querySelector('.shot-overlay').getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; })() : null
      }),
      startRegionShot: () => { startRegionShot(activeTab()); return !!shotPick; },
      finishRegionShot: (rect) => finishRegionShot(rect),
      cancelRegionShot: () => { cancelRegionShot(); return !shotPick; },
      lastCapture: () => lastCapture,
      updateState: () => ({
        info: updateState.info,
        checking: updateState.checking,
        downloading: updateState.downloading,
        ready: updateState.ready,
        progress: updateState.progress,
        error: updateState.error,
        dialogOpen: !!updateState.dialog,
        dialogText: updateState.dialog ? updateState.dialog.innerText.replace(/\s+/g, ' ').trim() : '',
        dialogRect: updateState.dialog && updateState.dialog.querySelector('.upd-card') ? (() => { const b = updateState.dialog.querySelector('.upd-card').getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; })() : null,
        menuDot: !!($('btn-menu') && $('btn-menu').classList.contains('has-update')),
        goLabel: $('upd-go') ? $('upd-go').textContent : ''
      }),
      checkUpdate: (interactive) => checkUpdateApp(interactive !== false).then(() => ({ info: updateState.info, dialogOpen: !!updateState.dialog })),
      updateClick: async (which) => {
        const b = $(which === 'go' ? 'upd-go' : which === 'later' ? 'upd-later' : which === 'cancel' ? 'upd-cancel' : 'upd-release');
        if (b) b.click();
        return !!b;
      },
      setSettings: (patch) => saveSettings(patch || {}),
      notes,
      // 1.42.0：休眠 / 内存 / 权限 / 工作区 / OCR / 下载
      sleepState: () => ({
        autoSleep: state.settings.autoSleep !== false,
        minutes: Number(state.settings.autoSleepMinutes) || 30,
        active: state.tabs.filter((t) => !t.sleeping).length,
        sleeping: state.tabs.filter((t) => t.sleeping).length,
        tabs: state.tabs.map((t, i) => ({ i, title: t.title, sleeping: !!t.sleeping, active: t.id === state.activeId, lastActiveAt: t.lastActiveAt, hasView: !!t.view, wcId: t.wcId || null }))
      }),
      incognitoState: () => {
        const at = activeTab();
        const bar = $('incog-bar');
        return {
          active: !!at?.incognito,
          count: state.tabs.filter((t) => t.incognito).length,
          banner: !!bar && !bar.hidden,
          bannerText: bar ? bar.innerText : '',
          buttonOn: !!$('btn-private') && $('btn-private').classList.contains('on'),
          securityClass: els.security ? els.security.className : '',
          securityTitle: els.security ? els.security.title : '',
          tabs: state.tabs.map((t) => ({ title: t.title, incognito: !!t.incognito, active: t.id === state.activeId }))
        };
      },
      openIncognito: () => { createTab({ incognito: true }); return true; },
      closeAllIncognito: () => { closeAllPrivateTabs(); return true; },
      forceDarkState: () => {
        const t = activeTab();
        const btn = $('btn-dark');
        return {
          host: darkHostOf(t),
          on: isForceDark(t),
          cssKey: !!(t && t.darkCssKey),
          btnHidden: btn ? btn.hidden : null,
          btnOn: !!(btn && btn.classList.contains('on')),
          map: { ...(state.settings.forceDarkSites || {}) }
        };
      },
      togglePageForceDark: () => toggleForceDark(activeTab()),
      pipPage: () => togglePagePip(activeTab()),
      pwaState: () => ({ apps: (state.pwa || []).map((a) => ({ id: a.id, name: a.name, url: a.url })) }),
      pwaInstallActive: (name) => installPwaFromTab(activeTab(), name || ''),
      pwaOpen: (id) => openPwaApp(id),
      sleepTabAt: (i) => { const t = state.tabs[Number(i)]; return t ? sleepTab(t, { auto: false }) : false; },
      sleepOtherTabs: () => sleepOtherTabs(),
      wakeTabAt: (i) => { const t = state.tabs[Number(i)]; return t ? wakeTab(t) : false; },
      wakeAllTabs: () => wakeAllTabs(),
      memoryState: () => ({ ...memoryStats(), byWc: Object.fromEntries(memory.byWc), tabs: state.tabs.map((t) => ({ title: t.title, sleeping: !!t.sleeping, bytes: t.memoryBytes || 0, active: t.id === state.activeId })) }),
      refreshMemory: () => refreshMemory().then(() => memoryStats()),
      openMemoryDialog: () => openMemoryDialog().then(() => true),
      closeMemoryDialog: () => { closeMemoryDialog(); return true; },
      memoryDialogOpen: () => !!memoryDialog,
      workspacesState: () => ({
        activeId: ws.activeId,
        list: ws.list.map((w) => ({ id: w.id, name: w.name, tabs: w.id === ws.activeId ? state.tabs.filter((t) => !t.incognito).length : ((ws.snapshots[w.id] || {}).tabs || []).length })),
        groups: state.groups.map((g) => ({ ...g })),
        dialogOpen: !!document.querySelector('.grp-backdrop'),
        snapshotTabs: (ws.snapshots[ws.activeId] || {}).tabs ? ws.snapshots[ws.activeId].tabs.length : 0
      }),
      switchWorkspace: (id) => switchWorkspace(id),
      newWorkspace: (name) => { const w = createWorkspace(name); return w ? w.id : null; },
      deleteWorkspace: (id) => deleteWorkspace(id),
      openWorkspaceDialog: () => { openWorkspaceDialog(); return true; },
      openGroupsDialog: () => { openGroupsDialog(); return true; },
      createGroup: (name) => {
        const n = String(name || '分组').trim() || '分组';
        const g = { id: uid(), name: n.slice(0, 30), color: GROUP_COLORS[state.groups.length % GROUP_COLORS.length] };
        state.groups.push(g); scheduleSessionSave(); scheduleWorkspaceSave(); return g.id;
      },
      setTabGroup: (tabIndex, groupId) => { const t = state.tabs[Number(tabIndex)]; if (!t) return false; setTabGroup(t, groupId); return t.groupId || ''; },
      groupsState: () => ({
        groups: state.groups.map((g) => ({ ...g, count: state.tabs.filter((t) => t.groupId === g.id).length })),
        tabs: state.tabs.map((t, i) => ({ i, title: t.title, groupId: t.groupId || '', grouped: !!(t.el && t.el.classList.contains('grouped')), dotVisible: !!(t.el && t.el.querySelector('.tab-group-dot') && !t.el.querySelector('.tab-group-dot').hidden) }))
      }),
      permissionsState: () => ({
        rows: state.permissions,
        prompt: perm.current ? { id: perm.current.id, host: perm.current.host, keys: perm.current.keys } : null,
        queue: perm.queue.length,
        promptVisible: !!document.querySelector('.perm-ask'),
        promptText: document.querySelector('.perm-ask') ? document.querySelector('.perm-ask').innerText.replace(/\s+/g, ' ').trim() : ''
      }),
      refreshPermissions: () => { refreshPermissions(); return true; },
      permissionRespond: (decision, remember = true) => {
        if (!perm.current) return false;
        const req = perm.current;
        perm.current = null;
        closePermissionPrompt();
        api.permissions.respond({ id: req.id, decision: decision === 'allow' ? 'allow' : 'deny', remember }).catch(() => {});
        setTimeout(showNextPermission, 100);
        return true;
      },
      simulatePermissionAsk: (req) => {
        onPermissionAsk({ id: 'sim-' + uid(), host: 'example.com', keys: ['geolocation'], ...(req || {}) });
        return true;
      },
      downloadsState: () => state.downloads.map((d) => ({
        id: d.id, filename: d.filename, state: d.state, received: d.received, totalBytes: d.totalBytes,
        speed: d.speed || 0, eta: d.eta || 0, paused: !!d.paused, hasUrl: !!d.url
      })),
      openDownloadsPanel: () => { openPanel('downloads'); return true; },
      clickDownloadAction: (index, title) => {
        const rows = document.querySelectorAll('#dl-list .dl-row');
        const row = rows[Number(index)];
        if (!row) return false;
        const btn = [...row.querySelectorAll('.dl-act')].find((b) => b.title === title);
        if (!btn) return false;
        btn.click();
        return true;
      },
      startVision: (mode) => { startRegionShot(activeTab(), mode === 'qr' ? 'qr' : 'ocr'); return !!shotPick; },
      runVision: (mode, filePath) => runVisionOnFile(mode === 'qr' ? 'qr' : 'ocr', filePath),
      visionModalState: () => ({
        open: !!visionModal,
        text: visionModal ? visionModal.querySelector('.vis-card').innerText.replace(/\s+/g, ' ').trim() : '',
        body: visionModal && visionModal.querySelector('.vis-body') ? visionModal.querySelector('.vis-body').innerText.trim() : '',
        buttons: visionModal ? [...visionModal.querySelectorAll('.vis-foot button')].map((b) => b.textContent) : []
      }),
      closeVision: () => { closeVisionModal(); return true; },
      lastVision: () => lastVision,
      suggestState: () => ({
        open: els.suggest.dataset.open === 'true',
        query: els.addr.value,
        remote: remoteSuggests.slice(),
        active: suggestIndex,
        items: suggestItems.map((x) => ({ title: x.title, sub: x.sub, badge: x.badge || '', url: x.url || '', command: typeof x.run === 'function', disabled: !!x.disabled })),
        rows: [...els.suggest.querySelectorAll('.sg-item')].map((r) => r.innerText.replace(/\s+/g, ' ').trim())
      }),
      focusAddress: (value) => {
        els.addr.focus();
        if (value !== undefined) {
          els.addr.value = String(value);
          els.addr.dispatchEvent(new Event('input'));
        }
        return true;
      },
      suggestType: (value) => {
        els.addr.focus();
        els.addr.value = String(value || '');
        els.addr.dispatchEvent(new Event('input'));
        return buildSuggest ? true : true;
      },
      suggestPick: (i) => {
        const item = suggestItems[Number(i)];
        if (!item || item.disabled) return false;
        closeSuggest();
        els.addr.blur();
        if (typeof item.run === 'function') { item.run(); return true; }
        navigateTab(activeTab(), item.url);
        return true;
      },
      systemStatus: () => api.system.status(),
      setDefaultBrowser: () => api.system.setDefaultBrowser()
    };

    setTimeout(() => $('start-input')?.focus(), 100);
    // 启动后静默检查更新（不打扰，只在有新版时提示）
    if (!window.__AURORA_TEST_NO_UPDATE_CHECK) {
      setTimeout(() => { checkUpdateApp(false).catch(() => {}); }, 2600);
    }
  }

  boot().catch((err) => {
    console.error('[boot]', err);
    document.body.innerHTML = `<div style="padding:40px;font-family:sans-serif;color:#eee;background:#1c1b22;height:100vh">
      <h2>启动失败</h2><p style="color:#a0a0aa">${escapeHtml(err.message)}</p></div>`;
  });
})();

