/**
 * 原生音乐播放器回归（aurora://music）
 * 用例：打开页面 → 添加本地素材（ID3 标签 + 封面 + 同名 .lrc）→ 播放/进度/歌词 → 队列操作 → 网易云搜索 → 深色主题 → 重启恢复
 * 用法：node tools/shoot-music.mjs [light|dark|online|all]
 * 输出：.film/viewshots/music-<case>.png
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = 'C:/qwuu/Aurora';
const electron = process.env.AURORA_EXE || path.join(root, 'node_modules/electron/dist/electron.exe');
const outDir = path.join(root, '.film/viewshots');
const profRoot = path.join(root, '.film/prof-music');
const fixDir = path.join(root, '.film/music-fixtures');

function freshProfile(name, settings = {}) {
  const dir = path.join(profRoot, name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const src = [path.join(root, '.dev/ud-mapbase/aurora-data.json'), path.join(root, '.dev/profile-dark/aurora-data.json')].find((p) => fs.existsSync(p));
  const data = JSON.parse(fs.readFileSync(src, 'utf8'));
  data.settings = { ...data.settings, theme: 'light', language: 'zh-CN', sidebar: false, weather: false, calendar: false, bookmarkBar: false, restoreSession: false, accent: 'aurora', ...settings };
  delete data.session;
  data.zoomBySite = {};
  data.notes = [];
  fs.writeFileSync(path.join(dir, 'aurora-data.json'), JSON.stringify(data, null, 2), 'utf8');
  return dir;
}

function runEval(profile, evalCode, opts = {}) {
  return new Promise((resolve) => {
    const shot = path.join(outDir, `${opts.shot || 'music-tmp'}.png`);
    const env = { ...process.env, AURORA_USERDATA: profile, AURORA_SHOT: shot.replace(/\\/g, '/'), AURORA_SHOT_W: String(opts.w || 1440), AURORA_SHOT_H: String(opts.h || 900), AURORA_SHOT_EVAL: evalCode };
    delete env.ELECTRON_RUN_AS_NODE;
    const logFile = path.join(root, 'runtime.log');
    const before = fs.existsSync(logFile) ? fs.statSync(logFile).size : 0;
    const t0 = Date.now();
    execFile(electron, ['.', '--no-sandbox'], { cwd: root, env, timeout: opts.timeout || 180000, maxBuffer: 1 << 25 }, (err, _o, stderr) => {
      let result = null;
      const errLines = [];
      try {
        const text = fs.existsSync(logFile) ? fs.readFileSync(logFile).slice(before).toString('utf8') : '';
        for (const line of text.split('\n')) {
          const m = line.match(/\] eval (.*)$/);
          if (m) { try { result = JSON.parse(JSON.parse(m[1])); } catch { try { result = JSON.parse(m[1]); } catch { result = m[1]; } } }
          if (/Uncaught|TypeError|ReferenceError|SyntaxError|shot failed|did-fail-load/.test(line)) errLines.push(line.slice(0, 260));
        }
      } catch { /* ignore */ }
      const ok = fs.existsSync(shot);
      console.log(`${ok && !err ? 'OK  ' : 'FAIL'} ${String(opts.label || 'run').padEnd(22)} ${((Date.now() - t0) / 1000).toFixed(1)}s${err ? ' :: ' + String(stderr).slice(-300) : ''}`);
      if (errLines.length) console.log(errLines.slice(-6).map((l) => '     [err] ' + l).join('\n'));
      resolve({ result, errLines, ok });
    });
  });
}

let failed = 0;
function check(label, cond, extra) {
  if (!cond) failed += 1;
  console.log(`  ${cond ? 'PASS' : 'FAIL'} ${label}${extra !== undefined ? '  ' + JSON.stringify(extra).slice(0, 400) : ''}`);
}

const mode = process.argv[2] || 'all';
const want = (k) => mode === 'all' || mode === k;
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(profRoot, { recursive: true });

const f1 = path.join(fixDir, '01 - 测试曲目.mp3').replace(/\\/g, '/');
const f2 = path.join(fixDir, '02 - 无标签.wav').replace(/\\/g, '/');

const PRE = `
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const A = window.__aurora;
  const me = async (code) => { const r = await A.musicEval('(async () => (' + code + '))()'); if (typeof r === 'string') { try { return JSON.parse(r); } catch { return r; } } return r; };
  const waitPage = async (max = 20000) => {
    const t0 = Date.now();
    while (Date.now() - t0 < max) {
      const ok = await me('!!(window.__auroraMusicPage && window.auroraMusic && window.AuroraTags)').catch(() => false);
      if (ok === true) return true;
      await sleep(400);
    }
    return false;
  };
`;

