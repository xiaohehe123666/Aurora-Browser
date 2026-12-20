/**
 * Aurora · 内置办公文档编辑器前端（aurora://office/index.html?src=...&lang=...&theme=...&kind=...）
 *
 * 按文档类型懒加载打包在本地的编辑引擎（均为离线运行，不联网）：
 *   docx → vendor/docx/docx.js   （Word：.docx/.doc/.dotx，含功能区与页面视图，可编辑保存）
 *   xlsx → vendor/xlsx/xlsx.js   （Excel：.xlsx/.xls/.csv/.ods，含功能区、公式栏、多工作表）
 *   pptx → vendor/pptx/pptx.js   （PowerPoint：.pptx/.ppt/.ppsx，含缩略图栏、画布与放映）
 *
 * 读写流程：
 *   1. auroraOffice.fetchDoc(src)  由主进程读取本地文件或网络字节
 *   2. mountEditor / createPptxViewer 打开并进入编辑态（readOnly=false）
 *   3. 编辑后 File > 保存 / Ctrl+S → storage.save → auroraOffice.save
 *      · 本地文件默认原地写回（主进程先写临时文件再原子替换）
 *      · 另存为 / 旧格式转存 / 网络来源 → 主进程弹“另存为”对话框
 */

const q = new URLSearchParams(location.search);
let currentSrc = q.get('src') || '';
let kindHint = q.get('kind') || '';
const uiLang = String(q.get('lang') || 'zh-CN');
const locale = uiLang.toLowerCase().startsWith('zh') ? 'zh-CN' : 'en';
const theme = q.get('theme') === 'dark' ? 'dark' : 'light';

const $ = (id) => document.getElementById(id);
const html = document.documentElement;
html.dataset.theme = theme;
html.dataset.officeTheme = theme;
html.lang = locale;
// 文档类型挂在 <html> 上：office.css 据此换主题色（Word 蓝 / Excel 绿 / PPT 橘）与加载环颜色
if (kindHint === 'docx' || kindHint === 'xlsx' || kindHint === 'pptx') html.dataset.kind = kindHint;

let editor = null;
let kind = '';
let currentName = '';
let dirty = false;
let saving = false;
let savingPromise = null;
let destroyed = false;

/* ------------------------------ 文件名与类型 ------------------------------ */

