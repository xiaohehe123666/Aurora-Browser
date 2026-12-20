/**
 * Aurora 内置 PDF 阅读器
 * 基于 pdf.js：连续滚动、虚拟渲染、缩略图/目录、查找、打印
 */

import * as pdfjsLib from './vendor/pdf.min.mjs';

const params = new URLSearchParams(location.search);
const SRC = params.get('src') || '';
const LANG = params.get('lang') || 'zh-CN';

pdfjsLib.GlobalWorkerOptions.workerSrc = './vendor/pdf.worker.min.mjs';

const CMAP_URL = new URL('./vendor/cmaps/', location.href).href;
const FONT_URL = new URL('./vendor/standard_fonts/', location.href).href;

/* ------------------------------- 文案 ------------------------------- */

const I18N = {
  'zh-CN': {
    thumbs: '缩略图', outline: '目录', noOutline: '此文档没有目录',
    loading: '正在打开', loadingSub: '正在读取文档…',
    failed: '无法打开此文件', retry: '重试', printPrep: '正在准备打印…',
    findPlaceholder: '在文档中查找', noResult: '无结果', matchOf: '{i}/{n}',
    page: '第 {n} 页', download: '下载', print: '打印', toWord: '转为可编辑文档',
    zoomFitWidth: '适应宽度', zoomFitPage: '适应页面', zoomActual: '实际大小',
    errorEmpty: '地址为空', errorTooLarge: '文件超过 320 MB，无法在浏览器内打开',
    errorHttp: '服务器返回 {code}', errorUnsupported: '不支持的地址'
  },
  'zh-TW': {
    thumbs: '縮圖', outline: '目錄', noOutline: '此文件沒有目錄',
    loading: '正在開啟', loadingSub: '正在讀取文件…',
    failed: '無法開啟此檔案', retry: '重試', printPrep: '正在準備列印…',
    findPlaceholder: '在文件中尋找', noResult: '沒有結果', matchOf: '{i}/{n}',
    page: '第 {n} 頁', download: '下載', print: '列印', toWord: '轉為可編輯文件',
    zoomFitWidth: '符合寬度', zoomFitPage: '符合頁面', zoomActual: '實際大小',
    errorEmpty: '位址為空', errorTooLarge: '檔案超過 320 MB，無法在瀏覽器內開啟',
    errorHttp: '伺服器傳回 {code}', errorUnsupported: '不支援的位址'
  },
  en: {
    thumbs: 'Pages', outline: 'Outline', noOutline: 'No outline in this document',
    loading: 'Opening', loadingSub: 'Reading document…',
    failed: 'This file could not be opened', retry: 'Retry', printPrep: 'Preparing to print…',
    findPlaceholder: 'Find in document', noResult: 'No results', matchOf: '{i}/{n}',
    page: 'Page {n}', download: 'Download', print: 'Print', toWord: 'Edit as Word document',
    zoomFitWidth: 'Fit width', zoomFitPage: 'Fit page', zoomActual: 'Actual size',
    errorEmpty: 'Empty address', errorTooLarge: 'File is larger than 320 MB',
    errorHttp: 'Server returned {code}', errorUnsupported: 'Unsupported address'
  },
  ja: {
    thumbs: 'サムネイル', outline: '目次', noOutline: '目次がありません',
    loading: '開いています', loadingSub: 'ドキュメントを読み込み中…',
    failed: 'このファイルを開けません', retry: '再試行', printPrep: '印刷を準備しています…',
    findPlaceholder: 'ドキュメント内を検索', noResult: '該当なし', matchOf: '{i}/{n}',
    page: '{n} ページ', download: 'ダウンロード', print: '印刷', toWord: '編集可能な文書として開く',
    zoomFitWidth: '幅に合わせる', zoomFitPage: 'ページに合わせる', zoomActual: '実際のサイズ',
    errorEmpty: 'アドレスが空です', errorTooLarge: 'ファイルが 320 MB を超えています',
    errorHttp: 'サーバーが {code} を返しました', errorUnsupported: '未対応のアドレス'
  },
  ko: {
    thumbs: '미리보기', outline: '목차', noOutline: '이 문서에는 목차가 없습니다',
    loading: '여는 중', loadingSub: '문서를 읽는 중…',
    failed: '이 파일을 열 수 없습니다', retry: '다시 시도', printPrep: '인쇄 준비 중…',
    findPlaceholder: '문서에서 찾기', noResult: '결과 없음', matchOf: '{i}/{n}',
    page: '{n}페이지', download: '다운로드', print: '인쇄', toWord: '편집 가능한 문서로 열기',
    zoomFitWidth: '너비에 맞춤', zoomFitPage: '페이지에 맞춤', zoomActual: '실제 크기',
    errorEmpty: '주소가 비어 있습니다', errorTooLarge: '파일이 320 MB를 초과합니다',
    errorHttp: '서버 응답 {code}', errorUnsupported: '지원하지 않는 주소'
  }
};

