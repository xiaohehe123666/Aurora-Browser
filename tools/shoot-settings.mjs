/**
 * 完整设置页（aurora://settings）回归：
 * 打开方式 / 布局 / 查找设置 / 分区导航 / 主题与语言实时同步 / 设置项生效
 * 输出 .film/viewshots/prefs-page-*.png
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = 'C:/qwuu/Aurora';
const electron = process.env.AURORA_EXE || path.join(root, 'node_modules/electron/dist/electron.exe');
const base = path.join(root, '.dev/ud-mapbase');
const outDir = path.join(root, '.film/viewshots');
const profRoot = path.join(root, '.film/prof-set');

const PRE = `
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const A = window.__aurora;
  const openPrefs = async (section) => {
    A.openSettingsTab(section);
    await sleep(1500);
    return A.settingsTabState();
  };
  const pe = (code) => A.settingsEval(code);
`;

function freshProfile(name, settings = {}) {
  const dir = path.join(profRoot, name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const src = [path.join(base, 'aurora-data.json'), path.join(root, '.dev/profile-dark/aurora-data.json')]
    .find((p) => fs.existsSync(p));
  const data = JSON.parse(fs.readFileSync(src, 'utf8'));
  data.settings = {
    ...data.settings,
    theme: 'light', language: 'zh-CN', sidebar: false, weather: false, calendar: false,
    bookmarkBar: true, restoreSession: true, accent: 'aurora', ...settings
  };
  delete data.session;
  data.zoomBySite = {};
  data.notes = [];
  fs.writeFileSync(path.join(dir, 'aurora-data.json'), JSON.stringify(data, null, 2), 'utf8');
  return dir;
}

function runEval(profile, evalCode, opts = {}) {
  return new Promise((resolve) => {
    const shot = path.join(outDir, `${opts.shot || 'prefs-page-tmp'}.png`);
    const env = {
      ...process.env,
      AURORA_USERDATA: profile,
      AURORA_SHOT: shot.replace(/\\/g, '/'),
      AURORA_SHOT_W: '1440',
      AURORA_SHOT_H: '900',
      AURORA_SHOT_EVAL: evalCode
    };
    delete env.ELECTRON_RUN_AS_NODE;
    const logFile = path.join(root, 'runtime.log');
    const before = fs.existsSync(logFile) ? fs.statSync(logFile).size : 0;
    const t0 = Date.now();
    execFile(electron, ['.', '--no-sandbox'], { cwd: root, env, timeout: 180000 }, (err, _o, stderr) => {
      let result = null;
      const errs = [];
      try {
        const parts = [fs.readFileSync(logFile).slice(before).toString('utf8')];
        const localLog = path.join(profile, 'runtime.log');
        if (fs.existsSync(localLog)) parts.push(fs.readFileSync(localLog, 'utf8'));
        const text = parts.join('\n');
        for (const line of text.split('\n')) {
          const m = line.match(/\] eval (.*)$/);
          if (m) {
            try { result = JSON.parse(JSON.parse(m[1])); } catch { try { result = JSON.parse(m[1]); } catch { result = m[1]; } }
          }
          if (/renderer\[3\]|Uncaught|TypeError|ReferenceError|shot failed/.test(line)) errs.push(line.slice(0, 260));
        }
      } catch { /* ignore */ }
      const ok = fs.existsSync(shot);
      console.log(`${ok && !err ? 'OK  ' : 'FAIL'} ${String(opts.label || 'run').padEnd(18)} ${((Date.now() - t0) / 1000).toFixed(1)}s${err ? ' :: ' + String(stderr).slice(-140) : ''}`);
      if (errs.length) console.log(errs.slice(-4).map((l) => '     ' + l).join('\n'));
      resolve({ result, errs, ok });
    });
  });
}

let failed = 0;
const J = (v) => {
  if (typeof v !== 'string') return v;
  try { return JSON.parse(v); } catch { return v; }
};
function check(label, cond, extra) {
  if (!cond) failed += 1;
  console.log(`  ${cond ? 'PASS' : 'FAIL'} ${label}${extra !== undefined ? '  ' + JSON.stringify(extra) : ''}`);
}

fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(profRoot, { recursive: true });