if (want('light')) {
  const profile = freshProfile('light');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    await sleep(1200);
    const tabId = A.openMusicTab();
    const ready = await waitPage();
    await sleep(1500);
    const title0 = await me('document.title');
    const heroEmpty = await me('JSON.stringify({ emptyHidden: document.getElementById("empty").hidden, emptyAdd: !!document.getElementById("empty-add") })');
    const tabInfo = (() => { const t = document.querySelector('.tab.active'); return { title: t ? t.textContent.trim() : '', hasIcon: !!(t && t.querySelector('.tab-fav')) }; })();
    const add = await me('JSON.stringify(await window.__auroraMusicPage.addPaths(' + JSON.stringify(${JSON.stringify([f1, f2])}) + '))');
    await sleep(600);
    const list0 = await me('JSON.stringify({ rows: document.querySelectorAll("#list .row").length, first: (document.querySelector("#list .row .t b") || {}).textContent, second: (document.querySelectorAll("#list .row .t b")[1] || {}).textContent, count: document.getElementById("lib-count").textContent })');
    await me('window.__auroraMusicPage.openLocal(0)');
    await sleep(1500);
    const s1 = await me('JSON.stringify(window.__auroraMusicPage.snap())');
    const hero = await me('JSON.stringify({ emptyHidden: document.getElementById("empty").hidden, heroShown: document.getElementById("hero").hidden === false, title: document.getElementById("hero-title").textContent, artist: document.getElementById("hero-artist").textContent, album: document.getElementById("hero-album").textContent, cover: ((document.querySelector("#cover img") || {}).src || "").slice(0, 22), ptitle: document.getElementById("p-title").textContent, kicker: document.getElementById("hero-kicker").textContent, badge: document.getElementById("src-badge").textContent, lyrics: document.querySelectorAll("#lyrics-inner .lyric-line").length, lyricsEmpty: getComputedStyle(document.getElementById("lyrics-empty")).display })');
    const t0 = await me('document.getElementById("audio").currentTime');
    await sleep(1200);
    const t1 = await me('document.getElementById("audio").currentTime');
    const lyricOn = await me('JSON.stringify({ on: (document.querySelector("#lyrics-inner .lyric-line.on") || {}).textContent || "", lines: [...document.querySelectorAll("#lyrics-inner .lyric-line")].map((e) => e.textContent) })');
    // 进度条：模拟点击 50% 位置
    const seek = await me('JSON.stringify((() => { const bar = document.getElementById("bar"); const rc = bar.getBoundingClientRect(); const p = 0.5; bar.dispatchEvent(new PointerEvent("pointerdown", { clientX: rc.left + rc.width * p, clientY: rc.top + 5, bubbles: true, pointerId: 1 })); bar.dispatchEvent(new PointerEvent("pointerup", { clientX: rc.left + rc.width * p, clientY: rc.top + 5, bubbles: true, pointerId: 1 })); return document.getElementById("audio").currentTime; })())');
    await sleep(300);
    const afterSeek = await me('document.getElementById("audio").currentTime');
    // 下一首 / 上一首 / 模式切换
    await me('document.getElementById("next-btn").click()');
    await sleep(600);
    const s2 = await me('JSON.stringify(window.__auroraMusicPage.snap())');
    await me('document.getElementById("mode-btn").click()');
    await sleep(200);
    const modeTxt = await me('document.getElementById("mode-btn").getAttribute("title") || document.getElementById("mode-btn").title');
    const queue = await me('JSON.stringify({ n: document.querySelectorAll("#queue-list .row").length, count: document.getElementById("q-count").textContent })');
    return JSON.stringify({ ready, tabId, title0, heroEmpty, tabInfo, add, list0, s1, hero, t0, t1, lyricOn, seek, afterSeek, s2, modeTxt, queue });
  })()`, { label: 'music-light', shot: 'music-light', timeout: 180000 });
  const d = r || {};
  console.log('--- light ---');
  check('音乐标签页打开且页面脚本就绪', d.ready === true && /音乐/.test(d.title0 || '') && d.tabInfo && /音乐/.test(d.tabInfo.title), { ready: d.ready, title0: d.title0, tabInfo: d.tabInfo });
  check('空态显示“添加音乐”入口', d.heroEmpty && d.heroEmpty.emptyHidden === false && d.heroEmpty.emptyAdd === true, d.heroEmpty);
  check('添加 2 首本地文件并解析 ID3 标题/歌手', Array.isArray(d.add) && d.add.length === 2 && d.add[0].title === '测试曲目' && d.add[0].artist === 'Aurora 测试' && d.add[0].album === '回归测试专辑' && d.add[1].title === '02 - 无标签' && /\.lrc$/.test(d.add[0].lrc || ''), Array.isArray(d.add) ? d.add.map((t) => ({ t: t.title, a: t.artist, al: t.album, lrc: t.lrc })) : d.add);
  check('列表渲染 2 行 + 顶栏计数（标题来自标签）', d.list0 && d.list0.rows === 2 && d.list0.first === '测试曲目' && d.list0.second === '02 - 无标签' && /2/.test(d.list0.count || ''), d.list0);
  check('播放第 1 首：audio 有 src 且在播放、时间推进', d.s1 && d.s1.playing === true && /musicfile/.test(d.s1.src) && d.t1 > d.t0, { s1: d.s1, t0: d.t0, t1: d.t1 });
  check('正在播放区显示标题/歌手/专辑/封面，标签页标题同步', d.hero && d.hero.emptyHidden === true && d.hero.heroShown === true && d.hero.title === '测试曲目' && d.hero.artist === 'Aurora 测试' && d.hero.album === '《回归测试专辑》' && /^data:image\/png/.test(d.hero.cover || '') && d.hero.ptitle === '测试曲目' && d.hero.badge === '本地文件' && d.hero.lyricsEmpty === 'none' && /测试曲目/.test(d.s1 && d.s1.title), d.hero);
  check('同名 .lrc 已自动挂载（4 行）并高亮当前行', d.lyricOn && d.lyricOn.lines && d.lyricOn.lines.length === 4 && d.lyricOn.lines.includes(d.lyricOn.on) && /测试曲目 第一行|第二行歌词|第三行歌词|结束/.test(d.lyricOn.on), d.lyricOn);
  check('进度条拖动可跳转', d.seek > 1.5 && Math.abs(d.afterSeek - d.seek) < 0.6, { seek: d.seek, afterSeek: d.afterSeek });
  check('下一首切到第 2 首、模式按钮切换', d.s2 && d.s2.index === 1 && /随机|单曲/.test(d.modeTxt || ''), { s2: d.s2, modeTxt: d.modeTxt });
  check('播放队列显示 2 首', d.queue && d.queue.n === 2, d.queue);
}

if (want('dark')) {
  const profile = freshProfile('dark', { theme: 'dark' });
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    await sleep(1200);
    A.openMusicTab();
    await waitPage();
    await me('window.__auroraMusicPage.addPaths(' + JSON.stringify(${JSON.stringify([f1])}) + ')');
    await sleep(500);
    await me('window.__auroraMusicPage.openLocal(0)');
    await sleep(1500);
    const s = await me('JSON.stringify({ theme: document.documentElement.dataset.theme, bg: getComputedStyle(document.body).backgroundColor, accent: getComputedStyle(document.documentElement).getPropertyValue("--accent").trim(), snap: window.__auroraMusicPage.snap() })');
    return JSON.stringify(s);
  })()`, { label: 'music-dark', shot: 'music-dark', timeout: 180000 });
  const d = r || {};
  console.log('--- dark ---');
  check('深色主题：data-theme=dark、录音室深灰背景、主题色跟随设置（极光蓝深色 #0a84ff）', d.theme === 'dark' && /21,\s*21,\s*27|15151b/i.test(d.bg || '') && /#0a84ff/i.test(d.accent || ''), { theme: d.theme, bg: d.bg, accent: d.accent });
  check('深色下播放正常', d.snap && d.snap.playing === true, d.snap && { playing: d.snap.playing, src: d.snap.src });
}