function t(key, vars) {
  const table = I18N[LANG] || I18N['zh-CN'];
  let out = table[key] || I18N['zh-CN'][key] || key;
  if (vars) out = out.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m));
  return out;
}

/* ------------------------------- 元素 ------------------------------- */

const $ = (id) => document.getElementById(id);

const el = {
  app: $('app'),
  scroller: $('scroller'),
  doc: $('doc'),
  side: $('side'),
  sideBody: $('side-body'),
  thumbs: $('thumbs'),
  outline: $('outline'),
  pageInput: $('page-input'),
  pageTotal: $('page-total'),
  zoomLabel: $('zoom-label'),
  zoomMenu: $('zoom-menu'),
  findbar: $('findbar'),
  findInput: $('find-input'),
  findCount: $('find-count'),
  status: $('status'),
  statusTitle: $('status-title'),
  statusSub: $('status-sub'),
  spinner: $('spinner'),
  retry: $('status-retry'),
  printRoot: $('print-root')
};

/* ------------------------------- 状态 ------------------------------- */

const state = {
  doc: null,
  total: 0,
  scale: 1,
  rotation: 0,
  fit: 'fit-width',
  sideOpen: false,
  sideTab: 'thumbs',
  unit: null,
  fileName: 'document.pdf',
  printing: false,
  current: 1
};

const pageEls = [];
const pageCache = new Map();
const textCache = new Map();
const renderedThumbs = new Set();

const MIN_SCALE = 0.15;
const MAX_SCALE = 6;
const PAGE_PAD = 26;

let io = null;
let thumbIO = null;
let scrollTick = null;
let resizeTimer = null;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ------------------------------- 工具 ------------------------------- */

function paintStatic() {
  document.documentElement.lang = LANG;
  document.title = state.fileName;
  document.querySelectorAll('[data-t]').forEach((node) => {
    node.textContent = t(node.dataset.t);
  });
  document.querySelectorAll('[data-tt]').forEach((node) => {
    const v = t(node.dataset.tt);
    node.title = v;
    node.setAttribute('aria-label', v);
  });
  document.querySelectorAll('[data-tp]').forEach((node) => {
    node.placeholder = t(node.dataset.tp);
  });
}

function showStatus(title, sub, withSpinner = true) {
  el.status.hidden = false;
  el.spinner.hidden = !withSpinner;
  el.statusTitle.textContent = title || '';
  el.statusSub.textContent = sub || '';
  el.retry.hidden = true;
}

function showError(text) {
  el.status.hidden = false;
  el.spinner.hidden = true;
  el.statusTitle.textContent = t('failed');
  el.statusSub.textContent = text || '';
  el.retry.hidden = false;
}

function hideStatus() {
  el.status.hidden = true;
}

function errorText(code) {
  if (!code) return t('errorUnsupported');
  if (code === 'too-large') return t('errorTooLarge');
  if (code === 'empty') return t('errorEmpty');
  const m = /^http-(\d+)$/.exec(code);
  if (m) return t('errorHttp', { code: m[1] });
  return code;
}

/* ------------------------------- 加载 ------------------------------- */

let loadingTask = null;

