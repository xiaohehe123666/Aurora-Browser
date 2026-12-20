/**
 * 协议与规范（设置页「协议与规范」分区）回归：
 * 五份文档渲染 / 确认与撤回 / 持久化 / 五语言切换 / 查找设置 / 导出与重置
 * 输出 .film/viewshots/legal-*.png
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = 'C:/qwuu/Aurora';
const electron = process.env.AURORA_EXE || path.join(root, 'node_modules/electron/dist/electron.exe');
const base = path.join(root, '.dev/ud-mapbase');
const outDir = path.join(root, '.film/viewshots');
const profRoot = path.join(root, '.film/prof-legal');

const PRE = `
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const A = window.__aurora;
  const openPrefs = async () => {
    A.openSettingsTab();
    await sleep(1500);
    return A.settingsTabState();
  };
  const pe = (code) => A.settingsEval(code);
  const goLegal = async () => {
    await pe(\`(async () => { window.__prefsGo('sec-legal'); await new Promise((r) => setTimeout(r, 900)); return true; })()\`);
    await sleep(300);
  };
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
  delete data.account;
  delete data.sync;
  delete data.syncSnapshot;
  data.zoomBySite = {};
  data.notes = [];
  fs.writeFileSync(path.join(dir, 'aurora-data.json'), JSON.stringify(data, null, 2), 'utf8');
  return dir;
}

function runEval(profile, evalCode, opts = {}) {
  return new Promise((resolve) => {
    const shot = path.join(outDir, `${opts.shot || 'legal-tmp'}.png`);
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

/* 1. 分区与五份文档 */
{
  const profile = freshProfile('ui');
  const { result: r, errs } = await runEval(profile, `(async () => {
    ${PRE}
    await openPrefs();
    await goLegal();
    const page = await pe(\`(() => {
      const nav = [...document.querySelectorAll('.nav-item')].map((n) => ({ sec: n.dataset.sec, label: n.textContent.trim() }));
      const docs = [...document.querySelectorAll('#legal-docs .legal-card')];
      return JSON.stringify({
        nav,
        active: window.__prefs.active(),
        h2: document.querySelector('#sec-legal h2').textContent,
        state: window.__prefs.legalState(),
        cards: docs.map((c) => ({
          id: c.dataset.doc,
          title: (c.querySelector('.legal-title') || {}).textContent,
          tagline: (c.querySelector('.legal-tagline') || {}).textContent,
          mark: (c.querySelector('.legal-mark') || {}).textContent,
          items: c.querySelectorAll('.legal-item').length,
          firstHead: (c.querySelector('.legal-item-head') || {}).textContent,
          icon: !!c.querySelector('.legal-icon svg')
        })),
        rows: document.querySelectorAll('#sec-legal .row').length,
        badge: document.getElementById('legal-badge').textContent,
        updated: document.getElementById('legal-updated').textContent,
        acceptVisible: !document.getElementById('p-legal-accept').hidden,
        revokeHidden: document.getElementById('p-legal-revoke').hidden,
        hint: document.getElementById('legal-accept-hint').textContent
      });
    })()\`);
    await sleep(200);
    return JSON.stringify({ page });
  })()`, { label: 'legal-ui', shot: 'legal-section' });
  const p = r && J(r.page);
  const legalNav = p && p.nav.find((n) => n.sec === 'legal');
  check('侧栏新增「协议与规范」且在关于之前', p && p.nav.length === 13 && legalNav && legalNav.label === '协议与规范' && p.nav[11].sec === 'legal' && p.nav[12].sec === 'about', p && p.nav.map((n) => n.label));
  check('定位到协议与规范分区', p && p.active === 'legal' && p.h2 === '协议与规范', p && { active: p.active, h2: p.h2 });
  check('渲染五份文档：免责协议/用户权益/使用规范/法律遵守/基本原则', p && p.cards.length === 5 && p.cards.map((c) => c.title).join('|') === '用户免责协议|用户权益|浏览器使用规范|地方法律遵守|基本原则', p && p.cards.map((c) => c.title));
  check('免责协议不显示盾牌图标，其余文档带图标、序号与导语', p && p.cards[0].icon === false && p.cards.slice(1).every((c) => c.icon && c.tagline.length > 8 && /^0[1-5]$/.test(c.mark)), p && p.cards.map((c) => ({ m: c.mark, icon: c.icon })));
  check('条款数量 7/7/6/6/6', p && p.cards.map((c) => c.items).join('/') === '7/7/6/6/6', p && p.cards.map((c) => c.items));
  check('正文完整（不少于 1500 字）', p && p.state.chars >= 1500, p && p.state.chars);
  check('未确认状态：徽标未确认、只显示同意按钮', p && p.badge === '未确认' && p.state.badgeOk === false && p.acceptVisible === true && p.revokeHidden === true && p.state.accepted === false, p && { badge: p.badge, hint: p.hint });
  check('显示条款更新日期与适用版本', p && /2026-12-20/.test(p.updated) && /Aurora \d/.test(p.updated), p && p.updated);
  check('无渲染错误', errs.length === 0, errs.slice(0, 2));
}

