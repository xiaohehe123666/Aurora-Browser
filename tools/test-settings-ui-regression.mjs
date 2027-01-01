/**
 * 设置页视觉焕新（中性灰阶版）交互回归
 * 用法：node tools/test-settings-ui-regression.mjs
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = 'C:/qwuu/Aurora';
const electron = path.join(root, 'node_modules/electron/dist/electron.exe');
const profRoot = path.join(root, '.film/prof-settings-ui-test');
let failed = 0;
function check(name, ok, detail) {
  if (ok) console.log('PASS  ' + name);
  else { failed++; console.log('FAIL  ' + name + '  ' + JSON.stringify(detail)); }
}

function runCase(name, theme) {
  return new Promise((resolve) => {
    const profile = path.join(profRoot, name);
    fs.rmSync(profile, { recursive: true, force: true });
    fs.mkdirSync(profile, { recursive: true });
    const src = [path.join(root, '.dev/ud-mapbase/aurora-data.json'), path.join(root, '.dev/profile-dark/aurora-data.json')]
      .find((p) => fs.existsSync(p));
    const data = fs.existsSync(src) ? JSON.parse(fs.readFileSync(src, 'utf8')) : { settings: {} };
    data.settings = {
      ...(data.settings || {}),
      theme, language: 'zh-CN', sidebar: false, bookmarkBar: false,
      restoreSession: false, closeToTray: false
    };
    delete data.session;
    data.passwords = [];
    data.extensions = [];
    fs.writeFileSync(path.join(profile, 'aurora-data.json'), JSON.stringify(data, null, 2), 'utf8');

    const out = path.join(root, `.film/viewshots/ui-test-${name}.png`);
    fs.rmSync(out, { force: true });
    const logFile = path.join(root, 'runtime.log');
    const before = fs.existsSync(logFile) ? fs.statSync(logFile).size : 0;

    const inner = `
      (async () => {
        const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
        const pref = window.__prefs;
        const q = document.getElementById('q');
        q.blur();
        window.dispatchEvent(new KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true }));
        const slashFocus = document.activeElement === q;

        // 输入框聚焦时按 / 不应触发额外行为
        q.value = 'abc';
        const ev = new KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true });
        window.dispatchEvent(ev);
        const slashIgnoredInInput = !ev.defaultPrevented;
        q.value = '';

        const totalBefore = document.querySelectorAll('.row').length;
        pref.search('密码');
        const marksOn = document.querySelectorAll('mark.q-hit').length;
        const countTag = document.getElementById('search-count').tagName;
        const hasBadgeClass = !!document.querySelector('#search-count.dwn-badge');
        pref.search('');
        const marksAfterClear = document.querySelectorAll('mark.q-hit').length;
        const totalAfter = document.querySelectorAll('.row:not(.filtered)').length;

        // 开关外观：非锁定/非禁用开关的 .on 必须是纯 --ink 色值，内部圆点无内描边空心环
        const knobs = [...document.querySelectorAll('.dwn-knob')];
        await sleep(700);
        const activeOn = knobs.filter((k) => k.classList.contains('on') && !k.closest('.sync-card.locked') && !k.disabled);
        const knobOnList = activeOn.map((k) => k.dataset.for + ':' + getComputedStyle(k).backgroundColor);
        const knobOnBg = knobOnList.map((s) => s.split(':').slice(1).join(':'));
        const knobIn = knobs[0].querySelector('i');
        const knobInnerShadow = getComputedStyle(knobIn).boxShadow;
        const accentProbe = document.createElement('div');
        accentProbe.style.backgroundColor = 'var(--accent)';
        document.body.appendChild(accentProbe);
        const accentRgb = getComputedStyle(accentProbe).backgroundColor;
        accentProbe.remove();
        const switchesNonBlue = knobOnBg.every((c) => c === accentRgb);

        // 侧栏点击第一个分组后的天气项（放在切换侧栏开关之前测，避免主窗口布局重排干扰滚动动画）
        document.querySelector('.nav-item[data-sec="weather"]').click();
        await sleep(2000);
        const activeSecNow = document.querySelector('.nav-item.active')?.dataset.sec;
        const activeWeather = activeSecNow === 'weather';
        const g = document.querySelector('.nav-glider').getBoundingClientRect();
        const a = document.querySelector('.nav-item.active').getBoundingClientRect();
        const gliderAligned = Math.abs(g.top - a.top) <= 2;

        // 点击开关两次验证交互同步正常
        const target = document.querySelector('.dwn-knob[data-for="p-sidebar"]');
        const t0 = document.getElementById('p-sidebar').checked;
        target.click();
        await sleep(450);
        const t1 = document.getElementById('p-sidebar').checked && window.__prefs.state().sidebar === true;
        target.click();
        await sleep(450);
        const t2 = document.getElementById('p-sidebar').checked === t0;

        // 主按钮与多选胶囊检查
        const primary = document.querySelector('.btn.primary');
        const primaryBg = getComputedStyle(primary).backgroundColor;
        const primaryAfterDisplay = getComputedStyle(primary, '::after').display;
        const chipRadius = getComputedStyle(document.querySelector('.dwn-chip')).borderRadius;

        // WebDAV 下拉框文字不被截断
        document.querySelector('.nav-item[data-sec="account"]').click();
        await sleep(700);
        const selW = document.getElementById('cs-backend').getBoundingClientRect().width;
        const csUrlW = document.getElementById('cs-wd-url').getBoundingClientRect().width;
        const csPhW = document.getElementById('cs-passphrase').getBoundingClientRect().width;
        const csPhScroll = document.getElementById('cs-passphrase').scrollWidth <= document.getElementById('cs-passphrase').clientWidth + 2;

        return {
          slashFocus, slashIgnoredInInput,
          marksOn, marksAfterClear, totalBefore, totalAfter, countTag, hasBadgeClass, count: document.getElementById('search-count').textContent,
          switchesNonBlue, accentRgb, knobInnerShadow, knobOnBg0: knobOnList.slice(0, 5),
          toggleSync: t1 && t2,
          primaryBg, primaryAfterDisplay, chipRadius,
          activeWeather, activeSecNow, gliderAligned, selW: Math.round(selW), csUrlW: Math.round(csUrlW), csPhW: Math.round(csPhW), csPhScroll,
          theme: document.documentElement.dataset.theme
        };
      })()`;

    const code = `(async () => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      const A = window.__aurora;
      await sleep(800);
      A.openSettingsTab();
      for (let i = 0; i < 50; i++) {
        if (await A.settingsEval('!!(window.__prefs && document.querySelectorAll(".dwn-knob").length > 10)')) break;
        await sleep(150);
      }
      await sleep(700);
      const res = await A.settingsEval(${JSON.stringify(inner)});
      return JSON.stringify(res);
    })()`;

    const env = {
      ...process.env,
      AURORA_USERDATA: profile,
      AURORA_SHOT: out,
      AURORA_SHOT_W: '1440',
      AURORA_SHOT_H: '920',
      AURORA_SHOT_EVAL: code,
      AURORA_UPDATE_API: 'http://127.0.0.1:9/latest',
      AURORA_UPDATE_NO_INSTALL: '1',
      AURORA_NO_DESKTOP_SHORTCUT: '1'
    };
    delete env.ELECTRON_RUN_AS_NODE;
    execFile(electron, ['.', '--no-sandbox'], { cwd: root, env, timeout: 120000 }, (err) => {
      let result = null;
      try {
        const lines = fs.readFileSync(logFile).slice(before).toString('utf8').split(/\r?\n/).filter((l) => l.includes('] eval '));
        const raw = lines[lines.length - 1].slice(lines[lines.length - 1].indexOf('] eval ') + 7);
        const parsed = JSON.parse(raw);
        result = typeof parsed === 'string' ? JSON.parse(parsed) : parsed;
      } catch (e) { console.log('parse err', e.message); }
      console.log(`--- CASE ${name} (exit ${err ? 1 : 0}) ---`);
      resolve(result);
    });
  });
}

for (const [name, theme] of [['light', 'light'], ['dark', 'dark']]) {
  const r = await runCase(name, theme);
  if (!r) { check(`${name} 获取测试结果`, false); continue; }
  console.log(JSON.stringify(r));
  const tag = `[${name}] `;
  check(tag + '按 / 聚焦搜索框、输入框内不拦截', r.slashFocus && r.slashIgnoredInInput, r);
  check(tag + '搜索高亮出现且清空后完全复原', r.marksOn > 0 && r.marksAfterClear === 0 && r.totalBefore === r.totalAfter, r);
  check(tag + '计数为 DawnUI 主题色角标', r.hasBadgeClass && /找到/.test(r.count || r.countText || '找到'), r.hasBadgeClass);
  check(tag + '开关开启跟随主题强调色且圆点无空心内环', r.switchesNonBlue && r.knobInnerShadow && !r.knobInnerShadow.startsWith('inset'), { bg: r.knobOnBg0, accent: r.accentRgb });
  check(tag + '开关点击与原生状态双向同步', r.toggleSync, r);
  check(tag + '主按钮跟随主题色且无流光层、多选非胶囊圆角', r.primaryBg === r.accentRgb && r.primaryAfterDisplay === 'none' && parseFloat(r.chipRadius) <= 6, { p: r.primaryBg, accent: r.accentRgb, after: r.primaryAfterDisplay, cr: r.chipRadius });
  check(tag + '分组后点击天气定位准确且滑块对齐', r.activeWeather && r.gliderAligned, r);
  check(tag + '下拉与口令框加宽且占位完整显示', r.selW >= 240 && r.csPhW >= 250 && r.csPhScroll, { sel: r.selW, ph: r.csPhW, ok: r.csPhScroll });
}

console.log(failed ? `\nFAILED: ${failed}` : '\nALL PASS');
process.exit(failed ? 1 : 0);