async function load() {
  showStatus(t('loading'), t('loadingSub'));
  el.doc.innerHTML = '';
  pageEls.length = 0;
  pageCache.clear();
  textCache.clear();
  renderedThumbs.clear();
  state.total = 0;
  el.pageTotal.textContent = '–';

  let res;
  try {
    res = await window.auroraPdf.fetchPdf(SRC);
  } catch (err) {
    showError(err.message);
    return;
  }

  if (!res || !res.ok) {
    showError(errorText(res && res.error));
    return;
  }

  state.fileName = res.name || state.fileName;
  document.title = state.fileName;

  try {
    loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(res.data),
      cMapUrl: CMAP_URL,
      cMapPacked: true,
      standardFontDataUrl: FONT_URL,
      isEvalSupported: false,
      useSystemFonts: true
    });
    state.doc = await loadingTask.promise;
  } catch (err) {
    showError(err && err.message ? err.message : String(err));
    return;
  }

  state.total = state.doc.numPages;
  el.pageTotal.textContent = String(state.total);
  el.pageInput.value = '1';

  await measure();
  buildPages();
  paintStatic();
  updatePager(1);

  // 首屏直接渲染，其余交给观察器
  renderPage(1);
  if (state.total > 1) renderPage(2);

  buildThumbs();
  buildOutline().catch(() => {});
  el.scroller.scrollTop = 0;
  updatePager(1);
  hideStatus();
}

async function measure() {
  const page = await state.doc.getPage(1);
  const vp = page.getViewport({ scale: 1, rotation: 0 });
  state.unit = { w: vp.width, h: vp.height };
  pageCache.set(1, page);
  computeFit();
}

function availBox() {
  const w = el.scroller.clientWidth - PAGE_PAD * 2 - 18;
  const h = el.scroller.clientHeight - PAGE_PAD * 2 - 24;
  return { w: Math.max(120, w), h: Math.max(120, h) };
}

function rotationSwap() {
  return state.rotation % 180 === 0;
}

function computeFit() {
  if (!state.unit) return;
  const box = availBox();
  const w = rotationSwap() ? state.unit.w : state.unit.h;
  const h = rotationSwap() ? state.unit.h : state.unit.w;

  if (state.fit === 'fit-page') {
    state.scale = clamp(Math.min(box.w / w, box.h / h), MIN_SCALE, MAX_SCALE);
  } else if (state.fit === 'fit-width') {
    state.scale = clamp(box.w / w, MIN_SCALE, MAX_SCALE);
  }
  el.zoomLabel.textContent = `${Math.round(state.scale * 100)}%`;
}

function pageCssSize() {
  const swap = rotationSwap();
  const w = swap ? state.unit.w : state.unit.h;
  const h = swap ? state.unit.h : state.unit.w;
  return { w: w * state.scale, h: h * state.scale };
}

/* ------------------------------- 页面 ------------------------------- */

function buildPages() {
  if (io) io.disconnect();
  io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const n = Number(entry.target.dataset.page);
      if (n) renderPage(n);
    });
  }, { root: el.scroller, rootMargin: '520px 0px' });

  const frag = document.createDocumentFragment();
  const { w, h } = pageCssSize();

  for (let i = 1; i <= state.total; i += 1) {
    const div = document.createElement('div');
    div.className = 'page loading';
    div.dataset.page = String(i);
    div.style.width = `${w}px`;
    div.style.height = `${h}px`;

    const canvas = document.createElement('canvas');
    const hl = document.createElement('div');
    hl.className = 'hl-layer';
    const text = document.createElement('div');
    text.className = 'textLayer';

    div.append(canvas, hl, text);
    frag.appendChild(div);
    pageEls.push(div);
    io.observe(div);
  }

  el.doc.appendChild(frag);
}

function applyGeometry() {
  const { w, h } = pageCssSize();
  pageEls.forEach((div) => {
    div.style.width = `${w}px`;
    div.style.height = `${h}px`;
    if (!div.dataset.rendered) {
      const canvas = div.querySelector('canvas');
      canvas.width = 0;
      canvas.height = 0;
    }
  });
}

async function getPage(n) {
  if (pageCache.has(n)) return pageCache.get(n);
  const page = await state.doc.getPage(n);
  pageCache.set(n, page);
  return page;
}

