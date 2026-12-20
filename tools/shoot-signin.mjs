/**
 * 真实 Microsoft 登录回归：
 * 1) 打开 Microsoft 官方登录页（login.live.com），验证真实登录表单加载与取消
 * 2) 用本地模拟登录页走完整登录回调：抓取邮箱、校验 MSPAuth Cookie、写入账户
 * 3) 更换账户、取消登录、解绑并清除 Microsoft 会话
 * 输出 .film/viewshots/acct-*.png
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const root = 'C:/qwuu/Aurora';
const electron = process.env.AURORA_EXE || path.join(root, 'node_modules/electron/dist/electron.exe');
const base = path.join(root, '.dev/ud-mapbase');
const outDir = path.join(root, '.film/viewshots');
const profRoot = path.join(root, '.film/prof-signin');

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

function freshProfile(name) {
  const dir = path.join(profRoot, name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const src = [path.join(base, 'aurora-data.json'), path.join(root, '.dev/profile-dark/aurora-data.json')]
    .find((p) => fs.existsSync(p));
  const data = JSON.parse(fs.readFileSync(src, 'utf8'));
  data.settings = {
    ...data.settings,
    theme: 'light', language: 'zh-CN', sidebar: false, weather: false, calendar: false,
    bookmarkBar: true, restoreSession: true, accent: 'aurora'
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
    const shot = path.join(outDir, `${opts.shot || 'acct-tmp'}.png`);
    const env = {
      ...process.env,
      AURORA_USERDATA: profile,
      AURORA_SHOT: shot.replace(/\\/g, '/'),
      AURORA_SHOT_W: '1440',
      AURORA_SHOT_H: '900',
      AURORA_SHOT_EVAL: evalCode,
      ...(opts.env || {})
    };
    delete env.ELECTRON_RUN_AS_NODE;
    const logFile = path.join(root, 'runtime.log');
    const before = fs.existsSync(logFile) ? fs.statSync(logFile).size : 0;
    const t0 = Date.now();
    execFile(electron, ['.', '--no-sandbox'], { cwd: root, env, timeout: 180000 }, (err, _o, stderr) => {
      let result = null;
      const errs = [];
      let logText = '';
      try {
        const parts = [fs.readFileSync(logFile).slice(before).toString('utf8')];
        const localLog = path.join(profile, 'runtime.log');
        if (fs.existsSync(localLog)) parts.push(fs.readFileSync(localLog, 'utf8'));
        logText = parts.join('\n');
        for (const line of logText.split('\n')) {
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
      resolve({ result, errs, ok, logText });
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

/* 模拟 Microsoft 登录页：输入邮箱 → 点击下一步 → 写入 MSPAuth Cookie → 展示账户资料 */
function mockLoginPage(email, name, autoSubmit = true) {
  return `<!doctype html><meta charset="utf-8"><title>Sign in to your Microsoft account</title>
  <style>
    body { font-family: "Segoe UI", sans-serif; background: #f2f2f2; margin: 0; padding: 48px 32px; color: #1b1b1b; }
    .card { background: #fff; max-width: 360px; margin: 0 auto; padding: 32px 28px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,.12); }
    h1 { font-size: 20px; margin: 0 0 18px; }
    input { width: 100%; box-sizing: border-box; height: 36px; padding: 0 10px; border: 1px solid #8a8886; border-radius: 4px; font-size: 14px; }
    button { margin-top: 18px; width: 100%; height: 36px; border: 0; border-radius: 4px; background: #0067b8; color: #fff; font-size: 14px; }
  </style>
  <div class="card">
    <h1>Sign in</h1>
    <form id="f">
      <input id="usernameEntry" type="email" name="loginfmt" placeholder="Email, phone, or Skype" />
      <button type="submit" id="next">Next</button>
    </form>
    <div id="profile" hidden data-ms-email="${email}" data-ms-name="${name}"></div>
  </div>
  <script>
    const f = document.getElementById('f');
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      document.cookie = 'MSPAuth=mock-token-' + Date.now() + '; path=/; max-age=3600';
      f.hidden = true;
      document.getElementById('profile').hidden = false;
      document.title = 'Microsoft account';
    });
    ${autoSubmit ? `setTimeout(() => {
      document.getElementById('usernameEntry').value = ${JSON.stringify(email)};
      setTimeout(() => { if (f.requestSubmit) f.requestSubmit(); else f.dispatchEvent(new Event('submit', { cancelable: true })); }, 1400);
    }, 500);` : ''}
  </script>`;
}

