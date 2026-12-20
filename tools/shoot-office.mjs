/**
 * 内置办公文档编辑器回归（aurora://office）
 * 每个用例：打开本地文档 → 校验渲染 → 脚本做一次真实编辑 → 校验“已修改”状态 → 保存回原文件 → 重新打开校验编辑已落盘
 * 用法：node tools/shoot-office.mjs [docx|xlsx|pptx|all]
 * 输出：.film/viewshots/office-<kind>.png
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = 'C:/qwuu/Aurora';
const electron = process.env.AURORA_EXE || path.join(root, 'node_modules/electron/dist/electron.exe');
const outDir = path.join(root, '.film/viewshots');
const profRoot = path.join(root, '.film/prof-office');
const docsDir = path.join(root, '.film/office-docs');

function freshProfile(name, settings = {}) {
  const dir = path.join(profRoot, name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const src = [path.join(root, '.dev/ud-mapbase/aurora-data.json'), path.join(root, '.dev/profile-dark/aurora-data.json')]
    .find((p) => fs.existsSync(p));
  const data = JSON.parse(fs.readFileSync(src, 'utf8'));
  data.settings = {
    ...data.settings,
    theme: 'light', language: 'zh-CN', sidebar: false, weather: false, calendar: false,
    bookmarkBar: false, restoreSession: false, accent: 'aurora', ...settings
  };
  delete data.session;
  data.zoomBySite = {};
  data.notes = [];
  fs.writeFileSync(path.join(dir, 'aurora-data.json'), JSON.stringify(data, null, 2), 'utf8');
  return dir;
}

function runEval(profile, evalCode, opts = {}) {
  return new Promise((resolve) => {
    const shot = path.join(outDir, `${opts.shot || 'office-tmp'}.png`);
    const env = {
      ...process.env,
      AURORA_USERDATA: profile,
      AURORA_SHOT: shot.replace(/\\/g, '/'),
      AURORA_SHOT_W: String(opts.w || 1440),
      AURORA_SHOT_H: String(opts.h || 900),
      AURORA_SHOT_EVAL: evalCode
    };
    delete env.ELECTRON_RUN_AS_NODE;
    delete env.AURORA_EXE;
    const logFile = path.join(root, 'runtime.log');
    const before = fs.existsSync(logFile) ? fs.statSync(logFile).size : 0;
    const localLog = path.join(profile, 'runtime.log');
    const localBefore = fs.existsSync(localLog) ? fs.statSync(localLog).size : 0;
    const t0 = Date.now();
    execFile(electron, ['.', '--no-sandbox'], { cwd: root, env, timeout: opts.timeout || 240000, maxBuffer: 1 << 25 }, (err, _o, stderr) => {
      let result = null;
      const errLines = [];
      try {
        const chunks = [];
        if (fs.existsSync(logFile)) chunks.push(fs.readFileSync(logFile).slice(before).toString('utf8'));
        if (fs.existsSync(localLog)) chunks.push(fs.readFileSync(localLog).slice(localBefore).toString('utf8'));
        const text = chunks.join('\n');
        for (const line of text.split('\n')) {
          const m = line.match(/\] eval (.*)$/);
          if (m) {
            try { result = JSON.parse(JSON.parse(m[1])); } catch { try { result = JSON.parse(m[1]); } catch { result = m[1]; } }
          }
          if (/Uncaught|TypeError|ReferenceError|SyntaxError|shot failed|did-fail-load|office\] mount failed/.test(line)) errLines.push(line.slice(0, 260));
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
  console.log(`  ${cond ? 'PASS' : 'FAIL'} ${label}${extra !== undefined ? '  ' + JSON.stringify(extra).slice(0, 420) : ''}`);
}

function copyDoc(name, tag) {
  const src = path.join(docsDir, name);
  const dst = path.join(docsDir, `${tag}-${name}`);
  fs.copyFileSync(src, dst);
  return dst.replace(/\\/g, '/');
}

const mode = process.argv[2] || 'all';
const want = (k) => mode === 'all' || mode === k;
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(profRoot, { recursive: true });

const PRE = `
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const A = window.__aurora;
  const oe = async (code) => {
    const r = await A.officeEval(code);
    if (typeof r === 'string') { try { return JSON.parse(r); } catch { return r; } }
    return r;
  };
  const walkText = () => oe('JSON.stringify((() => { const walk = (root) => { let s = ""; for (const el of root.querySelectorAll("*")) { if (el.shadowRoot) s += walk(el.shadowRoot); } return s + (root.textContent || ""); }; return walk(document.getElementById("stage")); })())');
  const info = () => oe('JSON.stringify(window.__auroraOffice ? window.__auroraOffice.info() : null)');
  const waitMounted = async (max = 45000) => {
    const t0 = Date.now();
    while (Date.now() - t0 < max) {
      let i = null;
      try { i = await info(); } catch (e) { i = null; }
      if (i && (i.mounted || i.error)) return i;
      await sleep(600);
    }
    return await info();
  };
  const saveNow = () => oe('window.__auroraOffice.save().then(r => JSON.stringify(r)).catch(e => JSON.stringify({ ok: false, error: String(e) }))');
  const markClean = () => oe('JSON.stringify((() => { const e = window.__auroraOffice.editor(); if (e && typeof e.markClean === "function") e.markClean(); return 1; })())');
  // 主题色 / 文档图标：共享按钮实际背景色、编辑器宿主上的 --office-accent（在文档页内取）、活动标签页图标颜色（在主界面取）
  const themeInfo = async () => {
    const t = await oe('JSON.stringify((() => { const deep = (root, out = []) => { for (const el of root.querySelectorAll("*")) { out.push(el); if (el.shadowRoot) deep(el.shadowRoot, out); } return out; }; const all = deep(document.getElementById("stage")); const share = all.find(e => e.tagName === "BUTTON" && (e.textContent || "").trim() === "共享"); return { kind: document.documentElement.dataset.kind, docAccent: getComputedStyle(document.documentElement).getPropertyValue("--doc-accent").trim(), themed: document.documentElement.dataset.officeTheme || "", oa: share ? getComputedStyle(share).getPropertyValue("--office-accent").trim() : "", shareBg: share ? getComputedStyle(share).backgroundColor : "" }; })())');
    const f = document.querySelector(".tab.active .tab-fav");
    const m = f && /fill="(#[0-9A-Fa-f]{6})"/.exec(f.innerHTML);
    return Object.assign({}, t, { icon: m ? m[1] : "", iconDoc: !!f && f.classList.contains("docicon") });
  };
`;

/* ------------------------------ docx ------------------------------ */
if (want('docx')) {
  const file = copyDoc('测试文档.docx', 't1');
  const before = fs.statSync(file);
  const profile = freshProfile('docx');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    await sleep(1200);
    A.openPath(${JSON.stringify(file)});
    const first = await waitMounted();
    await sleep(1000);
    const st = A.officeState();
    const t0 = await walkText();
    const dom0 = await oe('JSON.stringify({ veilHidden: document.getElementById("veil").hidden, errHidden: document.getElementById("err").hidden })');

    // 真实编辑：在正文末尾插入一段文字
    const edit = await oe(
      'JSON.stringify((async function(){' +
      '  const host = document.querySelector("#stage .host");' +
      '  const findShadow = (root, sel, acc) => { for (const el of root.querySelectorAll("*")) { if (el.matches && el.matches(sel)) acc.push(el); if (el.shadowRoot) findShadow(el.shadowRoot, sel, acc); } return acc; };' +
      '  const ce = findShadow(host, "[contenteditable=true]", [])[0];' +
      '  if (!ce) return JSON.stringify({ ok: false, err: "no contenteditable" });' +
      '  ce.focus();' +
      '  const sel = window.getSelection();' +
      '  const range = document.createRange();' +
      '  const p = ce.querySelector("p") || ce.firstElementChild || ce;' +
      '  range.selectNodeContents(p); range.collapse(false);' +
      '  sel.removeAllRanges(); sel.addRange(range);' +
      '  const ok = document.execCommand("insertText", false, "【Aurora脚本编辑】");' +
      '  await new Promise(r => setTimeout(r, 500));' +
      '  return JSON.stringify({ ok, tail: ce.textContent.slice(-40) });' +
      '})())'
    );
    await sleep(500);
    const dirtyInfo = await info();
    const titleDirty = await oe('JSON.stringify({ t: document.title })');

    const save = await saveNow();
    await sleep(500);
    const afterSave = await info();

    // 重新打开磁盘上的文件，确认编辑已写入
    A.openPath(${JSON.stringify(file)});
    const again = await waitMounted();
    await sleep(1200);
    const t1 = await walkText();
    const titleAfter = await oe('JSON.stringify({ t: document.title })');
    const theme = await themeInfo();
    return JSON.stringify({
      first, st, t0ok: { report: t0.includes('季度报告'), table: t0.includes('128,000'), len: t0.length },
      dom0, edit, dirty: dirtyInfo && dirtyInfo.dirty, titleDirty: titleDirty && titleDirty.t,
      save, afterSaveDirty: afterSave && afterSave.dirty, again, theme,
      t1ok: { edited: t1.includes('Aurora脚本编辑'), report: t1.includes('季度报告') }, titleAfter: titleAfter && titleAfter.t
    });
  })()`, { label: 'office-docx', shot: 'office-docx', timeout: 200000 });
  const d = r || {};
  const after = fs.existsSync(file) ? fs.statSync(file) : null;
  console.log('--- docx ---');
  check('office 标签页 + 挂载成功', d.st && d.st.office === true && d.st.hasView && d.first && d.first.mounted && !d.first.error, d.first);
  check('覆盖层隐藏、渲染出原文与表格', d.dom0 && d.dom0.veilHidden && d.dom0.errHidden && d.t0ok.report && d.t0ok.table, d.t0ok);
  check('脚本真实编辑生效（● 标题 + dirty）', d.dirty === true && /^● /.test(d.titleDirty || ''), { dirty: d.dirty, title: d.titleDirty });
  check('保存返回 ok 且写回原路径', d.save && d.save.ok === true && /t1-测试文档\.docx$/.test(d.save.path || ''), d.save);
  check('保存后清除已修改标记', d.afterSaveDirty === false, { afterSaveDirty: d.afterSaveDirty });
  check('重新打开：编辑内容已落盘且文件仍是合法 docx', d.again && d.again.mounted && d.t1ok.edited && d.t1ok.report && after && after.size > 4000 && /^PK/.test(fs.readFileSync(file).subarray(0, 2).toString()), { t1ok: d.t1ok, size: after && after.size, before: before.size, titleAfter: d.titleAfter });
  check('Word 保持蓝色主题 + 标签页是蓝色 Word 图标', d.theme && d.theme.kind === 'docx' && d.theme.iconDoc && d.theme.icon === '#2563EB', d.theme);
}

/* ------------------------------ xlsx ------------------------------ */
if (want('xlsx')) {
  const file = copyDoc('销售表.xlsx', 't2');
  const before = fs.statSync(file);
  const profile = freshProfile('xlsx');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    await sleep(1200);
    A.openPath(${JSON.stringify(file)});
    const first = await waitMounted();
    await sleep(1200);
    const st = A.officeState();
    const t0 = await walkText();
    const dom0 = await oe('JSON.stringify({ veilHidden: document.getElementById("veil").hidden, errHidden: document.getElementById("err").hidden })');

    // 真实编辑：选中 B2，输入 999 回车
    const edit = await oe(
      'JSON.stringify((async function(){' +
      '  const ed = window.__auroraOffice.editor();' +
      '  ed.select("B2");' +
      '  await new Promise(r => setTimeout(r, 200));' +
      '  try { ed.element.focusGrid && ed.element.focusGrid(); } catch (e) {}' +
      '  const deepActive = () => { let a = document.activeElement; while (a && a.shadowRoot && a.shadowRoot.activeElement) a = a.shadowRoot.activeElement; return a; };' +
      '  const a = deepActive();' +
      '  const fire = (elx, type, key) => { const ev = new KeyboardEvent(type, { key, keyCode: key.length === 1 ? key.charCodeAt(0) : (key === "Enter" ? 13 : 0), which: key.length === 1 ? key.charCodeAt(0) : (key === "Enter" ? 13 : 0), bubbles: true, cancelable: true, composed: true }); (elx || document.activeElement).dispatchEvent(ev); };' +
      '  if (a && (a.tagName === "TEXTAREA" || a.tagName === "INPUT")) { a.value = "999"; a.dispatchEvent(new Event("input", { bubbles: true })); fire(a, "keydown", "Enter"); }' +
      '  else { for (const k of ["9","9","9"]) fire(a, "keydown", k); fire(a, "keydown", "Enter"); }' +
      '  await new Promise(r => setTimeout(r, 500));' +
      '  return JSON.stringify({ active: a ? a.tagName : "none", dirty: ed.dirty, sel: ed.getSelection() });' +
      '})())'
    );
    await sleep(500);
    const dirtyInfo = await info();
    const titleDirty = await oe('JSON.stringify({ t: document.title })');

    const save = await saveNow();
    await sleep(500);
    const afterSave = await info();

    A.openPath(${JSON.stringify(file)});
    const again = await waitMounted();
    await sleep(1400);
    const t1 = await walkText();
    const titleAfter = await oe('JSON.stringify({ t: document.title })');
    const theme = await themeInfo();
    return JSON.stringify({
      first, st, t0ok: { product: t0.includes('产品'), val: t0.includes('键盘'), jan: t0.includes('一月') },
      dom0, edit, dirty: dirtyInfo && dirtyInfo.dirty, titleDirty: titleDirty && titleDirty.t,
      save, afterSaveDirty: afterSave && afterSave.dirty, again, theme,
      t1ok: { edited: t1.includes('999'), product: t1.includes('产品'), keyboard: t1.includes('键盘') }, titleAfter: titleAfter && titleAfter.t
    });
  })()`, { label: 'office-xlsx', shot: 'office-xlsx', timeout: 200000 });
  const d = r || {};
  const after = fs.existsSync(file) ? fs.statSync(file) : null;
  console.log('--- xlsx ---');
  check('office 标签页 + 挂载成功', d.st && d.st.office === true && d.st.hasView && d.first && d.first.mounted && !d.first.error, d.first);
  check('覆盖层隐藏、渲染出表格与工作表', d.dom0 && d.dom0.veilHidden && d.dom0.errHidden && d.t0ok.product && d.t0ok.val && d.t0ok.jan, { dom0: d.dom0, t0ok: d.t0ok });
  check('脚本真实编辑生效（B2→999，● 标题 + dirty）', d.edit && d.dirty === true && /^● /.test(d.titleDirty || ''), { edit: d.edit, dirty: d.dirty, title: d.titleDirty });
  check('保存返回 ok 且写回原路径', d.save && d.save.ok === true && /t2-销售表\.xlsx$/.test(d.save.path || ''), d.save);
  check('保存后清除已修改标记', d.afterSaveDirty === false, { afterSaveDirty: d.afterSaveDirty });
  check('重新打开：新值 999 已落盘且文件仍是合法 xlsx', d.again && d.again.mounted && d.t1ok.edited && d.t1ok.product && d.t1ok.keyboard && after && after.size > 4000 && /^PK/.test(fs.readFileSync(file).subarray(0, 2).toString()), { t1ok: d.t1ok, before: before.size, after: after && after.size, titleAfter: d.titleAfter });
  check('Excel 主题已改绿色（共享按钮 #107c41）+ 标签页绿色图标', d.theme && d.theme.kind === 'xlsx' && d.theme.oa === '#107c41' && d.theme.shareBg === 'rgb(16, 124, 65)' && d.theme.iconDoc && d.theme.icon === '#107C41', d.theme);
}