async function renderPage(n) {
  const div = pageEls[n - 1];
  if (!div || !state.doc) return;

  const token = `${state.scale.toFixed(4)}|${state.rotation}`;
  if (div.dataset.rendered === token) {
    div.classList.remove('loading');
    return;
  }
  if (div.dataset.rendering === token) return;

  div.dataset.rendering = token;

  let page;
  try {
    page = await getPage(n);
  } catch {
    delete div.dataset.rendering;
    return;
  }
  if (div.dataset.rendering !== token) return;

  const dpr = window.devicePixelRatio || 1;
  const cssVp = page.getViewport({ scale: state.scale, rotation: state.rotation });
  const vp = page.getViewport({ scale: state.scale * dpr, rotation: state.rotation });

  const canvas = div.querySelector('canvas');
  canvas.width = Math.max(1, Math.floor(vp.width));
  canvas.height = Math.max(1, Math.floor(vp.height));
  canvas.style.width = `${cssVp.width}px`;
  canvas.style.height = `${cssVp.height}px`;
  div.style.width = `${cssVp.width}px`;
  div.style.height = `${cssVp.height}px`;

  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.restore();

  const task = page.render({ canvasContext: ctx, viewport: vp });
  div._task = task;
  try {
    await task.promise;
  } catch (err) {
    if (err && err.name !== 'RenderingCancelledException') console.warn('[pdf] render', err);
  }
  div._task = null;

  delete div.dataset.rendering;

  // 渲染期间缩放或旋转已变化，这一帧作废，等新的渲染
  if (`${state.scale.toFixed(4)}|${state.rotation}` !== token) return;

  div.dataset.rendered = token;
  div.classList.remove('loading');

  await renderTextLayer(div, page, cssVp);
  if (state.find.query) applyHighlights(n);
}

async function renderTextLayer(div, page, viewport) {
  const layer = div.querySelector('.textLayer');
  if (!layer) return;
  layer.innerHTML = '';
  layer.style.setProperty('--scale-factor', String(state.scale));
  try {
    const textContent = await page.getTextContent();
    const textLayer = new pdfjsLib.TextLayer({
      textContentSource: textContent,
      container: layer,
      viewport
    });
    await textLayer.render();
  } catch {
    /* 文本层失败不影响阅读 */
  }
}

/* ------------------------------- 滚动与页码 ------------------------------- */

function currentPage() {
  const top = el.scroller.scrollTop + 90;
  let n = 1;
  for (let i = 0; i < pageEls.length; i += 1) {
    if (pageEls[i].offsetTop <= top) n = i + 1;
    else break;
  }
  return n;
}

function updatePager(n) {
  if (state.current === n && document.activeElement === el.pageInput) return;
  state.current = n;
  el.pageInput.value = String(n);
  updateThumbActive(n);
}

function goTo(n, smooth = false) {
  if (!state.total) return;
  const target = clamp(Math.round(n), 1, state.total);
  const div = pageEls[target - 1];
  if (!div) return;
  const boxTop = el.scroller.getBoundingClientRect().top;
  const top = el.scroller.scrollTop + div.getBoundingClientRect().top - boxTop - 10;
  el.scroller.scrollTo({ top: Math.max(0, top), behavior: smooth ? 'smooth' : 'auto' });
  updatePager(target);
  renderPage(target);
}

function onScroll() {
  if (scrollTick) return;
  scrollTick = requestAnimationFrame(() => {
    scrollTick = null;
    if (!state.total) return;
    updatePager(currentPage());
  });
}

/* ------------------------------- 缩放 ------------------------------- */

function setZoom(mode) {
  if (!state.doc) return;
  if (typeof mode === 'number') {
    state.fit = 'none';
    state.scale = clamp(mode, MIN_SCALE, MAX_SCALE);
    el.zoomLabel.textContent = `${Math.round(state.scale * 100)}%`;
  } else if (mode === 'actual') {
    state.fit = 'none';
    state.scale = 1;
    el.zoomLabel.textContent = '100%';
  } else {
    state.fit = mode;
    computeFit();
  }
  relayout();
}

function zoomStep(dir) {
  const steps = [0.25, 0.33, 0.5, 0.67, 0.75, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4, 5];
  const cur = state.scale;
  let next = cur;
  if (dir > 0) next = steps.find((s) => s > cur + 0.001) || Math.min(MAX_SCALE, cur * 1.2);
  else next = [...steps].reverse().find((s) => s < cur - 0.001) || Math.max(MIN_SCALE, cur / 1.2);
  setZoom(next);
}

