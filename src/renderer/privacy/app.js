'use strict';

(function () {
  const api = window.auroraPrivacy;
  const $ = (id) => document.getElementById(id);

  // 主题：跟随 URL ?theme=dark 或系统主题
  try {
    const q = new URLSearchParams(location.search);
    const qt = q.get('theme');
    const sysDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.dataset.theme = qt === 'dark' || (!qt && sysDark) ? 'dark' : 'light';
  } catch { /* ignore */ }

  function bindSwitch(id, key, invert = false) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('change', async () => {
      const val = invert ? !el.checked : el.checked;
      try { await api.set({ [key]: val }); } catch { /* ignore */ }
      setTimeout(refresh, 180);
    });
  }

  bindSwitch('p-webrtc', 'webrtcProtect');
  bindSwitch('p-fp', 'fingerprintProtect');
  bindSwitch('p-https', 'httpsOnly');
  bindSwitch('p-dnt', 'doNotTrack');
  bindSwitch('p-adnet', 'adblockNet');
  bindSwitch('p-adcos', 'adblockCosmetic');

  $('p-doh').addEventListener('change', async () => {
    const v = $('p-doh').value;
    $('p-doh-custom').classList.toggle('hidden', v !== 'custom');
    const patch = { secureDns: v };
    if (v === 'custom' && !$('p-doh-custom').value) $('p-doh-custom').value = '';
    try { await api.set(patch); } catch { /* ignore */ }
    setTimeout(refresh, 200);
  });

  $('p-doh-custom').addEventListener('change', async () => {
    try { await api.set({ secureDns: 'custom', secureDnsCustom: $('p-doh-custom').value.trim() }); } catch { /* ignore */ }
    setTimeout(refresh, 200);
  });

  $('p-tpc').addEventListener('change', async () => {
    try { await api.set({ thirdPartyCookieMode: $('p-tpc').value }); } catch { /* ignore */ }
    setTimeout(refresh, 200);
  });

  $('p-cookie-allow').addEventListener('change', async () => {
    try { await api.set({ cookieAllowlist: $('p-cookie-allow').value.trim() }); } catch { /* ignore */ }
  });

  function syncControls(ov) {
    const s = ov.settings || {};
    if (document.activeElement !== $('p-doh')) $('p-doh').value = s.secureDns || 'off';
    $('p-doh-custom').classList.toggle('hidden', (s.secureDns || 'off') !== 'custom');
    if (document.activeElement !== $('p-doh-custom')) $('p-doh-custom').value = s.secureDnsCustom || '';
    $('p-webrtc').checked = s.webrtcProtect !== false;
    if (document.activeElement !== $('p-tpc')) $('p-tpc').value = s.thirdPartyCookieMode || 'standard';
    if (document.activeElement !== $('p-cookie-allow')) $('p-cookie-allow').value = s.cookieAllowlist || '';
    $('p-fp').checked = s.fingerprintProtect !== false;
    $('p-https').checked = !!s.httpsOnly;
    $('p-dnt').checked = !!s.doNotTrack;
    $('p-adnet').checked = s.adblockNet !== false;
    $('p-adcos').checked = s.adblockCosmetic !== false;
  }

  function renderAdblock(st) {
    if (!st) return;
    $('s-ads').textContent = String(st.blockedRequests || 0);
    $('s-ads-note').textContent = `${st.builtinDomains || 0} 个精准广告域名 · ${st.pathRules || 0} 条定向规则`;
    $('ad-stats-line').textContent = `引擎共加载 ${st.builtinDomains || 0} 个广告域名与 ${st.pathRules || 0} 条路径规则 · 白名单例外 ${st.allowDomains || 0} 个 · 本次会话已拦截 ${st.blockedRequests || 0} 次广告请求`;

    const box = $('sub-list');
    box.textContent = '';
    (st.subscriptions || []).forEach((sub) => {
      const row = document.createElement('div');
      row.className = 'sub-row';

      const lab = document.createElement('label');
      lab.className = 'switch';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = !!sub.enabled;
      cb.addEventListener('change', async () => {
        await api.adblock.setEnabled(sub.id, cb.checked);
        refresh();
      });
      const sp = document.createElement('span');
      lab.appendChild(cb); lab.appendChild(sp);

      const main = document.createElement('div');
      main.className = 'sub-main';
      const title = document.createElement('div');
      title.className = 'sub-title';
      title.textContent = sub.name;
      const desc = document.createElement('div');
      desc.className = 'sub-desc' + (sub.error ? ' err' : '');
      if (sub.error) desc.textContent = '更新失败：' + sub.error;
      else if (sub.updatedAt) desc.textContent = `已收录 ${sub.ruleCount || 0} 条规则 · 更新于 ${new Date(sub.updatedAt).toLocaleString('zh-CN')}`;
      else desc.textContent = sub.enabled ? '已启用（尚未下载规则包，点右侧下载）' : '未启用';
      desc.title = sub.url;
      main.appendChild(title); main.appendChild(desc);

      const upd = document.createElement('button');
      upd.className = 'btn sub-mini';
      upd.type = 'button';
      upd.textContent = '下载 / 更新';
      upd.addEventListener('click', async () => {
        upd.disabled = true; upd.textContent = '下载中…';
        const r = await api.adblock.update(sub.id);
        if (!r.ok) { $('sub-msg').textContent = r.error || '更新失败'; }
        else { $('sub-msg').textContent = `「${sub.name}」规则更新成功`; }
        refresh();
      });

      row.appendChild(lab); row.appendChild(main); row.appendChild(upd);

      if (sub.custom) {
        const del = document.createElement('button');
        del.className = 'btn sub-mini';
        del.type = 'button';
        del.textContent = '移除';
        del.addEventListener('click', async () => { await api.adblock.remove(sub.id); refresh(); });
        row.appendChild(del);
      }
      box.appendChild(row);
    });
  }

  $('btn-sub-add').addEventListener('click', async () => {
    const url = $('sub-url').value.trim();
    const name = $('sub-name').value.trim();
    if (!url) { $('sub-msg').textContent = '请填写规则订阅 URL'; return; }
    const btn = $('btn-sub-add');
    btn.disabled = true; btn.textContent = '下载中…';
    $('sub-msg').textContent = '正在下载并解析规则列表…';
    try {
      const r = await api.adblock.addCustom(url, name);
      if (r.ok) {
        $('sub-msg').textContent = '添加成功，规则已生效';
        $('sub-url').value = ''; $('sub-name').value = '';
      } else {
        $('sub-msg').textContent = r.error || '添加失败';
      }
    } catch (e) {
      $('sub-msg').textContent = '添加失败：' + (e && e.message);
    } finally {
      btn.disabled = false; btn.textContent = '添加并下载';
      refresh();
    }
  });

  function computeScore(ov) {
    const s = ov.settings || {};
    let score = 25;
    if (s.secureDns === 'automatic') score += 12;
    else if (s.secureDns && s.secureDns !== 'off') score += 18;
    if (s.webrtcProtect !== false) score += 15;
    const tpc = s.thirdPartyCookieMode || 'standard';
    if (tpc === 'standard') score += 12; else if (tpc === 'strict') score += 18;
    if (s.fingerprintProtect !== false) score += 14;
    if (s.adblockNet !== false) score += 8;
    if (s.httpsOnly) score += 6;
    if (s.doNotTrack) score += 2;
    return Math.min(100, score);
  }

  async function sha256Short(text) {
    try {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 24);
    } catch {
      let h = 0;
      for (let i = 0; i < text.length; i++) h = (Math.imul(31, h) + text.charCodeAt(i)) | 0;
      return (h >>> 0).toString(16);
    }
  }

  function canvasFpHash() {
    try {
      const c = document.createElement('canvas');
      c.width = 240; c.height = 40;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 240, 40);
      ctx.fillStyle = '#222'; ctx.font = '15px Segoe UI, Microsoft YaHei, sans-serif';
      ctx.fillText('Aurora 隐私体检 0123', 8, 24);
      return c.toDataURL('image/png');
    } catch { return ''; }
  }

  function webglInfo() {
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl') || c.getContext('experimental-webgl');
      if (!gl) return '不可用（未启用 WebGL）';
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      if (ext) return String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || gl.getParameter(gl.RENDERER));
      return String(gl.getParameter(gl.RENDERER));
    } catch { return '读取受限'; }
  }

  async function renderFingerprintGrid() {
    const rawCanvas = canvasFpHash();
    const hash = rawCanvas ? await sha256Short(rawCanvas) : '读取失败';
    const tz = (Intl.DateTimeFormat().resolvedOptions() || {}).timeZone || '未知';
    const rows = [
      ['User-Agent', navigator.userAgent],
      ['平台 / 系统', `${navigator.platform || '-'} · ${navigator.userAgentData ? navigator.userAgentData.platform || '' : ''}`],
      ['语言', (navigator.languages || [navigator.language]).join(', ')],
      ['CPU 逻辑线程数', String(navigator.hardwareConcurrency || '未知')],
      ['设备内存（近似）', navigator.deviceMemory ? `${navigator.deviceMemory} GB` : '未暴露'],
      ['时区', tz],
      ['屏幕尺寸 / 色深', `${screen.width}×${screen.height} · ${screen.colorDepth} bit · 缩放 ${window.devicePixelRatio}`],
      ['最大触控点数', String(navigator.maxTouchPoints || 0)],
      ['显卡 WebGL 渲染器', webglInfo()],
      ['Canvas 指纹哈希', hash],
      ['浏览器内核', navigator.userAgentData && navigator.userAgentData.brands ? navigator.userAgentData.brands.map((b) => b.brand + ' ' + b.version).join('; ') : 'Chromium'],
      ['WebGL 像素读取', '开启指纹防护后已被微噪点扰动（刷新网页生效）']
    ];
    const grid = $('fp-grid');
    grid.textContent = '';
    rows.forEach(([k, v]) => {
      const cell = document.createElement('div');
      cell.className = 'fp-cell';
      const a = document.createElement('span'); a.className = 'fp-k'; a.textContent = k;
      const b = document.createElement('span'); b.className = 'fp-v'; b.textContent = v; b.title = v;
      cell.appendChild(a); cell.appendChild(b);
      grid.appendChild(cell);
    });
  }

  function runWebRtcProbe() {
    const out = $('rtc-result');
    out.classList.remove('ok');
    out.textContent = '正在收集本地 ICE 候选地址…';
    return new Promise((resolve) => {
      const found = new Set();
      let pc = null;
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        try { if (pc) pc.close(); } catch { /* ignore */ }
        const ips = Array.from(found);
        // 过滤私有 IPv4 地址（RFC1918）
        const privates = ips.filter((s) => /(^|[^0-9])(192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)([^0-9]|$)/.test(s));
        const mdns = ips.filter((s) => /\.local$/i.test(s));
        if (privates.length) {
          out.textContent = `结果：检测到真实局域网 IP 候选（${privates.length} 个）\n` +
            privates.map((p) => '  · ' + p.replace(/\s+/g, ' ')).join('\n') +
            '\n提示：开启上方「WebRTC 防内网 IP 泄漏」并刷新本页后，应不再暴露这些私网地址。';
          out.classList.remove('ok');
        } else {
          out.textContent = `通过：未发现私网 IPv4（192.168.x.x / 10.x.x.x / 172.16-31.x.x）暴露。\n` +
            `共观察到 ${ips.length} 条候选（${mdns.length} 条为 Chromium 隐藏内网用的 .local mDNS 占位地址）。`;
          out.classList.add('ok');
        }
        resolve();
      };
      try {
        pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
        pc.onicecandidate = (e) => {
          if (!e.candidate) { setTimeout(finish, 200); return; }
          if (e.candidate.candidate) found.add(e.candidate.candidate);
        };
        pc.createDataChannel('probe');
        pc.createOffer().then((d) => pc.setLocalDescription(d)).catch(() => setTimeout(finish, 400));
        setTimeout(finish, 3500);
      } catch (err) {
        out.textContent = '当前环境不支持 RTCPeerConnection：' + (err && err.message);
        resolve();
      }
    });
  }

  async function refresh() {
    try {
      const ov = await api.overview();
      syncControls(ov);
      const score = computeScore(ov);
      $('s-score').textContent = String(score);
      $('s-score-note').textContent = score >= 85 ? '核心隐私防护均已开启' : (score >= 65 ? '基础防护已开启，可再增强几项' : '部分防护未开启，建议按需开启上方开关');
      $('s-trackers').textContent = String(ov.trackerBlocked || 0);
      $('s-cookies').textContent = String(ov.cookieBlocked || 0);
      $('s-dns-note').textContent = '安全 DNS：' + ((ov.secureDns && ov.secureDns.label) || '系统默认');
      const tcm = (ov.settings && ov.settings.thirdPartyCookieMode) || 'standard';
      $('s-cookie-note').textContent = tcm === 'strict' ? '严格模式：拦截全部第三方 Cookie' : (tcm === 'off' ? '第三方 Cookie 拦截已关闭' : '标准模式：仅拦截追踪 Cookie');
      renderAdblock(ov.adblock);
    } catch (e) {
      $('s-score-note').textContent = '读取本机状态失败：' + (e && e.message);
    }
  }

  $('btn-refresh').addEventListener('click', async () => {
    await Promise.all([refresh(), renderFingerprintGrid()]);
    runWebRtcProbe();
  });
  $('btn-rtc').addEventListener('click', runWebRtcProbe);
  $('btn-settings').addEventListener('click', () => { try { api.openSettings('privacy'); } catch { /* ignore */ } });

  try { api.onUpdate(() => refresh()); } catch { /* ignore */ }

  refresh();
  renderFingerprintGrid();
  runWebRtcProbe();
})();