/* ------------------------------ pptx ------------------------------ */
if (want('pptx')) {
  const file = copyDoc('演示文稿.pptx', 't3');
  const before = fs.statSync(file);
  const profile = freshProfile('pptx');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    await sleep(1200);
    A.openPath(${JSON.stringify(file)});
    const first = await waitMounted();
    await sleep(1600);
    const st = A.officeState();
    const t0 = await walkText();
    const dom0 = await oe('JSON.stringify({ veilHidden: document.getElementById("veil").hidden, errHidden: document.getElementById("err").hidden, lang: document.documentElement.lang })');
    const save = await saveNow();
    await sleep(500);
    A.openPath(${JSON.stringify(file)});
    const again = await waitMounted();
    await sleep(1600);
    const t1 = await walkText();
    await sleep(1200); // 让重新打开后的加载遮罩完全消失再截图
    const theme = await themeInfo();
    return JSON.stringify({
      first, st, dom0, theme,
      t0ok: { titleZh: t0.includes('文件') || t0.includes('开始') || t0.includes('放映'), aurora: t0.includes('Aurora 产品介绍'), feature: t0.includes('核心特性'), bullet: t0.includes('离线编辑并直接保存回原文件'), raw: t0.slice(0, 0) },
      save, again,
      t1ok: { aurora: t1.includes('Aurora 产品介绍'), feature: t1.includes('核心特性') }
    });
  })()`, { label: 'office-pptx', shot: 'office-pptx', timeout: 200000 });
  const d = r || {};
  const after = fs.existsSync(file) ? fs.statSync(file) : null;
  console.log('--- pptx ---');
  check('office 标签页 + 挂载成功', d.st && d.st.office === true && d.st.hasView && d.first && d.first.mounted && !d.first.error, d.first);
  check('覆盖层隐藏、中文界面 + 渲染出两页幻灯片', d.dom0 && d.dom0.veilHidden && d.dom0.errHidden && d.dom0.lang === 'zh-CN' && d.t0ok.titleZh && d.t0ok.aurora && d.t0ok.feature && d.t0ok.bullet, { dom0: d.dom0, t0ok: d.t0ok });
  check('保存返回 ok 且写回原路径', d.save && d.save.ok === true && /t3-演示文稿\.pptx$/.test(d.save.path || ''), d.save);
  check('重新打开：保存后的 pptx 仍是合法文件且内容完整', d.again && d.again.mounted && d.t1ok.aurora && d.t1ok.feature && after && after.size > 5000 && /^PK/.test(fs.readFileSync(file).subarray(0, 2).toString()), { t1ok: d.t1ok, before: before.size, after: after && after.size });
  check('PPT 主题已改橘色（共享按钮 #ea580c）+ 标签页橘色图标', d.theme && d.theme.kind === 'pptx' && d.theme.oa === '#ea580c' && d.theme.shareBg === 'rgb(234, 88, 12)' && d.theme.iconDoc && d.theme.icon === '#EA580C', d.theme);
}

/* ------------------------------ 额外：深色主题 + 损坏文件 ------------------------------ */
if (mode === 'extra' || mode === 'all') {
  {
    const file = copyDoc('测试文档.docx', 't4');
    const profile = freshProfile('dark', { theme: 'dark' });
    const { result: r } = await runEval(profile, `(async () => {
      ${PRE}
      await sleep(1200);
      A.openPath(${JSON.stringify(file)});
      const first = await waitMounted();
      await sleep(1200);
      const info2 = await oe('JSON.stringify({ htmlTheme: document.documentElement.dataset.theme, officeTheme: document.documentElement.dataset.officeTheme, title: document.title, ui: window.__auroraOffice ? window.__auroraOffice.info().theme : "" })');
      return JSON.stringify({ first, info2 });
    })()`, { label: 'office-docx-dark', shot: 'office-docx-dark', timeout: 200000 });
    const d = r || {};
    console.log('--- dark ---');
    check('深色主题下打开 Word 文档', d.first && d.first.mounted && !d.first.error && d.info2 && d.info2.htmlTheme === 'dark' && d.info2.officeTheme === 'dark' && d.info2.ui === 'dark', { first: d.first && d.first.mounted, info2: d.info2 });
  }
  // 深色主题下的橘色 PPT / 绿色 Excel
  for (const [tag, srcName, oa, ring, docAccent, shareBg, shotName, title] of [
    ['t6', '演示文稿.pptx', '#f97316', '#fdba74', '#fb923c', 'rgb(249, 115, 22)', 'office-pptx-dark', '深色下 PPT 为橘色主题'],
    ['t7', '销售表.xlsx', '#16a34a', '#4ade80', '#4ade80', 'rgb(22, 163, 74)', 'office-xlsx-dark', '深色下 Excel 为绿色主题']
  ]) {
    const file = copyDoc(srcName, tag);
    const profile = freshProfile('dark-' + tag, { theme: 'dark' });
    const { result: r } = await runEval(profile, `(async () => {
      ${PRE}
      await sleep(1200);
      A.openPath(${JSON.stringify(file)});
      const first = await waitMounted();
      await sleep(2000);
      const theme = await oe('JSON.stringify((() => { const deep = (root, out = []) => { for (const el of root.querySelectorAll("*")) { out.push(el); if (el.shadowRoot) deep(el.shadowRoot, out); } return out; }; const all = deep(document.getElementById("stage")); const share = all.find(e => e.tagName === "BUTTON" && (e.textContent || "").trim() === "共享"); const cs = share ? getComputedStyle(share) : null; return { themed: document.documentElement.dataset.officeTheme, kind: document.documentElement.dataset.kind, docAccent: getComputedStyle(document.documentElement).getPropertyValue("--doc-accent").trim(), oa: cs ? cs.getPropertyValue("--office-accent").trim() : "", ring: cs ? cs.getPropertyValue("--office-ring").trim() : "", shareBg: cs ? cs.backgroundColor : "" }; })())');
      return JSON.stringify({ ok: !!(first && first.mounted), first, theme });
    })()`, { label: shotName, shot: shotName, timeout: 200000 });
    const d = r || {};
    console.log('--- dark ' + tag + ' ---');
    check(title, d.ok && d.theme && d.theme.themed === 'dark' && d.theme.oa === oa && d.theme.ring === ring && d.theme.docAccent === docAccent && d.theme.shareBg === shareBg, d.theme);
  }
  {
    const bad = path.join(docsDir, 't5-损坏文档.docx');
    fs.writeFileSync(bad, 'this is not a docx file at all');
    const profile = freshProfile('bad');
    const { result: r } = await runEval(profile, `(async () => {
      ${PRE}
      await sleep(1200);
      A.openPath(${JSON.stringify(bad.replace(/\\/g, '/'))});
      await sleep(5000);
      const info3 = await oe('JSON.stringify({ errHidden: document.getElementById("err").hidden, errTitle: document.getElementById("err-title").textContent, errDetail: document.getElementById("err-detail").textContent, wpsHidden: document.getElementById("err-wps").hidden, veilHidden: document.getElementById("veil").hidden, st: window.__auroraOffice ? window.__auroraOffice.info() : null })');
      return JSON.stringify({ info3 });
    })()`, { label: 'office-bad-docx', shot: 'office-bad-docx', timeout: 120000 });
    const d = r || {};
    console.log('--- corrupt ---');
    check('损坏的 docx 显示中文错误页并能用 WPS 打开', d.info3 && d.info3.errHidden === false && /无法|出错/.test(d.info3.errTitle || '') && d.info3.wpsHidden === false && d.info3.veilHidden === true, d.info3);
  }
}

if (mode === 'extra' || mode === 'all') {
  const pdf = path.join(docsDir, '样例.pdf').replace(/\\/g, '/');
  const docxOut = path.join(docsDir, '样例.docx');
  fs.rmSync(docxOut, { force: true });
  const profile = freshProfile('pdf');
  const { result: r } = await runEval(profile, `(async () => {
    ${PRE}
    await sleep(1200);
    const kinds = { docx: A.officeKinds('file:///C:/a/b.DOCX'), xls: A.officeKinds('file:///C:/a/b.xls'), ppt: A.officeKinds('file:///C:/a/b.ppt'), pdf: A.officeKinds('file:///C:/a/b.pdf'), web: A.officeKinds('https://x.com/a') };
    A.openPath(${JSON.stringify(pdf)});
    await sleep(4500);
    const ps = A.pdfState();
    const pdfTab = (() => { const f = document.querySelector('.tab.active .tab-fav'); const m = f && /fill="(#[0-9A-Fa-f]{6})"/.exec(f.innerHTML); return { icon: m ? m[1] : '', docicon: !!f && f.classList.contains('docicon') }; })();
    const clicked = await A.pdfEval('(() => { const b = document.getElementById("btn-to-word"); if (!b) return "no-btn:" + document.body.innerText.slice(0, 80); const label = b.innerText.trim(); b.click(); return "clicked:" + label; })()');
    const mountedInfo = await waitMounted();
    await sleep(1000);
    const st = A.officeState();
    const t = await walkText();
    const save = await saveNow();
    await sleep(500);
    return JSON.stringify({ kinds, ps, pdfTab, clicked, info: mountedInfo, st, converted: { hello: t.includes('Hello'), len: t.length }, save });
  })()`, { label: 'office-pdf-regress', shot: 'office-pdf-to-word', timeout: 200000 });
  const d = r || {};
  const outExists = fs.existsSync(docxOut) && fs.statSync(docxOut).size > 3000 && /^PK/.test(fs.readFileSync(docxOut).subarray(0, 2).toString());
  console.log('--- pdf regression + word convert ---');
  check('扩展名分流正确（docx/xls/ppt/普通网页）', d.kinds && d.kinds.docx === 'docx' && d.kinds.xls === 'xlsx' && d.kinds.ppt === 'pptx' && d.kinds.pdf === '' && d.kinds.web === '', d.kinds);
  check('PDF 仍走内置阅读器（不进入 office）', d.ps && d.ps.pdf === true && d.ps.hasView === true, d.ps);
  check('PDF 标签页显示红色极简 PDF 图标', d.pdfTab && d.pdfTab.docicon && d.pdfTab.icon === '#DC2626', d.pdfTab);
  check('阅读器工具栏有「转为可编辑文档」并能切换进 Word 编辑器', /^clicked:/.test(d.clicked || '') && d.info && d.info.kind === 'docx' && d.info.mounted === true && d.st && d.st.office === true, { clicked: d.clicked, info: d.info && { kind: d.info.kind, fileName: d.info.fileName, mounted: d.info.mounted, error: d.info.error } });
  check('PDF 文本已转成可编辑 Word 内容', d.converted && (d.converted.hello === true || d.converted.len > 20000), d.converted);
  check('保存为同目录 .docx 且文件合法', d.save && d.save.ok === true && /样例\.docx$/.test(d.save.path || '') && outExists, { save: d.save, outExists });
}

console.log(failed ? `\nFAILED: ${failed}` : '\nALL PASS');
process.exit(failed ? 1 : 0);