if (want('online')) {
  const profile = freshProfile('online');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    await sleep(1200);
    A.openMusicTab();
    await waitPage();
    const login0 = await me('JSON.stringify(window.__auroraMusicPage.state.login)');
    const sr = await me('JSON.stringify(await window.auroraMusic.search("netease", "晴天 周杰伦", 1, 8))');
    const songs = (sr && sr.songs) || [];
    let detail = null; let lyric = null; let url = null;
    if (songs[0]) {
      detail = await me('JSON.stringify(await window.auroraMusic.songDetail("netease", ' + songs[0].id + '))');
      lyric = await me('JSON.stringify(await window.auroraMusic.onlineLyric("netease", ' + songs[0].id + '))');
      url = await me('JSON.stringify(await window.auroraMusic.songUrl("netease", ' + songs[0].id + '))');
    }
    // 页面搜索框真实输入（网易云）→ 自动切到“搜索结果”
    const seg0 = await me('JSON.stringify({ srcBtns: [...document.querySelectorAll("#src-seg .dwn-seg-btn")].map((b) => b.textContent), on: (document.querySelector("#src-seg .dwn-seg-btn.on") || {}).textContent || "", ph: document.getElementById("q").placeholder })');
    await me('(() => { const inp = document.getElementById("q"); inp.value = "晴天"; inp.dispatchEvent(new Event("input", { bubbles: true })); return 1; })()');
    await sleep(3000);
    const page = await me('JSON.stringify({ view: window.__auroraMusicPage.state.view, online: window.__auroraMusicPage.state.online.length, rows: document.querySelectorAll("#list .row").length, firstTitle: (document.querySelector("#list .row .t b") || {}).textContent, source: window.__auroraMusicPage.state.source })');
    // 前 10 个结果里找一首能播的，真实走一次在线播放（代理 + 歌词）
    let playIdx = -1; let playRes = null;
    for (let i = 0; i < Math.min(10, (page && page.online) || 0); i++) {
      const u = await me('JSON.stringify(await window.auroraMusic.songUrl("netease", window.__auroraMusicPage.state.online[' + i + '].sid))');
      if (u && u.ok) { playIdx = i; break; }
    }
    if (playIdx >= 0) {
      await me('JSON.stringify(await window.__auroraMusicPage.playOnlineForTest(' + playIdx + '))');
      await sleep(3500);
      playRes = await me('JSON.stringify({ snap: window.__auroraMusicPage.snap(), hero: document.getElementById("hero-title").textContent, badge: document.getElementById("src-badge").textContent, lyricLines: document.querySelectorAll("#lyrics-inner .lyric-line").length, recent: window.__auroraMusicPage.state.recent.length, onlineLrcBtn: !document.getElementById("online-lrc-btn").hidden })');
    }
    const loginBtn = await me('JSON.stringify({ n: document.getElementById("login-label").textContent.trim(), q: document.getElementById("qq-login-label").textContent.trim() })');
    // -------- 账号状态：两个音源都未登录 --------
    const accounts0 = await me('JSON.stringify(await window.auroraMusic.accounts())');
    // -------- 网易云登录：二维码在主进程生成（data URL），轮询接口可用 --------
    const qr = await me('(async () => { const k = await window.auroraMusic.qrKey(); let p = null; try { p = await window.auroraMusic.qrPoll(k.key || "invalid"); } catch (e) { p = { err: String(e) }; } return JSON.stringify({ ok: k.ok, keyLen: (k.key || "").length, qr: (k.qr || "").slice(0, 22), qrLen: (k.qr || "").length, loginUrl: (k.loginUrl || "").slice(0, 20), pollCode: p && p.code, pollOk: p && p.ok }); })()');
    // -------- QQ 音乐登录：主进程取 ptqrshow PNG → data URL + 轮询返回等待扫码(801) --------
    const qqqr = await me('(async () => { const k = await window.auroraMusic.qrKey("qq"); let p = null; try { p = await window.auroraMusic.qrPoll(k.key || "invalid", "qq"); } catch (e) { p = { err: String(e) }; } return JSON.stringify({ ok: k.ok, keyLen: (k.key || "").length, qr: (k.qr || "").slice(0, 22), qrLen: (k.qr || "").length, pollCode: p && p.code, pollOk: p && p.ok, pollMsg: p && p.message }); })()');
    // -------- QQ 音乐：接口级 --------
    const qq = await me('(async () => { const r = await window.auroraMusic.search("qq", "晴天 周杰伦", 12, 0); const out = { ok: !!r.ok, total: r.total, n: (r.songs || []).length, first: (r.songs || [])[0] || null, url: null, urlIdx: -1, lyric: null, vipUrl: null, vipIdx: -1 }; const songs = r.songs || []; for (let i = 0; i < songs.length && i < 12; i++) { const u = await window.auroraMusic.songUrl("qq", songs[i].id); if (u && u.ok && out.urlIdx < 0) { out.url = u; out.urlIdx = i; } if (u && !u.ok && out.vipIdx < 0) { out.vipUrl = u; out.vipIdx = i; } if (out.urlIdx >= 0 && out.vipIdx >= 0) break; } if (out.urlIdx >= 0) out.lyric = await window.auroraMusic.onlineLyric("qq", songs[out.urlIdx].id); return JSON.stringify(out); })()');
    // -------- QQ 音乐：页面级（切音源 → 搜索 → 播放） --------
    const qpage = await me('(async () => { window.__auroraMusicPage.setSource("qq"); const inp = document.getElementById("q"); inp.value = "晴天 周杰伦"; inp.dispatchEvent(new Event("input", { bubbles: true })); await new Promise((r) => setTimeout(r, 3600)); const st = window.__auroraMusicPage.state; return JSON.stringify({ source: st.source, view: st.view, online: st.online.length, rows: document.querySelectorAll("#list .row").length, first: (document.querySelector("#list .row .t b") || {}).textContent || "", ph: inp.placeholder, segOn: (document.querySelector("#src-seg .dwn-seg-btn.on") || {}).textContent || "" }); })()');
    const qplay = await me('(async () => { const st = window.__auroraMusicPage.state; let idx = -1; for (let pass = 0; pass < 2 && idx < 0; pass++) { for (let i = 0; i < st.online.length; i++) { if (pass === 0 && !st.online[i].cover) continue; const u = await window.auroraMusic.songUrl("qq", st.online[i].sid); if (u && u.ok) { idx = i; break; } } } if (idx < 0) return JSON.stringify({ idx }); const res = await window.__auroraMusicPage.playOnlineForTest(idx); await new Promise((r) => setTimeout(r, 4000)); const cur = window.__auroraMusicPage.state.queue[window.__auroraMusicPage.state.index]; return JSON.stringify({ idx, res, badge: document.getElementById("src-badge").textContent, cover: ((document.querySelector("#cover img") || {}).src || "").slice(0, 70), playing: !document.getElementById("audio").paused, src: document.getElementById("audio").src, lyricLines: document.querySelectorAll("#lyrics-inner .lyric-line").length, onlineLrcBtn: !document.getElementById("online-lrc-btn").hidden, recent: window.__auroraMusicPage.state.recent.length, curSource: cur && cur.source, curId: cur && cur.id }); })()');
    // -------- 登录态 UI（模拟已登录：昵称 + 头像显示 / 两种账号独立 / 恢复） --------
    const loginRender = await me('(() => { const st = window.__auroraMusicPage.state; const png = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="; const before = { n: document.getElementById("login-label").textContent.trim(), q: document.getElementById("qq-login-label").textContent.trim() }; st.login = { ok: true, nickname: "测试用户", userId: 1, avatar: png }; window.__auroraMusicPage.renderLogin(); const nb = document.getElementById("login-btn"); const na = document.getElementById("login-av"); const after = { label: document.getElementById("login-label").textContent.trim(), cls: nb.className, title: nb.title, out: nb.classList.contains("out"), img: !!na.querySelector("img"), avText: na.textContent, qLabel: document.getElementById("qq-login-label").textContent.trim(), qOut: document.getElementById("qq-login-btn").classList.contains("out") }; st.qqLogin = { ok: true, nickname: "企鹅听友", userId: 10001, avatar: "" }; window.__auroraMusicPage.renderLogin(); const qAfter = { label: document.getElementById("qq-login-label").textContent.trim(), out: document.getElementById("qq-login-btn").classList.contains("out"), title: document.getElementById("qq-login-btn").title, avText: document.getElementById("qq-login-av").textContent, nLabel: document.getElementById("login-label").textContent.trim() }; st.login = { ok: false, nickname: "", userId: 0, avatar: "" }; st.qqLogin = { ok: false, nickname: "", userId: 0, avatar: "" }; window.__auroraMusicPage.renderLogin(); const back = { n: document.getElementById("login-label").textContent.trim(), q: document.getElementById("qq-login-label").textContent.trim(), qAv: document.getElementById("qq-login-av").textContent, qImg: !!document.getElementById("qq-login-av").querySelector("img") }; return JSON.stringify({ before, after, qAfter, back }); })()');
    return JSON.stringify({ login0, accounts0, songs: songs.slice(0, 2), detail, url, lyric, seg0, page, playIdx, playRes, loginBtn, qr, qqqr, qq, qpage, qplay, loginRender });
  })()`, { label: 'music-online', shot: 'music-online', timeout: 240000 });
  const d = r || {};
  console.log('--- online ---');
  check('未登录状态正确（双账号均为未登录）', d.login0 && d.login0.ok === false && d.accounts0 && d.accounts0.ok === true && d.accounts0.netease && d.accounts0.netease.ok === false && d.accounts0.qq && d.accounts0.qq.ok === false, { login0: d.login0, accounts0: d.accounts0 });
  check('网易云搜索返回结果（≥1 首，含歌手/专辑/时长）', d.songs && d.songs.length >= 1 && d.songs[0].artist && d.songs[0].duration > 0, d.songs);
  check('歌曲详情接口可用（标题/歌手/封面/时长）', d.detail && d.detail.title && d.detail.artist && /^https?:/.test(d.detail.pic || '') && d.detail.duration > 0, d.detail);
  check('歌词接口可用（返回文本字段）', d.lyric && typeof d.lyric.text === 'string' && typeof d.lyric.translation === 'string', { ok: d.lyric && d.lyric.ok, len: d.lyric && d.lyric.text.length });
  check('播放地址接口：可播返回 musicsong 代理地址，VIP 曲目返回 unavailable', d.url && (d.url.ok === true ? d.url.src.startsWith('aurora://musicsong/') && d.url.url.startsWith('http') : d.url.reason === 'unavailable'), d.url && { ok: d.url.ok, reason: d.url.reason, code: d.url.code });
  check('搜索框左侧有 网易云 / QQ 音乐 音源切换', d.seg0 && d.seg0.srcBtns && d.seg0.srcBtns.join('|') === '网易云|QQ 音乐' && d.seg0.on === '网易云', d.seg0);
  check('页面搜索框输入后切到“搜索结果”并渲染', d.page && d.page.view === 'online' && d.page.online >= 1 && d.page.rows >= 1 && d.page.source === 'netease', d.page);
  check('在线歌曲真实播放（代理流）+ 在线歌词按钮 + 记入最近在线', d.playRes && d.playRes.snap.playing === true && /musicsong/.test(d.playRes.snap.src) && d.playRes.badge === '网易云音乐' && d.playRes.recent >= 1 && d.playRes.onlineLrcBtn === true, { playIdx: d.playIdx, playRes: d.playRes });
  check('顶栏两个账号按钮文案（未登录）：登录网易云 / 登录 QQ 音乐', d.loginBtn && d.loginBtn.n === '登录网易云' && d.loginBtn.q === '登录 QQ 音乐', d.loginBtn);
  check('网易云扫码登录：主进程生成二维码（data URL）+ 轮询接口返回状态码', d.qr && d.qr.ok === true && d.qr.keyLen >= 16 && /^data:image\/png;base64,/.test(d.qr.qr || '') && /^https:\/\//.test(d.qr.loginUrl || '') && [800, 801].includes(d.qr.pollCode), d.qr);
  check('QQ 音乐扫码登录：主进程取到 QQ 登录二维码（PNG data URL）+ 轮询返回等待扫码(801)', d.qqqr && d.qqqr.ok === true && d.qqqr.keyLen >= 32 && /^data:image\/png;base64,/.test(d.qqqr.qr || '') && d.qqqr.qrLen > 400 && d.qqqr.pollCode === 801 && d.qqqr.pollOk === false, d.qqqr);
  check('QQ 音乐搜索返回结果（含 mid / 歌手 / 专辑 / 封面 / 时长）', d.qq && d.qq.ok && d.qq.n >= 1 && d.qq.first && d.qq.first.id && d.qq.first.artist && d.qq.first.duration > 0, d.qq && { ok: d.qq.ok, total: d.qq.total, n: d.qq.n, first: d.qq.first && { id: d.qq.first.id, title: d.qq.first.title, artist: d.qq.first.artist, album: d.qq.first.album, cover: (d.qq.first.cover || '').slice(0, 60), vip: d.qq.first.vip } });
  check('QQ 音乐播放地址：免费曲目返回 musicsong 代理，VIP 返回 unavailable', d.qq && d.qq.url && d.qq.url.ok === true && /^aurora:\/\/musicsong\//.test(d.qq.url.src) && /^https?:\/\//.test(d.qq.url.url) && (!d.qq.vipUrl || d.qq.vipUrl.reason === 'unavailable'), d.qq && { urlIdx: d.qq.urlIdx, url: d.qq.url && d.qq.url.url && d.qq.url.url.slice(0, 80), vipIdx: d.qq.vipIdx });
  check('QQ 音乐歌词可用', d.qq && d.qq.lyric && d.qq.lyric.ok === true && typeof d.qq.lyric.text === 'string' && /\[\d{2}:\d{2}/.test(d.qq.lyric.text), d.qq && d.qq.lyric && { ok: d.qq.lyric.ok, len: (d.qq.lyric.text || '').length, head: (d.qq.lyric.text || '').slice(0, 40) });
  check('切到 QQ 音乐后：占位文案 / 分段高亮 / 搜索结果渲染', d.qpage && d.qpage.source === 'qq' && d.qpage.segOn === 'QQ 音乐' && /QQ 音乐/.test(d.qpage.ph || '') && d.qpage.view === 'online' && d.qpage.online >= 1 && d.qpage.rows >= 1, d.qpage);
  check('QQ 音乐曲目在页面里真实播放（代理流 + 封面 + 歌词 + 徽标）', d.qplay && d.qplay.idx >= 0 && d.qplay.playing === true && /musicsong/.test(d.qplay.src || '') && d.qplay.badge === 'QQ 音乐' && /^https:\/\/y\.qq\.com\/music\/photo_new\//.test(d.qplay.cover || '') && d.qplay.curSource === 'qq' && /^q/.test(d.qplay.curId || '') && d.qplay.lyricLines >= 1 && d.qplay.onlineLrcBtn === true && d.qplay.recent >= 1, d.qplay);
  check('登录后顶栏显示头像+昵称（两种账号各自独立、互不影响），退出恢复“登录…”', d.loginRender && d.loginRender.before.n === '登录网易云' && d.loginRender.before.q === '登录 QQ 音乐' && d.loginRender.after.label === '测试用户' && d.loginRender.after.out === true && d.loginRender.after.img === true && /测试用户/.test(d.loginRender.after.title) && d.loginRender.after.qOut === false && d.loginRender.after.qLabel === '登录 QQ 音乐' && d.loginRender.qAfter.label === '企鹅听友' && d.loginRender.qAfter.out === true && /企鹅听友/.test(d.loginRender.qAfter.title) && d.loginRender.qAfter.avText === '企' && d.loginRender.qAfter.nLabel === '测试用户' && d.loginRender.back.n === '登录网易云' && d.loginRender.back.q === '登录 QQ 音乐' && d.loginRender.back.qAv === '' && d.loginRender.back.qImg === false, d.loginRender);
}

if (want('loginui')) {
  // 仅验证“已登录”后顶栏两个账号胶囊（头像 + 昵称）的渲染（模拟登录态，不发起真实登录）
  const profile = freshProfile('loginui');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    await sleep(1200);
    A.openMusicTab();
    await waitPage();
    await sleep(600);
    await me(\`(async () => {
      const mk = (bg, fg, ch) => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext("2d"); g.fillStyle = bg; g.fillRect(0, 0, 64, 64); g.fillStyle = fg; g.font = "bold 34px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(ch, 32, 35); return c.toDataURL(); };
      const st = window.__auroraMusicPage.state;
      st.login = { ok: true, nickname: "云村听歌用户", userId: 1, avatar: mk("#e60026", "#fff", "云") };
      st.qqLogin = { ok: true, nickname: "企鹅听歌用户", userId: 10001, avatar: mk("#1f9d55", "#fff", "企") };
      window.__auroraMusicPage.renderLogin();
      await new Promise((res) => setTimeout(res, 350));
      return 1;
    })()\`);
    const info = await me('JSON.stringify((() => { const b = document.getElementById("login-btn"); const l = document.getElementById("login-label"); const q = document.getElementById("qq-login-btn"); const qa = document.getElementById("qq-login-av"); const na = document.getElementById("login-av"); const im = (el) => el.querySelector("img"); return { label: l.textContent, title: b.title, out: b.classList.contains("out"), imgLoaded: !!(im(na) && im(na).naturalWidth > 0), imgW: Math.round(na.getBoundingClientRect().width), qLabel: document.getElementById("qq-login-label").textContent, qOut: q.classList.contains("out"), qImgLoaded: !!(im(qa) && im(qa).naturalWidth > 0), qTitle: q.title, w: Math.round(b.getBoundingClientRect().width), gap: Math.round(q.getBoundingClientRect().left - b.getBoundingClientRect().right), groupRight: Math.round(document.getElementById("acc-group").getBoundingClientRect().right), winW: window.innerWidth } })())');
    return JSON.stringify(info);
  })()`, { label: 'music-loginui', shot: 'music-loginui', timeout: 120000 });
  const d = r || {};
  console.log('--- loginui ---');
  check('已登录态：网易云胶囊显示头像（真实加载）+ 昵称', d.label === '云村听歌用户' && d.out === true && /云村听歌用户/.test(d.title || '') && d.imgLoaded === true && d.imgW >= 18 && d.imgW <= 26, d);
  check('已登录态：QQ 音乐胶囊显示头像（真实加载）+ 昵称', d.qLabel === '企鹅听歌用户' && d.qOut === true && /企鹅听歌用户/.test(d.qTitle || '') && d.qImgLoaded === true, d);
  check('顶栏两个胶囊并排不溢出窗口', d.groupRight <= d.winW && d.gap >= 4 && d.gap <= 12, d);
}