/* 1. 打开与整体布局（浅色） */
{
  const profile = freshProfile('light');
  const { result: r, errs } = await runEval(profile, `(async () => {
    ${PRE}
    const tab = await openPrefs();
    const page = await pe(\`(() => {
      const rect = (el) => { const b = el.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; };
      const cs = getComputedStyle(document.documentElement);
      return JSON.stringify({
        prefsApi: !!window.auroraPrefs,
        title: document.title,
        h1: document.querySelector('.brand h1').textContent,
        nav: [...document.querySelectorAll('.nav-item')].map((n) => n.textContent.trim()),
        sections: document.querySelectorAll('.sec').length,
        rows: document.querySelectorAll('.row').length,
        side: rect(document.getElementById('side')),
        main: rect(document.getElementById('main')),
        top: rect(document.querySelector('.top')),
        theme: document.documentElement.dataset.theme,
        accent: cs.getPropertyValue('--accent').trim(),
        bg: cs.getPropertyValue('--bg').trim(),
        activeNav: document.querySelector('.nav-item.active').dataset.sec,
        swatches: document.querySelectorAll('#p-accent .swatch').length
      });
    })()\`);
    await sleep(400);
    return JSON.stringify({ tab, page });
  })()`, { label: 'prefs-light', shot: 'prefs-page-light' });
  const p = r && J(r.page);
  check('设置页以独立标签页打开', r && r.tab && r.tab.active && /^aurora:\/\/settings\//.test(r.tab.url) && r.tab.hasView, r && r.tab);
  check('preload 接口在设置页可用', p && p.prefsApi === true);
  check('标题与侧栏 13 个分类', p && p.title === 'Aurora · 设置' && p.h1 === '设置' && p.nav.length === 13 && p.sections === 13, p && { title: p.title, nav: p.nav });
  check('左侧分类 + 右侧内容布局', p && p.side.x === 0 && p.side.w >= 220 && p.side.w <= 240 && p.main.x >= p.side.w && p.main.w > 800, p && { side: p.side, main: p.main });
  check('设置项不少于 24 行', p && p.rows >= 24, p && p.rows);
  check('默认浅色 + 极光蓝强调色', p && p.theme === 'light' && p.accent.toLowerCase() === '#0060df', p && { theme: p.theme, accent: p.accent });
  check('主题色板 8 个预设 + 自定义', p && p.swatches === 9, p && p.swatches);
  check('无渲染错误', errs.length === 0, errs.slice(0, 2));
}

/* 2. 在设置页改主题与主题色，主窗口实时同步 */
{
  const profile = freshProfile('dark');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    await openPrefs();
    await pe(\`(async () => {
      document.querySelector('#p-theme button[data-value="dark"]').click();
      await new Promise((r) => setTimeout(r, 350));
      const sw = document.querySelectorAll('#p-accent .swatch');
      sw[2].click();
      await new Promise((r) => setTimeout(r, 350));
      window.__prefsGo('sec-appearance');
      await new Promise((r) => setTimeout(r, 700));
      return true;
    })()\`);
    await sleep(300);
    const main = {
      theme: document.documentElement.dataset.theme,
      accent: getComputedStyle(document.documentElement).getPropertyValue('--accent').trim(),
      settings: A.settingsState()
    };
    const page = await pe(\`JSON.stringify({ theme: document.documentElement.dataset.theme, accent: getComputedStyle(document.documentElement).getPropertyValue('--accent').trim(), active: document.querySelector('.nav-item.active').dataset.sec })\`);
    return JSON.stringify({ main, page });
  })()`, { label: 'prefs-dark', shot: 'prefs-page-dark' });
  const m = r && r.main;
  const p = r && J(r.page);
  check('设置页切到深色，主窗口同步变深', m && p && m.theme === 'dark' && p.theme === 'dark' && m.settings.theme === 'dark', { main: m && m.theme, page: p && p.theme });
  check('设置页选紫色主题色，主窗口同步', m && p && m.settings.accent === 'violet' && m.accent.toLowerCase() === '#b18cff' && p.accent.toLowerCase() === '#b18cff', { main: m && m.accent, page: p && p.accent });
  check('切到外观分区', p && p.active === 'appearance', p && p.active);
}

/* 3. 查找设置：筛选、分类匹配、空结果 */
{
  const profile = freshProfile('search');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    await openPrefs();
    const page = await pe(\`(async () => {
      window.__prefs.search('书签');
      const s1 = JSON.stringify(window.__prefs.searchState());
      const rows1 = [...document.querySelectorAll('.row:not(.filtered) .row-label')].map((x) => x.textContent);
      window.__prefs.search('隐私');
      const s2 = JSON.stringify(window.__prefs.searchState());
      window.__prefs.search('zzzz');
      const s3 = JSON.stringify(window.__prefs.searchState());
      window.__prefs.search('背景');
      await new Promise((r) => setTimeout(r, 200));
      return JSON.stringify({ s1: JSON.parse(s1), rows1, s2: JSON.parse(s2), s3: JSON.parse(s3) });
    })()\`);
    await sleep(300);
    return JSON.stringify({ page });
  })()`, { label: 'prefs-search', shot: 'prefs-page-search' });
  const p = r && J(r.page);
  check('搜索「书签」筛出 8 行 6 个分类', p && p.s1.rows === 8 && p.s1.sections === 6 && p.s1.empty === false, p && p.s1);
  check('命中行包含书签栏', p && p.rows1.includes('书签栏'), p && p.rows1);
  check('搜索「隐私」命中隐私与安全及协议规范 6 行', p && p.s2.rows === 6 && p.s2.sections === 2, p && p.s2);
  check('无结果时显示空状态', p && p.s3.rows === 0 && p.s3.empty === true, p && p.s3);
}

/* 4. 分区导航：关于页 */
{
  const profile = freshProfile('about');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    await openPrefs();
    const page = await pe(\`(async () => {
      window.__prefsGo('sec-about');
      await new Promise((r) => setTimeout(r, 1700));
      const main = document.getElementById('main');
      const sec = document.getElementById('sec-about');
      const sr = sec.getBoundingClientRect();
      const mr = main.getBoundingClientRect();
      const d = Math.round(sr.top - mr.top);
      const visible = sr.top >= mr.top - 2 && sr.bottom <= mr.bottom + 2;
      return JSON.stringify({
        active: window.__prefs.active(),
        delta: d,
        visible,
        version: document.getElementById('p-version').textContent,
        engine: document.getElementById('p-engine').textContent,
        path: document.getElementById('p-path').textContent,
        scrolled: main.scrollTop > 200
      });
    })()\`);
    await sleep(200);
    return JSON.stringify({ page });
  })()`, { label: 'prefs-about', shot: 'prefs-page-about' });
  const p = r && J(r.page);
  check('定位到关于分区且整块可见', p && p.active === 'about' && p.scrolled === true && p.visible === true, p && { active: p.active, delta: p.delta, visible: p.visible });
  check('关于页显示版本与内核', p && /版本 \d/.test(p.version) && /Chromium/.test(p.engine), p && { version: p.version, engine: p.engine });
  check('关于页显示数据位置', p && /数据位置/.test(p.path), p && p.path);
}

/* 5. 语言切换：设置页与主窗口一起换成英文 */
{
  const profile = freshProfile('lang');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    await openPrefs();
    const page = await pe(\`(async () => {
      const sel = document.getElementById('p-lang');
      sel.value = 'en';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      await new Promise((r) => setTimeout(r, 600));
      window.__prefsGo('sec-general');
      await new Promise((r) => setTimeout(r, 600));
      return JSON.stringify({
        h1: document.querySelector('.brand h1').textContent,
        nav: [...document.querySelectorAll('.nav-item')].map((n) => n.textContent.trim()),
        lang: document.documentElement.lang,
        title: document.title,
        placeholder: document.getElementById('q').placeholder,
        search: document.getElementById('p-search').options[0].textContent
      });
    })()\`);
    await sleep(200);
    const main = { lang: A.settingsState().language, panelLang: document.getElementById('set-lang').value };
    return JSON.stringify({ page, main });
  })()`, { label: 'prefs-lang', shot: 'prefs-page-en' });
  const p = r && J(r.page);
  const m = r && r.main;
  check('设置页切到英文', p && p.h1 === 'Settings' && p.lang === 'en-US' && p.nav[0] === 'Account and sync' && p.nav[1] === 'General' && p.placeholder === 'Find settings', p);
  check('主窗口语言同步', m && m.lang === 'en' && m.panelLang === 'en', m);
}

/* 6. 设置项即时生效：书签栏 / 侧边标签栏 / 搜索引擎 / 隐私清除 */
{
  const profile = freshProfile('apply');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    await openPrefs();
    const page = await pe(\`(async () => {
      const click = (el) => { el.click(); return new Promise((r) => setTimeout(r, 300)); };
      await click(document.getElementById('p-bookmarkbar'));
      await click(document.getElementById('p-sidebar'));
      const search = document.getElementById('p-search');
      search.value = 'google';
      search.dispatchEvent(new Event('change', { bubbles: true }));
      await new Promise((r) => setTimeout(r, 300));
      const boxes = ['p-clr-history', 'p-clr-cookies', 'p-clr-cache'].map((id) => document.getElementById(id));
      const allChecked = boxes.every((b) => b.checked);
      boxes.forEach((b) => { b.checked = false; });
      await click(document.getElementById('p-clear'));
      const toast = document.getElementById('toast').textContent;
      boxes.forEach((b) => { b.checked = true; });
      return JSON.stringify({ allChecked, toast });
    })()\`);
    await sleep(200);
    return JSON.stringify({
      page,
      main: {
        s: A.settingsState(),
        barHidden: document.getElementById('bookmarks-bar').hidden,
        sidebar: document.getElementById('app').dataset.sidebar
      }
    });
  })()`, { label: 'prefs-apply', shot: 'prefs-page-apply' });
  const m = r && r.main;
  const p = r && J(r.page);
  check('关闭书签栏，主窗口书签栏隐藏', m && m.s.bookmarkBar === false && m.barHidden === true, m && { bar: m.s.bookmarkBar, hidden: m.barHidden });
  check('开启侧边标签栏，主窗口切到竖排', m && m.s.sidebar === true && m.sidebar === 'on', m && { sidebar: m.sidebar, v: m.sidebar });
  check('切换搜索引擎同步到主窗口', m && m.s.searchEngine === 'google', m && m.s.searchEngine);
  check('清除数据三项默认勾选', p && p.allChecked === true);
  check('未选任何项时提示', p && p.toast === '请先选择要清除的内容', p && p.toast);
}

/* 7. 入口：应用菜单、Ctrl+, 命令、地址栏、设置面板按钮 */
{
  const profile = freshProfile('entry');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    // 应用菜单 → 设置
    A.openAppMenu();
    await sleep(200);
    const row = [...document.querySelectorAll('.app-menu .am-item')].find((x) => (x.querySelector('.am-label') || {}).textContent === '设置');
    if (row) row.click();
    await sleep(1500);
    const afterMenu = A.settingsTabState();
    const tabsAfterMenu = A.tabsState().length;

    // 再次触发命令：复用已有设置页
    A.command('open-settings');
    await sleep(300);
    const afterCmd = A.settingsTabState();
    const tabsAfterCmd = A.tabsState().length;

    return JSON.stringify({ afterMenu, tabsAfterMenu, afterCmd, tabsAfterCmd });
  })()`, { label: 'prefs-entry', shot: 'prefs-page-entry' });
  check('应用菜单「设置」打开设置页', r && r.afterMenu && r.afterMenu.active && r.tabsAfterMenu === 2, r && r.afterMenu);
  check('Ctrl+, 复用同一个设置页', r && r.afterCmd && r.afterCmd.active && r.tabsAfterCmd === r.tabsAfterMenu, r && { before: r.tabsAfterMenu, after: r.tabsAfterCmd });
}

/* 8. 设置面板里的入口按钮 + 地址栏直接输入 aurora://settings/ */
{
  const profile = freshProfile('entry2');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    // 面板入口
    document.querySelector('#panel-tabs button[data-panel="settings"]').click();
    await sleep(500);
    const hasBtn = !!document.getElementById('open-settings-page');
    const btnText = hasBtn ? document.getElementById('open-settings-page').textContent : '';
    if (hasBtn) document.getElementById('open-settings-page').click();
    await sleep(1500);
    const byPanel = A.settingsTabState();
    const panelClosed = !document.getElementById('panel').classList.contains('open');

    // 关闭设置页后从地址栏输入
    A.closeTabAt(0);
    await sleep(500);
    A.open('aurora://settings/');
    await sleep(1500);
    const byAddr = A.settingsTabState();
    const display = document.getElementById('address').value;
    return JSON.stringify({ hasBtn, btnText, byPanel, panelClosed, byAddr, display });
  })()`, { label: 'prefs-entry2', shot: 'prefs-page-entry2' });
  check('设置面板有完整设置页按钮并关闭面板', r && r.hasBtn && r.btnText === '打开设置页' && r.byPanel && r.byPanel.active && r.panelClosed, r && { btn: r.btnText, panelClosed: r.panelClosed, tab: r.byPanel });
  check('地址栏输入 aurora://settings/ 能打开', r && r.byAddr && r.byAddr.active && r.byAddr.url.startsWith('aurora://settings/'), r && r.byAddr);
  check('地址栏显示「设置」', r && r.display === '设置', r && r.display);
}

/* 9. 设置页里的「打开使用指南」通过 prefs:command 在主窗口开标签 */
{
  const profile = freshProfile('guide');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    await openPrefs();
    await pe(\`(async () => { document.getElementById('p-guide').click(); return true; })()\`);
    await sleep(1400);
    return JSON.stringify({ tabs: A.tabsState().map((t) => t.url), guide: A.tabsState().some((t) => String(t.url).startsWith('aurora://guide/')) });
  })()`, { label: 'prefs-guide', shot: 'prefs-page-guide' });
  check('设置页按钮打开使用指南标签页', r && r.guide === true, r && r.tabs);
}

console.log(failed ? `\n${failed} 项失败` : '\n全部通过');
process.exit(failed ? 1 : 0);
