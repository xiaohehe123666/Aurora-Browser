'use strict';

/**
 * Aurora 内置地图
 * 自绘瓦片引擎：图源全部内置（高德 / 腾讯 / Google / 微软 Bing），无需任何 Key。
 * 视图中心始终存 WGS-84 真值，渲染时按图源坐标系换算，切换图源不会跑位。
 */

(() => {
  const $ = (id) => document.getElementById(id);
  const api = window.auroraMap || null;
  const LOCALES = window.AURORA_LOCALES || { dict: {} };
  const P = window.AuroraMapProviders;

  const TILE = 256;
  const MIN_Z = 3;
  const DEFAULT_CENTER = { lat: 39.9087, lng: 116.3975 };
  const DEFAULT_ZOOM = 12;

  let dict = {};
  const t = (key) => dict[key] || key;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const state = {
    cfg: {},
    provider: P.list[0],
    center: { ...DEFAULT_CENTER },
    zoom: DEFAULT_ZOOM,
    tileZ: DEFAULT_ZOOM,
    k: 1,
    origin: { x: 0, y: 0 },
    pin: null,
    results: [],
    active: -1,
    frame: 0,
    okTiles: 0,
    failTiles: 0,
    saveTimer: 0,
    searchTimer: 0,
    watchStarted: false,
    searchSeq: 0,
    firstDraw: true
  };

  const tilesEl = $('tiles');
  const pinsEl = $('pins');

  /* ------------------------------ 投影 ------------------------------ */

  function project(lat, lng, z) {
    const size = TILE * Math.pow(2, z);
    const x = (lng + 180) / 360 * size;
    const s = Math.sin(clamp(lat, -85.05112878, 85.05112878) * Math.PI / 180);
    const y = (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * size;
    return { x, y };
  }

  function unproject(x, y, z) {
    const size = TILE * Math.pow(2, z);
    const lng = x / size * 360 - 180;
    const n = Math.PI - 2 * Math.PI * y / size;
    const lat = 180 / Math.PI * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
    return { lat, lng };
  }

  /**
   * 图源坐标系：国内图源恒为 GCJ-02；Google / Bing 在中国境内同样使用 GCJ-02 数据，
   * 出境后才是 WGS-84，因此按视图中心动态判定。
   */
  let crsMode = 'gcj02';

  function resolveCrs() {
    const p = state.provider;
    if (p.crs === 'gcj02') {
      crsMode = 'gcj02';
      return;
    }
    crsMode = P.outOfChina(state.center.lat, state.center.lng) ? 'wgs84' : 'gcj02';
  }

  const toCrs = (p) => (crsMode === 'gcj02' ? P.wgsToGcj(p.lat, p.lng) : { lat: p.lat, lng: p.lng });
  const fromCrs = (p) => (crsMode === 'gcj02' ? P.gcjToWgs(p.lat, p.lng) : { lat: p.lat, lng: p.lng });

  const vw = () => tilesEl.clientWidth || document.documentElement.clientWidth;
  const vh = () => tilesEl.clientHeight || document.documentElement.clientHeight;

  /* ------------------------------ 主题 / 语言 ------------------------------ */

  function applyTheme(theme, accent) {
    document.body.dataset.theme = theme === 'dark' ? 'dark' : 'light';
    if (accent && /^#[0-9a-f]{6}$/i.test(accent)) {
      document.body.style.setProperty('--accent', accent);
      const r = parseInt(accent.slice(1, 3), 16);
      const g = parseInt(accent.slice(3, 5), 16);
      const b = parseInt(accent.slice(5, 7), 16);
      document.body.style.setProperty('--accent-soft', `rgba(${r}, ${g}, ${b}, 0.12)`);
    }
    applyTileFilter();
  }

  function applyTileFilter() {
    const dark = document.body.dataset.theme === 'dark';
    tilesEl.classList.toggle('invert', dark && state.provider.style === 'vector');
    tilesEl.classList.toggle('dim', dark && state.provider.style !== 'vector');
  }

  function applyLang(lang) {
    if (lang) document.documentElement.lang = lang;
    dict = (LOCALES.dict && LOCALES.dict[lang]) || {};
    document.title = t('地图');
    document.querySelectorAll('[data-t]').forEach((el) => {
      el.textContent = t(el.dataset.t);
    });
    $('q').placeholder = t('搜索地点或地址');
    $('q').setAttribute('aria-label', t('搜索地点'));
    $('zoom-in').title = t('放大');
    $('zoom-in').setAttribute('aria-label', t('放大'));
    $('zoom-out').title = t('缩小');
    $('zoom-out').setAttribute('aria-label', t('缩小'));
    $('locate').title = t('我的位置');
    $('locate').setAttribute('aria-label', t('我的位置'));
    $('reset').title = t('回到默认视野');
    $('reset').setAttribute('aria-label', t('回到默认视野'));
    $('layer-btn').title = t('地图图源');
    $('layer-btn').setAttribute('aria-label', t('地图图源'));
    $('place-copy').textContent = t('复制坐标');
    renderLayers();
    updateCredit();
  }

  /* ------------------------------ 提示 ------------------------------ */

  let toastTimer = 0;
  function toast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 1900);
  }

  function showLoading(on) {
    $('loading').hidden = !on;
  }

  /* ------------------------------ 视图 ------------------------------ */

  /** 由 center / zoom 重建原点 */
  function relayout() {
    resolveCrs();
    const w = vw();
    const h = vh();
    const tileZ = clamp(Math.round(state.zoom), MIN_Z, state.provider.maxZoom);
    const k = Math.pow(2, state.zoom - tileZ);
    const c = toCrs(state.center);
    const p = project(c.lat, c.lng, tileZ);
    state.tileZ = tileZ;
    state.k = k;
    state.origin.x = p.x - w / (2 * k);
    state.origin.y = p.y - h / (2 * k);
  }

  /** 由原点反推 center（拖动时用，避免取整抖动） */
  function syncCenter() {
    const c = unproject(
      state.origin.x + vw() / (2 * state.k),
      state.origin.y + vh() / (2 * state.k),
      state.tileZ
    );
    state.center = fromCrs(c);
  }

  const screenToGeo = (ax, ay) => fromCrs(unproject(
    state.origin.x + ax / state.k,
    state.origin.y + ay / state.k,
    state.tileZ
  ));

  /* ------------------------------ 瓦片 ------------------------------ */

  const tileMap = new Map();

  function createTile(key, z, x, y) {
    const img = new Image();
    const url = P.tileUrl(state.provider, z, x, y);
    let tries = 0;
    img.className = 'tile';
    img.alt = '';
    img.draggable = false;
    img.decoding = 'async';
    img.onload = () => {
      img.classList.add('on');
      state.okTiles += 1;
      if (state.firstDraw) {
        state.firstDraw = false;
        showLoading(false);
      }
    };
    img.onerror = () => {
      if (tries < 1) {
        tries += 1;
        setTimeout(() => { img.src = `${url}${url.includes('?') ? '&' : '?'}_r=${tries}`; }, 900);
        return;
      }
      img.classList.add('bad');
      state.failTiles += 1;
      watchProvider();
    };
    img.src = url;
    tilesEl.appendChild(img);
    tileMap.set(key, img);
    return img;
  }

  function resetTiles() {
    tileMap.forEach((el) => el.remove());
    tileMap.clear();
    state.okTiles = 0;
    state.failTiles = 0;
    state.watchStarted = false;
    clearTimeout(watchTimer);
  }

  function drawTiles() {
    const w = vw();
    const h = vh();
    const z = state.tileZ;
    const k = state.k;
    const ox = state.origin.x;
    const oy = state.origin.y;
    const n = Math.pow(2, z);
    const frame = ++state.frame;
    const size = Math.ceil(TILE * k);

    const x0 = Math.floor(ox / TILE) - 1;
    const x1 = Math.floor((ox + w / k) / TILE) + 1;
    const y0 = Math.max(0, Math.floor(oy / TILE) - 1);
    const y1 = Math.min(n - 1, Math.floor((oy + h / k) / TILE) + 1);

    for (let y = y0; y <= y1; y += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const key = `${state.provider.id}/${z}/${x}/${y}`;
        let el = tileMap.get(key);
        if (!el) el = createTile(key, z, x, y);
        el._f = frame;
        el.style.width = `${size}px`;
        el.style.height = `${size}px`;
        el.style.transform = `translate3d(${Math.round((x * TILE - ox) * k)}px,${Math.round((y * TILE - oy) * k)}px,0)`;
      }
    }

    tileMap.forEach((el, key) => {
      if (el._f === frame) return;
      if (frame - el._f > 3) {
        el.remove();
        tileMap.delete(key);
      }
    });
  }

  function drawPin() {
    const pinEl = $('pin');
    if (!state.pin) {
      if (pinEl) pinEl.hidden = true;
      return;
    }
    if (!pinEl) return;
    const c = toCrs(state.pin);
    const p = project(c.lat, c.lng, state.tileZ);
    const sx = (p.x - state.origin.x) * state.k;
    const sy = (p.y - state.origin.y) * state.k;
    pinEl.hidden = false;
    pinEl.style.transform = `translate3d(${Math.round(sx)}px,${Math.round(sy)}px,0)`;
  }

  function draw() {
    drawTiles();
    drawPin();
  }

  function commit(save) {
    relayout();
    draw();
    if (save) queueSave();
  }

  /* ------------------------------ 视野动作 ------------------------------ */

  let saveTimer = 0;
  function queueSave() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      if (!api) return;
      api.setView(state.center, state.zoom);
    }, 900);
  }

  function setCenter(lat, lng, zoom) {
    state.center = { lat: clamp(lat, -85, 85), lng };
    if (Number.isFinite(zoom)) state.zoom = clamp(zoom, MIN_Z, state.provider.maxZoom);
    commit(true);
  }

  function panBy(dx, dy) {
    state.origin.x -= dx / state.k;
    state.origin.y -= dy / state.k;
    syncCenter();
    draw();
    queueSave();
  }

  function zoomAt(nextZoom, ax, ay) {
    const z = clamp(nextZoom, MIN_Z, state.provider.maxZoom);
    if (Math.abs(z - state.zoom) < 0.0004) return;
    const anchor = screenToGeo(ax, ay);
    const tileZ = clamp(Math.round(z), MIN_Z, state.provider.maxZoom);
    const k = Math.pow(2, z - tileZ);
    const c = toCrs(anchor);
    const p = project(c.lat, c.lng, tileZ);
    state.zoom = z;
    state.tileZ = tileZ;
    state.k = k;
    state.origin.x = p.x - ax / k;
    state.origin.y = p.y - ay / k;
    syncCenter();
    draw();
    queueSave();
  }

  let zoomAnim = 0;
  function animateZoom(target, ax, ay) {
    cancelAnimationFrame(zoomAnim);
    const from = state.zoom;
    const to = clamp(target, MIN_Z, state.provider.maxZoom);
    if (Math.abs(to - from) < 0.0004) return;
    const t0 = performance.now();
    const dur = 170;
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      zoomAt(from + (to - from) * e, ax, ay);
      if (p < 1) zoomAnim = requestAnimationFrame(step);
    };
    zoomAnim = requestAnimationFrame(step);
  }

  const centerOfView = () => ({ x: vw() / 2, y: vh() / 2 });

  /* ------------------------------ 地点卡 ------------------------------ */

  function showPlace(name, addr, latlng) {
    const card = $('place');
    state.pin = { lat: latlng.lat, lng: latlng.lng };
    $('place-name').textContent = name || t('已选位置');
    $('place-addr').textContent = addr || '';
    $('place-coord').textContent = `${latlng.lat.toFixed(5)}, ${latlng.lng.toFixed(5)}`;
    card.hidden = false;
    drawPin();
  }

  function hidePlace() {
    state.pin = null;
    $('place').hidden = true;
    drawPin();
  }

  async function describe(lat, lng) {
    if (!api || !api.reverse) return null;
    try {
      const res = await api.reverse(lat, lng);
      const f = res && res.ok && res.data && res.data.features && res.data.features[0];
      if (!f) return null;
      const pr = f.properties || {};
      const name = featureTitle(pr);
      const addr = featureAddr(pr);
      return { name, addr };
    } catch {
      return null;
    }
  }

  /* ------------------------------ 搜索 ------------------------------ */

  function haversine(a, b) {
    const R = 6371000;
    const dLat = (b.lat - a.lat) * Math.PI / 180;
    const dLng = (b.lng - a.lng) * Math.PI / 180;
    const s = Math.sin(dLat / 2) ** 2
      + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(s));
  }

  function featureTitle(pr) {
    if (pr.name) return pr.name;
    if (pr.street) return pr.housenumber ? `${pr.street} ${pr.housenumber}` : pr.street;
    return pr.city || pr.district || pr.state || '';
  }

  function featureAddr(pr) {
    const parts = [];
    const country = pr.country || '';
    // 台港澳与内地一样按国内地址处理，不把地区名当国家拼进地址
    const domestic = /中国|China|中国香港|中国澳门|中国台湾/i.test(country)
      || /^CN$/i.test(pr.countrycode || '')
      || /^(TW|HK|MO)$/i.test(pr.countrycode || '')
      || /^(臺灣|台灣|台湾|taiwan|香港|hong\s*kong|澳門|澳门|macau|macao)$/i.test(country);
    if (pr.street && pr.street !== pr.name) parts.push(pr.housenumber ? `${pr.street} ${pr.housenumber}` : pr.street);
    if (pr.district && pr.district !== pr.name) parts.push(pr.district);
    if (pr.city && pr.city !== pr.district && pr.city !== pr.name) parts.push(pr.city);
    if (!domestic) {
      if (pr.state && pr.state !== pr.city) parts.push(pr.state);
      if (country) parts.push(country);
    }
    return parts.filter((v, i, arr) => arr.indexOf(v) === i).join(' · ');
  }

  async function suggest(keyword) {
    const seq = ++state.searchSeq;
    $('q-load').hidden = false;
    try {
      if (!api || !api.search) throw new Error('no-search');
      const res = await api.search(keyword, state.center.lat, state.center.lng);
      if (seq !== state.searchSeq) return;
      if (!res || !res.ok) {
        toast(t('搜索服务暂时不可用'));
        closeResults();
        return;
      }
      const data = res.data;
      const items = (data && data.features ? data.features : [])
        .filter((f) => f.geometry && Array.isArray(f.geometry.coordinates))
        .map((f) => {
          const pr = f.properties || {};
          const lat = f.geometry.coordinates[1];
          const lng = f.geometry.coordinates[0];
          return {
            title: featureTitle(pr),
            address: featureAddr(pr),
            lat,
            lng,
            _d: haversine(state.center, { lat, lng })
          };
        })
        .filter((it) => it.title)
        .sort((a, b) => a._d - b._d);
      state.results = items;
      renderResults(items, keyword);
    } catch {
      if (seq !== state.searchSeq) return;
      toast(t('搜索服务暂时不可用'));
      closeResults();
    } finally {
      if (seq === state.searchSeq) $('q-load').hidden = true;
    }
  }

  function highlight(text, keyword) {
    const raw = String(text || '');
    const q = String(keyword || '').trim();
    if (!q) return esc(raw);
    const idx = raw.toLowerCase().indexOf(q.toLowerCase());
    if (idx < 0) return esc(raw);
    return `${esc(raw.slice(0, idx))}<b>${esc(raw.slice(idx, idx + q.length))}</b>${esc(raw.slice(idx + q.length))}`;
  }

  function formatDist(m) {
    if (!Number.isFinite(m)) return '';
    return m >= 1000 ? `${(m / 1000).toFixed(1)} km` : `${Math.round(m)} m`;
  }

  function renderResults(items, keyword) {
    const box = $('results');
    box.innerHTML = '';
    if (!items.length) {
      box.innerHTML = `<div class="res-empty">${esc(t('没有找到相关地点'))}</div>`;
      box.hidden = false;
      return;
    }
    items.forEach((item, i) => {
      const row = document.createElement('div');
      row.className = 'res';
      row.innerHTML = `<span class="res-name">${highlight(item.title, keyword)}</span>`
        + `<span class="res-addr">${esc(item.address)}</span>`
        + (Number.isFinite(item._d) ? `<span class="res-dist">${formatDist(item._d)}</span>` : '');
      row.addEventListener('click', () => pick(i));
      row.addEventListener('mouseenter', () => { state.active = i; markActive(); });
      box.appendChild(row);
    });
    box.hidden = false;
    state.active = -1;
  }

  function markActive() {
    document.querySelectorAll('.res').forEach((el, i) => {
      el.classList.toggle('on', i === state.active);
    });
  }

  function closeResults() {
    $('results').hidden = true;
    state.active = -1;
  }

  async function pick(index) {
    const item = state.results[index];
    if (!item) return;
    closeResults();
    $('q').blur();
    setCenter(item.lat, item.lng, Math.max(state.zoom, 15));
    showPlace(item.title, item.address, item);
  }

  /* ------------------------------ 图源面板 ------------------------------ */

  function renderLayers() {
    const box = $('layers-list');
    box.innerHTML = '';
    P.list.forEach((p) => {
      const row = document.createElement('button');
      row.className = 'ly' + (p.id === state.provider.id ? ' on' : '');
      row.innerHTML = `<span class="ly-name">${esc(t(p.name))}</span>`
        + (p.overseas ? `<span class="ly-tag">${esc(t('海外'))}</span>` : '')
        + `<span class="ly-style">${esc(t(p.style === 'satellite' ? '影像' : '路网'))}</span>`
        + '<svg class="ly-check" viewBox="0 0 16 16" fill="none"><path d="m3.6 8.4 3 3 5.8-6.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      row.addEventListener('click', () => useProvider(p));
      box.appendChild(row);
    });
  }

  function setLayersOpen(open) {
    $('layers').hidden = !open;
    $('layer-btn').classList.toggle('on', open);
  }

  function updateCredit() {
    const el = $('credit');
    el.textContent = `© ${state.provider.credit}`;
    el.title = t('地图数据');
  }

  function probeProvider(p) {
    return new Promise((resolve) => {
      const z = 10;
      const c = p.crs === 'gcj02' ? P.wgsToGcj(state.center.lat, state.center.lng) : state.center;
      const pt = project(c.lat, c.lng, z);
      const img = new Image();
      let done = false;
      const finish = (ok) => {
        if (done) return;
        done = true;
        img.onload = null;
        img.onerror = null;
        resolve(ok);
      };
      const timer = setTimeout(() => finish(false), 4500);
      img.onload = () => {
        clearTimeout(timer);
        finish(img.naturalWidth > 8 && img.naturalHeight > 8);
      };
      img.onerror = () => {
        clearTimeout(timer);
        finish(false);
      };
      img.src = P.tileUrl(p, z, Math.floor(pt.x / TILE), Math.floor(pt.y / TILE));
    });
  }

  async function useProvider(p) {
    if (!p || p.id === state.provider.id) {
      setLayersOpen(false);
      return;
    }
    if (p.overseas) {
      const ok = await probeProvider(p);
      if (!ok) {
        setLayersOpen(false);
        toast(t('当前网络访问不到该图源'));
        return;
      }
    }
    state.provider = p;
    state.zoom = clamp(state.zoom, MIN_Z, p.maxZoom);
    resetTiles();
    applyTileFilter();
    renderLayers();
    updateCredit();
    commit(true);
    setLayersOpen(false);
    if (api && api.setProvider) api.setProvider(p.id);
  }

  let watchTimer = 0;
  function watchProvider() {
    if (state.provider.id === 'amap' || state.watchStarted) return;
    state.watchStarted = true;
    clearTimeout(watchTimer);
    watchTimer = setTimeout(() => {
      if (state.okTiles > 0 || state.failTiles < 3) return;
      toast(t('图源加载失败，已切回高德地图'));
      const fallback = P.byId('amap');
      state.provider = fallback;
      resetTiles();
      applyTileFilter();
      renderLayers();
      updateCredit();
      commit(true);
      if (api && api.setProvider) api.setProvider(fallback.id);
    }, 4200);
  }

  /* ------------------------------ 交互 ------------------------------ */

  let drag = null;

  function bindMap() {
    tilesEl.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false };
      try { tilesEl.setPointerCapture(e.pointerId); } catch { /* 合成事件没有真实指针 */ }
      document.body.classList.add('grabbing');
    });

    tilesEl.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 3) drag.moved = true;
      drag.x = e.clientX;
      drag.y = e.clientY;
      if (drag.moved) panBy(dx, dy);
    });

    const endDrag = (e) => {
      if (!drag) return;
      const wasMoved = drag.moved;
      const pointerId = drag.id;
      drag = null;
      document.body.classList.remove('grabbing');
      try { tilesEl.releasePointerCapture(pointerId); } catch { /* ignore */ }
      if (!wasMoved && e.type === 'pointerup') {
        const rect = tilesEl.getBoundingClientRect();
        onMapClick(e.clientX - rect.left, e.clientY - rect.top);
      }
    };

    tilesEl.addEventListener('pointerup', endDrag);
    tilesEl.addEventListener('pointercancel', endDrag);

    tilesEl.addEventListener('wheel', (e) => {
      e.preventDefault();
      const rect = tilesEl.getBoundingClientRect();
      const raw = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      const step = clamp(-raw * 0.0022, -0.55, 0.55);
      zoomAt(state.zoom + step, e.clientX - rect.left, e.clientY - rect.top);
    }, { passive: false });

    tilesEl.addEventListener('dblclick', (e) => {
      const rect = tilesEl.getBoundingClientRect();
      animateZoom(state.zoom + 1, e.clientX - rect.left, e.clientY - rect.top);
    });

    window.addEventListener('resize', () => commit(false));
  }

  async function onMapClick(ax, ay) {
    const geo = screenToGeo(ax, ay);
    showPlace('', '', geo);
    const info = await describe(geo.lat, geo.lng);
    if (!info) return;
    if ($('place').hidden) return;
    if (info.name) $('place-name').textContent = info.name;
    if (info.addr) $('place-addr').textContent = info.addr;
  }

  function bindUi() {
    $('zoom-in').addEventListener('click', () => {
      const c = centerOfView();
      animateZoom(state.zoom + 1, c.x, c.y);
    });
    $('zoom-out').addEventListener('click', () => {
      const c = centerOfView();
      animateZoom(state.zoom - 1, c.x, c.y);
    });
    $('reset').addEventListener('click', () => {
      hidePlace();
      setCenter(DEFAULT_CENTER.lat, DEFAULT_CENTER.lng, DEFAULT_ZOOM);
    });
    $('locate').addEventListener('click', locate);

    $('layer-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      setLayersOpen($('layers').hidden);
    });

    $('q').addEventListener('input', () => {
      const v = $('q').value.trim();
      $('q-clear').hidden = !v;
      clearTimeout(state.searchTimer);
      if (!v) {
        closeResults();
        state.results = [];
        state.searchSeq += 1;
        return;
      }
      state.searchTimer = setTimeout(() => suggest(v), 280);
    });

    $('q').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (state.active >= 0) pick(state.active);
        else if (state.results.length) pick(0);
        else if ($('q').value.trim()) suggest($('q').value.trim());
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if ($('results').hidden || !state.results.length) return;
        e.preventDefault();
        const delta = e.key === 'ArrowDown' ? 1 : -1;
        state.active = (state.active + delta + state.results.length) % state.results.length;
        markActive();
        const el = document.querySelectorAll('.res')[state.active];
        if (el) el.scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Escape') {
        closeResults();
        $('q').blur();
      }
    });

    $('q-clear').addEventListener('click', () => {
      $('q').value = '';
      $('q-clear').hidden = true;
      $('q').focus();
      closeResults();
    });

    $('place-close').addEventListener('click', hidePlace);
    $('place-copy').addEventListener('click', async () => {
      const text = $('place-coord').textContent;
      if (!text) return;
      const done = api ? await api.copy(text) : { ok: false };
      toast(done && done.ok ? t('坐标已复制') : t('复制失败'));
    });

    document.addEventListener('click', (e) => {
      if (!$('layers').hidden && !e.target.closest('.layers') && !e.target.closest('#layer-btn')) {
        setLayersOpen(false);
      }
      if ($('results').hidden) return;
      if (e.target.closest('.search-wrap')) return;
      closeResults();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (!$('layers').hidden) { setLayersOpen(false); return; }
      if (!$('results').hidden) { closeResults(); return; }
      if (!$('place').hidden) hidePlace();
    });

    window.addEventListener('beforeunload', () => {
      if (!api) return;
      api.setView(state.center, state.zoom);
    });
  }

  function locate() {
    if (!navigator.geolocation) {
      toast(t('无法获取当前位置'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setCenter(lat, lng, Math.max(state.zoom, 15));
        showPlace(t('我的位置'), '', { lat, lng });
      },
      () => toast(t('无法获取当前位置')),
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 }
    );
  }

  /* ------------------------------ 启动 ------------------------------ */

  function buildPin() {
    if ($('pin')) return;
    const pinEl = document.createElement('div');
    pinEl.id = 'pin';
    pinEl.className = 'pin';
    pinEl.hidden = true;
    pinEl.innerHTML = `<svg viewBox="0 0 30 40" width="30" height="40" aria-hidden="true">
      <path d="M15 38.4c0 0 11.6-12.6 11.6-21.4A11.6 11.6 0 1 0 3.4 17C3.4 25.8 15 38.4 15 38.4Z" fill="currentColor" stroke="#fff" stroke-width="2"/>
      <circle cx="15" cy="16.6" r="4.1" fill="#fff"/>
    </svg>`;
    pinsEl.appendChild(pinEl);
  }

  async function start() {
    let cfg = {};
    if (api) {
      try { cfg = (await api.config()) || {}; } catch { cfg = {}; }
    }
    state.cfg = cfg;

    state.provider = P.byId(cfg.provider || 'amap');
    const center = cfg.center && Number.isFinite(cfg.center.lat) ? cfg.center : DEFAULT_CENTER;
    state.center = { lat: center.lat, lng: center.lng };
    state.zoom = clamp(Number(cfg.zoom) || DEFAULT_ZOOM, MIN_Z, state.provider.maxZoom);

    applyTheme(cfg.theme, cfg.accent);
    applyLang(cfg.lang);
    buildPin();
    bindMap();
    bindUi();
    renderLayers();

    showLoading(true);
    commit(false);
    setTimeout(() => showLoading(false), 6000);
  }

  document.addEventListener('DOMContentLoaded', start);
})();
