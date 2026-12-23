import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = 'C:/qwuu/Aurora';
const electron = path.join(root, 'node_modules/electron/dist/electron.exe');
const logFile = path.join(root, 'runtime.log');
const dir = path.join(root, '.dev/profile-142-smoke');
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
const src = path.join(root, '.dev/ud-mapbase/aurora-data.json');
if (fs.existsSync(src)) {
  const data = JSON.parse(fs.readFileSync(src, 'utf8'));
  data.settings = { ...data.settings, theme: 'light', language: 'zh-CN', sidebar: false, weather: false, calendar: false, bookmarkBar: false, restoreSession: false };
  delete data.session;
  fs.writeFileSync(path.join(dir, 'aurora-data.json'), JSON.stringify(data, null, 2), 'utf8');
}
const out = path.join(root, '.film/viewshots/142-smoke.png').replace(/\\/g, '/');
fs.mkdirSync(path.dirname(out), { recursive: true });
const before = fs.existsSync(logFile) ? fs.statSync(logFile).size : 0;
const evalCode = `(async () => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  await sleep(1200);
  const A = window.__aurora;
  if (!A) return JSON.stringify({ boot: 'no __aurora', log: document.body.innerText.slice(0, 500) });
  const err = document.getElementById('toast') ? document.getElementById('toast').textContent : '';
  return JSON.stringify({ tabs: A.tabsState(), workspaces: A.workspacesState(), sleep: A.sleepState(), perms: A.permissionsState(), sys: await A.systemStatus(), toast: err, bootError: window.__auroraBootError || '' });
})()`;
const env = { ...process.env, AURORA_USERDATA: dir, AURORA_SHOT: out, AURORA_SHOT_W: '1440', AURORA_SHOT_H: '900', AURORA_SHOT_EVAL: evalCode, AURORA_UPDATE_API: 'http://127.0.0.1:9/latest' };
delete env.ELECTRON_RUN_AS_NODE;
execFile(electron, ['.', '--no-sandbox'], { cwd: root, env, timeout: 90000 }, (err) => {
  console.log('err:', err ? String(err).slice(-300) : 'none');
  console.log('shot:', fs.existsSync(out));
  try {
    const txt = fs.readFileSync(logFile).slice(before).toString('utf8');
    console.log(txt.split('\n').filter((l) => /renderer|eval|error|failed/i.test(l)).slice(-25).join('\n'));
  } catch (e) { console.log('log read fail', e.message); }
});