if (want('qqlogin')) {
  // QQ 音乐扫码弹窗的真实界面（真实向 QQ 取码）+ 确认弹窗标题/提示/二维码数据
  const profile = freshProfile('qqlogin');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    await sleep(1200);
    A.openMusicTab();
    await waitPage();
    await sleep(800);
    const before = await me('JSON.stringify({ hidden: document.getElementById("qr-modal").hidden })');
    await me('document.getElementById("qq-login-btn").click()');
    await sleep(3200);
    const modal = await me('JSON.stringify({ hidden: document.getElementById("qr-modal").hidden, title: document.getElementById("qr-title").textContent, hint: document.getElementById("qr-hint").textContent, status: document.getElementById("qr-status").textContent, imgSrc: (document.getElementById("qr-img").src || "").slice(0, 22), imgLen: (document.getElementById("qr-img").src || "").length, imgShown: document.getElementById("qr-img").hidden === false, refreshHidden: document.getElementById("qr-refresh").hidden })');
    return JSON.stringify({ before, modal });
  })()`, { label: 'music-qqlogin', shot: 'music-qq-qr', timeout: 120000 });
  const d = r || {};
  console.log('--- qqlogin ---');
  check('点“登录 QQ 音乐”弹出 QQ 扫码弹窗（标题/提示为 QQ 音乐）', d.before && d.before.hidden === true && d.modal && d.modal.hidden === false && d.modal.title === '扫码登录 QQ 音乐' && /手机 QQ/.test(d.modal.hint || '') && /QQ/.test(d.modal.status || ''), d);
  check('QQ 扫码弹窗显示真实 QQ 登录二维码（data URL PNG）+ 状态为等待扫码', d.modal && /^data:image\/png;base64,/.test(d.modal.imgSrc || '') && d.modal.imgLen > 400 && d.modal.imgShown === true && d.modal.status === '请用手机 QQ 扫码', d.modal);
}

if (want('qqdark')) {
  // 深色主题下两个账号胶囊（头像+昵称）的观感
  const profile = freshProfile('qqdark', { theme: 'dark' });
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    await sleep(1200);
    A.openMusicTab();
    await waitPage();
    await sleep(600);
    await me(\`(async () => {
      const mk = (bg, fg, ch) => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext("2d"); g.fillStyle = bg; g.fillRect(0, 0, 64, 64); g.fillStyle = fg; g.font = "bold 34px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(ch, 32, 35); return c.toDataURL(); };
      const st = window.__auroraMusicPage.state;
      st.login = { ok: true, nickname: "云村听歌用户", userId: 1, avatar: mk("#e60026", "#fff", "云") };
      st.qqLogin = { ok: true, nickname: "企鹅听歌用户", userId: 10001, avatar: mk("#1f9d55", "#fff", "企") };
      window.__auroraMusicPage.renderLogin();
      await new Promise((res) => setTimeout(res, 350));
      return 1;
    })()\`);
    const info = await me('JSON.stringify((() => { const b = document.getElementById("login-btn"); const q = document.getElementById("qq-login-btn"); const im = (el) => el.querySelector("img"); return { theme: document.documentElement.dataset.theme, bg: getComputedStyle(b).backgroundColor, color: getComputedStyle(b).color, qBg: getComputedStyle(q).backgroundColor, nImg: !!(im(document.getElementById("login-av")) && im(document.getElementById("login-av")).naturalWidth > 0), qImg: !!(im(document.getElementById("qq-login-av")) && im(document.getElementById("qq-login-av")).naturalWidth > 0) }; })())');
    return JSON.stringify(info);
  })()`, { label: 'music-qqdark', shot: 'music-loginui-dark', timeout: 120000 });
  const d = r || {};
  console.log('--- qqdark ---');
  check('深色主题：两个已登录胶囊渲染正常（头像加载）', d.theme === 'dark' && d.bg && d.bg !== 'rgb(255, 255, 255)' && d.nImg === true && d.qImg === true, d);
}