const srv = http.createServer((req, res) => {
  const u = String(req.url || '').split('?')[0];
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  if (u === '/mslogin') res.end(mockLoginPage('real.user@outlook.com', 'Real User', true));
  else if (u === '/mslogin2') res.end(mockLoginPage('other.user@outlook.com', 'Other User', true));
  else res.end(mockLoginPage('', '', false));
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${srv.address().port}`;

/* 1. 真实 Microsoft 登录页：加载官方页面，验证登录表单，取消后恢复 */
{
  const profile = freshProfile('real');
  const { result: r, logText } = await runEval(profile, `(async () => {
    ${PRE}
    await openPrefs();
    const page = await pe(\`(async () => {
      const sleep2 = (ms) => new Promise((r) => setTimeout(r, ms));
      document.getElementById('acct-bind').click();
      await sleep2(400);
      const btn = document.getElementById('acct-bind');
      const waiting = {
        text: btn.querySelector('span').textContent,
        disabled: btn.disabled,
        signingIn: window.__prefs.accountState().signingIn
      };
      await sleep2(7500);
      const during = window.__prefs.accountState();
      window.__prefs.cancelSignIn();
      await sleep2(900);
      const after = window.__prefs.accountState();
      return JSON.stringify({
        waiting, during,
        after,
        btnText: btn.querySelector('span').textContent,
        btnDisabled: btn.disabled,
        bindVisible: !btn.hidden
      });
    })()\`);
    await sleep(200);
    return JSON.stringify({ page });
  })()`, { label: 'signin-real', shot: 'acct-signin-real' });
  const p = r && J(r.page);
  const msPage = (logText || '').split('\n').find((l) => l.includes('ms login page'));
  check('点击登录后进入等待状态', p && p.waiting.text === '等待 Microsoft 登录…' && p.waiting.disabled === true && p.waiting.signingIn === true, p && p.waiting);
  check('打开的是真实 Microsoft 官方登录页', !!msPage && /login\.live\.com/.test(msPage) && /"emailInput":true/.test(msPage), msPage ? msPage.slice(msPage.indexOf('ms login page')) : 'no log');
  check('未登录时不会绑定账户', p && p.during.signingIn === true && p.during.account === null && p.during.locked === true, p && { signingIn: p.during.signingIn, acc: p.during.account });
  check('关闭登录窗口后取消并恢复按钮', p && p.after.signingIn === false && p.after.account === null && p.btnText === '登录并绑定' && p.btnDisabled === false && p.bindVisible === true, p && { signingIn: p.after.signingIn, btn: p.btnText });
}

/* 2. 模拟登录页走完整流程：抓取邮箱 + 校验 MSPAuth Cookie + 绑定 */
{
  const profile = freshProfile('mock');
  const { result: r, logText } = await runEval(profile, `(async () => {
    ${PRE}
    await openPrefs();
    const page = await pe(\`(async () => {
      const sleep2 = (ms) => new Promise((r) => setTimeout(r, ms));
      document.getElementById('acct-bind').click();
      await sleep2(350);
      const btn = document.getElementById('acct-bind');
      const waiting = { text: btn.querySelector('span').textContent, disabled: btn.disabled };
      await sleep2(6500);
      const state = window.__prefs.accountState();
      const loaded = await window.auroraPrefs.load();
      return JSON.stringify({
        waiting, state,
        loadedAccount: loaded.account,
        toast: document.getElementById('toast').textContent,
        toastShown: !document.getElementById('toast').hidden,
        bindHidden: document.getElementById('acct-bind').hidden,
        switchHidden: document.getElementById('acct-switch').hidden,
        unbindHidden: document.getElementById('acct-unbind').hidden,
        meta: document.getElementById('acct-meta').textContent
      });
    })()\`);
    await sleep(300);
    return JSON.stringify({ page });
  })()`, { label: 'signin-mock', shot: 'acct-signed-in', env: { AURORA_MS_LOGIN_URL: `${BASE}/mslogin` } });
  const p = r && J(r.page);
  check('登录期间按钮显示等待状态', p && p.waiting.text === '等待 Microsoft 登录…' && p.waiting.disabled === true, p && p.waiting);
  check('登录成功后绑定真实账户信息', p && p.state.account && p.state.account.provider === 'microsoft' && p.state.account.email === 'real.user@outlook.com' && p.state.account.name === 'Real User' && p.state.account.verified === true, p && p.state.account);
  check('登录完成后结束等待并提示已绑定', p && p.state.signingIn === false && p.toast === '已绑定 Microsoft 账户', p && { signingIn: p.state.signingIn, toast: p.toast });
  check('账户卡片与按钮切换', p && p.state.avatar === 'RE' && p.state.name === 'Real User' && p.state.mail === 'real.user@outlook.com' && p.bindHidden === true && p.switchHidden === false && p.unbindHidden === false, p && { avatar: p.state.avatar, name: p.state.name, meta: p.meta });
  check('同步项解锁且初始为尚未同步', p && p.state.locked === false && p.state.syncDisabled === false && p.state.status === '尚未同步', p && { locked: p.state.locked, status: p.state.status });
  check('主进程记录登录成功日志', /account signin ok real\.user@outlook\.com/.test(logText || ''));
  const saved = JSON.parse(fs.readFileSync(path.join(profile, 'aurora-data.json'), 'utf8'));
  check('账户写入数据文件', saved.account && saved.account.email === 'real.user@outlook.com' && saved.account.name === 'Real User' && saved.account.verified === true, saved.account);
}

/* 3. 更换账户：清空旧会话后重新登录，切换为新账户并重置同步进度 */
{
  const profile = path.join(profRoot, 'mock');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    await openPrefs();
    const page = await pe(\`(async () => {
      const sleep2 = (ms) => new Promise((r) => setTimeout(r, ms));
      document.getElementById('p-sync-now').click();
      await sleep2(700);
      const before = window.__prefs.accountState();
      document.getElementById('acct-switch').click();
      await sleep2(6500);
      const after = window.__prefs.accountState();
      return JSON.stringify({
        before: { email: before.account && before.account.email, lastSync: before.sync.lastSync },
        after,
        toast: document.getElementById('toast').textContent
      });
    })()\`);
    await sleep(300);
    return JSON.stringify({ page });
  })()`, { label: 'signin-switch', shot: 'acct-switched', env: { AURORA_MS_LOGIN_URL: `${BASE}/mslogin2` } });
  const p = r && J(r.page);
  check('更换账户前已同步过', p && p.before.email === 'real.user@outlook.com' && p.before.lastSync > 0, p && p.before);
  check('更换账户后切换为新账户', p && p.after.account && p.after.account.email === 'other.user@outlook.com' && p.after.account.name === 'Other User' && p.after.signingIn === false, p && p.after.account);
  check('更换账户后重置同步进度并提示', p && p.after.sync.lastSync === 0 && p.after.sync.counts.total === 0 && p.after.status === '尚未同步' && p.toast === '已绑定 Microsoft 账户', p && { last: p.after.sync.lastSync, status: p.after.status, toast: p.toast });
}

/* 4. 等待登录状态截图（不提交登录表单） */
{
  const profile = freshProfile('wait');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    await openPrefs();
    const page = await pe(\`(async () => {
      const sleep2 = (ms) => new Promise((r) => setTimeout(r, ms));
      document.getElementById('acct-bind').click();
      await sleep2(2600);
      const st = window.__prefs.accountState();
      const btn = document.getElementById('acct-bind');
      return JSON.stringify({ signingIn: st.signingIn, text: btn.querySelector('span').textContent, disabled: btn.disabled, acc: st.account });
    })()\`);
    await sleep(200);
    return JSON.stringify({ page });
  })()`, { label: 'signin-wait', shot: 'acct-signin-wait', env: { AURORA_MS_LOGIN_URL: `${BASE}/mslogin-slow` } });
  const p = r && J(r.page);
  check('等待登录时保持未绑定且按钮禁用', p && p.signingIn === true && p.text === '等待 Microsoft 登录…' && p.disabled === true && p.acc === null, p);
}

/* 5. 取消登录：关闭登录窗口后恢复，不写入账户 */
{
  const profile = freshProfile('cancel');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    await openPrefs();
    const page = await pe(\`(async () => {
      const sleep2 = (ms) => new Promise((r) => setTimeout(r, ms));
      document.getElementById('acct-bind').click();
      await sleep2(2600);
      window.__prefs.cancelSignIn();
      await sleep2(900);
      const st = window.__prefs.accountState();
      const btn = document.getElementById('acct-bind');
      return JSON.stringify({ st, text: btn.querySelector('span').textContent, disabled: btn.disabled, toast: document.getElementById('toast').textContent });
    })()\`);
    await sleep(200);
    return JSON.stringify({ page });
  })()`, { label: 'signin-cancel', shot: 'acct-signin-cancel', env: { AURORA_MS_LOGIN_URL: `${BASE}/mslogin-slow` } });
  const p = r && J(r.page);
  check('取消登录后恢复未绑定状态', p && p.st.signingIn === false && p.st.account === null && p.st.locked === true && p.text === '登录并绑定' && p.disabled === false, p && { signingIn: p.st.signingIn, acc: p.st.account, text: p.text });
  check('取消登录不弹成功提示', p && p.toast === '', p && p.toast);
}

/* 6. 解绑：清除 Microsoft 会话 Cookie */
{
  const profile = path.join(profRoot, 'mock');
  const { result: r, logText } = await runEval(profile, `(async () => {
    ${PRE}
    await openPrefs();
    const page = await pe(\`(async () => {
      const sleep2 = (ms) => new Promise((r) => setTimeout(r, ms));
      document.getElementById('acct-unbind').click();
      await sleep2(1200);
      return JSON.stringify({
        st: window.__prefs.accountState(),
        toast: document.getElementById('toast').textContent,
        bindVisible: !document.getElementById('acct-bind').hidden,
        avatarSvg: !!document.querySelector('#acct-avatar svg')
      });
    })()\`);
    await sleep(200);
    return JSON.stringify({ page });
  })()`, { label: 'signin-unbind', shot: 'acct-unbound' });
  const p = r && J(r.page);
  check('解绑后账户清空并锁定同步', p && p.st.account === null && p.st.locked === true && p.st.syncDisabled === true && p.toast === '已解除 Microsoft 账户绑定' && p.bindVisible === true && p.avatarSvg === true, p && { toast: p.toast, acc: p.st.account, bind: p.bindVisible });
  check('解绑同时清除 Microsoft 登录 Cookie', /account unbind mspauth 0/.test(logText || ''), (logText || '').split('\n').filter((l) => l.includes('account unbind')).slice(-1)[0] || 'no log');
}

srv.close();

console.log(failed ? `\n${failed} 项失败` : '\n全部通过');
process.exit(failed ? 1 : 0);