function relayout() {
  if (!state.doc) return;
  const keep = currentPage();
  const div = pageEls[keep - 1];
  let ratio = 0;
  if (div && div.offsetHeight) {
    ratio = (el.scroller.getBoundingClientRect().top - div.getBoundingClientRect().top) / div.offsetHeight;
  }

  applyGeometry();
  pageEls.forEach((d) => {
    if (d._task) {
      try { d._task.cancel(); } catch { /* ignore */ }
      d._task = null;
    }
    delete d.dataset.rendered;
    delete d.dataset.rendering;
    d.classList.add('loading');
    const layer = d.querySelector('.textLayer');
    if (layer) layer.innerHTML = '';
    const hl = d.querySelector('.hl-layer');
    if (hl) hl.innerHTML = '';
  });

  requestAnimationFrame(() => {
    const d = pageEls[keep - 1];
    if (d) {
      if (ratio > 0.002) {
        const delta = (d.getBoundingClientRect().top - el.scroller.getBoundingClientRect().top) + ratio * d.offsetHeight;
        el.scroller.scrollTop = Math.max(0, el.scroller.scrollTop + delta);
      } else {
        el.scroller.scrollTop = 0;
      }
    }
    updatePager(currentPage());
    renderPage(keep);
    if (keep < state.total) renderPage(keep + 1);
    if (state.find.query) refreshHighlights();
  });
}

/* ------------------------------- 旋转 ------------------------------- */

function rotate() {
  state.rotation = (state.rotation + 90) % 360;
  if (state.fit !== 'none') computeFit();
  relayout();
}

/* ------------------------------- 侧栏 ------------------------------- */

function toggleSide(force) {
  state.sideOpen = typeof force === 'boolean' ? force : !state.sideOpen;
  el.side.hidden = !state.sideOpen;
  el.app.classList.toggle('side-open', state.sideOpen);
  $('btn-side').classList.toggle('on', state.sideOpen);
  if (state.sideOpen && state.sideTab === 'thumbs') renderVisibleThumbs();
  if (state.fit !== 'none') {
    // 侧栏宽度是过渡动画，等布局稳定后再统一重排，避免中途测量导致跳动
    setTimeout(() => {
      if (state.fit === 'none' || !state.doc) return;
      computeFit();
      relayout();
    }, 210);
  }
}

function setSideTab(tab) {
  state.sideTab = tab;
  document.querySelectorAll('.side-tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  el.thumbs.hidden = tab !== 'thumbs';
  el.outline.hidden = tab !== 'outline';
  el.sideBody.scrollTop = 0;
  if (tab === 'thumbs') renderVisibleThumbs();
}

function buildThumbs() {
  if (thumbIO) thumbIO.disconnect();
  el.thumbs.innerHTML = '';
  renderedThumbs.clear();

  thumbIO = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) renderThumb(Number(entry.target.dataset.page));
    });
  }, { root: el.sideBody, rootMargin: '300px 0px' });

  const frag = document.createDocumentFragment();
  for (let i = 1; i <= state.total; i += 1) {
    const box = document.createElement('div');
    box.className = 'thumb';
    box.dataset.page = String(i);
    box.innerHTML = `<canvas></canvas><span class="thumb-label">${i}</span>`;
    box.addEventListener('click', () => goTo(i, true));
    frag.appendChild(box);
    thumbIO.observe(box);
  }
  el.thumbs.appendChild(frag);
  updateThumbActive(state.current);
}

function renderVisibleThumbs() {
  if (!state.sideOpen) return;
  const boxes = [...el.thumbs.children];
  const contRect = el.sideBody.getBoundingClientRect();
  boxes.forEach((box) => {
    const r = box.getBoundingClientRect();
    if (r.bottom > contRect.top - 200 && r.top < contRect.bottom + 200) {
      renderThumb(Number(box.dataset.page));
    }
  });
}