/* 2. 同意确认 */
{
  const profile = freshProfile('accept');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    await openPrefs();
    await goLegal();
    const res = await pe(\`(async () => {
      document.getElementById('p-legal-accept').click();
      await new Promise((r) => setTimeout(r, 700));
      return JSON.stringify({
        state: window.__prefs.legalState(),
        setting: window.__prefs.state().legalAcceptedAt,
        toast: document.getElementById('toast').textContent
      });
    })()\`);
    await sleep(200);
    return JSON.stringify({ res, main: A.settingsState() });
  })()`, { label: 'legal-accept', shot: 'legal-accepted' });
  const p = r && J(r.res);
  const saved = JSON.parse(fs.readFileSync(path.join(profile, 'aurora-data.json'), 'utf8'));
  check('点击「我已阅读并同意」记录确认时间', p && p.state.accepted === true && p.state.acceptedAt > 0 && p.setting === p.state.acceptedAt, p && { at: p.state.acceptedAt });
  check('徽标变为已确认并显示撤回按钮', p && p.state.badge === '已确认' && p.state.badgeOk === true && p.state.acceptHidden === true && p.state.revokeHidden === false, p && { badge: p.state.badge, hint: p.state.hint });
  check('提示已记录确认并写明本机时间', p && p.toast === '已记录你的确认' && /^已于 \d{4}-\d{2}-\d{2} \d{2}:\d{2} 在本机记录你的确认，可随时撤回$/.test(p.state.hint), p && { toast: p.toast, hint: p.state.hint });
  check('确认时间写入数据文件并同步到主窗口', saved.settings.legalAcceptedAt === p.state.acceptedAt && r && J(r).main && J(r).main.legalAcceptedAt === p.state.acceptedAt, saved.settings.legalAcceptedAt);
}

/* 3. 重启后保持确认 */
{
  const profile = path.join(profRoot, 'accept');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    await openPrefs();
    await goLegal();
    const st = await pe(\`JSON.stringify(window.__prefs.legalState())\`);
    await sleep(200);
    return JSON.stringify({ st });
  })()`, { label: 'legal-persist', shot: 'legal-persist' });
  const s = r && J(r.st);
  check('重启后仍为已确认状态', s && s.accepted === true && s.badge === '已确认' && s.revokeHidden === false && s.acceptHidden === true, s && { badge: s.badge, at: s.acceptedAt });
}

