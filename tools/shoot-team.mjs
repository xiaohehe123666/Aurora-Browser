/**
 * Aurora 设置页「团队和特别感谢」验收截图与功能自检
 * 用法：node tools/shoot-team.mjs [caseFilter]
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = 'C:/qwuu/Aurora';
const electron = path.join(root, 'node_modules/electron/dist/electron.exe');
const outDir = path.join(root, '.film/viewshots');
const logFile = path.join(root, 'runtime.log');
const only = process.argv[2] || '';

fs.mkdirSync(outDir, { recursive: true });

function prepare(name, theme) {
  const dir = path.join(root, `.dev/profile-team-${name}`);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const base = path.join(root, '.dev/profile-dark/aurora-data.json');
  const data = fs.existsSync(base)
    ? JSON.parse(fs.readFileSync(base, 'utf8'))
    : { settings: {} };
  data.settings = {
    ...(data.settings || {}),
    theme,
    language: 'zh-CN',
    sidebar: false,
    weather: false,
    calendar: false,
    bookmarkBar: false,
    restoreSession: false,
    closeToTray: false
  };
  data.passwords = [];
  data.extensions = [];
  data.downloads = [];
  data.notes = [];
  delete data.session;
  fs.writeFileSync(path.join(dir, 'aurora-data.json'), JSON.stringify(data, null, 2), 'utf8');
  return dir;
}

function parseEval(slice) {
  const lines = slice.split(/\r?\n/).filter((l) => l.includes('] eval '));
  if (!lines.length) return null;
  const last = lines[lines.length - 1];
  const raw = last.slice(last.indexOf('] eval ') + 7);
  try {
    const text = JSON.parse(raw);
    return typeof text === 'string' ? JSON.parse(text) : text;
  } catch {
    return null;
  }
}

function evalForClean(c) {
  const inner = `
    (async () => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      const pref = window.__prefs;
      pref.set({ theme: ${JSON.stringify(c.theme)} });
      const sec = document.getElementById('sec-team');
      const avImgs = [...sec.querySelectorAll('.av-img')];
      await Promise.all(avImgs.map((im) => im.complete
        ? Promise.resolve()
        : new Promise((r) => {
            im.addEventListener('load', r, { once: true });
            im.addEventListener('error', r, { once: true });
            setTimeout(r, 1500);
          })));
      const main = document.getElementById('main');
      main.style.scrollBehavior = 'auto';
      const snapToTarget = () => {
        let target = sec;
        if (${JSON.stringify(c.anchor || '')}) target = document.querySelector(${JSON.stringify(c.anchor || '')}) || sec;
        const delta = target.getBoundingClientRect().top - main.getBoundingClientRect().top;
        main.scrollTop = Math.max(0, main.scrollTop + delta - (target === sec ? 18 : 14));
        main.dispatchEvent(new Event('scroll'));
      };
      if (${c.clickNav ? 'true' : 'false'}) {
        document.querySelector('.nav-item[data-sec="team"]').click();
        await sleep(3200);
      } else {
        snapToTarget();
        await sleep(350);
      }
      ${c.search ? `pref.search(${JSON.stringify(c.search)}); await sleep(250);` : ''}

      const members = [...sec.querySelectorAll('.team-member')];
      const activeNavAtCapture = document.querySelector('.nav-item.active');
      const glider = document.querySelector('.nav-glider');
      const gRect = glider ? glider.getBoundingClientRect() : null;
      const aRect = activeNavAtCapture ? activeNavAtCapture.getBoundingClientRect() : null;
      const navItems = [...document.querySelectorAll('.nav-item')].map((n) => n.dataset.sec);
      const secKeys = [...document.querySelectorAll('.sec')].map((s) => s.dataset.sec);
      const lastRowBorder = getComputedStyle(sec.querySelector('.team-oss-card .row:last-child')).borderBottomWidth;
      const secText = sec.textContent || '';
      const overflowEls = [...sec.querySelectorAll('.tm-name, .tm-role, .th-name, .th-role, .team-title')]
        .filter((el) => el.scrollWidth > el.clientWidth + 1)
        .map((el) => el.textContent.trim());

      let searchRestoreOk = true;
      let searchDebug = null;
      if (!${c.search ? 'true' : 'false'}) {
        const rowsBefore = sec.querySelectorAll('.row:not(.filtered)').length;
        pref.search('堇');
        await sleep(80);
        const midVis = sec.querySelectorAll('.team-member:not(.filtered)').length;
        const midOssHidden = sec.querySelector('.team-oss-card').hidden;
        const midOk = !sec.classList.contains('filtered') && midVis === 1 && midOssHidden === true;
        pref.search('Electron');
        await sleep(80);
        const ossVisRows = sec.querySelectorAll('.team-oss-card .row:not(.filtered)').length;
        const ossSearchOk = !sec.classList.contains('filtered')
          && sec.querySelector('.team-oss-card').hidden === false && ossVisRows === 1;
        pref.search('');
        await sleep(80);
        const rowsAfter = sec.querySelectorAll('.row:not(.filtered)').length;
        searchRestoreOk = midOk && ossSearchOk && rowsBefore === rowsAfter
          && sec.querySelectorAll('.team-member:not(.filtered)').length === 6;
        searchDebug = { rowsBefore, rowsAfter, midVis, midOssHidden, ossVisRows };
        snapToTarget();
        await sleep(200);
      }
      const activeNow = document.querySelector('.nav-item.active');

      return JSON.stringify({
        theme: document.documentElement.dataset.theme,
        navCount: navItems.length,
        secCount: secKeys.length,
        navOrderMatchesDom: navItems.join(',') === secKeys.join(','),
        hasTeamNav: navItems[navItems.length - 1] === 'team' && navItems.indexOf('legal') === navItems.indexOf('about') - 1,
        navLabel: document.querySelector('.nav-item[data-sec="team"] span')?.textContent,
        sideGroupCount: document.querySelectorAll('.side-group').length,
        activeNav: activeNow ? activeNow.dataset.sec : null,
        activeAtCapture: activeNavAtCapture ? activeNavAtCapture.dataset.sec : null,
        gliderDelta: gRect && aRect ? Math.round(Math.abs(gRect.top - aRect.top)) : -1,
        secVisible: !sec.classList.contains('filtered') && sec.offsetParent !== null,
        memberCount: members.length,
        visMemberCount: sec.querySelectorAll('.team-member:not(.filtered)').length,
        memberNames: members.map((m) => m.querySelector('.tm-name-txt')?.textContent),
        memberRoles: members.map((m) => m.querySelector('.tm-role')?.textContent),
        loadedAvatars: sec.querySelectorAll('.tm-avatar .av-img').length
          && members.filter((m) => { const im = m.querySelector('.av-img'); return im && im.complete && im.naturalWidth > 0; }).length,
        bwdAvatarOk: (() => { const card = members.find((m) => m.querySelector('.tm-name-txt')?.textContent === 'bwd仙人'); const im = card && card.querySelector('.av-img'); return !!(im && im.complete && im.naturalWidth > 0); })(),
        thanksNames: [...sec.querySelectorAll('.thanks-item .th-name')].map((n) => n.textContent).join('|'),
        firstMemberName: sec.querySelector('.team-member .tm-name-txt')?.textContent,
        firstMemberTag: sec.querySelector('.team-member .tm-tag')?.textContent,
        creatorMonogram: sec.querySelector('.team-member.creator .av-initial')?.textContent,
        thanksCount: sec.querySelectorAll('.thanks-item').length,
        ossCount: sec.querySelectorAll('.team-oss-card .row').length,
        lastRowBorder,
        noTodoCopyInUi: !secText.includes('待补充') && !secText.includes('待填') && !secText.includes('待定'),
        overflowEls,
        sideClientH: document.getElementById('side').clientHeight,
        sideScrollH: document.getElementById('side').scrollHeight,
        searchRestoreOk,
        searchDebug
      });
    })()`;
  return `(async () => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const A = window.__aurora;
    await A.openSettingsTab('');
    for (let i = 0; i < 50; i++) {
      const ok = await A.settingsEval('!!(window.__prefs && document.querySelectorAll("#sec-team .team-member").length > 0)');
      if (ok) break;
      await sleep(150);
    }
    await sleep(700);
    return JSON.stringify(await A.settingsEval(${JSON.stringify(inner)}));
  })()`;
}

const cases = [
  { name: 'top-light', theme: 'light', shotW: 1440, shotH: 1020 },
  { name: 'thanks-light', theme: 'light', anchor: '.team-h-thanks', shotW: 1440, shotH: 1020 },
  { name: 'top-dark', theme: 'dark', shotW: 1440, shotH: 1020 },
  { name: 'click-nav-light', theme: 'light', clickNav: true, shotW: 1440, shotH: 900 },
  { name: 'search-light', theme: 'light', search: '堇', shotW: 1440, shotH: 900 },
  { name: 'narrow-light', theme: 'light', shotW: 740, shotH: 1100 }
];

const list = cases.filter((c) => c.name.includes(only));
let failCount = 0;
for (const c of list) {
  const dir = prepare(c.name, c.theme);
  const out = path.join(outDir, `settings-team-${c.name}.png`);
  fs.rmSync(out, { force: true });
  const before = fs.existsSync(logFile) ? fs.statSync(logFile).size : 0;
  const env = {
    ...process.env,
    AURORA_USERDATA: dir,
    AURORA_SHOT: out,
    AURORA_SHOT_W: String(c.shotW),
    AURORA_SHOT_H: String(c.shotH),
    AURORA_SHOT_EVAL: evalForClean(c),
    AURORA_UPDATE_API: 'http://127.0.0.1:9/latest',
    AURORA_UPDATE_NO_INSTALL: '1',
    AURORA_NO_DESKTOP_SHORTCUT: '1',
    AURORA_DOWNLOADS: path.join(dir, 'downloads')
  };
  delete env.ELECTRON_RUN_AS_NODE;
  await new Promise((resolve) => {
    execFile(electron, ['.', '--no-sandbox'], { cwd: root, env, timeout: 90000 }, () => {
      const ok = fs.existsSync(out);
      let result = null;
      try {
        const r = parseEval(fs.readFileSync(logFile).slice(before).toString('utf8'));
        result = typeof r === 'string' ? JSON.parse(r) : r;
      } catch (e) { result = { parseError: String(e) }; }
      const checks = [
        ['截图生成', ok],
        ['侧栏与分区总数 16 且顺序一致', result && result.navCount === 16 && result.secCount === 16 && result.navOrderMatchesDom],
        ['团队和特别感谢入口位置与文案', result && result.hasTeamNav && result.navLabel === '团队和特别感谢'],
        ['成员 6 张、鸣谢 2 组、开源 4 行', result && result.memberCount === 6 && result.thanksCount === 2 && result.ossCount === 4],
        ['首卡为主创堇', result && result.firstMemberName === '堇' && result.firstMemberTag === '主创'],
        ['其余五人名单与分工正确', result && result.memberNames.slice(1).join(',') === '松暶啾橘,bwd仙人,bwd我日你仙人,烤面包机,宋'
          && result.memberRoles.slice(1, 4).every((r) => r.includes('出谋划策') && r.includes('Bug 反馈'))],
        ['六人头像全部真实加载成功', result && result.loadedAvatars === 6 && result.bwdAvatarOk],
        ['特别感谢为两个组', result && result.thanksNames === '汉化翻译组|广告制作组'],
        ['UI 内无待填提示字样', result && result.noTodoCopyInUi],
        ['文字无横向溢出', result && Array.isArray(result.overflowEls) && result.overflowEls.length === 0],
        ['末行无多余底线', result && result.lastRowBorder === '0px'],
        ['搜索过滤与恢复无损', result && result.searchRestoreOk]
      ];
      if (c.clickNav) {
        checks.push(['点侧栏跳转到团队分区且 glider 对齐', result && result.activeNav === 'team' && result.gliderDelta >= 0 && result.gliderDelta <= 2]);
      } else if (c.search) {
        checks.push(['搜索堇只保留命中成员卡', result && result.secVisible && result.visMemberCount === 1]);
      }
      const failed = checks.filter((x) => !x[1]);
      failCount += failed.length;
      console.log(`${failed.length === 0 ? 'PASS' : 'FAIL'} ${c.name} -> ${path.basename(out)}`);
      console.log('  ' + JSON.stringify(result));
      if (failed.length) console.log('  FAILED: ' + failed.map((f) => f[0]).join(' / '));
      resolve();
    });
  });
}
console.log(failCount === 0 ? 'ALL PASS' : `FAILED ${failCount}`);
process.exit(failCount === 0 ? 0 : 1);