async function renderThumb(n) {
  if (!n || renderedThumbs.has(n) || !state.doc) return;
  const box = el.thumbs.children[n - 1];
  if (!box) return;
  renderedThumbs.add(n);
  try {
    const page = await getPage(n);
    const base = page.getViewport({ scale: 1, rotation: 0 });
    const width = 152;
    const scale = width / base.width;
    const vp = page.getViewport({ scale, rotation: 0 });
    const canvas = box.querySelector('canvas');
    canvas.width = Math.floor(vp.width);
    canvas.height = Math.floor(vp.height);
    const ctx = canvas.getContext('2d', { alpha: false });
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport: vp }).promise;
  } catch {
    renderedThumbs.delete(n);
  }
}

function updateThumbActive(n) {
  [...el.thumbs.children].forEach((box, i) => {
    box.classList.toggle('active', i + 1 === n);
  });
}

async function buildOutline() {
  const outline = await state.doc.getOutline();
  el.outline.innerHTML = '';
  if (!outline || !outline.length) {
    el.outline.innerHTML = `<div class="ol-empty">${t('noOutline')}</div>`;
    return;
  }
  const frag = document.createDocumentFragment();

  const walk = (items, depth) => {
    items.forEach((item) => {
      const btn = document.createElement('button');
      btn.className = 'ol-item';
      btn.textContent = item.title || '';
      btn.style.paddingLeft = `${6 + depth * 12}px`;
      btn.title = item.title || '';
      btn.addEventListener('click', async () => {
        const page = await resolveDest(item.dest);
        goTo(page, true);
      });
      frag.appendChild(btn);
      if (item.items && item.items.length) walk(item.items, depth + 1);
    });
  };

  walk(outline, 0);
  el.outline.appendChild(frag);
}

async function resolveDest(dest) {
  try {
    const d = typeof dest === 'string' ? await state.doc.getDestination(dest) : dest;
    if (!d || !d.length) return 1;
    const ref = d[0];
    if (typeof ref === 'number') return ref + 1;
    const idx = await state.doc.getPageIndex(ref);
    return idx + 1;
  } catch {
    return 1;
  }
}

/* ------------------------------- 查找 ------------------------------- */

state.find = { query: '', items: [], index: -1 };

async function runFind(raw) {
  const query = String(raw || '').trim();
  state.find.query = query;
  state.find.items = [];
  state.find.index = -1;

  pageEls.forEach((div) => {
    const hl = div.querySelector('.hl-layer');
    if (hl) hl.innerHTML = '';
  });

  if (!query || !state.doc) {
    updateFindCount();
    return;
  }

  const needle = query.toLowerCase();

  for (let n = 1; n <= state.total; n += 1) {
    let tc = textCache.get(n);
    if (!tc) {
      try {
        const page = await getPage(n);
        tc = await page.getTextContent();
        textCache.set(n, tc);
      } catch {
        continue;
      }
    }
    tc.items.forEach((item) => {
      const str = item.str || '';
      if (!str) return;
      if (str.toLowerCase().includes(needle)) {
        state.find.items.push({
          page: n,
          str,
          transform: item.transform,
          width: item.width,
          height: item.height
        });
      }
    });
    // 每 10 页让出主线程，避免大文档查找卡死
    if (n % 10 === 0) await new Promise((r) => setTimeout(r, 0));
  }

  updateFindCount();
  if (state.find.items.length) {
    state.find.index = 0;
    await focusMatch();
  }
}

function updateFindCount() {
  const total = state.find.items.length;
  if (!state.find.query) {
    el.findCount.textContent = '';
    return;
  }
  if (!total) {
    el.findCount.textContent = t('noResult');
    return;
  }
  el.findCount.textContent = t('matchOf', { i: state.find.index + 1, n: total });
}

async function focusMatch(smooth = true) {
  const items = state.find.items;
  if (!items.length) return;
  const item = items[state.find.index];
  goTo(item.page, smooth);
  updateFindCount();
  requestAnimationFrame(() => applyHighlights(item.page, item));
}

function stepMatch(dir) {
  const items = state.find.items;
  if (!items.length) return;
  state.find.index = (state.find.index + dir + items.length) % items.length;
  focusMatch();
}