if (want('restore')) {
  // 用 light 用例留下的 profile，重启后检查队列/当前曲目恢复
  const profile = path.join(profRoot, 'light');
  if (fs.existsSync(profile)) {
    const { result: r } = await runEval(profile, `(async () => {
      ${PRE}
      await sleep(1500);
      A.openMusicTab();
      await waitPage();
      await sleep(800);
      const s = await me('JSON.stringify(window.__auroraMusicPage ? window.__auroraMusicPage.snap() : null)');
      const lib = await me('JSON.stringify(await window.auroraMusic.library())');
      const hero = await me('JSON.stringify({ emptyHidden: document.getElementById("empty").hidden, title: document.getElementById("hero-title").textContent })');
      return JSON.stringify({ s, lib: { tracks: lib.tracks.length, queue: lib.queue.length, index: lib.index }, hero });
    })()`, { label: 'music-restore', shot: 'music-restore', timeout: 180000 });
    const d = r || {};
    console.log('--- restore ---');
    check('重启后音乐库/队列/当前曲目恢复', d.s && d.s.tracks === 2 && d.s.queue === 2 && d.s.index === 1 && d.s.mode === 'one' && d.hero && d.hero.emptyHidden === true && d.hero.title === '02 - 无标签', d);
  }
}

if (want('imm')) {
  // 沉浸模式：封面/黑胶舞台 + 歌词 + 控制 + 进度 + 音量 + 双击封面 / Esc 退出
  const profile = freshProfile('imm');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    await sleep(1200);
    A.openMusicTab();
    await waitPage();
    await sleep(600);
    await me('document.getElementById("imm-btn").click()');
    await sleep(300);
    const before = await me('JSON.stringify({ imm: window.__auroraMusicPage.state.imm, toast: document.getElementById("toast").textContent, hidden: document.getElementById("imm").hidden })');
    await me('window.__auroraMusicPage.addPaths(' + JSON.stringify(${JSON.stringify([f1, f2])}) + ')');
    await sleep(600);
    await me('window.__auroraMusicPage.openLocal(0)');
    await sleep(1500);
    await me('document.getElementById("imm-btn").click()');
    await sleep(1400);
    const open = await me('JSON.stringify((() => { const imm = document.getElementById("imm"); const cover = document.getElementById("imm-cover"); const img = document.getElementById("imm-cover-img"); const lineOn = document.querySelector("#imm-lyrics-track .imm-line.on"); const track = document.getElementById("imm-lyrics-track"); return { hidden: imm.hidden, stateImm: window.__auroraMusicPage.state.imm, display: getComputedStyle(imm).display, playing: imm.classList.contains("playing"), title: document.getElementById("imm-title").textContent, artist: document.getElementById("imm-artist").textContent, album: document.getElementById("imm-album").textContent, src: document.getElementById("imm-src").textContent, kicker: document.getElementById("imm-kicker").textContent, coverHas: cover.classList.contains("has-img"), coverLoaded: !!(img.naturalWidth > 0), vinylHas: document.getElementById("imm-vinyl-label").classList.contains("has-img"), lines: document.querySelectorAll("#imm-lyrics-track .imm-line").length, onText: lineOn ? lineOn.textContent : "", past: document.querySelectorAll("#imm-lyrics-track .imm-line.past").length, trackTf: track.style.transform, lyricHas: document.getElementById("imm-lyrics").classList.contains("has"), barW: parseFloat(document.getElementById("imm-bar-fill").style.width) || 0, cur: document.getElementById("imm-cur").textContent, dur: document.getElementById("imm-dur").textContent, vol: document.getElementById("imm-vol").value, qinfo: document.getElementById("imm-qinfo").textContent }; })())');
    await me('document.getElementById("imm-play").click()');
    await sleep(500);
    const paused = await me('JSON.stringify({ playing: document.getElementById("imm").classList.contains("playing"), kicker: document.getElementById("imm-kicker").textContent, paused: document.getElementById("audio").paused })');
    await me('document.getElementById("imm-play").click()');
    await sleep(500);
    await me('document.getElementById("imm-next").click()');
    await sleep(1100);
    const nextS = await me('JSON.stringify({ title: document.getElementById("imm-title").textContent, index: window.__auroraMusicPage.state.index, lines: document.querySelectorAll("#imm-lyrics-track .imm-line").length, empty: !document.getElementById("imm-lyrics").classList.contains("has") })');
    const seek = await me('JSON.stringify((() => { const bar = document.getElementById("imm-bar"); const rc = bar.getBoundingClientRect(); bar.dispatchEvent(new PointerEvent("pointerdown", { clientX: rc.left + rc.width * 0.4, clientY: rc.top + 10, bubbles: true, pointerId: 7 })); bar.dispatchEvent(new PointerEvent("pointerup", { clientX: rc.left + rc.width * 0.4, clientY: rc.top + 10, bubbles: true, pointerId: 7 })); return document.getElementById("audio").currentTime; })())');
    await sleep(300);
    const afterSeek = await me('document.getElementById("audio").currentTime');
    await me('(() => { const v = document.getElementById("imm-vol"); v.value = "35"; v.dispatchEvent(new Event("input", { bubbles: true })); return 1; })()');
    await sleep(200);
    const volState = await me('JSON.stringify({ vol: document.getElementById("audio").volume, main: document.getElementById("vol").value, p: document.getElementById("imm-vol").style.getPropertyValue("--p") })');
    await me('window.dispatchEvent(new KeyboardEvent("keydown", { code: "Escape", key: "Escape", bubbles: true }))');
    await sleep(300);
    const closed = await me('JSON.stringify({ imm: window.__auroraMusicPage.state.imm, hidden: document.getElementById("imm").hidden, bodyCls: document.body.classList.contains("imm-on") })');
    await me('window.__auroraMusicPage.openLocal(0)');
    await sleep(1200);
    await me('document.getElementById("cover").dispatchEvent(new MouseEvent("dblclick", { bubbles: true }))');
    await sleep(1600);
    const again = await me('JSON.stringify({ imm: window.__auroraMusicPage.state.imm, hidden: document.getElementById("imm").hidden, title: document.getElementById("imm-title").textContent })');
    return JSON.stringify({ before, open, paused, nextS, seek, afterSeek, volState, closed, again });
  })()`, { label: 'music-imm', shot: 'music-immersive', timeout: 180000 });
  const d = r || {};
  console.log('--- imm ---');
  check('未播放时入口给出提示且不打开', d.before && d.before.imm === false && d.before.hidden === true && /沉浸/.test(d.before.toast || ''), d.before);
  check('沉浸模式打开：全屏覆盖层 + 歌曲信息/封面/来源/播放态', d.open && d.open.hidden === false && d.open.stateImm === true && d.open.display === 'flex' && d.open.playing === true && d.open.title === '测试曲目' && d.open.artist === 'Aurora 测试' && d.open.album === '《回归测试专辑》' && d.open.src === '本地文件' && d.open.kicker === 'NOW PLAYING' && d.open.coverHas === true && d.open.coverLoaded === true && d.open.vinylHas === true, d.open);
  check('沉浸歌词渲染 4 行并高亮当前行、滑动定位', d.open && d.open.lines === 4 && d.open.lyricHas === true && /第一行|第二行|第三行|结束/.test(d.open.onText || '') && /translate3d/.test(d.open.trackTf || ''), d.open && { lines: d.open.lines, on: d.open.onText, tf: d.open.trackTf });
  check('进度/时长/音量/队列信息同步', d.open && d.open.barW > 0 && /\d:\d\d/.test(d.open.cur || '') && /\d:\d\d/.test(d.open.dur || '') && d.open.vol === '80' && /队列 1 \/ 2/.test(d.open.qinfo || ''), d.open && { barW: d.open.barW, cur: d.open.cur, dur: d.open.dur, vol: d.open.vol, q: d.open.qinfo });
  check('沉浸内暂停/继续按钮生效', d.paused && d.paused.paused === true && d.paused.playing === false && d.paused.kicker === 'PAUSED', d.paused);
  check('沉浸内下一首：切到第 2 首并显示无歌词占位', d.nextS && d.nextS.title === '02 - 无标签' && d.nextS.index === 1 && d.nextS.lines === 0 && d.nextS.empty === true, d.nextS);
  check('沉浸进度条点击可跳转', d.seek > 0.8 && Math.abs(d.afterSeek - d.seek) < 0.6, { seek: d.seek, afterSeek: d.afterSeek });
  check('沉浸音量滑块与主音量联动', d.volState && Math.abs(d.volState.vol - 0.35) < 0.02 && d.volState.main === '35' && d.volState.p === '35%', d.volState);
  check('Esc 退出沉浸模式', d.closed && d.closed.imm === false && d.closed.hidden === true && d.closed.bodyCls === false, d.closed);
  check('双击封面可重新进入沉浸模式', d.again && d.again.imm === true && d.again.hidden === false && d.again.title === '测试曲目', d.again);
}

console.log(failed ? `\nFAILED: ${failed}` : '\nALL PASS');
process.exit(failed ? 1 : 0);
