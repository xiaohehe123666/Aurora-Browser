/* Aurora 音乐播放器 · 页面逻辑（音乐库 / 播放队列 / 歌词 / 网易云） */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const music = window.auroraMusic;
  const prefs = window.auroraPrefs;
  const audio = $('audio');
  const fmt = (s) => {
    s = Math.max(0, Math.floor(Number(s) || 0));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };
  const esc = (s) => String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const NOTE_SVG = '<svg viewBox="0 0 24 24" fill="none"><path d="M9 18V6l10-2v12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="7" cy="18" r="2.2" stroke="currentColor" stroke-width="1.6"/><circle cx="17" cy="16" r="2.2" stroke="currentColor" stroke-width="1.6"/></svg>';
  const BARS_SVG = '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="10" width="2.4" height="8" rx="1.2"/><rect x="9.8" y="6" width="2.4" height="12" rx="1.2"/><rect x="14.6" y="12" width="2.4" height="6" rx="1.2"/><rect x="19.4" y="8" width="2.4" height="10" rx="1.2"/></svg>';
  const MODE_SVG = {
    order: '<svg viewBox="0 0 24 24" fill="none"><path d="m17 2 4 4-4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 11V9a3 3 0 0 1 3-3h15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="m7 22-4-4 4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M21 13v2a3 3 0 0 1-3 3H3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    one: '<svg viewBox="0 0 24 24" fill="none"><path d="m17 2 4 4-4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 11V9a3 3 0 0 1 3-3h15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="m7 22-4-4 4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M21 13v2a3 3 0 0 1-3 3H3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="m10.6 10.4 1.4-1.2v5.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    shuffle: '<svg viewBox="0 0 24 24" fill="none"><path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  const MODE_TEXT = { order: '顺序播放', one: '单曲循环', shuffle: '随机播放' };

  /* ------------------------------ 状态 ------------------------------ */
  const state = {
    tracks: [],      // 本地音乐库
    online: [],      // 在线搜索结果
    recent: [],      // 最近在线播放
    queue: [],       // 播放队列：{ kind, id, source, sid, title, artist, album, duration, src, cover }
    index: -1,
    mode: 'order',
    volume: 0.8,
    view: 'local',    // local | online | recent
    source: 'netease', // 在线搜索音源：netease | qq
    showLyrics: true,
    lyrics: [],
    lyricSource: '',
    shuffleOrder: [],
    query: '',
    imm: false,      // 沉浸模式是否打开
    login: { ok: false, nickname: '', userId: 0, avatar: '' },
    qqLogin: { ok: false, nickname: '', userId: 0, avatar: '' }
  };
  const SOURCE_LABEL = { netease: '网易云音乐', qq: 'QQ 音乐' };
  const LOGIN_TEXT = { netease: '登录网易云', qq: '登录 QQ 音乐' };
  const LOGIN_HINT = {
    netease: '登录后显示头像和昵称，并可播放网易云 VIP 曲目；登录信息只保存在本机。',
    qq: '打开手机 QQ 扫一扫并确认登录；登录后显示头像和昵称，并可播放 QQ 音乐会员曲目；登录信息只保存在本机。'
  };
  const QR_TITLE = { netease: '扫码登录网易云音乐', qq: '扫码登录 QQ 音乐' };
  const QR_WAIT_TEXT = { netease: '请用网易云音乐 App 扫码', qq: '请用手机 QQ 扫码' };
  // “已登录 QQ 音乐”这类中文+英文名之间补空格；网易云不加
  const joinSrc = (pre, source, post = '') => `${pre}${source === 'qq' ? ' ' : ''}${SOURCE_LABEL[source]}${post}`;
  const SOURCE_PLACEHOLDER = { netease: '搜索网易云音乐（歌名 / 歌手）', qq: '搜索 QQ 音乐（歌名 / 歌手）' };
  const idPrefix = (source) => (source === 'qq' ? 'q' : 'n');
  const coverCache = new Map();
  let toastTimer = 0;

  /* ------------------------------ 主题 ------------------------------ */
  const THEME_ACCENTS = [
    { id: 'aurora', hex: '#0060df', dark: '#0a84ff' },
    { id: 'indigo', hex: '#4338ca', dark: '#8b8bff' },
    { id: 'violet', hex: '#7c3aed', dark: '#b18cff' },
    { id: 'rose', hex: '#be123c', dark: '#ff7a9c' },
    { id: 'amber', hex: '#b45309', dark: '#f2a33c' },
    { id: 'forest', hex: '#15803d', dark: '#4ec97f' },
    { id: 'teal', hex: '#0e7490', dark: '#3fc0d8' },
    { id: 'graphite', hex: '#4b5563', dark: '#9aa3b2' }
  ];
  function hexRgb(hex) {
    const m = String(hex || '').replace('#', '').trim();
    const s = m.length === 3 ? m.split('').map((c) => c + c).join('') : m;
    const n = parseInt(s, 16);
    if (s.length !== 6 || Number.isNaN(n)) return { r: 0, g: 96, b: 223 };
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }
  function applyTheme() {
    const s = (prefs && prefs.initial && prefs.initial.settings) || {};
    const setting = s.theme || 'system';
    const dark = setting === 'system' ? window.matchMedia('(prefers-color-scheme: dark)').matches : setting === 'dark';
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    const raw = String(s.accent || '');
    const found = THEME_ACCENTS.find((a) => a.id === raw || a.hex === raw);
    const accent = found ? (dark ? found.dark : found.hex) : (/^#[0-9a-f]{6}$/i.test(raw) ? raw : (dark ? '#0a84ff' : '#0060df'));
    const { r, g, b } = hexRgb(accent);
    const root = document.documentElement.style;
    root.setProperty('--accent', accent);
    root.setProperty('--accent-soft', `rgba(${r}, ${g}, ${b}, ${dark ? 0.17 : 0.11})`);
    root.setProperty('--ring', `rgba(${r}, ${g}, ${b}, 0.38)`);
    const k = dark ? 1.12 : 0.84;
    root.setProperty('--accent-hover', `rgb(${Math.min(255, Math.round(r * k))}, ${Math.min(255, Math.round(g * k))}, ${Math.min(255, Math.round(b * k))})`);
  }
  applyTheme();
  if (prefs && prefs.onChanged) prefs.onChanged(applyTheme);
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

  /* ------------------------------ 通用 ------------------------------ */
  function toast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
  }

  async function loadCover(item) {
    if (!item || item.kind !== 'local' || coverCache.has(item.id)) return coverCache.get(item.id) || '';
    try {
      const tags = await window.AuroraTags.readTags(item.src, item.size || 0, (item.path || '').toLowerCase().match(/\.[a-z0-9]+$/)?.[0] || '');
      coverCache.set(item.id, tags.picture || '');
      if (tags.title || tags.artist || tags.album) {
        const tr = state.tracks.find((t) => t.id === item.id);
        if (tr) {
          ['title', 'artist', 'album'].forEach((k) => { if (tags[k]) { tr[k] = tags[k]; } });
          music.update(item.id, { title: tags.title, artist: tags.artist, album: tags.album });
        }
      }
      if (state.queue.some((q) => q.id === item.id && q.kind === 'local')) {
        state.queue.forEach((q) => { if (q.id === item.id && q.kind === 'local') { if (tags.title) q.title = tags.title; if (tags.artist) q.artist = tags.artist; if (tags.album) q.album = tags.album; } });
      }
      paintList();
      paintQueue();
      paintHero();
      return tags.picture || '';
    } catch { coverCache.set(item.id, ''); return ''; }
  }

  function setCover(el, item) {
    el.innerHTML = NOTE_SVG;
    if (!item) return;
    const show = (src) => {
      if (!src) return;
      el.innerHTML = '';
      const img = new Image();
      img.alt = '';
      img.onerror = () => { el.innerHTML = NOTE_SVG; };
      img.src = src;
      el.appendChild(img);
    };
    if (item.cover && /^(https?:|data:)/.test(item.cover)) { show(item.cover); return; }
    if (item.kind !== 'local') return;
    const hit = coverCache.get(item.id);
    if (hit) { show(hit); return; }
    loadCover(item).then((pic) => {
      if (!pic || current()?.id !== item.id) return;
      show(pic);
    });
  }

  const current = () => state.queue[state.index] || null;

  /* 列表行封面：优先曲目自带 URL / 本地缓存，缺封面时按需异步读取内嵌封面（不触发全量重绘） */
  const rowCoverPending = new Map();
  function peekRowCover(item) {
    if (!item) return '';
    if (item.cover && /^(https?:|data:)/.test(item.cover)) return item.cover;
    if (coverCache.has(item.id)) return coverCache.get(item.id) || '';
    return '';
  }
  function requestRowCover(item, cb) {
    if (!item || item.kind !== 'local' || typeof window.AuroraTags?.readTags !== 'function') return;
    if (coverCache.has(item.id)) { if (coverCache.get(item.id)) cb(coverCache.get(item.id)); return; }
    if (rowCoverPending.has(item.id)) { rowCoverPending.get(item.id).push(cb); return; }
    rowCoverPending.set(item.id, [cb]);
    const ext = ((item.path || '').toLowerCase().match(/\.[a-z0-9]+$/) || [''])[0];
    Promise.resolve(window.AuroraTags.readTags(item.src, item.size || 0, ext)).then((tags) => {
      const pic = (tags && tags.picture) || '';
      coverCache.set(item.id, pic);
      const fns = rowCoverPending.get(item.id) || [];
      rowCoverPending.delete(item.id);
      fns.forEach((fn) => { try { fn(pic); } catch { /* ignore */ } });
    }).catch(() => {
      coverCache.set(item.id, '');
      rowCoverPending.delete(item.id);
    });
  }

  /* ------------------------------ 列表渲染 ------------------------------ */
  function rowEl(item, opts) {
    const li = document.createElement('li');
    li.className = 'row';
    li.dataset.id = item.id;
    li.tabIndex = 0;
    const cur = current();
    const playing = cur && cur.id === item.id && cur.kind === item.kind;
    if (playing) li.classList.add('playing');
    if (opts.selected) li.classList.add('sel');
    if (opts.missing) li.classList.add('missing');
    const idx = document.createElement('div');
    idx.className = 'idx art';
    idx.dataset.artFor = item.id;
    const paintArt = (pic) => {
      if (idx.dataset.artFor !== item.id) return;
      const num = document.createElement('span');
      num.className = 'art-num';
      num.textContent = String(opts.index + 1);
      const eq = document.createElement('i');
      eq.className = 'art-eq';
      eq.innerHTML = BARS_SVG;
      if (pic) {
        idx.textContent = '';
        const img = document.createElement('img');
        img.alt = '';
        img.draggable = false;
        img.src = pic;
        idx.appendChild(img);
        const veil = document.createElement('i');
        veil.className = 'art-veil';
        idx.appendChild(veil);
        idx.appendChild(eq);
        if (!playing) { idx.classList.remove('has-eq'); } else { idx.classList.add('has-eq'); }
      } else {
        idx.textContent = '';
        idx.classList.toggle('no-art', true);
        idx.appendChild(num);
        idx.appendChild(eq);
      }
    };
    const firstPic = peekRowCover(item);
    idx.classList.toggle('has-pic', !!firstPic);
    paintArt(firstPic);
    if (!firstPic && item.kind === 'local' && !coverCache.has(item.id)) {
      requestRowCover(item, (pic) => {
        if (idx.isConnected && idx.dataset.artFor === item.id) { idx.classList.toggle('has-pic', !!pic); paintArt(pic); }
      });
    }
    const t = document.createElement('div');
    t.className = 't';
    t.innerHTML = `<b title="${esc(item.title)}">${esc(item.title)}</b><span title="${esc(item.artist)}">${esc(item.artist || (item.kind === 'online' ? (SOURCE_LABEL[item.source] || '网易云音乐') : '本地音乐'))}</span>`;
    const right = document.createElement('div');
    right.className = 'd';
    right.textContent = item.duration ? fmt(item.duration) : '';
    li.appendChild(idx);
    li.appendChild(t);
    li.appendChild(right);
    if (opts.removable) {
      const rm = document.createElement('button');
      rm.className = 'rm';
      rm.type = 'button';
      rm.title = opts.removeTitle || '移除';
      rm.setAttribute('aria-label', rm.title);
      rm.innerHTML = '<svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
      rm.addEventListener('click', (e) => { e.stopPropagation(); opts.onRemove(item); });
      li.appendChild(rm);
    }
    li.addEventListener('dblclick', () => opts.onPlay(item));
    li.addEventListener('click', () => { paintList(); opts.onSelect && opts.onSelect(item); });
    li.addEventListener('keydown', (e) => { if (e.key === 'Enter') opts.onPlay(item); });
    return li;
  }

  function paintList() {
    const list = $('list');
    list.innerHTML = '';
    const cur = current();
    const emptyMsg = document.createElement('div');
    emptyMsg.className = 'list-empty';
    if (state.view === 'local') {
      if (!state.tracks.length) {
        emptyMsg.innerHTML = '音乐库还是空的<br>拖入音乐文件，或点击「添加音乐」';
        list.appendChild(emptyMsg);
      }
      state.tracks.forEach((t, i) => list.appendChild(rowEl({ ...t, kind: 'local' }, {
        index: i, selected: cur && cur.id === t.id, removable: true,
        onPlay: (it) => playLocal(it), onRemove: (it) => removeTrack(it.id)
      })));
      $('lib-count').textContent = state.tracks.length ? `${state.tracks.length} 首` : '';
      $('side-hint').textContent = '双击播放';
    } else if (state.view === 'online') {
      if (!state.online.length) {
        emptyMsg.innerHTML = '在上方搜索框输入歌名或歌手<br>搜索结果会显示在这里';
        list.appendChild(emptyMsg);
      }
      state.online.forEach((s, i) => {
        const source = s.source || state.source;
        const rowId = `${idPrefix(source)}${s.sid}`;
        list.appendChild(rowEl({ ...s, id: rowId, source, kind: 'online' }, {
          index: i, selected: cur && cur.kind === 'online' && cur.id === rowId, removable: false,
          onPlay: (it) => playOnline(it)
        }));
      });
      $('side-hint').textContent = state.source === 'qq' ? '双击播放 · VIP 需会员' : '双击播放 · VIP 登录可播';
    } else {
      if (!state.recent.length) {
        emptyMsg.innerHTML = '还没有在线播放记录<br>搜索并播放后会出现在这里';
        list.appendChild(emptyMsg);
      }
      state.recent.forEach((s, i) => list.appendChild(rowEl({ ...s, id: s.id || `${idPrefix(s.source)}${s.sid}`, kind: 'online' }, {
        index: i, selected: cur && cur.kind === 'online' && cur.id === s.id, removable: true,
        onPlay: (it) => playOnline(it), onRemove: (it) => removeRecent(it)
      })));
      $('side-hint').textContent = '双击播放';
    }
  }

  function paintQueue() {
    const list = $('queue-list');
    list.innerHTML = '';
    state.queue.forEach((q, i) => list.appendChild(rowEl(q, {
      index: i, removable: true, removeTitle: '从队列移除',
      onPlay: (it) => { playIndex(state.queue.indexOf(it)); },
      onRemove: (it) => removeFromQueue(state.queue.indexOf(it))
    })));
    $('q-count').textContent = String(state.queue.length);
    const cur = current();
    const active = list.querySelector('.row.playing');
    if (active && active.scrollIntoView) active.scrollIntoView({ block: 'nearest' });
  }

  let ambToken = 0;
  function setAmbient(url) {
    const amb = $('now-amb-img');
    const now = $('now');
    if (!amb || !now) return;
    now.classList.toggle('has-amb', !!url);
    if (amb.dataset.src !== url) {
      amb.dataset.src = url || '';
      amb.style.backgroundImage = url ? `url("${url.replace(/["\\]/g, '\\$&')}")` : '';
    }
  }
  function updateAmbient(item) {
    const token = ++ambToken;
    const url = peekRowCover(item);
    if (url) { setAmbient(url); return; }
    setAmbient('');
    if (item && item.kind === 'local' && !coverCache.has(item.id)) {
      requestRowCover(item, (pic) => { if (token === ambToken) setAmbient(pic); });
    }
  }

  function paintHero() {
    const item = current();
    $('empty').hidden = !!item;
    $('hero').hidden = !item;
    $('lyrics').hidden = !item;
    $('now').classList.toggle('has-item', !!item);
    if (!item) { setAmbient(''); paintImmHero(); return; }
    updateAmbient(item);
    $('hero-title').textContent = item.title || '—';
    $('hero-artist').textContent = item.artist || '未知歌手';
    $('hero-album').textContent = item.album ? `《${item.album}》` : '';
    $('hero-kicker').textContent = audio.paused ? '已暂停' : '正在播放';
    $('p-title').textContent = item.title || '—';
    $('p-artist').textContent = item.artist || '';
    $('src-badge').textContent = item.kind === 'online' ? (SOURCE_LABEL[item.source] || '网易云音乐') : '本地文件';
    $('lrc-btn').hidden = item.kind !== 'local';
    $('online-lrc-btn').hidden = !(item.kind === 'online' && item.sid);
    setCover($('cover'), item);
    setCover($('p-cover'), item);
    document.title = item.title ? `${item.title} · Aurora 音乐` : 'Aurora · 音乐';
    if ('mediaSession' in navigator) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: item.title || '', artist: item.artist || '', album: item.album || '',
          artwork: item.cover && /^data:/.test(item.cover) ? [{ src: item.cover, sizes: '512x512' }] : []
        });
      } catch { /* ignore */ }
    }
    paintImmHero();
  }

  function paintProgress() {
    const d = audio.duration || (current()?.duration || 0) || 0;
    const c = audio.currentTime || 0;
    const pct = d > 0 ? Math.min(100, (c / d) * 100) : 0;
    $('bar-fill').style.width = pct + '%';
    $('bar-knob').style.left = pct + '%';
    $('bar').setAttribute('aria-valuenow', String(Math.round(pct)));
    $('t-cur').textContent = fmt(c);
    $('t-dur').textContent = fmt(d || (current()?.duration || 0));
    paintImmProgress();
  }

  function paintControls() {
    document.body.classList.toggle('playing', !audio.paused && !audio.ended);
    document.body.classList.toggle('muted-vol', audio.muted || audio.volume === 0);
    $('mode-btn').innerHTML = MODE_SVG[state.mode];
    $('mode-btn').title = `播放模式：${MODE_TEXT[state.mode]}`;
    $('mode-btn').classList.toggle('on', state.mode !== 'order');
    const volInput = $('vol');
    if (volInput && document.activeElement !== volInput) volInput.value = String(Math.round(audio.volume * 100));
    if (volInput) volInput.style.setProperty('--p', Math.round((audio.muted ? 0 : audio.volume) * 100) + '%');
    $('lyrics-toggle').classList.toggle('on', state.showLyrics);
    $('lyrics').classList.toggle('hide', !state.showLyrics);
    paintImmControls();
  }

  /* ------------------------------ 歌词 ------------------------------ */
  function parseLrc(text) {
    const lines = [];
    String(text || '').split(/\r?\n/).forEach((raw) => {
      const stamps = [];
      const re = /\[(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?\]/g;
      let m;
      let last = 0;
      while ((m = re.exec(raw))) {
        const min = Number(m[1]);
        const sec = Number(m[2]);
        const frac = Number((m[3] || '0').padEnd(3, '0')) / 1000;
        stamps.push(min * 60 + sec + frac);
        last = re.lastIndex;
      }
      const content = raw.slice(last).replace(/<\d{1,3}:\d{1,2}(?:[.:]\d{1,3})?>/g, '').trim();
      if (!stamps.length) return;
      stamps.forEach((t) => lines.push({ t, text: content }));
    });
    lines.sort((a, b) => a.t - b.t);
    return lines;
  }

  function mergeTranslation(lines, translation) {
    if (!translation) return lines;
    const tr = parseLrc(translation);
    return lines.map((l) => {
      const hit = tr.find((x) => Math.abs(x.t - l.t) < 0.05);
      return hit && hit.text ? { ...l, tr: hit.text } : l;
    });
  }

  function paintLyrics() {
    const box = $('lyrics-inner');
    box.innerHTML = '';
    const has = state.lyrics.length > 0;
    $('lyrics').classList.toggle('has', has);
    paintImmLyrics();
    if (!has) return;
    state.lyrics.forEach((l, i) => {
      const p = document.createElement('p');
      p.className = 'lyric-line';
      p.dataset.i = String(i);
      p.innerHTML = esc(l.text) + (l.tr ? `<span class="tr">${esc(l.tr)}</span>` : '');
      p.addEventListener('click', () => { seekTo(l.t); });
      box.appendChild(p);
    });
  }

  function highlightLyric() {
    const box = $('lyrics-inner');
    const nodes = box.children;
    const t = audio.currentTime + 0.05;
    let idx = -1;
    for (let i = 0; i < state.lyrics.length; i++) { if (state.lyrics[i].t <= t) idx = i; else break; }
    if (nodes.length) {
      for (let i = 0; i < nodes.length; i++) nodes[i].classList.toggle('on', i === idx);
      if (idx >= 0) {
        const el = nodes[idx];
        const scroller = $('lyrics');
        const target = el.offsetTop - scroller.clientHeight * 0.4;
        scroller.scrollTo({ top: Math.max(0, target), behavior: 'smooth' });
      }
    }
    highlightImmLyric(idx);
  }

  async function loadLyrics(item) {
    state.lyrics = [];
    state.lyricSource = '';
    paintLyrics();
    if (!item) return;
    if (item.kind === 'local') {
      const r = await music.lyric(item.id);
      if (current() !== item) return;
      if (r && r.ok && r.text) {
        state.lyrics = parseLrc(r.text);
        state.lyricSource = r.lrc || '同名歌词';
        if (!state.lyrics.length) state.lyricSource = '';
      }
      paintLyrics();
      if (!state.lyrics.length) {
        $('lyrics-empty').textContent = '暂无歌词 · 同名 .lrc 会自动关联，或点击「选择歌词文件」';
      }
    } else if (item.kind === 'online' && item.sid) {
      const source = item.source || 'netease';
      const r = await music.onlineLyric(source, item.sid);
      if (current() !== item) return;
      if (r && r.ok && r.text) {
        state.lyrics = mergeTranslation(parseLrc(r.text), r.translation);
        state.lyricSource = source === 'qq' ? 'QQ 音乐歌词' : '网易云歌词';
      }
      paintLyrics();
      if (!state.lyrics.length) $('lyrics-empty').textContent = '这首歌暂时没有歌词';
    }
  }

  /* ------------------------------ 播放 ------------------------------ */
  function persist() {
    music.saveState({ queue: state.queue.map((q) => q.id), index: state.index, mode: state.mode, volume: state.volume });
  }

  /** 在线曲目拿不到播放地址时的提示文案 */
  function unavailableText(item) {
    const source = (item && item.source) || 'netease';
    if (source === 'qq') return state.qqLogin.ok ? '当前 QQ 账号没有这首歌的播放权限（可能需要 QQ 音乐会员）' : '这是 QQ 音乐 VIP 曲目，登录 QQ 音乐会员账号后可播放';
    return state.login.ok ? '当前账号没有这首歌的播放权限（可能需要会员）' : '这首歌是 VIP 曲目，登录网易云后即可播放';
  }

  function playIndex(i) {
    if (!state.queue.length) return;
    if (i < 0) i = state.queue.length - 1;
    if (i >= state.queue.length) i = 0;
    state.index = i;
    const item = current();
    paintList();
    paintQueue();
    paintHero();
    paintControls();
    if (item.kind === 'online' && !item.src) {
      // 重启后恢复的在线曲目：地址是临时的，重新取一次
      const token = item.id;
      music.songUrl(item.source || 'netease', item.sid).then((r) => {
        const hit = current();
        if (r && r.ok && hit && hit.id === token) { hit.src = r.src; audio.src = hit.src; audio.play().catch(() => {}); }
        else if (hit && hit.id === token) toast(unavailableText(hit));
      }).catch(() => {});
    } else {
      audio.src = item.src;
      audio.play().catch(() => { /* 用户手势缺失时保持暂停状态 */ });
    }
    persist();
    loadLyrics(item);
  }

  function next(auto) {
    if (!state.queue.length) return;
    if (state.mode === 'one' && auto) { playIndex(state.index); return; }
    if (state.mode === 'shuffle' && state.queue.length > 1) {
      if (!state.shuffleOrder.length) state.shuffleOrder = shuffle(state.queue.map((_q, i) => i).filter((i) => i !== state.index));
      const i = state.shuffleOrder.shift();
      playIndex(i);
      return;
    }
    playIndex(state.index + 1);
  }

  function prev() {
    if (!state.queue.length) return;
    if (audio.currentTime > 3) { seekTo(0); return; }
    playIndex(state.index - 1);
  }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function enqueue(item, andPlay) {
    const i = state.queue.findIndex((q) => q.kind === item.kind && q.id === item.id);
    if (i < 0) state.queue.push(item);
    if (andPlay) playIndex(i < 0 ? state.queue.length - 1 : i);
    else { paintQueue(); persist(); toast('已加入播放队列'); }
  }

  function removeFromQueue(i) {
    if (i < 0 || i >= state.queue.length) return;
    const wasCurrent = i === state.index;
    state.queue.splice(i, 1);
    state.shuffleOrder = state.shuffleOrder.filter((x) => x !== i).map((x) => (x > i ? x - 1 : x));
    if (wasCurrent) {
      if (!state.queue.length) { state.index = -1; stopPlayback(); }
      else playIndex(Math.min(i, state.queue.length - 1));
      return;
    }
    if (i < state.index) state.index -= 1;
    paintQueue();
    paintList();
    persist();
  }

  function stopPlayback() {
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    paintHero();
    paintQueue();
    paintList();
    paintControls();
    paintProgress();
    persist();
  }

  function playLocal(track) {
    // 曲库点播：把整张曲库补进队列（已有的不重复加），这样「上一首 / 下一首」可以顺着曲库切歌
    state.tracks.forEach((t) => {
      if (!state.queue.some((q) => q.kind === 'local' && q.id === t.id)) {
        state.queue.push({ kind: 'local', id: t.id, title: t.title, artist: t.artist, album: t.album, duration: t.duration, src: t.src, path: t.path, size: t.size });
      }
    });
    const i = state.queue.findIndex((q) => q.kind === 'local' && q.id === track.id);
    playIndex(i >= 0 ? i : 0);
    if (!coverCache.has(track.id)) loadCover({ ...track, kind: 'local' });
  }

  async function playOnline(song) {
    if (!song) return;
    const source = song.source === 'qq' ? 'qq' : 'netease';
    const sid = String(song.sid != null && song.sid !== '' ? song.sid : (song.id != null ? song.id : (song.neteaseId || '')));
    const qid = `${idPrefix(source)}${sid}`;
    toast(`正在获取《${song.title}》…`);
    const r = await music.songUrl(source, sid);
    if (!r || !r.ok) {
      toast(unavailableText({ source }));
      return;
    }
    let meta = { title: song.title || '', artist: song.artist || '', album: song.album || '', duration: Number(song.duration) || 0, cover: song.cover || '' };
    if (source === 'netease' && !meta.cover) {
      const d = await music.songDetail('netease', sid).catch(() => null);
      if (d) meta = { ...meta, title: meta.title || d.title || '', artist: meta.artist || d.artist || '', album: meta.album || d.album || '', duration: meta.duration || d.duration || 0, cover: d.pic || '' };
    }
    const neteaseId = source === 'netease' ? Number(sid) || 0 : 0;
    music.onlineAdd({ source, sid, title: meta.title, artist: meta.artist, album: meta.album, duration: meta.duration, cover: meta.cover || '', url: r.url });
    const item = { kind: 'online', id: qid, source, sid, neteaseId, title: meta.title, artist: meta.artist, album: meta.album, duration: meta.duration, src: r.src, cover: meta.cover || '' };
    const rec = { id: qid, source, sid, neteaseId, title: item.title, artist: item.artist, album: item.album, duration: item.duration, cover: item.cover };
    const hit = state.recent.find((x) => x.id === qid);
    if (hit) Object.assign(hit, rec);
    else state.recent.unshift(rec);
    state.recent = state.recent.slice(0, 100);
    const i = state.queue.findIndex((q) => q.kind === 'online' && q.id === qid);
    if (i >= 0) { state.queue[i] = item; playIndex(i); } else enqueue(item, true);
    if (state.view === 'recent') paintList();
  }

  function removeTrack(id) {
    music.remove([id]);
    state.tracks = state.tracks.filter((t) => t.id !== id);
    state.queue = state.queue.filter((q) => !(q.kind === 'local' && q.id === id));
    if (state.index >= state.queue.length) state.index = state.queue.length - 1;
    paintList();
    paintQueue();
    persist();
  }

  function removeRecent(item) {
    const id = typeof item === 'string' ? item : item.id;
    state.recent = state.recent.filter((x) => x.id !== id);
    paintList();
  }

  function seekTo(t) {
    if (!isFinite(t)) return;
    audio.currentTime = Math.max(0, Math.min(audio.duration || 0, t));
    paintProgress();
  }

  /* ------------------------------ 控件事件 ------------------------------ */
  $('play-btn').addEventListener('click', () => {
    if (!audio.src) { if (state.queue.length) playIndex(Math.max(0, state.index)); return; }
    if (audio.paused) audio.play().catch(() => {}); else audio.pause();
  });
  $('next-btn').addEventListener('click', () => next(false));
  $('prev-btn').addEventListener('click', prev);
  $('mode-btn').addEventListener('click', () => {
    const order = ['order', 'one', 'shuffle'];
    state.mode = order[(order.indexOf(state.mode) + 1) % order.length];
    state.shuffleOrder = [];
    paintControls();
    persist();
    toast(MODE_TEXT[state.mode]);
  });
  $('lyrics-toggle').addEventListener('click', () => { state.showLyrics = !state.showLyrics; paintControls(); });
  $('vol').addEventListener('input', (e) => {
    audio.volume = Number(e.target.value) / 100;
    audio.muted = audio.volume === 0;
    state.volume = audio.volume;
    paintControls();
    persist();
  });
  $('vol-btn').addEventListener('click', () => {
    audio.muted = !audio.muted;
    if (!audio.muted && audio.volume === 0) { audio.volume = 0.5; $('vol').value = '50'; }
    paintControls();
  });

  /* 进度条拖动 */
  (() => {
    const bar = $('bar');
    let dragging = false;
    const pct = (e) => {
      const r = bar.getBoundingClientRect();
      return Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    };
    const move = (e) => {
      if (!dragging) return;
      const d = audio.duration || current()?.duration || 0;
      const p = pct(e);
      $('bar-fill').style.width = p * 100 + '%';
      $('bar-knob').style.left = p * 100 + '%';
      if (d > 0) $('t-cur').textContent = fmt(p * d);
    };
    const up = (e) => {
      if (!dragging) return;
      dragging = false;
      bar.classList.remove('drag');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      const d = audio.duration || current()?.duration || 0;
      if (d > 0) seekTo(pct(e) * d);
    };
    bar.addEventListener('pointerdown', (e) => {
      dragging = true;
      bar.classList.add('drag');
      move(e);
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
    });
  })();

  /* ------------------------------ 沉浸模式 ------------------------------ */
  let immLyricIdx = -2;
  let immIdleTimer = 0;
  let immBarDragging = false;
  let immMotionOn = false;
  let immRaf = 0;
  let immTargetX = 0, immTargetY = 0, immCurX = 0, immCurY = 0;
  const immReduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function applyImmCover(url) {
    const cover = $('imm-cover');
    const img = $('imm-cover-img');
    const lab = $('imm-vinyl-label');
    const vimg = $('imm-vinyl-img');
    const bg = $('imm-bg-cover');
    const ok = !!url;
    cover.classList.toggle('has-img', ok);
    lab.classList.toggle('has-img', ok);
    if (!ok) {
      if (img.dataset.src) { img.removeAttribute('src'); delete img.dataset.src; }
      if (vimg.dataset.src) { vimg.removeAttribute('src'); delete vimg.dataset.src; }
      if (bg) { bg.classList.remove('has'); bg.style.backgroundImage = ''; delete bg.dataset.src; }
      return;
    }
    if (img.dataset.src !== url) { img.dataset.src = url; img.src = url; }
    if (vimg.dataset.src !== url) { vimg.dataset.src = url; vimg.src = url; }
    if (bg && bg.dataset.src !== url) {
      bg.dataset.src = url;
      bg.style.backgroundImage = `url("${url.replace(/["\\]/g, '\\$&')}")`;
      bg.classList.add('has');
    }
  }

  function paintImmHero() {
    const item = current();
    const imm = $('imm');
    if (!imm) return;
    if (!item) { if (state.imm) closeImm(); return; }
    $('imm-title').textContent = item.title || '—';
    $('imm-artist').textContent = item.artist || '未知歌手';
    $('imm-album').textContent = item.album ? `《${item.album}》` : '';
    $('imm-src').textContent = item.kind === 'online' ? (SOURCE_LABEL[item.source] || '网易云音乐') : '本地文件';
    $('imm-kicker').textContent = audio.paused ? 'PAUSED' : 'NOW PLAYING';
    let url = '';
    if (item.cover && /^(https?:|data:)/.test(item.cover)) url = item.cover;
    else if (item.kind === 'local') {
      if (!coverCache.has(item.id)) {
        applyImmCover('');
        loadCover({ ...item, kind: 'local' });
        return;
      }
      url = coverCache.get(item.id) || '';
    }
    applyImmCover(url);
  }

  function paintImmProgress() {
    if (!state.imm || immBarDragging) return;
    const d = audio.duration || (current()?.duration || 0) || 0;
    const c = audio.currentTime || 0;
    const pct = d > 0 ? Math.min(100, (c / d) * 100) : 0;
    $('imm-bar-fill').style.width = pct + '%';
    $('imm-bar-knob').style.left = pct + '%';
    $('imm-bar').setAttribute('aria-valuenow', String(Math.round(pct)));
    $('imm-cur').textContent = fmt(c);
    $('imm-dur').textContent = fmt(d);
  }

  function paintImmControls() {
    const imm = $('imm');
    if (!imm) return;
    const playing = !audio.paused && !audio.ended;
    imm.classList.toggle('playing', playing);
    imm.classList.toggle('muted', audio.muted || audio.volume === 0);
    if (!playing) imm.classList.remove('idle');
    $('imm-kicker').textContent = playing ? 'NOW PLAYING' : 'PAUSED';
    $('imm-mode').innerHTML = MODE_SVG[state.mode];
    $('imm-mode').title = `播放模式：${MODE_TEXT[state.mode]}`;
    $('imm-mode').classList.toggle('on', state.mode !== 'order');
    const vol = $('imm-vol');
    const pct = Math.round((audio.muted ? 0 : audio.volume) * 100);
    if (document.activeElement !== vol) vol.value = String(pct);
    vol.style.setProperty('--p', pct + '%');
    $('imm-qinfo').textContent = state.queue.length
      ? `队列 ${Math.max(0, state.index + 1)} / ${state.queue.length} · ${MODE_TEXT[state.mode]}`
      : '';
  }

  function lyricIndexNow() {
    const t = audio.currentTime + 0.05;
    let idx = -1;
    for (let i = 0; i < state.lyrics.length; i++) { if (state.lyrics[i].t <= t) idx = i; else break; }
    return idx;
  }

  function paintImmLyrics() {
    const track = $('imm-lyrics-track');
    const wrap = $('imm-lyrics');
    if (!track || !wrap) return;
    track.innerHTML = '';
    track.style.transform = '';
    immLyricIdx = -2;
    const has = state.lyrics.length > 0;
    wrap.classList.toggle('has', has);
    if (!has) return;
    state.lyrics.forEach((l, i) => {
      const p = document.createElement('p');
      p.className = 'imm-line';
      p.dataset.i = String(i);
      p.innerHTML = (l.text ? esc(l.text) : '♪') + (l.tr ? `<span class="tr">${esc(l.tr)}</span>` : '');
      p.addEventListener('click', () => { seekTo(l.t); });
      track.appendChild(p);
    });
    if (state.imm) requestAnimationFrame(() => { if (state.imm) highlightImmLyric(lyricIndexNow(), true); });
  }

  function highlightImmLyric(idx, force) {
    if (!state.imm && !force) return;
    const wrap = $('imm-lyrics-view');
    const track = $('imm-lyrics-track');
    if (!wrap || !track || !track.children.length) return;
    if (idx === immLyricIdx && !force) return;
    immLyricIdx = idx;
    const nodes = track.children;
    for (let i = 0; i < nodes.length; i++) {
      nodes[i].classList.toggle('on', i === idx);
      nodes[i].classList.toggle('past', idx >= 0 && i < idx);
    }
    const cur = idx >= 0 && idx < nodes.length ? nodes[idx] : null;
    const h = wrap.clientHeight;
    const y = cur ? h * 0.42 - (cur.offsetTop + cur.offsetHeight / 2) : 4;
    track.style.transform = `translate3d(0, ${Math.round(y)}px, 0)`;
  }

  function resetImmIdle() {
    const imm = $('imm');
    imm.classList.remove('idle');
    clearTimeout(immIdleTimer);
    immIdleTimer = setTimeout(() => {
      if (state.imm && !audio.paused) imm.classList.add('idle');
    }, 3200);
  }

  function startImmMotion() {
    if (immMotionOn || immReduceMotion()) return;
    immMotionOn = true;
    immTargetX = immTargetY = immCurX = immCurY = 0;
    const loop = () => {
      if (!immMotionOn) return;
      immCurX += (immTargetX - immCurX) * 0.09;
      immCurY += (immTargetY - immCurY) * 0.09;
      const deck = $('imm-deck');
      const moving = Math.abs(immTargetX) > 0.0005 || Math.abs(immTargetY) > 0.0005 || Math.abs(immCurX) > 0.0005 || Math.abs(immCurY) > 0.0005;
      if (deck) {
        if (moving) deck.style.transform = `rotateX(${(-immCurY * 4.5).toFixed(3)}deg) rotateY(${(immCurX * 6.5).toFixed(3)}deg)`;
        else if (deck.style.transform) deck.style.transform = '';
      }
      immRaf = requestAnimationFrame(loop);
    };
    immRaf = requestAnimationFrame(loop);
  }

  function stopImmMotion() {
    immMotionOn = false;
    cancelAnimationFrame(immRaf);
    immTargetX = immTargetY = immCurX = immCurY = 0;
    const deck = $('imm-deck');
    if (deck) deck.style.transform = '';
  }

  function toggleImmFs() {
    if (document.fullscreenElement) { document.exitFullscreen().catch(() => {}); return; }
    const el = document.documentElement;
    if (el.requestFullscreen) el.requestFullscreen().catch(() => toast('当前窗口不支持全屏'));
    else toast('当前窗口不支持全屏');
  }

  function openImm() {
    const item = current();
    if (!item) { toast('先播放一首歌，再进入沉浸模式'); return; }
    if (state.imm) return;
    state.imm = true;
    const imm = $('imm');
    imm.hidden = false;
    document.body.classList.add('imm-on');
    immLyricIdx = -2;
    paintImmHero();
    paintImmControls();
    paintImmProgress();
    paintImmLyrics();
    highlightImmLyric(lyricIndexNow(), true);
    imm.classList.remove('idle');
    resetImmIdle();
    startImmMotion();
  }

  function closeImm() {
    if (!state.imm) return;
    state.imm = false;
    const imm = $('imm');
    imm.hidden = true;
    imm.classList.remove('idle', 'playing', 'muted');
    document.body.classList.remove('imm-on');
    clearTimeout(immIdleTimer);
    stopImmMotion();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }

  $('imm-btn').addEventListener('click', openImm);
  $('imm-open').addEventListener('click', openImm);
  $('imm-exit').addEventListener('click', closeImm);
  $('imm-fs').addEventListener('click', toggleImmFs);
  $('imm-play').addEventListener('click', () => $('play-btn').click());
  $('imm-prev').addEventListener('click', () => $('prev-btn').click());
  $('imm-next').addEventListener('click', () => $('next-btn').click());
  $('imm-mode').addEventListener('click', () => $('mode-btn').click());
  $('imm-vol-btn').addEventListener('click', () => $('vol-btn').click());
  $('imm-cover-img').addEventListener('error', () => { $('imm-cover').classList.remove('has-img'); });
  $('imm-vinyl-img').addEventListener('error', () => { $('imm-vinyl-label').classList.remove('has-img'); });
  $('cover').addEventListener('dblclick', openImm);
  $('p-cover').addEventListener('dblclick', openImm);
  $('imm-vol').addEventListener('input', (e) => {
    const v = Number(e.target.value);
    audio.volume = v / 100;
    audio.muted = audio.volume === 0;
    state.volume = audio.volume;
    $('vol').value = String(v);
    paintControls();
    persist();
  });
  $('imm').addEventListener('pointermove', (e) => {
    if (!state.imm) return;
    resetImmIdle();
    if (immReduceMotion()) return;
    immTargetX = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth - 0.5) * 2));
    immTargetY = Math.max(-1, Math.min(1, (e.clientY / window.innerHeight - 0.5) * 2));
  });
  $('imm').addEventListener('pointerleave', () => { immTargetX = 0; immTargetY = 0; });
  $('imm').addEventListener('pointerdown', resetImmIdle, { passive: true });
  window.addEventListener('resize', () => {
    if (state.imm && $('imm-lyrics-track').children.length) highlightImmLyric(immLyricIdx, true);
  });
  document.addEventListener('fullscreenchange', () => {
    const btn = $('imm-fs');
    if (!btn) return;
    const on = !!document.fullscreenElement;
    btn.classList.toggle('on', on);
    btn.title = on ? '退出全屏（F）' : '全屏（F）';
    btn.setAttribute('aria-label', on ? '退出全屏' : '全屏');
  });

  /* 沉浸模式进度条拖动 */
  (() => {
    const bar = $('imm-bar');
    let dragging = false;
    const pct = (e) => {
      const r = bar.getBoundingClientRect();
      return Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    };
    const move = (e) => {
      if (!dragging) return;
      const d = audio.duration || current()?.duration || 0;
      const p = pct(e);
      $('imm-bar-fill').style.width = p * 100 + '%';
      $('imm-bar-knob').style.left = p * 100 + '%';
      if (d > 0) $('imm-cur').textContent = fmt(p * d);
    };
    const up = (e) => {
      if (!dragging) return;
      dragging = false;
      immBarDragging = false;
      bar.classList.remove('drag');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      const d = audio.duration || current()?.duration || 0;
      if (d > 0) seekTo(pct(e) * d);
    };
    bar.addEventListener('pointerdown', (e) => {
      dragging = true;
      immBarDragging = true;
      bar.classList.add('drag');
      move(e);
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
    });
  })();

  /* 添加音乐 */
  /** 后台读取新加入本地曲目的 ID3/FLAC/M4A 标签（标题、歌手、专辑、封面）并回填 */
  async function hydrateTags(list) {
    for (const t of list || []) {
      if (!t || coverCache.has(t.id)) continue;
      await loadCover({ ...t, kind: 'local' });
    }
  }
  let addBtn = $('add-btn');
  async function addMusic() {
    const list = await music.pick();
    if (list && list.length) {
      const fresh = [];
      list.forEach((t) => { if (!state.tracks.some((x) => x.id === t.id)) { state.tracks.push(t); fresh.push(t); } });
      paintList();
      toast(`已添加 ${list.length} 首`);
      addBtn.setDone(true);
      setTimeout(() => addBtn.setDone(false), 1800);
      hydrateTags(fresh);
    }
  }
  if (window.DawnUI) {
    const fbtn = DawnUI.follow({ label: '添加音乐', doneLabel: '已添加', onClick: addMusic });
    fbtn.id = 'add-btn';
    addBtn.replaceWith(fbtn);
    addBtn = fbtn;
  } else {
    addBtn.addEventListener('click', addMusic);
  }
  $('empty-add').addEventListener('click', addMusic);

  /* 拖入文件 */
  function onDrop(e) {
    e.preventDefault();
    document.body.classList.remove('dragover');
    $('now').classList.remove('dragover');
    const files = Array.from(e.dataTransfer && e.dataTransfer.files ? e.dataTransfer.files : []);
    const paths = files.map((f) => music.pathForFile(f)).filter(Boolean);
    if (paths.length) music.addPaths(paths).then((list) => {
      const fresh = [];
      (list || []).forEach((t) => { if (!state.tracks.some((x) => x.id === t.id)) { state.tracks.push(t); fresh.push(t); } });
      paintList();
      if (list && list.length) { toast(`已添加 ${list.length} 首`); hydrateTags(fresh); }
    });
  }
  window.addEventListener('dragover', (e) => { e.preventDefault(); $('now').classList.add('dragover'); });
  window.addEventListener('dragleave', (e) => { if (!e.relatedTarget) $('now').classList.remove('dragover'); });
  window.addEventListener('drop', onDrop);

  /* 歌词文件 */
  $('lrc-btn').addEventListener('click', async () => {
    const item = current();
    if (!item || item.kind !== 'local') return;
    const r = await music.pickLrc(item.id);
    if (r && r.ok) {
      state.lyrics = parseLrc(r.text || '');
      state.lyricSource = '本地歌词';
      paintLyrics();
      if (!state.lyrics.length) toast('歌词文件没有可识别的时间轴');
    }
  });
  $('online-lrc-btn').addEventListener('click', () => { const item = current(); if (item) loadLyrics(item); });

  /* 清空 */
  $('q-clear-btn').addEventListener('click', () => { state.queue = []; state.index = -1; stopPlayback(); });
  $('clear-online').addEventListener('click', () => { if (state.query) runSearch(state.query); });

  /* 分段控制器 */
  const seg = DawnUI.segmented({
    items: [{ key: 'local', label: '本地音乐' }, { key: 'online', label: '搜索结果' }, { key: 'recent', label: '最近在线' }],
    value: 'local',
    onChange: (key) => { state.view = key; paintList(); $('clear-online').hidden = key !== 'online'; }
  });
  $('seg').appendChild(seg);
  $('clear-online').hidden = true;

  /* 音源切换（网易云 / QQ 音乐） */
  const srcSeg = DawnUI.segmented({
    items: [{ key: 'netease', label: '网易云' }, { key: 'qq', label: 'QQ 音乐' }],
    value: 'netease',
    onChange: (key) => switchSource(key)
  });
  $('src-seg').appendChild(srcSeg);
  $('q').placeholder = SOURCE_PLACEHOLDER[state.source];

  function switchSource(key) {
    const next = key === 'qq' ? 'qq' : 'netease';
    if (next === state.source) return;
    state.source = next;
    $('q').placeholder = SOURCE_PLACEHOLDER[next];
    state.online = [];
    $('clear-online').hidden = true;
    if (state.query) runSearch(state.query);
    else if (state.view === 'online') paintList();
    toast(`已切换到 ${SOURCE_LABEL[next]}`);
  }

  /* 在线搜索 */
  let searchTimer = 0;
  let searchSeq = 0;
  async function runSearch(v) {
    const source = state.source;
    const seq = ++searchSeq;
    if (state.view === 'online') $('side-hint').textContent = '搜索中…';
    const r = await music.search(source, v, 30, 0).catch(() => null);
    if (seq !== searchSeq) return;
    if (!r || !r.ok) {
      state.online = [];
      if (state.view === 'online') paintList();
      toast(source === 'qq' ? 'QQ 音乐搜索失败，请稍后重试' : '搜索失败，请检查网络');
      return;
    }
    state.online = (r.songs || []).map((s) => ({ ...s, source, sid: String(s.id) }));
    state.query = v;
    seg.setValue('online');
    state.view = 'online';
    $('clear-online').hidden = false;
    paintList();
    $('side-hint').textContent = r.total ? `共 ${r.total} 条结果` : '没有结果';
  }
  $('q').addEventListener('input', (e) => {
    const v = e.target.value.trim();
    $('q-clear').hidden = !v;
    clearTimeout(searchTimer);
    if (!v) { state.online = []; state.query = ''; if (state.view === 'online') paintList(); return; }
    searchTimer = setTimeout(() => runSearch(v), 400);
  });
  $('q-clear').addEventListener('click', () => { $('q').value = ''; $('q-clear').hidden = true; clearOnlineResults(); });
  function clearOnlineResults() { state.online = []; state.query = ''; if (state.view === 'online') paintList(); }

  /* 登录（网易云音乐 / QQ 音乐，都是扫码；两个账号各自独立，顶栏各自显示头像和昵称） */
  const blankAcc = () => ({ ok: false, nickname: '', userId: 0, avatar: '' });
  const normAcc = (r) => (r && r.ok ? { ok: true, nickname: String(r.nickname || ''), userId: Number(r.userId) || 0, avatar: String(r.avatar || '') } : blankAcc());
  const accKey = (source) => (source === 'qq' ? 'qqLogin' : 'login');
  const accEls = (source) => {
    const qq = source === 'qq';
    return { btn: $(qq ? 'qq-login-btn' : 'login-btn'), av: $(qq ? 'qq-login-av' : 'login-av'), label: $(qq ? 'qq-login-label' : 'login-label') };
  };
  function paintAvatar(avEl, acc) {
    const url = acc && acc.avatar && /^(https?:|data:)/.test(acc.avatar) ? acc.avatar : '';
    const ch = (acc && acc.nickname ? Array.from(acc.nickname.trim())[0] : '') || '';
    const fallback = () => { avEl.classList.remove('has-img'); avEl.textContent = ch ? ch.toUpperCase() : '♪'; };
    if (!url) { fallback(); return; }
    avEl.classList.add('has-img');
    avEl.textContent = '';
    const img = new Image();
    img.alt = '';
    img.referrerPolicy = 'no-referrer';
    img.onload = () => { if (avEl.contains(img)) avEl.classList.add('has-img'); };
    img.onerror = () => { if (avEl.contains(img)) fallback(); };
    img.src = url;
    avEl.appendChild(img);
  }
  function renderOneLogin(source) {
    const el = accEls(source);
    const acc = state[accKey(source)] || blankAcc();
    const label = SOURCE_LABEL[source];
    if (acc.ok) {
      const nick = acc.nickname || '';
      el.btn.classList.add('out');
      el.label.textContent = nick || joinSrc('已登录', source);
      el.btn.title = `${joinSrc('已登录', source)}${nick ? '：' + nick : ''}（点击退出）`;
      el.btn.dataset.user = nick;
      paintAvatar(el.av, acc);
    } else {
      el.btn.classList.remove('out');
      el.label.textContent = LOGIN_TEXT[source];
      el.btn.title = joinSrc('扫码登录', source);
      delete el.btn.dataset.user;
      el.av.classList.remove('has-img');
      el.av.textContent = '';
    }
  }
  function renderLogin() {
    renderOneLogin('netease');
    renderOneLogin('qq');
  }
  async function refreshLogin() {
    let a = await music.accounts().catch(() => null);
    if (!a || !a.ok) {
      const [n, q] = await Promise.all([
        music.loginStatus('netease').catch(() => null),
        music.loginStatus('qq').catch(() => null)
      ]);
      a = { netease: n, qq: q };
    }
    state.login = normAcc(a && a.netease);
    state.qqLogin = normAcc(a && a.qq);
    renderLogin();
    return { netease: state.login, qq: state.qqLogin };
  }
  renderLogin();
  refreshLogin();

  let qrKey = '';
  let qrTimer = 0;
  let qrRun = 0;
  let qrSource = 'netease';
  function stopQrPoll() { clearTimeout(qrTimer); qrTimer = 0; }

  async function openQr(source) {
    const src = source === 'qq' ? 'qq' : 'netease';
    const acc = state[accKey(src)] || blankAcc();
    const label = SOURCE_LABEL[src];
    if (acc.ok) {
      if (confirm(`${joinSrc('退出', src, '登录')}（${acc.nickname || '当前账号'}）？`)) {
        await music.logout(src).catch(() => null);
        await refreshLogin();
        toast(joinSrc('已退出', src));
      }
      return;
    }
    qrSource = src;
    const run = ++qrRun;
    stopQrPoll();
    $('qr-modal').hidden = false;
    $('qr-title').textContent = QR_TITLE[src];
    $('qr-hint').textContent = LOGIN_HINT[src];
    $('qr-img').removeAttribute('src');
    $('qr-img').hidden = true;
    $('qr-status').textContent = '正在获取二维码…';
    $('qr-refresh').hidden = true;
    const r = await music.qrKey(src).catch(() => null);
    if (run !== qrRun) return;
    if (!r || !r.ok) {
      $('qr-status').textContent = '获取二维码失败，请检查网络后重试';
      $('qr-refresh').hidden = false;
      return;
    }
    qrKey = r.key;
    const qrSrc = r.qr || `https://api.qrserver.com/v1/create-qr-code/?size=170x170&margin=0&data=${encodeURIComponent(r.loginUrl)}`;
    $('qr-img').src = qrSrc;
    $('qr-img').hidden = false;
    $('qr-status').textContent = QR_WAIT_TEXT[src];
    let errors = 0;
    const poll = async () => {
      if (run !== qrRun) return;
      const p = await music.qrPoll(qrKey, src).catch(() => null);
      if (run !== qrRun) return;
      if (!p) { errors += 1; if (errors > 40) { $('qr-status').textContent = '网络超时，请点击刷新二维码重试'; $('qr-refresh').hidden = false; return; } qrTimer = setTimeout(poll, 2500); return; }
      errors = 0;
      if (p.code === 803) {
        if (p.ok) {
          state[accKey(src)] = normAcc(p);
          $('qr-status').textContent = p.nickname ? `登录成功：${p.nickname}` : '登录成功';
          renderLogin();
          refreshLogin();
          toast(p.nickname ? `${joinSrc('已登录', src)}：${p.nickname}` : joinSrc('已登录', src));
          setTimeout(() => { if (run === qrRun) $('qr-modal').hidden = true; }, 900);
        } else {
          $('qr-status').textContent = p.message || '登录校验失败，请刷新二维码重试';
          $('qr-refresh').hidden = false;
        }
        return;
      }
      if (p.code === 802) $('qr-status').textContent = '已扫码，请在手机上点确认';
      else if (p.code === 800) { $('qr-status').textContent = '二维码已过期，请点击刷新二维码'; $('qr-refresh').hidden = false; return; }
      else if (p.code !== 801) $('qr-status').textContent = p.message || QR_WAIT_TEXT[src];
      qrTimer = setTimeout(poll, 2500);
    };
    qrTimer = setTimeout(poll, src === 'qq' ? 2000 : 1800);
  }
  $('login-btn').addEventListener('click', () => openQr('netease'));
  $('qq-login-btn').addEventListener('click', () => openQr('qq'));
  $('qr-refresh').addEventListener('click', () => { if (qrSource === 'qq') openQr('qq'); else openQr('netease'); });
  const closeQr = () => { qrRun++; stopQrPoll(); $('qr-modal').hidden = true; };
  $('qr-close').addEventListener('click', closeQr);
  $('qr-modal').addEventListener('click', (e) => { if (e.target === $('qr-modal')) closeQr(); });

  /* 键盘 */
  window.addEventListener('keydown', (e) => {
    if (state.imm && e.code === 'Escape') { e.preventDefault(); closeImm(); return; }
    if (state.imm && e.code === 'KeyF' && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); toggleImmFs(); return; }
    if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (e.code === 'Space') { e.preventDefault(); $('play-btn').click(); }
    else if (e.code === 'ArrowRight') seekTo(audio.currentTime + 5);
    else if (e.code === 'ArrowLeft') seekTo(audio.currentTime - 5);
    else if (e.code === 'ArrowUp') { e.preventDefault(); const v = Math.min(100, Math.round(audio.volume * 100) + 5); audio.volume = v / 100; $('vol').value = v; state.volume = audio.volume; paintControls(); persist(); }
    else if (e.code === 'ArrowDown') { e.preventDefault(); const v = Math.max(0, Math.round(audio.volume * 100) - 5); audio.volume = v / 100; $('vol').value = v; state.volume = audio.volume; paintControls(); persist(); }
    else if (e.ctrlKey && e.code === 'KeyN') next(false);
    else if (e.ctrlKey && e.code === 'KeyP') prev();
  });

  /* 媒体键 */
  if ('mediaSession' in navigator) {
    try {
      navigator.mediaSession.setActionHandler('play', () => audio.play().catch(() => {}));
      navigator.mediaSession.setActionHandler('pause', () => audio.pause());
      navigator.mediaSession.setActionHandler('nexttrack', () => next(false));
      navigator.mediaSession.setActionHandler('previoustrack', () => prev());
    } catch { /* ignore */ }
  }

  /* ------------------------------ audio 事件 ------------------------------ */
  audio.addEventListener('loadedmetadata', () => {
    const item = current();
    if (item && !item.duration && audio.duration) {
      item.duration = audio.duration;
      const tr = state.tracks.find((t) => t.id === item.id && item.kind === 'local');
      if (tr) { tr.duration = Math.round(audio.duration); music.update(item.id, { duration: audio.duration }); }
      paintList();
      paintQueue();
    }
    paintProgress();
  });
  audio.addEventListener('timeupdate', () => { paintProgress(); if (state.showLyrics || state.imm) highlightLyric(); });
  audio.addEventListener('play', () => { paintControls(); paintHero(); });
  audio.addEventListener('pause', () => { paintControls(); paintHero(); });
  audio.addEventListener('ended', () => next(true));
  audio.addEventListener('error', async () => {
    const item = current();
    if (!item || !audio.src) return;
    if (item.kind === 'online' && item.sid && !item._retried) {
      item._retried = true;
      const r = await music.songUrl(item.source || 'netease', item.sid).catch(() => null);
      if (r && r.ok) { item.src = r.src; audio.src = item.src; audio.play().catch(() => {}); return; }
      toast(unavailableText(item));
      next(true);
      return;
    }
    if (item.kind === 'local') toast('无法播放：文件可能已被移动或删除');
  });

  /* ------------------------------ 初始化 ------------------------------ */
  (async function init() {
    const lib = await music.library();
    state.tracks = (lib.tracks || []).map((t) => ({ ...t }));
    state.mode = lib.mode || 'order';
    state.volume = lib.volume ?? 0.8;
    audio.volume = state.volume;
    $('vol').value = String(Math.round(state.volume * 100));
    const byId = new Map(state.tracks.map((t) => [t.id, t]));
    const onlineById = new Map((lib.online || []).map((o) => [o.id, o]));
    const toOnlineItem = (o) => ({
      kind: 'online', id: o.id, source: o.source === 'qq' ? 'qq' : 'netease', sid: String(o.sid != null ? o.sid : (o.neteaseId || '')),
      neteaseId: o.neteaseId || 0, title: o.title, artist: o.artist, album: o.album, duration: o.duration, src: o.src || '', cover: o.cover || ''
    });
    state.queue = (lib.queue || []).map((id) => {
      const t = byId.get(id);
      if (t) return { kind: 'local', id: t.id, title: t.title, artist: t.artist, album: t.album, duration: t.duration, src: t.src, path: t.path, size: t.size };
      const o = onlineById.get(id) || (lib.online || []).find((x) => String(x.id).replace(/^[nq]/, '') === String(id).replace(/^[nq]/, ''));
      if (o) return toOnlineItem(o);
      return null;
    }).filter(Boolean);
    state.recent = (lib.online || []).map((o) => ({
      id: o.id, source: o.source === 'qq' ? 'qq' : 'netease', sid: String(o.sid != null ? o.sid : (o.neteaseId || '')), neteaseId: o.neteaseId || 0,
      title: o.title, artist: o.artist, album: o.album, duration: o.duration, cover: o.cover || ''
    }));
    state.index = Number.isFinite(lib.index) ? lib.index : -1;
    if (state.index >= state.queue.length) state.index = state.queue.length - 1;
    paintList();
    paintQueue();
    paintControls();
    paintProgress();
    if (current()) {
      paintHero();
      loadLyrics(current());
      if (current().kind === 'local') loadCover(current());
      if (current().kind === 'online' && !current().src) music.songUrl(current().source || 'netease', current().sid).then((r) => { if (r && r.ok) { current().src = r.src; } });
    }
  })();

  window.__auroraMusicPage = {
    state,
    openLocal: (i) => playLocal(state.tracks[i]),
    openOnlineResult: (i) => playOnline(state.online[i]),
    playOnlineForTest: async (i) => { await playOnline(state.online[i]); return { queue: state.queue.length, index: state.index, playing: !audio.paused, src: audio.src }; },
    setSource: (key) => { srcSeg.setValue(key); switchSource(key); return state.source; },
    renderLogin,
    refreshLogin,
    openQr,
    addPaths: async (paths) => {
      const list = await music.addPaths(paths || []);
      const fresh = [];
      (list || []).forEach((t) => { if (!state.tracks.some((x) => x.id === t.id)) { state.tracks.push(t); fresh.push(t); } });
      paintList();
      await hydrateTags(fresh);
      return state.tracks;
    },
    snap: () => ({
      tracks: state.tracks.length, queue: state.queue.length, index: state.index, view: state.view, mode: state.mode, source: state.source,
      title: document.title, playing: !audio.paused, src: audio.src, lyricLines: state.lyrics.length, imm: state.imm, login: state.login, qqLogin: state.qqLogin
    })
  };
})();