async function applyHighlights(n, currentItem) {
  if (!state.find.query) return;
  const div = pageEls[n - 1];
  if (!div) return;
  const layer = div.querySelector('.hl-layer');
  if (!layer) return;

  const hits = state.find.items.filter((it) => it.page === n);
  if (!hits.length) {
    layer.innerHTML = '';
    return;
  }

  let page;
  try {
    page = await getPage(n);
  } catch {
    return;
  }

  const vp = page.getViewport({ scale: state.scale, rotation: state.rotation });
  layer.innerHTML = '';

  hits.forEach((hit) => {
    const tx = pdfjsLib.Util.transform(vp.transform, hit.transform);
    const fontHeight = Math.max(6, Math.hypot(tx[2], tx[3]));
    const box = document.createElement('i');
    box.style.left = `${tx[4]}px`;
    box.style.top = `${tx[5] - fontHeight}px`;
    box.style.width = `${Math.max(4, hit.width * state.scale)}px`;
    box.style.height = `${fontHeight * 1.12}px`;
    if (currentItem && hit === currentItem) box.classList.add('current');
    layer.appendChild(box);
  });
}

function refreshHighlights() {
  if (!state.find.query) return;
  const current = state.find.items[state.find.index];
  pageEls.forEach((_, i) => {
    applyHighlights(i + 1, current).catch(() => {});
  });
}

function openFind() {
  el.findbar.hidden = false;
  el.findInput.focus();
  el.findInput.select();
}

function closeFind() {
  el.findbar.hidden = true;
  el.findInput.value = '';
  state.find.query = '';
  state.find.items = [];
  state.find.index = -1;
  updateFindCount();
  pageEls.forEach((div) => {
    const hl = div.querySelector('.hl-layer');
    if (hl) hl.innerHTML = '';
  });
}

/* ------------------------------- 打印 / 下载 ------------------------------- */

async function printDoc() {
  if (state.printing || !state.doc || !state.total) return;
  state.printing = true;
  showStatus(t('printPrep'), `${state.total}`);
  await new Promise((r) => setTimeout(r, 60));

  el.printRoot.innerHTML = '';
  const scale = 1.6;

  try {
    for (let n = 1; n <= state.total; n += 1) {
      const page = await getPage(n);
      const vp = page.getViewport({ scale, rotation: state.rotation });
      const canvas = document.createElement('canvas');
      canvas.width = Math.floor(vp.width);
      canvas.height = Math.floor(vp.height);
      const ctx = canvas.getContext('2d', { alpha: false });
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;

      const img = new Image();
      img.src = canvas.toDataURL('image/jpeg', 0.9);
      el.printRoot.appendChild(img);

      if (n % 8 === 0) await new Promise((r) => setTimeout(r, 0));
    }

    hideStatus();
    document.body.classList.add('printing');
    await new Promise((r) => setTimeout(r, 260));
    window.print();
  } catch (err) {
    console.warn('[pdf] print failed', err);
  } finally {
    document.body.classList.remove('printing');
    el.printRoot.innerHTML = '';
    state.printing = false;
    hideStatus();
  }
}

async function download() {
  try {
    await window.auroraPdf.save(SRC, state.fileName);
  } catch {
    /* ignore */
  }
}

/* ------------------------------- 事件 ------------------------------- */