/* 4. 撤回确认 */
{
  const profile = path.join(profRoot, 'accept');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    await openPrefs();
    await goLegal();
    const res = await pe(\`(async () => {
      document.getElementById('p-legal-revoke').click();
      await new Promise((r) => setTimeout(r, 700));
      return JSON.stringify({ state: window.__prefs.legalState(), setting: window.__prefs.state().legalAcceptedAt, toast: document.getElementById('toast').textContent });
    })()\`);
    await sleep(200);
    return JSON.stringify({ res });
  })()`, { label: 'legal-revoke', shot: 'legal-revoked' });
  const p = r && J(r.res);
  const saved = JSON.parse(fs.readFileSync(path.join(profile, 'aurora-data.json'), 'utf8'));
  check('撤回确认后回到未确认状态', p && p.state.accepted === false && p.state.acceptedAt === 0 && p.setting === 0 && p.state.badge === '未确认' && p.state.acceptHidden === false && p.state.revokeHidden === true, p && p.state);
  check('撤回提示并写回数据文件', p && p.toast === '已撤回确认' && saved.settings.legalAcceptedAt === 0, saved.settings.legalAcceptedAt);
}

/* 5. 多语言渲染 */
{
  const profile = freshProfile('lang');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    await openPrefs();
    await goLegal();
    const read = () => pe(\`(() => { const s = window.__prefs.legalState(); return JSON.stringify({ lang: s.lang, titles: s.titles, clauses: s.clauses, chars: s.chars, badge: s.badge, updated: s.updated }); })()\`);
    const zhCN = JSON.parse(await read());
    await pe(\`(async () => { await window.__prefs.set({ language: 'en' }); await new Promise((r) => setTimeout(r, 600)); return true; })()\`);
    const en = JSON.parse(await read());
    await sleep(300);
    const enShot = true;
    await pe(\`(async () => { await window.__prefs.set({ language: 'ja' }); await new Promise((r) => setTimeout(r, 600)); return true; })()\`);
    const ja = JSON.parse(await read());
    await pe(\`(async () => { await window.__prefs.set({ language: 'ko' }); await new Promise((r) => setTimeout(r, 600)); return true; })()\`);
    const ko = JSON.parse(await read());
    await pe(\`(async () => { await window.__prefs.set({ language: 'zh-TW' }); await new Promise((r) => setTimeout(r, 600)); return true; })()\`);
    const tw = JSON.parse(await read());
    return JSON.stringify({ zhCN, en, ja, ko, tw, enShot });
  })()`, { label: 'legal-lang', shot: 'legal-lang-ko' });
  const p = r && J(r);
  check('简体中文五份文档', p && p.zhCN.lang === 'zh-CN' && p.zhCN.titles.join('|') === '用户免责协议|用户权益|浏览器使用规范|地方法律遵守|基本原则' && p.zhCN.clauses.join('/') === '7/7/6/6/6', p && p.zhCN.titles);
  check('英文版标题与徽标', p && p.en.lang === 'en-US' && p.en.titles.join('|') === 'User Disclaimer|User Rights|Browser Usage Norms|Compliance with Local Laws|Core Principles' && p.en.badge === 'Not confirmed' && /^Last updated: 2026-12-20/.test(p.en.updated) && p.en.chars >= 1500, p && { titles: p.en.titles, badge: p.en.badge, updated: p.en.updated });
  check('日文版标题', p && p.ja.lang === 'ja-JP' && p.ja.titles.join('|') === 'ユーザー免責事項|ユーザーの権利|ブラウザ利用規範|現地法の遵守|基本原則' && p.ja.badge === '未確認', p && p.ja.titles);
  check('韩文版标题', p && p.ko.lang === 'ko-KR' && p.ko.titles.join('|') === '사용자 면책 동의서|사용자 권리|브라우저 사용 규범|현지 법률 준수|기본 원칙' && p.ko.badge === '미확인', p && p.ko.titles);
  check('繁体中文版标题', p && p.tw.lang === 'zh-TW' && p.tw.titles.join('|') === '使用者免責協議|使用者權益|瀏覽器使用規範|地方法律遵守|基本原則' && p.tw.badge === '未確認', p && p.tw.titles);
  check('各语言条款数一致', p && ['en', 'ja', 'ko', 'tw'].every((k) => p[k].clauses.join('/') === '7/7/6/6/6'), p && { en: p.en.clauses, ja: p.ja.clauses, ko: p.ko.clauses, tw: p.tw.clauses });
}

