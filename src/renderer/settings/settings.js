'use strict';

/**
 * Aurora · 完整设置页逻辑
 * 通过 prefs-preload 暴露的 window.auroraPrefs 读写设置；
 * 与主窗口通过 settings:changed 广播保持双向实时同步。
 */
(() => {
  const prefs = window.auroraPrefs;
  const LOCALES = window.AURORA_LOCALES || { meta: [], dict: {} };
  const initial = (prefs && prefs.initial) || { settings: {}, info: {} };
  const EMPTY_SYNC = {
    bookmarks: true, history: true, settings: true, tabs: true, auto: true,
    lastSync: 0, counts: { bookmarks: 0, history: 0, settings: 0, tabs: 0, total: 0 }, rev: 0
  };
  const normSync = (v) => {
    const raw = v && typeof v === 'object' ? v : {};
    const c = raw.counts && typeof raw.counts === 'object' ? raw.counts : {};
    return {
      bookmarks: raw.bookmarks !== false,
      history: raw.history !== false,
      settings: raw.settings !== false,
      tabs: raw.tabs !== false,
      auto: raw.auto !== false,
      lastSync: Number(raw.lastSync) || 0,
      counts: {
        bookmarks: Number(c.bookmarks) || 0,
        history: Number(c.history) || 0,
        settings: Number(c.settings) || 0,
        tabs: Number(c.tabs) || 0,
        total: Number(c.total) || 0
      },
      rev: Number(raw.rev) || 0
    };
  };
  const state = {
    settings: { ...(initial.settings || {}) },
    account: initial.account && initial.account.email ? { ...initial.account } : null,
    sync: normSync(initial.sync),
    info: { ...(initial.info || {}) }
  };

  const MS_LOGO = '<svg class="ms-mark" viewBox="0 0 21 21"><rect x="0" y="0" width="10" height="10" fill="#f25022"/><rect x="11" y="0" width="10" height="10" fill="#7fba00"/><rect x="0" y="11" width="10" height="10" fill="#00a4ef"/><rect x="11" y="11" width="10" height="10" fill="#ffb900"/></svg>';

  const $ = (id) => document.getElementById(id);

  /* DawnUI 组件登记表（在 initDawnUI 里填充） */
  const segHandlers = {};
  const dawnSegs = new Map();   // 分段控件 id -> DawnUI.segmented 根节点
  const dawnKnobs = new Map();  // 原生 checkbox id -> { input, knob, rowLabel }
  let dawnChips = null;         // 清除浏览数据多选：{ root, items, inputs }
  let syncTide = null;          // 立即同步的潮汐进度
  let permissions = [];         // 站点权限列表（1.42.0）
  const PERM_LABELS = {
    camera: '摄像头',
    microphone: '麦克风',
    geolocation: '位置',
    notifications: '通知',
    clipboard: '剪贴板',
    fullscreen: '全屏',
    pointerLock: '锁定指针'
  };
  const PERM_ORDER = ['camera', 'microphone', 'geolocation', 'notifications', 'clipboard', 'fullscreen', 'pointerLock'];

  const ACCENTS = [
    { id: 'aurora', label: '极光蓝', hex: '#0060df', dark: '#0a84ff' },
    { id: 'indigo', label: '靛青', hex: '#4338ca', dark: '#8b8bff' },
    { id: 'violet', label: '紫罗兰', hex: '#7c3aed', dark: '#b18cff' },
    { id: 'rose', label: '玫红', hex: '#be123c', dark: '#ff7a9c' },
    { id: 'amber', label: '琥珀橙', hex: '#b45309', dark: '#f2a33c' },
    { id: 'forest', label: '森林绿', hex: '#15803d', dark: '#4ec97f' },
    { id: 'teal', label: '青蓝', hex: '#0e7490', dark: '#3fc0d8' },
    { id: 'graphite', label: '石墨灰', hex: '#4b5563', dark: '#9aa3b2' }
  ];

  const NT_COLORS = ['#dfe7f7', '#e3e0f7', '#f7e0e8', '#f7ecd9', '#dff0e4', '#d9eef5', '#ececf1', '#2b2a33'];

  const WX_MODELS = [
    { id: 'best_match', name: '自动（综合）', rec: false },
    { id: 'ecmwf_ifs025', name: 'ECMWF', rec: true },
    { id: 'cma_grapes_global', name: 'CMA', rec: false },
    { id: 'icon_seamless', name: 'ICON', rec: false },
    { id: 'jma_seamless', name: 'JMA', rec: false },
    { id: 'gfs_seamless', name: 'GFS', rec: false }
  ];

  /* ------------------------------ 多语言 ------------------------------ */

  function localeOf(code) {
    const m = LOCALES.meta.find((x) => x.code === code);
    return m ? m.locale : 'zh-CN';
  }

  function t(str, vars) {
    const table = LOCALES.dict[state.settings.language];
    let out = (table && table[str]) || str;
    if (vars) out = out.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m));
    return out;
  }

  /* ------------------------------ 颜色工具 ------------------------------ */

  function hexToRgb(hex) {
    const h = String(hex).replace('#', '');
    const n = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
    return {
      r: parseInt(n.slice(0, 2), 16) || 0,
      g: parseInt(n.slice(2, 4), 16) || 0,
      b: parseInt(n.slice(4, 6), 16) || 0
    };
  }

  function rgbHex(r, g, b) {
    const f = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
    return `#${f(r)}${f(g)}${f(b)}`;
  }

  function shade(hex, amount) {
    const { r, g, b } = hexToRgb(hex);
    const target = amount > 0 ? 255 : 0;
    const k = Math.abs(amount);
    return rgbHex(r + (target - r) * k, g + (target - g) * k, b + (target - b) * k);
  }

  function alphaHex(hex, a) {
    const { r, g, b } = hexToRgb(hex);
    return `rgba(${r}, ${g}, ${b}, ${a})`;
  }

  function resolveAccent() {
    const v = state.settings.accent || 'aurora';
    const preset = ACCENTS.find((a) => a.id === v);
    if (preset) return preset;
    if (/^#[0-9a-fA-F]{6}$/.test(v)) {
      return { id: v.toUpperCase(), hex: v, dark: shade(v, 0.22), custom: true };
    }
    return ACCENTS[0];
  }

  /* ------------------------------ 主题 ------------------------------ */

  function applyTheme() {
    const setting = state.settings.theme || 'system';
    const dark = setting === 'system'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : setting === 'dark';
    const root = document.documentElement;
    const next = dark ? 'dark' : 'light';
    const changed = !!root.dataset.theme && root.dataset.theme !== next;
    root.dataset.theme = next;
    if (changed) {
      root.classList.add('theme-anim');
      clearTimeout(applyTheme.timer);
      applyTheme.timer = setTimeout(() => root.classList.remove('theme-anim'), 300);
    }
    const a = resolveAccent();
    const hex = dark ? a.dark : a.hex;
    root.style.setProperty('--accent', hex);
    root.style.setProperty('--accent-hover', dark ? shade(hex, 0.2) : shade(hex, -0.13));
    root.style.setProperty('--accent-soft', alphaHex(hex, dark ? 0.16 : 0.1));
    root.style.setProperty('--ring', alphaHex(hex, dark ? 0.5 : 0.38));
  }

  /* ------------------------------ 动态选项 ------------------------------ */

  function buildLangSelect() {
    const sel = $('p-lang');
    if (!sel) return;
    sel.innerHTML = LOCALES.meta
      .map((m) => `<option value="${m.code}">${String(m.label).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))}</option>`)
      .join('');
    sel.value = state.settings.language || 'zh-CN';
  }

  function wxModelOf() {
    const id = state.settings.weatherModel;
    return WX_MODELS.some((m) => m.id === id) ? id : 'best_match';
  }

  function buildWxModels() {
    const sel = $('p-wx-model');
    if (!sel) return;
    sel.innerHTML = WX_MODELS.map((m) => {
      const name = t(m.name);
      const rec = m.rec ? ` · ${t('推荐')}` : '';
      return `<option value="${m.id}">${name}${rec}</option>`;
    }).join('');
    sel.value = wxModelOf();
  }

  function applyI18n() {
    const code = state.settings.language || 'zh-CN';
    document.documentElement.lang = localeOf(code);
    document.title = `Aurora · ${t('设置')}`;

    document.querySelectorAll('[data-t]').forEach((el) => {
      el.textContent = t(el.dataset.t);
    });
    document.querySelectorAll('[data-tp]').forEach((el) => {
      el.placeholder = t(el.dataset.tp);
    });
    document.querySelectorAll('[data-tt]').forEach((el) => {
      const v = t(el.dataset.tt);
      el.title = v;
      el.setAttribute('aria-label', v);
    });

    buildLangSelect();
    buildWxModels();
    renderLegal();
    syncUI();
    refreshDawnChipLabels();
    refreshDawnSegs();
  }

  /* ------------------------------ 色板渲染 ------------------------------ */

  function renderAccents() {
    const host = $('p-accent');
    if (!host) return;
    const cur = resolveAccent();
    host.innerHTML = '';

    ACCENTS.forEach((a) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'swatch' + (cur.id === a.id ? ' active' : '');
      b.style.background = a.hex;
      b.title = a.label || a.id;
      b.setAttribute('aria-label', a.id);
      b.addEventListener('click', () => set({ accent: a.id }));
      host.appendChild(b);
    });

    const custom = document.createElement('label');
    custom.className = 'swatch swatch-custom' + (cur.custom ? ' active' : '');
    custom.title = t('自定义颜色');
    const input = document.createElement('input');
    input.type = 'color';
    input.value = cur.custom ? cur.hex : (cur.hex || '#0060df');
    input.addEventListener('input', (e) => {
      state.settings.accent = e.target.value.toUpperCase();
      applyTheme();
    });
    input.addEventListener('change', (e) => set({ accent: e.target.value.toUpperCase() }));
    custom.appendChild(input);
    host.appendChild(custom);
  }

  function renderNtColors() {
    const host = $('p-nt-color');
    if (!host) return;
    const cur = (state.settings.newTabBgColor || NT_COLORS[0]).toUpperCase();
    host.innerHTML = '';

    NT_COLORS.forEach((c) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'swatch' + (cur === c.toUpperCase() ? ' active' : '');
      b.style.background = c;
      b.setAttribute('aria-label', c);
      b.addEventListener('click', () => set({ newTabBgColor: c }));
      host.appendChild(b);
    });

    const custom = document.createElement('label');
    custom.className = 'swatch swatch-custom' + (NT_COLORS.includes(cur) ? '' : ' active');
    custom.title = t('自定义颜色');
    const input = document.createElement('input');
    input.type = 'color';
    input.value = /^#[0-9a-fA-F]{6}$/.test(cur) ? cur : NT_COLORS[0];
    input.addEventListener('input', (e) => {
      state.settings.newTabBgColor = e.target.value.toUpperCase();
    });
    input.addEventListener('change', (e) => set({ newTabBgColor: e.target.value.toUpperCase() }));
    custom.appendChild(input);
    host.appendChild(custom);
  }

  /* ------------------------------ DawnUI 组件接管 ------------------------------ */

  // 把设置页原有的原生控件升级为 DawnUI 组件（分段控制器 / 翻面开关 / 标签多选 / 潮汐进度 / 角标 / 橡皮搜索）。
  // 原生控件保留在隐藏节点里，逻辑与无障碍状态仍从它们读取；外观与交互交给 DawnUI。
  function initDawnUI() {
    const D = window.DawnUI;
    if (!D) return;

    // 分段控件：DawnUI 胶囊滑动指示块（Gooey Tab Bar 的拉伸动画）
    document.querySelectorAll('.seg').forEach((old) => {
      if (!old.id || !old.querySelector('button[data-value]')) return;
      const id = old.id;
      const items = [...old.querySelectorAll('button[data-value]')].map((b) => ({
        key: b.dataset.value,
        label: (b.textContent || '').trim(),
        tKey: b.dataset.t || ''
      }));
      const root = D.segmented({
        items,
        value: items[0] ? items[0].key : '',
        onChange: (key) => { if (typeof segHandlers[id] === 'function') segHandlers[id](key); }
      });
      root.id = id;
      root.dataset.dawn = 'seg';
      root.querySelectorAll('.dwn-seg-btn').forEach((b, i) => {
        if (!items[i]) return;
        b.dataset.value = items[i].key;
        if (items[i].tKey) b.dataset.t = items[i].tKey;
      });
      old.removeAttribute('id');
      old.hidden = true;
      old.after(root);
      dawnSegs.set(id, root);
    });

    // 开关：DawnUI 翻面开关（旋钮 3D 翻面 + 弹性位移）
    document.querySelectorAll('label.switch').forEach((label) => {
      const input = label.querySelector('input[type="checkbox"]');
      if (!input || !input.id) return;
      const knob = D.knob({
        on: input.checked,
        disabled: input.disabled,
        onChange: (state) => {
          if (input.disabled) { knob.setOn(input.checked, false); return; }
          input.checked = state;
          input.dispatchEvent(new Event('change', { bubbles: true }));
        }
      });
      knob.dataset.dawn = 'knob';
      knob.dataset.for = input.id;
      const row = label.closest('.row');
      const rowLabel = row ? row.querySelector('.row-label') : null;
      knob.setAttribute('aria-label', rowLabel ? rowLabel.textContent.trim() : input.id);
      label.hidden = true;
      label.after(knob);
      dawnKnobs.set(input.id, { input, knob, rowLabel });
    });

    // 清除浏览数据：DawnUI 标签多选（Chip Select）
    const checks = document.querySelector('.checks');
    if (checks) {
      const inputs = [...checks.querySelectorAll('input[type="checkbox"]')];
      const items = inputs.map((inp) => {
        const txt = inp.nextElementSibling;
        return { key: inp.id, label: txt ? txt.textContent.trim() : inp.id, tKey: txt && txt.dataset.t ? txt.dataset.t : '' };
      });
      const root = D.chips({
        items,
        value: inputs.filter((x) => x.checked).map((x) => x.id),
        multi: true,
        onChange: (keys) => {
          inputs.forEach((inp) => { inp.checked = keys.includes(inp.id); });
        }
      });
      root.classList.add('checks-dawn');
      checks.hidden = true;
      checks.after(root);
      dawnChips = { root, items, inputs };
    }

    // 同步：DawnUI 潮汐进度
    const status = $('sync-status');
    if (status && !syncTide) {
      syncTide = D.tide();
      status.after(syncTide);
    }
  }

  // 原生 checkbox 状态 → DawnUI 控件（syncUI / 账户状态变化后调用）
  function syncDawnControls() {
    dawnKnobs.forEach(({ input, knob, rowLabel }) => {
      knob.setOn(!!input.checked, false);
      knob.disabled = !!input.disabled;
      if (rowLabel) {
        const txt = rowLabel.textContent.trim();
        if (txt && knob.getAttribute('aria-label') !== txt) knob.setAttribute('aria-label', txt);
      }
    });
    if (dawnChips) {
      dawnChips.root.setValue(dawnChips.inputs.filter((x) => x.checked).map((x) => x.id));
    }
  }

  function syncOneDawnKnob(input) {
    if (!input || !input.id) return;
    const rec = dawnKnobs.get(input.id);
    if (!rec) return;
    rec.knob.setOn(!!input.checked, false);
    rec.knob.disabled = !!input.disabled;
  }

  // 暴露给扩展设置卡片（settings-145.js 等）：批量 setCk 后统一刷新 DawnUI 旋钮外观
  window.__auroraSyncDawnControls = syncDawnControls;

  function refreshDawnSegs() {
    dawnSegs.forEach((root) => { if (typeof root.refresh === 'function') root.refresh(); });
  }

  function refreshDawnChipLabels() {
    if (!dawnChips) return;
    const { root, items } = dawnChips;
    items.forEach((it, i) => {
      const el = root.children[i];
      if (!el) return;
      const text = t(it.tKey || it.label);
      [...el.childNodes].forEach((n) => { if (n.nodeType === 3) n.nodeValue = text; });
    });
  }

  /* ------------------------------ 界面同步 ------------------------------ */

  function markSeg(id, value) {
    const dawn = dawnSegs.get(id);
    if (dawn && typeof dawn.setValue === 'function') {
      const v = String(value);
      if (dawn.getValue() !== v) dawn.setValue(v);
      return;
    }
    const host = $(id);
    if (!host) return;
    host.querySelectorAll('button[data-value]').forEach((b) => {
      b.classList.toggle('active', b.dataset.value === String(value));
    });
    placeSegGlider(host);
  }

  /* 分段控件的滑动指示块：把当前激活按钮的位置/宽度写给 .seg::before */
  function placeSegGlider(host) {
    if (!host) return;
    if (!host.classList.contains('has-glide')) host.classList.add('has-glide');
    const active = host.querySelector('button[data-value].active');
    if (!active) {
      host.style.setProperty('--sg-o', '0');
      return;
    }
    host.style.setProperty('--sg-x', active.offsetLeft + 'px');
    host.style.setProperty('--sg-w', active.offsetWidth + 'px');
    host.style.setProperty('--sg-o', '1');
  }

  function placeAllSegGliders() {
    document.querySelectorAll('.seg').forEach(placeSegGlider);
  }

  function fileBase(p) {
    const s = String(p || '');
    const parts = s.split(/[\\/]/);
    return parts[parts.length - 1] || s;
  }

  function syncUI() {
    const s = state.settings;

    markSeg('p-theme', s.theme || 'system');
    renderAccents();
    const dz = Number(s.defaultZoom);
    markSeg('p-default-zoom', dz >= 0.5 && dz <= 2.2 ? String(Math.round(dz * 100) / 100) : '1');

    if ($('p-startup')) $('p-startup').value = s.restoreSession === false ? 'new' : 'restore';
    if ($('p-launch')) $('p-launch').checked = !!s.launchAtLogin;
    if ($('p-tray')) $('p-tray').checked = !!s.closeToTray;
    if ($('p-autosleep')) $('p-autosleep').checked = s.autoSleep !== false;
    if ($('p-autosleep-min')) {
      const mins = Math.max(5, Math.min(240, Number(s.autoSleepMinutes) || 30));
      const val = String(mins);
      const sel = $('p-autosleep-min');
      if (![...sel.options].some((o) => o.value === val)) {
        const o = document.createElement('option');
        o.value = val;
        o.textContent = `${mins} 分钟`;
        sel.appendChild(o);
      }
      sel.value = val;
      sel.disabled = s.autoSleep === false;
    }
    if ($('p-sidebar')) $('p-sidebar').checked = !!s.sidebar;
    if ($('p-bookmarkbar')) $('p-bookmarkbar').checked = !!s.bookmarkBar;
    if ($('p-ask-download')) $('p-ask-download').checked = !!s.askDownloadPath;
    if ($('p-lang')) $('p-lang').value = s.language || 'zh-CN';

    const ntType = s.newTabBgType || 'default';
    markSeg('p-nt-type', ntType);
    if ($('row-nt-color')) $('row-nt-color').hidden = ntType !== 'color';
    if ($('row-nt-image')) $('row-nt-image').hidden = ntType !== 'image';
    renderNtColors();
    if ($('p-nt-clear')) $('p-nt-clear').disabled = !s.newTabBgImage;
    if ($('p-nt-imgname')) $('p-nt-imgname').textContent = s.newTabBgImage ? fileBase(s.newTabBgImage) : t('未选择图片');
    if ($('p-nt-quick')) $('p-nt-quick').checked = s.newTabShowQuick !== false;
    if ($('p-nt-recent')) $('p-nt-recent').checked = s.newTabShowRecent !== false;
    if ($('p-nt-greet')) $('p-nt-greet').checked = s.newTabShowGreet !== false;

    if ($('p-search')) $('p-search').value = s.searchEngine || 'bing';
    const homeSel = $('p-home');
    if (homeSel) {
      const homeVal = s.homepage || 'aurora://newtab';
      if (![...homeSel.options].some((o) => o.value === homeVal)) {
        const o = document.createElement('option');
        o.value = homeVal;
        o.textContent = homeVal;
        homeSel.appendChild(o);
      }
      homeSel.value = homeVal;
    }

    if ($('p-weather')) $('p-weather').checked = s.weather !== false;
    markSeg('p-wx-unit', s.weatherUnit === 'f' ? 'f' : 'c');
    if ($('p-wx-model')) $('p-wx-model').value = wxModelOf();

    if ($('p-calendar')) $('p-calendar').checked = s.calendar !== false;
    markSeg('p-cal-week', Number(s.calendarWeekStart) === 0 ? '0' : '1');
    markSeg('p-cal-view', s.calendarView === 'week' ? 'week' : 'month');

    if ($('p-map-provider')) $('p-map-provider').value = s.mapProvider || 'amap';

    if ($('p-dnt')) $('p-dnt').checked = !!s.doNotTrack;
    if ($('p-dns')) $('p-dns').value = ['automatic', 'cloudflare', 'alidns', 'dnspod', 'google', 'quad9', 'custom'].includes(s.secureDns) ? s.secureDns : 'off';

    syncAccountUI();
    syncLegalUI();
    renderPermissionList(permissions);

    const info = state.info || {};
    if ($('p-version')) $('p-version').textContent = `${t('版本')} ${info.appVersion || '—'}`;
    if ($('p-engine')) {
      const parts = [t('内核'), `Chromium ${info.chrome || '—'}`];
      if (info.electron) parts.push(`Electron ${info.electron}`);
      if (info.node) parts.push(`Node ${info.node}`);
      $('p-engine').textContent = parts.join(' · ');
    }
    if ($('p-path')) $('p-path').textContent = `${t('数据位置')}  ${info.dataPath || '—'}`;
    if ($('side-ver')) $('side-ver').textContent = `Aurora ${info.appVersion || ''}`.trim();

    syncDawnControls();
    applySearch();
  }

  /* ------------------------------ 站点权限 / 系统集成 ------------------------------ */

  async function refreshSystemStatus() {
    if (!prefs || !prefs.system || !prefs.system.status) return null;
    let st = null;
    try { st = await prefs.system.status(); } catch { st = null; }
    if (!st) return null;
    const status = $('p-default-status');
    const btn = $('p-default-browser');
    if (status) status.textContent = st.isDefaultBrowser ? t('Aurora 已是系统默认浏览器') : t('将 Aurora 设为系统默认的网页浏览器');
    if (btn) {
      btn.textContent = st.isDefaultBrowser ? t('已是默认浏览器') : t('设为默认浏览器');
      btn.disabled = !!st.isDefaultBrowser;
    }
    return st;
  }

  function renderPermissionList(rows) {
    permissions = Array.isArray(rows) ? rows : [];
    const host = $('perm-list');
    if (!host) return;
    host.innerHTML = '';
    if (!permissions.length) {
      host.innerHTML = `<div class="perm-empty">${t('还没有站点保存过权限。当网站请求摄像头、麦克风、位置、通知等权限时，会先弹出授权卡片询问你。')}</div>`;
      return;
    }
    permissions.forEach((row) => {
      const hostName = row.host || '';
      const rules = row.rules && typeof row.rules === 'object' ? row.rules : {};
      const keys = Object.keys(rules).filter((k) => PERM_LABELS[k]).sort((a, b) => PERM_ORDER.indexOf(a) - PERM_ORDER.indexOf(b));
      if (!keys.length) return;
      const site = document.createElement('div');
      site.className = 'perm-site';
      site.dataset.host = hostName;

      const head = document.createElement('div');
      head.className = 'perm-site-head';
      const hostEl = document.createElement('span');
      hostEl.className = 'perm-host';
      hostEl.textContent = hostName;
      const clearBtn = document.createElement('button');
      clearBtn.type = 'button';
      clearBtn.className = 'perm-clear-host';
      clearBtn.textContent = t('清除此站点');
      clearBtn.addEventListener('click', async () => {
        if (!prefs || !prefs.permissions) return;
        let res = null;
        try { res = await prefs.permissions.clearHost({ host: hostName }); } catch { res = null; }
        if (res && res.rows) renderPermissionList(res.rows);
        toast(t('已清除该站点权限'));
      });
      head.appendChild(hostEl);
      head.appendChild(clearBtn);
      site.appendChild(head);

      const rulesEl = document.createElement('div');
      rulesEl.className = 'perm-rules';
      keys.forEach((key) => {
        const line = document.createElement('div');
        line.className = 'perm-rule-row';
        const label = document.createElement('span');
        label.className = 'perm-rule-label';
        label.textContent = t(PERM_LABELS[key] || key);
        const pills = document.createElement('div');
        pills.className = 'perm-pills';
        const cur = rules[key] === 'allow' || rules[key] === 'deny' ? rules[key] : '';
        [['allow', t('允许')], ['', t('询问')], ['deny', t('阻止')]].forEach(([val, text]) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'perm-pill' + (cur === val ? ' active' : '');
          b.dataset.value = val || 'ask';
          b.textContent = text;
          b.addEventListener('click', async () => {
            if (!prefs || !prefs.permissions) return;
            let res = null;
            try { res = await prefs.permissions.set({ host: hostName, key, value: val }); } catch { res = null; }
            if (res && res.ok) {
              renderPermissionList(res.rows);
              toast(t('站点权限已更新'));
            }
          });
          pills.appendChild(b);
        });
        line.appendChild(label);
        line.appendChild(pills);
        rulesEl.appendChild(line);
      });
      site.appendChild(rulesEl);
      host.appendChild(site);
    });
  }

  async function refreshPermissions() {
    if (!prefs || !prefs.permissions) return;
    let rows = [];
    try { rows = await prefs.permissions.list(); } catch { rows = []; }
    renderPermissionList(rows);
  }

  /* ------------------------------ 保存设置 ------------------------------ */

  async function set(patch) {
    if (!prefs) return false;
    const langChanged = patch.language !== undefined && patch.language !== state.settings.language;
    try {
      const next = await prefs.set(patch);
      if (next && typeof next === 'object') state.settings = { ...next };
    } catch {
      toast(t('设置保存失败'));
      return false;
    }
    applyTheme();
    if (langChanged) applyI18n();
    else syncUI();
    return true;
  }

  /* ------------------------------ 账户与同步 ------------------------------ */

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function fmtTime(ts) {
    const d = new Date(Number(ts) || Date.now());
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  }

  function applyAccountPayload(payload) {
    if (!payload || typeof payload !== 'object') return;
    if ('account' in payload) state.account = payload.account && payload.account.email ? { ...payload.account } : null;
    if ('sync' in payload) state.sync = normSync(payload.sync);
    syncAccountUI();
  }

  /* 头像：有自定义头像（data:image/...）时优先显示它，否则登录后显示首字母、未登录显示微软标志 */
  function renderAvatar(bound, label) {
    const avatar = $('acct-avatar');
    if (!avatar) return;
    const edit = avatar.querySelector('.avatar-edit');
    [...avatar.children].forEach((n) => { if (n !== edit) n.remove(); });
    const raw = typeof state.settings.avatarImage === 'string' ? state.settings.avatarImage : '';
    const custom = /^data:image\/[a-z0-9.+-]+;base64,/i.test(raw) ? raw : '';
    avatar.classList.toggle('has-img', !!custom);
    let node;
    if (custom) {
      node = document.createElement('img');
      node.className = 'acct-avatar-img';
      node.alt = '';
      node.draggable = false;
      node.src = custom;
    } else if (bound) {
      node = document.createElement('span');
      node.className = 'acct-initial';
      node.textContent = String(label || '?').trim().slice(0, 2).toUpperCase();
    } else {
      const wrap = document.createElement('span');
      wrap.className = 'acct-ms';
      wrap.innerHTML = MS_LOGO;
      node = wrap;
    }
    avatar.insertBefore(node, edit || null);
    if (edit && edit.parentNode !== avatar) avatar.appendChild(edit);
    if ($('acct-avatar-clear')) $('acct-avatar-clear').hidden = !custom;
  }

  function syncAccountUI() {
    const acc = state.account;
    const bound = !!(acc && acc.email);
    const box = $('acct-box');
    if (!box) return;

    box.classList.toggle('bound', bound);
    const avatar = $('acct-avatar');
    const name = $('acct-name');
    const mail = $('acct-mail');
    const meta = $('acct-meta');
    const bindBtn = $('acct-bind');
    const switchBtn = $('acct-switch');
    const unbindBtn = $('acct-unbind');

    if (bound) {
      const label = String(acc.name || acc.email.split('@')[0] || '?').trim();
      renderAvatar(true, label);
      name.textContent = label;
      mail.textContent = acc.email;
      meta.hidden = false;
      meta.textContent = `${t('已绑定')} · ${fmtTime(acc.boundAt)}`;
      bindBtn.hidden = true;
      switchBtn.hidden = false;
      unbindBtn.hidden = false;
    } else {
      renderAvatar(false, '');
      name.textContent = t('绑定 Microsoft 账户');
      mail.textContent = t('登录后可在本机同步书签、历史记录、设置与标签页');
      meta.hidden = true;
      bindBtn.hidden = false;
      switchBtn.hidden = true;
      unbindBtn.hidden = true;
    }
    void avatar;

    const card = $('sync-card');
    if (card) card.classList.toggle('locked', !bound);
    ['bookmarks', 'history', 'settings', 'tabs', 'auto'].forEach((k) => {
      const el = $('p-sync-' + k);
      if (!el) return;
      el.checked = state.sync[k] !== false;
      el.disabled = !bound;
    });
    if ($('p-sync-now')) $('p-sync-now').disabled = !bound;
    if ($('sync-status')) {
      const sy = state.sync;
      if (!bound) $('sync-status').textContent = t('绑定 Microsoft 账户后可同步');
      else if (!sy.lastSync) $('sync-status').textContent = t('尚未同步');
      else $('sync-status').textContent = t('上次同步：{t} · 共 {n} 项', { t: fmtTime(sy.lastSync), n: sy.counts.total || 0 });
    }
    syncDawnControls();
  }

  /* ------------------------------ 协议与规范 ------------------------------ */

  const LEGAL = window.AURORA_LEGAL || { updated: '', forLang: () => [] };
  const escHtml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const LEGAL_ICONS = {
    rights: '<circle cx="8" cy="5.3" r="2.5" stroke="currentColor" stroke-width="1.3"/><path d="M3.2 13.2c.5-2.3 2.4-3.7 4.8-3.7s4.3 1.4 4.8 3.7" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/><path d="m10.6 4.9.9.9 1.7-1.9" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>',
    norms: '<rect x="3.3" y="2.8" width="9.4" height="10.6" rx="1.5" stroke="currentColor" stroke-width="1.3"/><path d="m5.7 8.1 1.5 1.5 3.1-3.1" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>',
    law: '<path d="M8 2.6v10.6M4.2 13.2h7.6M2.9 5.2h10.2" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/><path d="M2.9 5.2 1.6 8.5h2.6L2.9 5.2ZM13.1 5.2l-1.3 3.3h2.6l-1.3-3.3Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>',
    principles: '<circle cx="8" cy="8" r="5.5" stroke="currentColor" stroke-width="1.3"/><path d="m10.4 5.6-1.4 3.4-3.4 1.4 1.4-3.4 3.4-1.4Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>'
  };

  function renderLegal() {
    const host = $('legal-docs');
    if (!host) return;
    const lang = state.settings.language || 'zh-CN';
    const docs = typeof LEGAL.forLang === 'function' ? LEGAL.forLang(lang) : [];
    host.innerHTML = docs.map((d, i) => {
      const items = (d.items || []).map(([h, p], n) => `
            <li class="legal-item">
              <span class="legal-num">${i + 1}.${n + 1}</span>
              <div class="legal-item-body">
                <span class="legal-item-head">${escHtml(h)}</span>
                <p class="legal-item-text">${escHtml(p)}</p>
              </div>
            </li>`).join('');
      const mark = d.mark || String(i + 1).padStart(2, '0');
      const icon = LEGAL_ICONS[d.id] || '';
      const iconHtml = icon
        ? `<span class="legal-icon" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none">${icon}</svg></span>`
        : '';
      return `
        <div class="card legal-card" data-doc="${escHtml(d.id)}">
          <div class="row row-col legal-row" data-search="${escHtml(d.title)} ${escHtml(d.tagline)} 协议 条款 规范">
            <div class="legal-head-row">
              ${iconHtml}
              <div class="legal-head-text">
                <span class="row-label legal-title">${escHtml(d.title)}</span>
                <span class="row-hint legal-tagline">${escHtml(d.tagline)}</span>
              </div>
              <span class="legal-mark" aria-hidden="true">${escHtml(mark)}</span>
            </div>
            <ul class="legal-list">${items}
            </ul>
          </div>
        </div>`;
    }).join('');
  }

  function syncLegalUI() {
    const ts = Number(state.settings.legalAcceptedAt) || 0;
    const accepted = ts > 0;
    const badge = $('legal-badge');
    if (badge) {
      badge.textContent = accepted ? t('已确认') : t('未确认');
      badge.classList.toggle('ok', accepted);
    }
    if ($('p-legal-accept')) $('p-legal-accept').hidden = accepted;
    if ($('p-legal-revoke')) $('p-legal-revoke').hidden = !accepted;
    if ($('legal-accept-hint')) {
      $('legal-accept-hint').textContent = accepted
        ? t('已于 {t} 在本机记录你的确认，可随时撤回', { t: fmtTime(ts) })
        : t('确认后会在本机记录时间，可随时撤回');
    }
    const info = state.info || {};
    if ($('legal-updated')) {
      $('legal-updated').textContent = t('最后更新：{d} · 适用于 Aurora {v} 及后续版本', { d: LEGAL.updated || '—', v: info.appVersion || '—' });
    }
  }

  async function acceptLegal() {
    const ok = await set({ legalAcceptedAt: Date.now() });
    if (ok) toast(t('已记录你的确认'));
    return ok ? { ok: true, acceptedAt: Number(state.settings.legalAcceptedAt) || 0 } : { ok: false };
  }

  async function revokeLegal() {
    const ok = await set({ legalAcceptedAt: 0 });
    if (ok) toast(t('已撤回确认'));
    return ok ? { ok: true, acceptedAt: 0 } : { ok: false };
  }

  /* ------------------------------ 用户头像 ------------------------------ */

  async function pickAvatarImage(opts) {
    if (!prefs || !prefs.pickAvatar) return null;
    let res = null;
    try { res = await prefs.pickAvatar(opts || {}); } catch { res = null; }
    if (!res || res.canceled) return res;
    if (!res.ok || !res.dataUrl) {
      toast(t('头像图片无法读取，请换一张试试'));
      return res;
    }
    const saved = await set({ avatarImage: res.dataUrl });
    if (saved) toast(t('头像已更新'));
    return res;
  }

  // 拖入的图片在渲染层直接裁成正方形并缩到 256×256，转成 PNG Data URL（CSP 只放行 img-src data:）
  function avatarFromFile(file) {
    return new Promise((resolve) => {
      if (!file || !/^image\//i.test(file.type || '')) { resolve(null); return; }
      const fr = new FileReader();
      fr.onerror = () => resolve(null);
      fr.onload = () => {
        const img = new Image();
        img.onerror = () => resolve(null);
        img.onload = () => {
          try {
            const w = img.naturalWidth || 0;
            const h = img.naturalHeight || 0;
            const side = Math.min(w, h);
            if (!side) { resolve(null); return; }
            const size = 256;
            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(img, (w - side) / 2, (h - side) / 2, side, side, 0, 0, size, size);
            resolve(canvas.toDataURL('image/png'));
          } catch { resolve(null); }
        };
        img.src = String(fr.result || '');
      };
      fr.readAsDataURL(file);
    });
  }

  async function applyAvatarFile(file) {
    const dataUrl = await avatarFromFile(file);
    if (!dataUrl) { toast(t('头像图片无法读取，请换一张试试')); return; }
    const saved = await set({ avatarImage: dataUrl });
    if (saved) toast(t('头像已更新'));
  }

  async function clearAvatarImage() {
    if (!state.settings.avatarImage) return;
    const saved = await set({ avatarImage: '' });
    if (saved) toast(t('已恢复默认头像'));
  }

  let signingIn = false;

  /** 打开 Microsoft 官方登录窗口完成真实登录，登录成功后再绑定账户 */
  async function startSignIn(opts = {}) {
    if (signingIn || !prefs) return null;
    signingIn = true;
    const bindBtn = $('acct-bind');
    const switchBtn = $('acct-switch');
    const bindLabel = bindBtn ? bindBtn.querySelector('span') : null;
    if (bindBtn) bindBtn.disabled = true;
    if (switchBtn) switchBtn.disabled = true;
    if (bindLabel) bindLabel.textContent = t('等待 Microsoft 登录…');
    let res = null;
    try { res = await prefs.account.signIn(opts || {}); } catch { res = null; }
    signingIn = false;
    if (bindBtn) bindBtn.disabled = false;
    if (switchBtn) switchBtn.disabled = false;
    if (bindLabel) bindLabel.textContent = t('登录并绑定');
    if (res && res.ok) {
      applyAccountPayload(res);
      toast(t('已绑定 Microsoft 账户'));
    } else if (res && !res.canceled) {
      toast(t('绑定失败，请稍后再试'));
    }
    return res;
  }

  async function syncNow() {
    if (!prefs || !state.account) return null;
    const btn = $('p-sync-now');
    const label = btn.textContent;
    btn.disabled = true;
    btn.textContent = t('正在同步…');
    if (syncTide) syncTide.start();
    let res = null;
    try { res = await prefs.account.syncNow(); } catch { res = null; }
    if (syncTide) syncTide.stop();
    btn.disabled = false;
    btn.textContent = label;
    if (!res || !res.ok) {
      toast(t('同步失败'));
      return null;
    }
    applyAccountPayload(res);
    toast(t('同步完成，共 {n} 项', { n: res.sync.counts.total || 0 }));
    return res;
  }

  /* ------------------------------ 备份与重置 ------------------------------ */

  async function exportSettings(opts) {
    if (!prefs) return null;
    let res = null;
    try { res = await prefs.account.exportSettings(opts || {}); } catch { res = null; }
    if (res && res.ok) toast(t('已导出设置'));
    else if (!res || !res.canceled) toast(t('导出失败'));
    return res;
  }

  async function importSettings(opts) {
    if (!prefs) return null;
    let res = null;
    try { res = await prefs.account.importSettings(opts || {}); } catch { res = null; }
    if (!res || !res.ok) {
      if (!res || !res.canceled) toast(t('导入失败'));
      return null;
    }
    if (res.settings && typeof res.settings === 'object') state.settings = { ...res.settings };
    applyTheme();
    applyI18n();
    toast(t('已导入 {n} 项设置', { n: res.count || 0 }));
    return res;
  }

  async function resetSettings() {
    if (!prefs) return null;
    let res = null;
    try { res = await prefs.account.resetSettings(); } catch { res = null; }
    if (!res || !res.ok) {
      toast(t('设置保存失败'));
      return null;
    }
    if (res.settings && typeof res.settings === 'object') state.settings = { ...res.settings };
    applyTheme();
    applyI18n();
    toast(t('已恢复默认设置'));
    return res;
  }

  /* ------------------------------ 查找设置 ------------------------------ */

  // 搜索结果计数恢复使用 DawnUI 主题色角标，同时保持 #search-count 的 id 与 textContent 兼容
  function setSearchCount(text) {
    const old = $('search-count');
    if (!old) return;
    const s = window.DawnUI ? DawnUI.badge(text) : document.createElement('span');
    s.id = 'search-count';
    s.textContent = text;
    old.replaceWith(s);
  }

  // 仅在标题文字层做轻量中性高亮（纯 DOM 节点拼接，不注入 HTML）
  function highlightSearchLabels(raw) {
    const q = String(raw || '').toLowerCase();
    document.querySelectorAll('.row-label').forEach((el) => {
      const base = el.dataset.origLabel != null ? el.dataset.origLabel : el.textContent;
      if (el.dataset.origLabel == null) el.dataset.origLabel = base;
      const cleanBase = el.dataset.t ? (t(el.dataset.t) || base) : base;
      el.dataset.origLabel = cleanBase;
      if (!q || cleanBase.toLowerCase().indexOf(q) < 0) {
        if (el.querySelector('mark')) el.textContent = cleanBase;
        return;
      }
      const lower = cleanBase.toLowerCase();
      el.textContent = '';
      let i = 0;
      while (i < cleanBase.length) {
        const hit = lower.indexOf(q, i);
        if (hit < 0) {
          el.appendChild(document.createTextNode(cleanBase.slice(i)));
          break;
        }
        if (hit > i) el.appendChild(document.createTextNode(cleanBase.slice(i, hit)));
        const m = document.createElement('mark');
        m.className = 'q-hit';
        m.textContent = cleanBase.slice(hit, hit + q.length);
        el.appendChild(m);
        i = hit + q.length;
      }
    });
  }

  function applySearch() {
    const q = $('q');
    if (!q) return;
    const raw = q.value.trim().toLowerCase();
    if ($('q-clear')) $('q-clear').hidden = !raw;
    const searching = !!raw;
    document.body.classList.toggle('searching', searching);
    if ($('find')) $('find').classList.toggle('has-val', searching);

    let total = 0;
    document.querySelectorAll('.sec').forEach((sec) => {
      const secName = (sec.querySelector('h2') ? sec.querySelector('h2').textContent : '').toLowerCase();
      let hits = 0;
      sec.querySelectorAll('.row').forEach((row) => {
        const text = `${row.dataset.search || ''} ${row.textContent || ''}`.toLowerCase();
        const ok = !searching || text.includes(raw) || secName.includes(raw);
        row.classList.toggle('filtered', !ok);
        if (ok) hits += 1;
      });
      sec.querySelectorAll('[data-searchable]').forEach((item) => {
        const text = `${item.dataset.search || ''} ${item.textContent || ''}`.toLowerCase();
        const ok = !searching || text.includes(raw) || secName.includes(raw);
        item.classList.toggle('filtered', !ok);
        if (ok) hits += 1;
      });
      // 团队和特别感谢：搜索时隐藏空网格及其小标题
      if (sec.dataset.sec === 'team') {
        sec.querySelectorAll('.team-grid, .thanks-grid').forEach((grid) => {
          const vis = [...grid.children].some((c) => !c.classList.contains('filtered'));
          grid.hidden = !vis;
          const h = grid.previousElementSibling;
          if (h && h.classList.contains('team-h')) h.hidden = !vis;
        });
        const ossCard = sec.querySelector('.team-oss-card');
        const ossH = sec.querySelector('.team-h-oss');
        const ossVis = !ossCard || !ossCard.querySelector('.row') || !!ossCard.querySelector('.row:not(.filtered)');
        if (ossCard) ossCard.hidden = !ossVis;
        if (ossH) ossH.hidden = !ossVis;
      }
      sec.classList.toggle('filtered', searching && hits === 0);
      total += hits;
    });

    highlightSearchLabels(searching ? raw : '');
    if ($('search-note')) $('search-note').hidden = !searching;
    setSearchCount(t('找到 {n} 项设置', { n: total }));
    if ($('empty')) $('empty').hidden = !searching || total > 0;

    if (searching) {
      document.querySelectorAll('.nav-item').forEach((n) => n.classList.remove('active'));
      activeKey = '';
      placeNavGlider();
    } else {
      onScroll();
    }
  }

  /* ------------------------------ 分区导航 ------------------------------ */

  let activeKey = null;

  /* 左侧分类的滑动高亮块：跟随当前激活项的纵坐标 */
  function placeNavGlider() {
    const side = $('side');
    if (!side) return;
    let g = side.querySelector('.nav-glider');
    if (!g) {
      g = document.createElement('span');
      g.className = 'nav-glider';
      g.setAttribute('aria-hidden', 'true');
      side.insertBefore(g, side.firstChild);
    }
    if (!side.classList.contains('has-glide')) side.classList.add('has-glide');
    const cur = side.querySelector('.nav-item.active');
    if (!cur) {
      g.style.setProperty('--ng-o', '0');
      return;
    }
    g.style.setProperty('--ng-y', cur.offsetTop + 'px');
    g.style.height = cur.offsetHeight + 'px';
    g.style.setProperty('--ng-o', '1');
  }

  function setActive(key) {
    if (key === activeKey) return;
    activeKey = key;
    document.querySelectorAll('.nav-item').forEach((n) => {
      n.classList.toggle('active', n.dataset.sec === key);
    });
    placeNavGlider();
  }

  let navLockKey = '';
  let navLockTimer = null;

  function goSec(id) {
    const key = String(id || '').replace(/^#/, '').replace(/^sec-/, '');
    const el = $('sec-' + key);
    if (!el) return false;
    const main = $('main');
    const delta = el.getBoundingClientRect().top - main.getBoundingClientRect().top;
    main.scrollTo({ top: Math.max(0, main.scrollTop + delta - 16), behavior: 'smooth' });
    setActive(key);
    // 跳转途中锁定高亮在目标分区，避免平滑滚动路过中间分区时侧栏高亮连跳
    navLockKey = key;
    clearTimeout(navLockTimer);
    navLockTimer = setTimeout(() => { navLockKey = ''; onScroll(); }, 1300);
    return true;
  }

  let scrollTick = false;
  function onScroll() {
    if (scrollTick) return;
    scrollTick = true;
    requestAnimationFrame(() => {
      scrollTick = false;
      if (navLockKey) { setActive(navLockKey); return; }
      const q = $('q');
      if (q && q.value.trim()) return;
      const main = $('main');
      const top = main.getBoundingClientRect().top + 70;
      let cur = '';
      const secs = [...document.querySelectorAll('.sec')].filter((s) => !s.classList.contains('filtered'));
      secs.forEach((sec) => {
        if (sec.getBoundingClientRect().top <= top) cur = sec.dataset.sec;
      });
      if (main.scrollTop + main.clientHeight >= main.scrollHeight - 4 && secs.length) {
        cur = secs[secs.length - 1].dataset.sec;
      }
      if (!cur && secs.length) cur = secs[0].dataset.sec;
      if (cur) setActive(cur);
    });
  }

  /* ------------------------------ 提示 ------------------------------ */

  let toastTimer = 0;
  let toastOutTimer = 0;
  function toast(msg) {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    clearTimeout(toastTimer);
    clearTimeout(toastOutTimer);
    el.classList.remove('leaving');
    el.hidden = false;
    el.classList.remove('show');
    void el.offsetWidth; // 重启动画
    el.classList.add('show');
    toastTimer = setTimeout(() => {
      el.classList.add('leaving');
      toastOutTimer = setTimeout(() => {
        el.hidden = true;
        el.classList.remove('show', 'leaving');
      }, 220);
    }, 2200);
  }

  /* ------------------------------ 动效辅助 ------------------------------ */

  // 按钮按压涟漪（uiverse 水波涟漪思路）
  function spawnRipple(btn, e) {
    const rect = btn.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const size = Math.max(rect.width, rect.height) * 1.2;
    const span = document.createElement('span');
    span.className = 'ripple';
    span.style.width = span.style.height = size + 'px';
    const x = (e.clientX || rect.left + rect.width / 2) - rect.left;
    const y = (e.clientY || rect.top + rect.height / 2) - rect.top;
    span.style.left = (x - size / 2) + 'px';
    span.style.top = (y - size / 2) + 'px';
    btn.appendChild(span);
    span.addEventListener('animationend', () => span.remove(), { once: true });
    setTimeout(() => span.remove(), 900);
  }

  // 拨动开关时轨道外扩一圈状态环（旧原生开关的动效，DawnUI 接管后不再调用）
  function _legacyPopSwitch(target) {
    const sw = target && target.closest ? target.closest('.switch') : null;
    if (!sw) return;
    const track = sw.querySelector('span');
    if (!track) return;
    track.classList.remove('pop');
    void track.offsetWidth;
    track.classList.add('pop');
  }
  void _legacyPopSwitch;

  // 分区卡片滚动渐入
  function initReveal() {
    const secs = [...document.querySelectorAll('.sec')];
    if (!secs.length || !('IntersectionObserver' in window)) return;
    const main = $('main') || null;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      secs.forEach((sec) => sec.classList.add('in', 'now'));
      return;
    }
    document.body.classList.add('reveal-ready');
    const vh = window.innerHeight;
    secs.forEach((sec) => {
      if (sec.getBoundingClientRect().top < vh) sec.classList.add('in', 'now');
    });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const sec = en.target;
        sec.classList.remove('now');
        sec.classList.add('in');
        io.unobserve(sec);
      });
    }, { root: main, rootMargin: '0px 0px -6% 0px', threshold: 0.01 });
    secs.forEach((sec) => { if (!sec.classList.contains('in')) io.observe(sec); });
  }

  /* ------------------------------ 事件绑定 ------------------------------ */

  function bindSeg(id, handler) {
    segHandlers[id] = handler;
    const host = $(id);
    if (!host) return;
    if (host.dataset.dawn === 'seg') return; // 点击由 DawnUI.segmented 的 onChange 回调
    host.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-value]');
      if (!btn) return;
      handler(btn.dataset.value);
    });
  }

  async function pickNewTabImage() {
    if (!prefs) return;
    let picked = null;
    try { picked = await prefs.pickImage(); } catch { picked = null; }
    if (!picked) return;
    await set({ newTabBgImage: picked, newTabBgType: 'image' });
  }

  function bind() {
    $('p-startup').addEventListener('change', (e) => set({ restoreSession: e.target.value !== 'new' }));
    $('p-launch').addEventListener('change', (e) => set({ launchAtLogin: e.target.checked }));
    if ($('p-tray')) $('p-tray').addEventListener('change', (e) => set({ closeToTray: e.target.checked }));
    if ($('p-autosleep')) $('p-autosleep').addEventListener('change', (e) => set({ autoSleep: e.target.checked }));
    if ($('p-autosleep-min')) $('p-autosleep-min').addEventListener('change', (e) => set({ autoSleepMinutes: Number(e.target.value) || 30 }));
    if ($('p-default-browser')) {
      $('p-default-browser').addEventListener('click', async () => {
        if (!prefs || !prefs.system) return;
        const btn = $('p-default-browser');
        btn.disabled = true;
        let res = null;
        try { res = await prefs.system.setDefaultBrowser(); } catch { res = null; }
        await refreshSystemStatus();
        if (res && res.isDefault) toast(t('已将 Aurora 设为默认浏览器'));
        else if (res && res.needManual) toast(t('已打开系统默认应用设置，请在列表里选择 Aurora'));
        else toast(t('设置失败，请在系统设置中手动选择 Aurora'));
      });
    }
    if ($('p-perm-clear')) {
      $('p-perm-clear').addEventListener('click', async () => {
        if (!prefs || !prefs.permissions) return;
        if (!permissions.length) { toast(t('没有可清除的站点权限')); return; }
        let res = null;
        try { res = await prefs.permissions.clear(); } catch { res = null; }
        renderPermissionList(res && res.rows ? res.rows : []);
        toast(t('已清除全部站点权限'));
      });
    }
    $('p-sidebar').addEventListener('change', (e) => set({ sidebar: e.target.checked }));
    $('p-bookmarkbar').addEventListener('change', (e) => set({ bookmarkBar: e.target.checked }));
    $('p-ask-download').addEventListener('change', (e) => set({ askDownloadPath: e.target.checked }));
    $('p-lang').addEventListener('change', (e) => set({ language: e.target.value }));

    bindSeg('p-theme', (v) => set({ theme: v }));
    bindSeg('p-default-zoom', (v) => set({ defaultZoom: Number(v) }));

    bindSeg('p-nt-type', (v) => {
      if (v === 'image' && !state.settings.newTabBgImage) { pickNewTabImage(); return; }
      set({ newTabBgType: v });
    });
    $('p-nt-pick').addEventListener('click', pickNewTabImage);
    $('p-nt-clear').addEventListener('click', () => set({ newTabBgImage: '' }));
    $('p-nt-quick').addEventListener('change', (e) => set({ newTabShowQuick: e.target.checked }));
    $('p-nt-recent').addEventListener('change', (e) => set({ newTabShowRecent: e.target.checked }));
    $('p-nt-greet').addEventListener('change', (e) => set({ newTabShowGreet: e.target.checked }));

    $('p-search').addEventListener('change', (e) => set({ searchEngine: e.target.value }));
    $('p-home').addEventListener('change', (e) => set({ homepage: e.target.value }));

    $('p-weather').addEventListener('change', (e) => set({ weather: e.target.checked }));
    bindSeg('p-wx-unit', (v) => set({ weatherUnit: v }));
    $('p-wx-model').addEventListener('change', (e) => set({ weatherModel: e.target.value }));

    $('p-calendar').addEventListener('change', (e) => set({ calendar: e.target.checked }));
    bindSeg('p-cal-week', (v) => set({ calendarWeekStart: Number(v) }));
    bindSeg('p-cal-view', (v) => set({ calendarView: v }));

    $('p-map-provider').addEventListener('change', (e) => set({ mapProvider: e.target.value }));
    $('p-map-open').addEventListener('click', () => { if (prefs) prefs.command('open-map'); });

    $('p-clear').addEventListener('click', async () => {
      if (!prefs) return;
      const payload = {
        history: $('p-clr-history').checked,
        cookies: $('p-clr-cookies').checked,
        cache: $('p-clr-cache').checked
      };
      if (!payload.history && !payload.cookies && !payload.cache) {
        toast(t('请先选择要清除的内容'));
        return;
      }
      try {
        await prefs.clearData(payload);
        toast(t('浏览数据已清除'));
      } catch {
        toast(t('清除失败'));
      }
    });

    $('p-guide').addEventListener('click', () => { if (prefs) prefs.command('open-guide'); });

    // 协议与规范
    if ($('p-legal-accept')) $('p-legal-accept').addEventListener('click', () => { acceptLegal(); });
    if ($('p-legal-revoke')) $('p-legal-revoke').addEventListener('click', () => { revokeLegal(); });

    // 隐私：请勿跟踪与安全 DNS
    $('p-dnt').addEventListener('change', (e) => set({ doNotTrack: e.target.checked }));
    $('p-dns').addEventListener('change', (e) => {
      const row = $('p-dns-custom-row');
      if (row) row.hidden = e.target.value !== 'custom';
      set({ secureDns: e.target.value });
    });

    // 账户与同步
    $('acct-bind').addEventListener('click', () => { startSignIn({ fresh: false }); });
    $('acct-switch').addEventListener('click', () => { startSignIn({ fresh: true }); });
    // 头像：点头像 / 更换头像按钮 / 把图片拖到头像上
    const avatarEl = $('acct-avatar');
    if (avatarEl) {
      avatarEl.addEventListener('click', () => { pickAvatarImage(); });
      avatarEl.addEventListener('dragover', (e) => {
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
        avatarEl.classList.add('dragover');
      });
      avatarEl.addEventListener('dragleave', () => avatarEl.classList.remove('dragover'));
      avatarEl.addEventListener('drop', (e) => {
        e.preventDefault();
        avatarEl.classList.remove('dragover');
        const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (f) applyAvatarFile(f);
      });
    }
    if ($('acct-avatar-pick')) $('acct-avatar-pick').addEventListener('click', () => { pickAvatarImage(); });
    if ($('acct-avatar-clear')) $('acct-avatar-clear').addEventListener('click', () => { clearAvatarImage(); });
    $('acct-unbind').addEventListener('click', async () => {
      if (!prefs) return;
      let res = null;
      try { res = await prefs.account.unbind(); } catch { res = null; }
      if (!res || !res.ok) { toast(t('绑定失败，请稍后再试')); return; }
      applyAccountPayload(res);
      toast(t('已解除 Microsoft 账户绑定'));
    });
    ['bookmarks', 'history', 'settings', 'tabs', 'auto'].forEach((k) => {
      const el = $('p-sync-' + k);
      if (!el) return;
      el.addEventListener('change', async () => {
        if (!prefs) return;
        let res = null;
        try { res = await prefs.account.setSync({ [k]: el.checked }); } catch { res = null; }
        if (res && res.ok) applyAccountPayload(res);
        else { el.checked = !el.checked; toast(t('设置保存失败')); }
      });
    });
    $('p-sync-now').addEventListener('click', () => { syncNow(); });

    // 备份与重置
    $('p-export').addEventListener('click', () => { exportSettings(); });
    $('p-import').addEventListener('click', () => { importSettings(); });
    $('p-reset').addEventListener('click', () => { resetSettings(); });
    $('p-data-folder').addEventListener('click', () => { if (prefs) prefs.command('open-data-folder'); });

    // 查找设置
    const q = $('q');
    q.addEventListener('input', applySearch);
    q.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        q.value = '';
        applySearch();
        q.blur();
      }
    });
    $('q-clear').addEventListener('click', () => {
      q.value = '';
      applySearch();
      q.focus();
    });

    // 按 / 快速唤起查找框（正在输入框编辑或录制快捷键时不拦截）
    window.addEventListener('keydown', (e) => {
      if (e.defaultPrevented || e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      const a = document.activeElement;
      if (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.tagName === 'SELECT' || a.isContentEditable)) return;
      if (document.querySelector('.sc-kbd-btn.recording')) return;
      e.preventDefault();
      q.focus();
      if (q.value) q.select();
    });

    // 左侧分类
    document.querySelectorAll('.nav-item').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        if (q.value.trim()) {
          q.value = '';
          applySearch();
        }
        goSec(a.dataset.sec);
      });
    });

    $('main').addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('hashchange', () => {
      const h = decodeURIComponent(location.hash || '').replace(/^#/, '');
      if (h) goSec(h);
    });

    // 动效：按钮涟漪、开关状态环、尺寸变化后重新对齐滑动指示块
    document.addEventListener('pointerdown', (e) => {
      const b = e.target && e.target.closest ? e.target.closest('.btn') : null;
      if (!b || b.disabled) return;
      spawnRipple(b, e);
    });
    document.addEventListener('change', (e) => { syncOneDawnKnob(e.target); }, true);
    window.addEventListener('resize', () => {
      placeNavGlider();
      placeAllSegGliders();
      refreshDawnSegs();
    });
  }

  /* ------------------------------ 外部同步 ------------------------------ */

  if (prefs && prefs.onChanged) {
    prefs.onChanged((next) => {
      if (!next || typeof next !== 'object') return;
      const langChanged = next.language !== state.settings.language;
      state.settings = { ...next };
      applyTheme();
      if (langChanged) applyI18n();
      else syncUI();
    });
  }

  if (prefs && prefs.account && prefs.account.onChanged) {
    prefs.account.onChanged((payload) => applyAccountPayload(payload));
  }

  if (prefs && prefs.permissions && prefs.permissions.onChanged) {
    prefs.permissions.onChanged((rows) => renderPermissionList(rows));
  }

  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if ((state.settings.theme || 'system') === 'system') applyTheme();
  });

  /* ------------------------------ 启动 ------------------------------ */

  // 侧栏分组小标题（不影响 .nav-item 顺序、滑动指示块 offsetTop 与既有测试选择器）
  function buildSideGroups() {
    const side = $('side');
    if (!side || side.dataset.grouped) return;
    side.dataset.grouped = '1';
    const groups = [
      ['general', '界面与通用'],
      ['weather', '内置小组件'],
      ['privacy', '安全与隐私'],
      ['shortcuts', '系统与维护'],
      ['legal', '关于与支持']
    ];
    groups.forEach(([key, label]) => {
      const anchor = side.querySelector('.nav-item[data-sec="' + key + '"]');
      if (!anchor) return;
      const g = document.createElement('div');
      g.className = 'side-group';
      const s = document.createElement('span');
      s.setAttribute('data-t', label);
      s.textContent = label;
      g.appendChild(s);
      side.insertBefore(g, anchor);
    });
  }

  buildSideGroups();
  initDawnUI();
  applyTheme();
  applyI18n();
  bind();
  refreshSystemStatus();
  refreshPermissions();
  onScroll();
  placeNavGlider();
  placeAllSegGliders();
  syncDawnControls();
  initReveal();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      placeAllSegGliders();
      placeNavGlider();
      refreshDawnSegs();
    });
  }

  const hash = decodeURIComponent(location.hash || '').replace(/^#/, '');
  if (hash) requestAnimationFrame(() => goSec(hash));

  // 供主窗口切换到已有设置页时定位分区
  window.__prefsGo = (id) => goSec(id);

  // 调试与自动化测试入口
  window.__prefs = {
    state: () => ({ ...state.settings }),
    info: () => ({ ...state.info }),
    set,
    go: goSec,
    search: (value) => {
      const q = $('q');
      q.value = String(value || '');
      applySearch();
      return document.querySelectorAll('.row:not(.filtered)').length;
    },
    active: () => {
      const n = document.querySelector('.nav-item.active');
      return n ? n.dataset.sec : '';
    },
    searchState: () => ({
      q: $('q').value,
      rows: document.querySelectorAll('.row:not(.filtered)').length,
      sections: [...document.querySelectorAll('.sec')].filter((s) => !s.classList.contains('filtered')).length,
      empty: !$('empty').hidden,
      count: $('search-count') ? $('search-count').textContent : ''
    }),
    accountState: () => ({
      account: state.account ? { ...state.account } : null,
      sync: normSync(state.sync),
      signingIn,
      status: $('sync-status') ? $('sync-status').textContent : '',
      name: $('acct-name') ? $('acct-name').textContent : '',
      mail: $('acct-mail') ? $('acct-mail').textContent : '',
      meta: $('acct-meta') && !$('acct-meta').hidden ? $('acct-meta').textContent : '',
      avatar: $('acct-avatar') ? ($('acct-avatar').classList.contains('has-img') ? 'img' : $('acct-avatar').textContent.trim()) : '',
      avatarCustom: !!($('acct-avatar') && $('acct-avatar').classList.contains('has-img')),
      avatarClearHidden: $('acct-avatar-clear') ? $('acct-avatar-clear').hidden : true,
      locked: $('sync-card') ? $('sync-card').classList.contains('locked') : false,
      switches: ['bookmarks', 'history', 'settings', 'tabs', 'auto'].map((k) => {
        const el = $('p-sync-' + k);
        return { k, checked: !!el.checked, disabled: !!el.disabled };
      }),
      syncDisabled: $('p-sync-now') ? $('p-sync-now').disabled : true
    }),
    signIn: startSignIn,
    pickAvatar: pickAvatarImage,
    clearAvatar: clearAvatarImage,
    cancelSignIn: () => { if (prefs) prefs.account.cancelSignIn(); },
    unbind: async () => {
      if (!prefs) return null;
      const res = await prefs.account.unbind();
      applyAccountPayload(res);
      return res;
    },
    setSync: async (patch) => {
      if (!prefs) return null;
      const res = await prefs.account.setSync(patch || {});
      applyAccountPayload(res);
      return res;
    },
    syncNow,
    exportSettings,
    importSettings,
    resetSettings,
    legalState: () => {
      const ts = Number(state.settings.legalAcceptedAt) || 0;
      const docs = [...document.querySelectorAll('#legal-docs .legal-card')];
      return {
        accepted: ts > 0,
        acceptedAt: ts,
        badge: $('legal-badge') ? $('legal-badge').textContent : '',
        badgeOk: $('legal-badge') ? $('legal-badge').classList.contains('ok') : false,
        hint: $('legal-accept-hint') ? $('legal-accept-hint').textContent : '',
        updated: $('legal-updated') ? $('legal-updated').textContent : '',
        acceptHidden: $('p-legal-accept') ? $('p-legal-accept').hidden : true,
        revokeHidden: $('p-legal-revoke') ? $('p-legal-revoke').hidden : true,
        docs: docs.length,
        titles: docs.map((c) => (c.querySelector('.legal-title') || {}).textContent || ''),
        clauses: docs.map((c) => c.querySelectorAll('.legal-item').length),
        chars: docs.reduce((n, c) => n + (c.textContent || '').replace(/\s+/g, '').length, 0),
        lang: document.documentElement.lang
      };
    },
    acceptLegal,
    revokeLegal,
    // 1.42.0：站点权限与系统集成
    permissionsState: () => ({
      count: permissions.length,
      rows: permissions.map((p) => ({ ...p })),
      rendered: document.querySelectorAll('#perm-list .perm-site').length,
      empty: !!document.querySelector('#perm-list .perm-empty'),
      text: $('perm-list') ? $('perm-list').innerText.replace(/\s+/g, ' ').trim() : '',
      sectionVisible: !!document.querySelector('#sec-permissions')
    }),
    setPermission: async (host, key, value) => {
      if (!prefs || !prefs.permissions) return null;
      const res = await prefs.permissions.set({ host, key, value });
      if (res && res.rows) renderPermissionList(res.rows);
      return res;
    },
    clearPermissions: async () => {
      if (!prefs || !prefs.permissions) return null;
      const res = await prefs.permissions.clear();
      renderPermissionList(res && res.rows ? res.rows : []);
      return res;
    },
    refreshPermissions,
    refreshSystemStatus,
    systemState: () => ({
      statusText: $('p-default-status') ? $('p-default-status').textContent : '',
      buttonText: $('p-default-browser') ? $('p-default-browser').textContent : '',
      buttonDisabled: $('p-default-browser') ? $('p-default-browser').disabled : false,
      tray: $('p-tray') ? $('p-tray').checked : false,
      autoSleep: $('p-autosleep') ? $('p-autosleep').checked : false,
      autoSleepMinutes: $('p-autosleep-min') ? $('p-autosleep-min').value : '',
      autoSleepMinDisabled: $('p-autosleep-min') ? $('p-autosleep-min').disabled : false
    }),
    setDefaultBrowser: async () => {
      if (!prefs || !prefs.system) return null;
      const res = await prefs.system.setDefaultBrowser();
      await refreshSystemStatus();
      return res;
    }
  };
})();