function bind() {
  $('btn-side').addEventListener('click', () => toggleSide());
  $('btn-zoom-in').addEventListener('click', () => zoomStep(1));
  $('btn-zoom-out').addEventListener('click', () => zoomStep(-1));
  $('btn-rotate').addEventListener('click', rotate);
  $('btn-find').addEventListener('click', openFind);
  $('btn-download').addEventListener('click', download);
  $('btn-print').addEventListener('click', printDoc);
  const toWordBtn = $('btn-to-word');
  if (toWordBtn) {
    toWordBtn.addEventListener('click', () => {
      try { window.auroraPdf.toWord(); } catch { /* ignore */ }
    });
  }
  $('btn-invert').addEventListener('click', () => {
    const on = el.doc.classList.toggle('invert');
    $('btn-invert').classList.toggle('on', on);
    $('btn-invert').setAttribute('aria-pressed', on ? 'true' : 'false');
  });

  el.pageInput.addEventListener('focus', () => el.pageInput.select());
  el.pageInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const n = parseInt(el.pageInput.value, 10);
      if (Number.isFinite(n)) goTo(n);
      el.pageInput.blur();
    } else if (e.key === 'Escape') {
      el.pageInput.value = String(state.current);
      el.pageInput.blur();
    }
  });
  el.pageInput.addEventListener('blur', () => {
    el.pageInput.value = String(state.current);
  });

  el.scroller.addEventListener('scroll', () => {
    onScroll();
  }, { passive: true });

  // 缩放菜单
  $('btn-zoom').addEventListener('click', (e) => {
    e.stopPropagation();
    if (!el.zoomMenu.hidden) { el.zoomMenu.hidden = true; return; }
    const r = $('btn-zoom').getBoundingClientRect();
    el.zoomMenu.hidden = false;
    const mw = el.zoomMenu.offsetWidth;
    el.zoomMenu.style.left = `${Math.max(8, Math.min(r.left, window.innerWidth - mw - 8))}px`;
    el.zoomMenu.style.top = `${r.bottom + 4}px`;
  });

  el.zoomMenu.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-zoom]');
    if (!btn) return;
    el.zoomMenu.hidden = true;
    const v = btn.dataset.zoom;
    if (v === 'fit-width' || v === 'fit-page') setZoom(v);
    else if (v === 'actual') setZoom('actual');
    else setZoom(Number(v));
  });

  document.addEventListener('click', (e) => {
    if (!el.zoomMenu.hidden && !e.target.closest('#zoom-menu, #btn-zoom')) el.zoomMenu.hidden = true;
  });

  // 查找
  let findTimer = null;
  el.findInput.addEventListener('input', () => {
    clearTimeout(findTimer);
    findTimer = setTimeout(() => runFind(el.findInput.value), 220);
  });
  el.findInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (e.shiftKey) stepMatch(-1);
      else if (state.find.items.length > 0 && state.find.query) stepMatch(1);
      else runFind(el.findInput.value);
    } else if (e.key === 'Escape') {
      closeFind();
    }
  });
  $('find-next').addEventListener('click', () => stepMatch(1));
  $('find-prev').addEventListener('click', () => stepMatch(-1));
  $('find-close').addEventListener('click', closeFind);

  document.querySelectorAll('.side-tab').forEach((btn) => {
    btn.addEventListener('click', () => setSideTab(btn.dataset.tab));
  });

  el.retry.addEventListener('click', () => load());

  document.addEventListener('keydown', (e) => {
    const mod = e.ctrlKey || e.metaKey;
    const typing = document.activeElement === el.findInput || document.activeElement === el.pageInput;
    const key = e.key;

    if (mod && key.toLowerCase() === 'f') {
      e.preventDefault();
      openFind();
      return;
    }
    if (mod && key.toLowerCase() === 'p') {
      e.preventDefault();
      printDoc();
      return;
    }
    if (mod && (key === '=' || key === '+')) {
      e.preventDefault();
      zoomStep(1);
      return;
    }
    if (mod && key === '-') {
      e.preventDefault();
      zoomStep(-1);
      return;
    }
    if (mod && key === '0') {
      e.preventDefault();
      setZoom('actual');
      return;
    }
    if (key === 'Escape') {
      if (!el.findbar.hidden) closeFind();
      else if (state.sideOpen) toggleSide(false);
      return;
    }
    if (typing) return;

    if (key === 'PageDown' || key === 'ArrowRight') {
      e.preventDefault();
      goTo(state.current + 1, true);
    } else if (key === 'PageUp' || key === 'ArrowLeft') {
      e.preventDefault();
      goTo(state.current - 1, true);
    } else if (key === 'Home' && !mod) {
      e.preventDefault();
      goTo(1, true);
    } else if (key === 'End' && !mod) {
      e.preventDefault();
      goTo(state.total, true);
    }
  });

  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (state.fit !== 'none') {
        computeFit();
        relayout();
      }
      if (state.sideOpen) renderVisibleThumbs();
    }, 160);
  });
}

/* ------------------------------- 启动 ------------------------------- */

// 供宿主（浏览器界面）通过 executeJavaScript 调用
window.__auroraPdfPrint = printDoc;
window.__auroraPdfFind = openFind;
window.__auroraPdfZoom = (dir) => {
  if (!dir) setZoom('actual');
  else zoomStep(dir);
};

paintStatic();
bind();
load();