/* 6. 查找设置命中协议内容 */
{
  const profile = freshProfile('search');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    await openPrefs();
    await goLegal();
    const res = await pe(\`(() => {
      const out = {};
      window.__prefs.search('免责');
      out.a = window.__prefs.searchState();
      out.aDocs = [...document.querySelectorAll('#legal-docs .legal-card')].filter((c) => c.querySelector('.row') && !c.querySelector('.row').classList.contains('filtered')).map((c) => c.dataset.doc);
      window.__prefs.search('原则');
      out.b = window.__prefs.searchState();
      window.__prefs.search('书签');
      out.c = window.__prefs.searchState();
      window.__prefs.search('隐私');
      out.d = window.__prefs.searchState();
      window.__prefs.search('zzzz');
      out.e = window.__prefs.searchState();
      window.__prefs.search('');
      out.rows = document.querySelectorAll('#sec-legal .row:not(.filtered)').length;
      out.cards = [...document.querySelectorAll('#legal-docs .legal-card')].filter((c) => getComputedStyle(c).display !== 'none').length;
      return JSON.stringify(out);
    })()\`);
    await sleep(200);
    return JSON.stringify({ res });
  })()`, { label: 'legal-search', shot: 'legal-search' });
  const p = r && J(r.res);
  check('搜索「免责」只命中免责协议', p && p.a.rows === 1 && p.a.sections === 1 && p.aDocs.join(',') === 'disclaimer', p && { a: p.a, docs: p.aDocs });
  check('搜索「原则」命中基本原则', p && p.b.rows === 1 && p.b.sections === 1, p && p.b);
  check('搜索「书签」命中协议条款', p && p.c.sections >= 2, p && p.c);
  check('搜索「隐私」命中隐私与安全及协议', p && p.d.sections === 2, p && p.d);
  check('无结果时显示空状态', p && p.e.rows === 0 && p.e.empty === true, p && p.e);
  check('清空搜索后五份文档恢复显示', p && p.rows === 7 && p.cards === 5, p && { rows: p.rows, cards: p.cards });
}

/* 7. 导出包含确认时间，恢复默认后清空 */
{
  const profile = freshProfile('export');
  const exportPath = path.join(profRoot, 'export.json').replace(/\\/g, '/');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    await openPrefs();
    await goLegal();
    const res = await pe(\`(async () => {
      await window.__prefs.acceptLegal();
      await new Promise((r) => setTimeout(r, 400));
      const at = window.__prefs.state().legalAcceptedAt;
      const exp = await window.__prefs.exportSettings({ path: ${JSON.stringify(exportPath)} });
      const rst = await window.__prefs.resetSettings();
      await new Promise((r) => setTimeout(r, 400));
      return JSON.stringify({ at, exp, rst, after: window.__prefs.legalState(), setting: window.__prefs.state().legalAcceptedAt });
    })()\`);
    await sleep(200);
    return JSON.stringify({ res });
  })()`, { label: 'legal-export', shot: 'legal-reset' });
  const p = r && J(r.res);
  const exported = fs.existsSync(exportPath) ? JSON.parse(fs.readFileSync(exportPath, 'utf8')) : null;
  check('导出设置包含确认时间', p && p.exp.ok === true && exported && exported.settings.legalAcceptedAt === p.at && p.at > 0, exported && exported.settings.legalAcceptedAt);
  check('恢复默认设置后确认状态清空', p && p.rst.ok === true && p.setting === 0 && p.after.accepted === false && p.after.badge === '未确认' && p.after.acceptHidden === false, p && { setting: p.setting, badge: p.after.badge });
}

console.log(failed ? `\n${failed} 项失败` : '\n全部通过');
process.exit(failed ? 1 : 0);