/* ==========================================================================
   1.44.0 新增：跟踪防护 / HTTPS-Only / 退出清理 / 代理 / 多用户配置档
   ========================================================================== */
(() => {
  const p = window.auroraPrefs;
  if (!p) return;
  const q = (id) => document.getElementById(id);
  const flash = (btn, text) => {
    if (!btn) return;
    const old = btn.textContent;
    btn.textContent = text;
    setTimeout(() => { btn.textContent = old; }, 1600);
  };
  const toggleProxyFields = () => {
    const mode = q('p-proxy-mode') ? q('p-proxy-mode').value : 'system';
    const box = q('p-proxy-fields');
    if (box) box.hidden = mode !== 'fixed';
  };
  const refreshStats = async () => {
    try {
      const st = await p.privacy.stats();
      const hint = q('p-tracker-hint');
      if (hint && st && st.trackerBlocked > 0) {
        hint.textContent = `本次运行已拦截 ${st.trackerBlocked} 个追踪请求（不影响主页面打开）`;
      }
    } catch { /* ignore */ }
  };
  const applySettings = (s) => {
    if (!s) return;
    if (q('p-tracker')) q('p-tracker').checked = s.trackerBlock !== false;
    if (q('p-https')) q('p-https').checked = !!s.httpsOnly;
    if (q('p-clear-exit')) q('p-clear-exit').checked = !!s.clearOnExit;
    if (q('p-clear-history-exit')) q('p-clear-history-exit').checked = !!s.clearHistoryOnExit;
    if (q('p-proxy-mode')) q('p-proxy-mode').value = ['system', 'direct', 'fixed'].includes(s.proxyMode) ? s.proxyMode : 'system';
    if (q('p-proxy-rules')) q('p-proxy-rules').value = s.proxyRules || '';
    if (q('p-proxy-bypass')) q('p-proxy-bypass').value = s.proxyBypassList || '';
    toggleProxyFields();
  };
  const saveOne = async (patch) => { try { await p.set(patch); } catch { /* ignore */ } };

  const bindSwitches = () => {
    if (q('p-tracker')) q('p-tracker').addEventListener('change', (e) => saveOne({ trackerBlock: e.target.checked }));
    if (q('p-https')) q('p-https').addEventListener('change', (e) => saveOne({ httpsOnly: e.target.checked }));
    if (q('p-clear-exit')) q('p-clear-exit').addEventListener('change', (e) => saveOne({ clearOnExit: e.target.checked }));
    if (q('p-clear-history-exit')) q('p-clear-history-exit').addEventListener('change', (e) => saveOne({ clearHistoryOnExit: e.target.checked }));
    if (q('p-proxy-mode')) q('p-proxy-mode').addEventListener('change', () => {
      toggleProxyFields();
      if (q('p-proxy-mode').value !== 'fixed') {
        saveOne({ proxyMode: q('p-proxy-mode').value, proxyRules: q('p-proxy-rules') ? q('p-proxy-rules').value : '', proxyBypassList: q('p-proxy-bypass') ? q('p-proxy-bypass').value : '' });
      }
    });
    if (q('p-proxy-save')) q('p-proxy-save').addEventListener('click', async () => {
      const mode = q('p-proxy-mode') ? q('p-proxy-mode').value : 'system';
      const rules = q('p-proxy-rules') ? q('p-proxy-rules').value.trim() : '';
      const bypass = q('p-proxy-bypass') ? q('p-proxy-bypass').value.trim() : '';
      if (mode === 'fixed' && !rules) { flash(q('p-proxy-save'), '请填写代理规则'); return; }
      await saveOne({ proxyMode: mode, proxyRules: rules, proxyBypassList: bypass });
      flash(q('p-proxy-save'), '已保存');
    });
  };

  /* ---- 多用户配置档 ---- */
  const renderProfiles = async () => {
    const box = q('prof-list');
    if (!box || !p.profiles) return;
    let res = null;
    try { res = await p.profiles.list(); } catch { res = null; }
    box.innerHTML = '';
    if (!res || !Array.isArray(res.list)) {
      box.innerHTML = '<div class="prof-empty">暂无配置档信息</div>';
      return;
    }
    res.list.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'prof-row' + (item.id === res.active ? ' active' : '');
      const left = document.createElement('div');
      left.className = 'prof-main';
      left.innerHTML = `<span class="prof-name"></span>${item.id === res.active ? '<span class="prof-badge">当前</span>' : ''}<span class="prof-id"></span>`;
      left.querySelector('.prof-name').textContent = item.name || item.id;
      left.querySelector('.prof-id').textContent = item.id === 'default' ? '默认数据' : `独立空间 · ${item.id}`;
      row.appendChild(left);
      const ctl = document.createElement('div');
      ctl.className = 'prof-ctl';
      if (item.id !== res.active) {
        const sw = document.createElement('button');
        sw.type = 'button';
        sw.className = 'btn';
        sw.textContent = '切换并重启';
        sw.addEventListener('click', async () => {
          sw.disabled = true;
          sw.textContent = '正在重启…';
          let r = null;
          try { r = await p.profiles.switch({ id: item.id }); } catch { r = null; }
          if (!r || !r.ok) { sw.disabled = false; sw.textContent = '切换并重启'; flash(sw, (r && r.error) || '切换失败'); }
        });
        ctl.appendChild(sw);
      }
      if (item.id !== 'default') {
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'btn danger';
        del.textContent = item.id === res.active ? '当前使用中' : '删除';
        del.disabled = item.id === res.active;
        del.addEventListener('click', async () => {
          if (!window.confirm(`删除配置档“${item.name || item.id}”？它的书签、历史、密码与 Cookie 将一并清除，且无法恢复。`)) return;
          let r = null;
          try { r = await p.profiles.remove({ id: item.id }); } catch { r = null; }
          if (r && r.ok) renderProfiles();
          else flash(del, (r && r.error) || '删除失败');
        });
        ctl.appendChild(del);
      }
      row.appendChild(ctl);
      box.appendChild(row);
    });
  };

  const bindProfiles = () => {
    if (!q('prof-add')) return;
    q('prof-add').addEventListener('click', async () => {
      const input = q('prof-name');
      const name = input ? input.value.trim() : '';
      if (!name) { flash(q('prof-add'), '请填写名称'); return; }
      let r = null;
      try { r = await p.profiles.create({ name }); } catch { r = null; }
      if (r && r.ok) {
        if (input) input.value = '';
        flash(q('prof-add'), '已创建');
        renderProfiles();
      } else {
        flash(q('prof-add'), (r && r.error) || '创建失败');
      }
    });
    if (q('prof-name')) q('prof-name').addEventListener('keydown', (e) => { if (e.key === 'Enter') q('prof-add').click(); });
    renderProfiles();
  };

  const start = async () => {
    bindSwitches();
    bindProfiles();
    if (p.load) {
      try {
        const payload = await p.load();
        if (payload && payload.settings) applySettings(payload.settings);
      } catch { /* ignore */ }
    } else if (p.initial && p.initial.settings) {
      applySettings(p.initial.settings);
    }
    refreshStats();
    setInterval(refreshStats, 4000);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