function baseName(p) {
  const s = String(p || '').split(/[?#]/)[0];
  const parts = s.split(/[\\/]/);
  let last = parts[parts.length - 1] || '';
  try { last = decodeURIComponent(last); } catch { /* keep raw */ }
  return last || 'document';
}

function extOf(name) {
  const m = /\.([a-z0-9]+)$/i.exec(String(name || '').split(/[?#]/)[0]);
  return m ? m[1].toLowerCase() : '';
}

function kindOf(name) {
  const ext = extOf(name);
  if (['docx', 'doc', 'docm', 'dotx', 'dotm'].includes(ext)) return 'docx';
  if (['xlsx', 'xls', 'xlsm', 'xltx', 'xltm', 'csv', 'ods', 'fods'].includes(ext)) return 'xlsx';
  if (['pptx', 'ppt', 'pptm', 'ppsx', 'ppsm', 'potx', 'potm'].includes(ext)) return 'pptx';
  return '';
}

function refreshTitle() {
  document.title = `${dirty ? '● ' : ''}${currentName || '文档'}`;
}

/* ------------------------------ 提示条 ------------------------------ */

let toastTimer = 0;
let toastOut = 0;
function toast(msg) {
  const el = $('toast');
  if (!el) return;
  el.textContent = msg;
  clearTimeout(toastTimer);
  clearTimeout(toastOut);
  el.classList.remove('leaving');
  el.hidden = false;
  el.classList.remove('show');
  void el.offsetWidth;
  el.classList.add('show');
  toastTimer = setTimeout(() => {
    el.classList.add('leaving');
    toastOut = setTimeout(() => {
      el.hidden = true;
      el.classList.remove('show', 'leaving');
    }, 220);
  }, 2000);
}

/* ------------------------------ 加载 / 错误覆盖层 ------------------------------ */

function hideVeil() {
  const v = $('veil');
  if (!v || v.hidden) return;
  v.classList.add('out');
  setTimeout(() => { v.hidden = true; }, 300);
}

function localizeDetail(detail) {
  const s = String(detail || '');
  if (/Unsupported file/i.test(s)) return '文件格式不受支持，或文件已损坏。';
  if (/password|encrypt/i.test(s)) return '文档受密码保护，请先在 WPS 中解除保护后再打开。';
  if (/Failed to fetch|NetworkError/i.test(s)) return '无法读取文件内容。';
  return s;
}

function showError(title, detail) {
  const box = $('err');
  if (!box) return;
  $('err-title').textContent = title || '无法打开此文档';
  $('err-detail').textContent = localizeDetail(detail);
  $('err-wps').hidden = !/^file:/i.test(currentSrc || '');
  box.hidden = false;
  hideVeil();
  lastError = `${title || ''}${detail ? '：' + detail : ''}`;
}
let lastError = '';

/* ------------------------------ 保存 ------------------------------ */

function setDirty(v) {
  const next = !!v;
  if (next === dirty) return;
  dirty = next;
  refreshTitle();
}

async function doWrite(bytes, name, saveAs) {
  const payload = {
    src: currentSrc,
    name: name || currentName || 'document',
    data: bytes,
    saveAs: !!saveAs
  };
  let res = null;
  try {
    res = await window.auroraOffice.save(payload);
  } catch (err) {
    res = { ok: false, error: String((err && err.message) || err) };
  }
  if (res && res.ok) {
    if (res.src) currentSrc = res.src;
    if (res.name) currentName = res.name;
    refreshTitle();
    toast(`已保存到 ${res.name || currentName}`);
  } else if (res && !res.canceled) {
    toast(`保存失败：${res.error || '未知错误'}`);
  }
  return res || { ok: false, error: 'no-result' };
}

// 交给编辑引擎的宿主存储：File > 保存 / 另存为 / 标题栏保存按钮 都走这里
function makeStorage() {
  return {
    save: async (bytes, meta) => {
      const reason = (meta && meta.reason) || 'save';
      const name = (meta && meta.fileName) || currentName;
      const res = await doWrite(bytes, name, reason === 'saveAs');
      if (res.ok) return { fileName: currentName };
      if (res.canceled) return { fileName: currentName, keepOriginal: true };
      throw new Error(res.error || '保存失败');
    }
  };
}

// 统一保存入口（Ctrl+S / 调试）：从引擎取出当前字节并写回
async function saveCurrent(opts = {}) {
  if (!editor) return { ok: false, error: 'not-ready' };
  if (savingPromise) return savingPromise;
  saving = true;
  savingPromise = (async () => {
    try {
      let bytes;
      if (kind === 'docx') {
        const el = editor.element;
        if (el && typeof el.saveBytes === 'function') bytes = await el.saveBytes();
        else {
          const blob = await editor.save();
          bytes = new Uint8Array(await blob.arrayBuffer());
        }
      } else if (kind === 'xlsx') {
        const blob = await editor.save();
        bytes = new Uint8Array(await blob.arrayBuffer());
      } else {
        const out = await editor.save();
        bytes = out instanceof Uint8Array ? out : new Uint8Array(out);
      }
      const res = await doWrite(bytes, currentName, false);
      if (res && res.ok) {
        if (typeof editor.markClean === 'function') editor.markClean();
        setDirty(false);
      }
      return res;
    } catch (err) {
      const msg = String((err && err.message) || err);
      toast(`保存失败：${msg}`);
      return { ok: false, error: msg };
    } finally {
      saving = false;
      savingPromise = null;
    }
  })();
  return savingPromise;
}

/* ------------------------------ 挂载各类编辑器 ------------------------------ */

async function mountDocx(host, bytes, name) {
  const mod = await import('/vendor/docx/docx.js');
  const opts = {
    fileName: name,
    locale,
    theme,
    reviewAuthor: 'Aurora',
    storage: makeStorage(),
    onDirtyChange: (v) => setDirty(v),
    onDocumentError: (err) => showError('文档处理出错', String((err && err.message) || err)),
    onDocumentWarning: (msg) => { if (msg) console.warn('[office/docx]', msg); }
  };
  try { if (typeof mod.createDocument === 'function') opts.documentModel = mod.createDocument(); } catch { /* ignore */ }
  editor = mod.mountEditor(host, opts);
  try {
    // 离线：绝不请求 Google Fonts 等外部资源
    if (editor.element) editor.element.googleFonts = false;
  } catch { /* ignore */ }
  await editor.load(bytes);
  hideVeil();
}

async function mountXlsx(host, bytes, name) {
  const mod = await import('/vendor/xlsx/xlsx.js');
  editor = mod.mountXlsxEditor(host, {
    fileName: name,
    locale,
    theme,
    googleFonts: false,
    storage: makeStorage(),
    onDirtyChange: (v) => setDirty(v),
    onWorkbookError: (err) => showError('表格处理出错', String((err && err.message) || err)),
    onWorkbookWarning: (note) => { if (note) console.warn('[office/xlsx]', note); }
  });
  await editor.load(bytes, name);
  hideVeil();
}

async function mountPptx(host, bytes, name) {
  const mod = await import('/vendor/pptx/pptx.js');
  let messages;
  if (locale === 'zh-CN') {
    try {
      const zh = await import('/vendor/pptx/pptx-zh.js');
      messages = { 'zh-CN': zh.translationsZhCN };
    } catch { /* 中文词典缺失时退回英文界面 */ }
  }
  let ready = false;
  const done = () => { if (!ready) { ready = true; hideVeil(); } };
  editor = mod.createPptxViewer(host, {
    source: bytes,
    editable: true,
    locale,
    messages,
    googleFonts: false,
    allowExternalContent: false,
    storage: makeStorage(),
    onDirtyChange: (v) => setDirty(v),
    onLoad: () => done(),
    onError: (err) => showError('演示文稿处理出错', String((err && err.message) || err))
  });
  // 引擎加载完成后触发 onLoad；兜底避免覆盖层卡住
  setTimeout(done, 12000);
}

/* ------------------------------ 启动 ------------------------------ */

async function boot() {
  const veilTitle = $('veil-title');
  const veilSub = $('veil-sub');
  $('err-retry').addEventListener('click', () => location.reload());
  $('err-wps').addEventListener('click', () => {
    if (currentSrc && window.auroraOffice && window.auroraOffice.openExternal) {
      window.auroraOffice.openExternal(currentSrc).then((r) => {
        if (!r || !r.ok) toast('无法启动系统默认程序');
      }).catch(() => {});
    }
  });

  if (!window.auroraOffice || !currentSrc) {
    showError('缺少文档地址', '没有要打开的文档');
    return;
  }

  currentName = baseName(currentSrc);
  refreshTitle();
  if (veilTitle) veilTitle.textContent = `正在打开 ${currentName}`;

  let res = null;
  try {
    res = await window.auroraOffice.fetchDoc(currentSrc);
  } catch (err) {
    res = { ok: false, error: String((err && err.message) || err) };
  }
  if (!res || !res.ok) {
    const err = res && res.error;
    const map = {
      'too-large': '文件过大（超过 240 MB），无法在内置编辑器中打开',
      'empty': '没有选择文件',
      'unsupported': '不支持的地址类型'
    };
    showError('无法读取文档', map[err] || err || '读取失败');
    return;
  }
  if (res.name) currentName = res.name;
  refreshTitle();

  kind = kindHint || kindOf(currentName);
  if (kind === 'docx' || kind === 'xlsx' || kind === 'pptx') html.dataset.kind = kind;
  // PDF 转 Word：编辑的是转换后的 Word 文档，标题与默认保存名都用 .docx
  if (kind === 'docx' && extOf(currentName) === 'pdf') {
    currentName = currentName.replace(/\.pdf$/i, '.docx');
    refreshTitle();
  }
  if (veilTitle) veilTitle.textContent = `正在打开 ${currentName}`;

  const host = document.createElement('div');
  host.className = 'host';
  host.dataset.kind = kind;
  $('stage').appendChild(host);

  const bytes = new Uint8Array(res.data);
  try {
    if (kind === 'docx') await mountDocx(host, bytes, currentName);
    else if (kind === 'xlsx') await mountXlsx(host, bytes, currentName);
    else if (kind === 'pptx') await mountPptx(host, bytes, currentName);
    else showError('不支持的文件类型', `无法识别该文档格式：${currentName}`);
  } catch (err) {
    console.error('[office] mount failed', err);
    showError('无法打开此文档', String((err && err.message) || err));
  }
}

window.addEventListener('error', (e) => {
  if (e && e.message && !editor) lastError = String(e.message);
});

window.addEventListener('unhandledrejection', (e) => {
  console.error('[office] unhandled rejection', e && e.reason);
});

// Ctrl+S / Cmd+S：统一走“保存回原文件”（在捕获阶段拦下，避免网页默认的“另存网页”）
window.addEventListener('keydown', (e) => {
  const mod = e.ctrlKey || e.metaKey;
  if (!mod || e.altKey) return;
  const k = String(e.key || '').toLowerCase();
  if (k === 's') {
    e.preventDefault();
    e.stopPropagation();
    if (e.shiftKey) {
      // Ctrl+Shift+S：另存为
      if (!editor) return;
      (async () => {
        try {
          let bytes;
          if (kind === 'docx') {
            const el = editor.element;
            bytes = el && typeof el.saveBytes === 'function' ? await el.saveBytes() : new Uint8Array(await (await editor.save()).arrayBuffer());
          } else if (kind === 'xlsx') {
            bytes = new Uint8Array(await (await editor.save()).arrayBuffer());
          } else {
            const out = await editor.save();
            bytes = out instanceof Uint8Array ? out : new Uint8Array(out);
          }
          const out = await doWrite(bytes, currentName, true);
          if (out && out.ok && typeof editor.markClean === 'function') { editor.markClean(); setDirty(false); }
        } catch (err) {
          toast(`保存失败：${String((err && err.message) || err)}`);
        }
      })();
    } else {
      saveCurrent();
    }
  }
}, true);

// 供宿主 / 自动化测试查询与操作
window.__auroraOffice = {
  info: () => ({
    kind,
    fileName: currentName,
    src: currentSrc,
    dirty: !!dirty,
    mounted: !!editor,
    error: lastError,
    title: document.title,
    locale,
    theme,
    bytesInDom: document.getElementById('stage').innerText.slice(0, 120)
  }),
  save: (opts) => saveCurrent(opts || {}),
  saveAs: async () => {
    if (!editor) return { ok: false, error: 'not-ready' };
    let bytes;
    if (kind === 'docx') bytes = new Uint8Array(await (await editor.save()).arrayBuffer());
    else if (kind === 'xlsx') bytes = new Uint8Array(await (await editor.save()).arrayBuffer());
    else { const out = await editor.save(); bytes = out instanceof Uint8Array ? out : new Uint8Array(out); }
    return doWrite(bytes, currentName, true);
  },
  element: () => editor && editor.element,
  editor: () => editor
};

boot();