'use strict';

/* Aurora 1.45.0 设置页扩展绑定：云同步、浏览器导入与密码 CSV、网络广告订阅、视频与自动播放、护眼、Widevine、改键录制、关键字、DoH 扩充 */
(function () {
  const P = window.auroraPrefs;
  if (!P || !P.cloudSync || !P.shortcuts || !P.adblock) return;

  const $ = (id) => document.getElementById(id);
  const on = (id, ev, fn) => { const el = $(id); if (el) el.addEventListener(ev, fn); };
  const setVal = (id, val) => { const el = $(id); if (el && document.activeElement !== el) el.value = val === undefined || el.value === undefined ? '' : val; };
  const scheduleKnobSync = (() => {
    let queued = false;
    return () => {
      if (queued) return;
      queued = true;
      queueMicrotask(() => {
        queued = false;
        try { if (typeof window.__auroraSyncDawnControls === 'function') window.__auroraSyncDawnControls(); } catch { /* ignore */ }
      });
    };
  })();
  const setCk = (id, val) => { const el = $(id); if (el) { el.checked = !!val; scheduleKnobSync(); } };

  let currentSettings = Object.assign({}, (P.initial && P.initial.settings) || {});

  function saveSettingsPatch(patch) {
    return P.set(patch).then((s) => { if (s) currentSettings = s; return s; }).catch(() => {});
  }

  function bindSettingSwitch(id, key, defTrue) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('change', () => { saveSettingsPatch({ [key]: el.checked }); });
    void defTrue;
  }

  function bindSettingInput(id, key, transform) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('change', () => {
      const raw = el.value;
      saveSettingsPatch({ [key]: transform ? transform(raw) : raw });
    });
  }

  /* ================================================================== */
  /* 1. 云同步                                                            */
  /* ================================================================== */
  let lastCsStatus = null;

  function syncCsPanes() {
    const b = ($('cs-backend') && $('cs-backend').value) || 'webdav';
    document.querySelectorAll('[data-cs-pane]').forEach((pane) => {
      pane.hidden = pane.getAttribute('data-cs-pane') !== b;
    });
  }

  function applyCsStatus(st) {
    if (!st) return;
    lastCsStatus = st;
    setVal('cs-backend', st.backend || 'webdav');
    syncCsPanes();
    setVal('cs-device', st.deviceName || '');
    setVal('cs-wd-url', st.webdavUrl || '');
    setVal('cs-wd-user', st.webdavUser || '');
    const wdPass = $('cs-wd-pass');
    if (wdPass) wdPass.placeholder = st.hasWebdavPass ? '已保存密码（留空则保持不变）' : '输入第三方应用专用密码';
    const wdHint = $('cs-wd-pass-hint');
    if (wdHint) wdHint.textContent = st.hasWebdavPass ? '本机已加密保存应用密码；需要更换时重新输入并点「测试连接」或「立即同步」即可' : '密码经系统 safeStorage 加密保存在本机；坚果云请使用「第三方应用密码」而非登录密码';
    const gt = $('cs-gist-token');
    if (gt) gt.placeholder = st.hasGistToken ? '已保存 Token（留空则保持不变）' : 'ghp_…（需要 gist 权限）';
    setVal('cs-gist-id', st.gistId || '');
    const fp = $('cs-folder-path');
    if (fp) fp.textContent = st.folderPath ? `当前目录：${st.folderPath}` : '尚未选择文件夹（多台电脑指向同一个共享目录即可互通）';
    setVal('cs-od-client', st.onedriveClientId || '');
    setVal('cs-od-tenant', st.onedriveTenant || 'consumers');
    const odState = $('cs-od-state');
    if (odState) odState.textContent = st.hasOneDriveToken ? '已授权连接 OneDrive（可以直接同步）' : '尚未连接 OneDrive';

    const passEl = $('cs-passphrase');
    if (passEl && document.activeElement !== passEl) {
      passEl.placeholder = st.hasEncryptPass ? '已设置加密口令（留空则保持不变）' : '设置同步加密口令（所有设备填同一个）';
    }

    setCk('cs-sync-bookmarks', st.syncBookmarks !== false);
    setCk('cs-sync-history', st.syncHistory !== false);
    setCk('cs-sync-settings', st.syncSettings !== false);
    setCk('cs-sync-readlater', st.syncReadLater !== false);
    setCk('cs-sync-notes', !!st.syncNotes);
    setCk('cs-sync-passwords', !!st.syncPasswords);
    setCk('cs-sync-tabs', st.syncTabs !== false);
    setCk('cs-auto-sync', !!st.autoSync);

    const line = $('cs-status-text');
    if (line) {
      if (st.syncing) line.textContent = '正在与云端同步数据，请稍候…';
      else if (st.lastResult) {
        const timeStr = st.lastResult.at ? new Date(st.lastResult.at).toLocaleString('zh-CN') : '';
        line.textContent = `上次同步（${timeStr}）：${st.lastResult.message || (st.lastResult.ok ? '同步成功' : '同步失败')}`;
      } else {
        const names = { webdav: 'WebDAV', gist: 'GitHub Gist', folder: '共享文件夹', onedrive: 'OneDrive' };
        line.textContent = `当前后端：${names[st.backend] || st.backend} · 尚未同步过。同步密码库必须设置端到端加密口令。`;
      }
    }
  }

  function collectCsForm() {
    const p = {
      backend: ($('cs-backend') && $('cs-backend').value) || 'webdav',
      deviceName: ($('cs-device') && $('cs-device').value) || '',
      webdavUrl: ($('cs-wd-url') && $('cs-wd-url').value.trim()) || '',
      webdavUser: ($('cs-wd-user') && $('cs-wd-user').value.trim()) || '',
      gistId: ($('cs-gist-id') && $('cs-gist-id').value.trim()) || '',
      onedriveClientId: ($('cs-od-client') && $('cs-od-client').value.trim()) || '',
      onedriveTenant: ($('cs-od-tenant') && $('cs-od-tenant').value) || 'consumers',
      syncBookmarks: !!($('cs-sync-bookmarks') && $('cs-sync-bookmarks').checked),
      syncHistory: !!($('cs-sync-history') && $('cs-sync-history').checked),
      syncSettings: !!($('cs-sync-settings') && $('cs-sync-settings').checked),
      syncReadLater: !!($('cs-sync-readlater') && $('cs-sync-readlater').checked),
      syncNotes: !!($('cs-sync-notes') && $('cs-sync-notes').checked),
      syncPasswords: !!($('cs-sync-passwords') && $('cs-sync-passwords').checked),
      syncTabs: !!($('cs-sync-tabs') && $('cs-sync-tabs').checked),
      autoSync: !!($('cs-auto-sync') && $('cs-auto-sync').checked)
    };
    const wdPass = ($('cs-wd-pass') && $('cs-wd-pass').value) || '';
    const gt = ($('cs-gist-token') && $('cs-gist-token').value) || '';
    const pass = ($('cs-passphrase') && $('cs-passphrase').value) || '';
    if (wdPass) p.webdavPass = wdPass;
    if (gt) p.gistToken = gt;
    if (pass) p.passphrase = pass;
    return p;
  }

  async function saveCsForm() {
    const r = await P.cloudSync.setConfig(collectCsForm());
    if (r && r.status) applyCsStatus(r.status);
    ['cs-wd-pass', 'cs-gist-token', 'cs-passphrase'].forEach((id) => { if ($(id)) $(id).value = ''; });
    return r;
  }

  function bindCsField(id, key) {
    on(id, 'change', async () => { await saveCsForm(); });
    void key;
  }

  ['cs-device', 'cs-wd-url', 'cs-wd-user', 'cs-wd-pass', 'cs-gist-token', 'cs-gist-id', 'cs-od-client', 'cs-od-tenant', 'cs-passphrase'].forEach((id) => bindCsField(id));
  on('cs-backend', 'change', () => { syncCsPanes(); saveCsForm(); });
  [
    ['cs-sync-bookmarks', 'syncBookmarks'], ['cs-sync-history', 'syncHistory'], ['cs-sync-settings', 'syncSettings'],
    ['cs-sync-readlater', 'syncReadLater'], ['cs-sync-notes', 'syncNotes'], ['cs-sync-passwords', 'syncPasswords'],
    ['cs-sync-tabs', 'syncTabs'], ['cs-auto-sync', 'autoSync']
  ].forEach(([id, key]) => {
    on(id, 'change', async () => {
      const r = await P.cloudSync.setConfig({ [key]: !!$(id).checked });
      if (r && r.status) applyCsStatus(r.status);
    });
  });

  on('cs-test', 'click', async () => {
    const btn = $('cs-test');
    btn.disabled = true; const old = btn.textContent; btn.textContent = '测试中…';
    try {
      await saveCsForm();
      const r = await P.cloudSync.test();
      const line = $('cs-status-text');
      if (line) line.textContent = r.ok ? ('连接测试：' + (r.message || '连接成功')) : ('连接失败：' + (r.error || '请检查地址与账号密码'));
    } finally { btn.disabled = false; btn.textContent = old; }
  });

  on('cs-run', 'click', async () => {
    const btn = $('cs-run');
    btn.disabled = true; const old = btn.textContent; btn.textContent = '同步中…';
    try {
      await saveCsForm();
      const opts = {};
      const passInput = $('cs-passphrase');
      if (passInput && passInput.value) opts.passphrase = passInput.value;
      const r = await P.cloudSync.run(opts);
      if (r && r.status) applyCsStatus(r.status);
      else await refreshCsStatus();
    } finally { btn.disabled = false; btn.textContent = old; }
  });

  on('cs-pick-folder', 'click', async () => {
    const r = await P.cloudSync.pickFolder();
    if (r && !r.canceled && r.path) {
      const r2 = await P.cloudSync.setConfig({ folderPath: r.path, backend: 'folder' });
      if (r2 && r2.status) applyCsStatus(r2.status);
    }
  });
  on('cs-open-folder', 'click', () => { P.cloudSync.openFolder().catch(() => {}); });

  on('cs-od-connect', 'click', async () => {
    const btn = $('cs-od-connect');
    btn.disabled = true; const old = btn.textContent; btn.textContent = '请在弹出的窗口登录…';
    try {
      await saveCsForm();
      const r = await P.cloudSync.connectOneDrive();
      const stEl = $('cs-od-state');
      if (!r || !r.ok) {
        if (stEl) stEl.textContent = '授权失败：' + ((r && r.error) || '已取消');
      } else {
        await refreshCsStatus();
      }
    } finally { btn.disabled = false; btn.textContent = old; }
  });
  on('cs-od-disconnect', 'click', async () => {
    const st = await P.cloudSync.disconnectOneDrive();
    applyCsStatus(st);
  });

  async function refreshCsStatus() {
    try { applyCsStatus(await P.cloudSync.status()); } catch { /* ignore */ }
  }
  try { P.cloudSync.onStatus((st) => applyCsStatus(st)); } catch { /* ignore */ }

  /* ================================================================== */
  /* 2. 浏览器书签/历史导入 与 密码 CSV                                    */
  /* ================================================================== */
  const biMap = new Map();
  let biSelectedInit = false;

  function renderBiList() {
    const box = $('bi-list');
    if (!box) return;
    const prevChecked = new Set(Array.from(box.querySelectorAll('input.bi-ck:checked')).map((c) => c.dataset.key));
    const prevRendered = box.querySelectorAll('input.bi-ck').length > 0;
    box.innerHTML = '';
    const items = Array.from(biMap.values());
    if (!items.length) {
      const row = document.createElement('div');
      row.className = 'row';
      row.innerHTML = '<div class="row-text"><span class="row-hint">未自动检测到 Chrome / Edge / Brave 配置档，可点右上角「选择其他目录…」手动选择（支持选择 User Data 目录或具体 Profile 目录）。</span></div>';
      box.appendChild(row);
      return;
    }
    items.forEach((p) => {
      const row = document.createElement('div');
      row.className = 'row';
      const isChecked = prevRendered ? prevChecked.has(p.key) : !biSelectedInit || true;
      const left = document.createElement('div');
      left.className = 'row-text';
      left.style.display = 'flex';
      left.style.alignItems = 'flex-start';
      left.style.gap = '10px';
      const ck = document.createElement('input');
      ck.type = 'checkbox';
      ck.className = 'bi-ck';
      ck.dataset.key = p.key;
      ck.checked = prevRendered ? isChecked : (biSelectedInit ? true : true);
      ck.style.marginTop = '4px';
      const txt = document.createElement('div');
      txt.innerHTML = `<div class="row-label"></div><div class="row-hint"></div>`;
      txt.querySelector('.row-label').textContent = `${p.browserName} · ${p.profileLabel}${p.account ? '（' + p.account + '）' : ''}`;
      txt.querySelector('.row-hint').textContent = `${p.hasBookmarks ? '书签 ' + (p.bookmarkCount || 0) + ' 个' : '无书签文件'} · ${p.hasHistory ? '含历史记录' : '无历史数据库'}`;
      left.appendChild(ck); left.appendChild(txt);
      row.appendChild(left);
      box.appendChild(row);
    });
    biSelectedInit = true;
  }

  async function scanBrowsers() {
    try {
      const list = await P.browserImport.detect();
      if (Array.isArray(list)) list.forEach((p) => { if (p && p.key) biMap.set(p.key, p); });
    } catch { /* ignore */ }
    renderBiList();
  }

  on('bi-scan', 'click', scanBrowsers);
  on('bi-pick', 'click', async () => {
    const r = await P.browserImport.pickDir();
    if (r && r.ok && Array.isArray(r.profiles)) {
      r.profiles.forEach((p) => { if (p && p.key) biMap.set(p.key, p); });
      renderBiList();
      // 新手动添加的档案默认勾选
      const box = $('bi-list');
      if (box) box.querySelectorAll('input.bi-ck').forEach((c) => { if (r.profiles.some((p) => p.key === c.dataset.key)) c.checked = true; });
    } else if (r && r.error) {
      $('bi-msg').textContent = r.error;
    }
  });
  on('bi-run', 'click', async () => {
    const keys = Array.from(document.querySelectorAll('#bi-list input.bi-ck:checked')).map((c) => c.dataset.key);
    const msg = $('bi-msg');
    if (!keys.length) { if (msg) msg.textContent = '请先勾选至少一个浏览器档案再导入。'; return; }
    if (!$('bi-bm').checked && !$('bi-hi').checked) { if (msg) msg.textContent = '请至少勾选「书签」或「历史记录」其中一项。'; return; }
    const btn = $('bi-run');
    btn.disabled = true; const old = btn.textContent; btn.textContent = '导入中…';
    try {
      const r = await P.browserImport.run({ sources: keys, bookmarks: $('bi-bm').checked, history: $('bi-hi').checked });
      if (r && r.ok) {
        const parts = [`完成：新增书签 ${r.addedBookmarks} 条（跳过重复 ${r.skippedBookmarks} 条），新增历史 ${r.addedHistory} 条`];
        if (r.errors && r.errors.length) parts.push(`注意：${r.errors[0]}`);
        parts.push('浏览器内的书签栏 / 历史面板会自动刷新。');
        if (msg) msg.textContent = parts.join(' ');
      } else {
        if (msg) msg.textContent = '导入失败：' + ((r && r.error) || '未知错误');
      }
    } finally { btn.disabled = false; btn.textContent = old; }
  });

  on('pw-csv-import', 'click', async () => {
    const r = await P.browserImport.importPasswordCsv({});
    const row = $('pw-csv-msg-row'), msg = $('pw-csv-msg');
    if (row && msg) {
      row.hidden = false;
      if (r.canceled) msg.textContent = '已取消导入。';
      else if (r.ok) msg.textContent = `密码导入成功：新增 ${r.added} 条，更新已有 ${r.updated} 条${r.skipped ? `，跳过无效行 ${r.skipped} 行` : ''}。已加密保存，可在对应网站自动填充。`;
      else msg.textContent = '导入失败：' + (r.error || '文件格式不正确');
    }
  });
  on('pw-csv-export', 'click', async () => {
    const ok = window.confirm('导出的 CSV 文件中密码将以【明文】显示，任何能打开该文件的人都能看到密码。\n\n确定要继续选择保存位置并导出吗？');
    if (!ok) return;
    const r = await P.browserImport.exportPasswordCsv();
    const row = $('pw-csv-msg-row'), msg = $('pw-csv-msg');
    if (row && msg) {
      row.hidden = false;
      if (r.canceled) msg.textContent = '已取消导出。';
      else if (r.ok) msg.textContent = `已导出 ${r.count} 条密码到：${r.path}（请妥善保管该文件）`;
      else msg.textContent = '导出失败：' + (r.error || '未知错误');
    }
  });

  /* ================================================================== */
  /* 3. 关键字模板                                                        */
  /* ================================================================== */
  function renderKeywords(list) {
    const box = $('kw-list');
    if (!box || !Array.isArray(list)) return;
    box.innerHTML = '';
    list.forEach((k, idx) => {
      const row = document.createElement('div');
      row.className = 'row';
      row.dataset.kwIdx = String(idx);

      const txt = document.createElement('div');
      txt.className = 'row-text';
      const lab = document.createElement('div');
      lab.className = 'row-label';
      lab.textContent = `${k.name || k.keyword}（${k.keyword}）`;
      const inputs = document.createElement('div');
      inputs.className = 'kw-row-inputs';
      inputs.style.marginTop = '6px';
      inputs.innerHTML = `
        <input class="set-input kw-f-key" type="text" style="width:80px;flex:none" title="关键字" />
        <input class="set-input kw-f-name" type="text" style="width:120px;flex:none" title="网站名称" />
        <input class="set-input kw-f-url" type="text" title="URL 模板（%s 代表搜索词）" />
      `;
      txt.appendChild(lab);
      txt.appendChild(inputs);

      const ctl = document.createElement('div');
      ctl.className = 'row-ctl';
      const del = document.createElement('button');
      del.className = 'btn ghost';
      del.type = 'button';
      del.textContent = '删除';
      del.addEventListener('click', () => {
        const cur = collectKwList();
        cur.splice(idx, 1);
        renderKeywords(cur);
        saveSettingsPatch({ searchKeywords: cur });
      });
      ctl.appendChild(del);

      row.appendChild(txt);
      row.appendChild(ctl);
      box.appendChild(row);

      row.querySelector('.kw-f-key').value = k.keyword || '';
      row.querySelector('.kw-f-name').value = k.name || '';
      row.querySelector('.kw-f-url').value = k.url || '';
      row.querySelectorAll('input').forEach((inp) => {
        inp.addEventListener('change', () => {
          const cur = collectKwList();
          saveSettingsPatch({ searchKeywords: cur });
          const hint = document.querySelector('.kw-head-row .row-hint');
          if (hint) {
            hint.textContent = '已保存关键字模板（URL 中用 %s 代表搜索词）';
          }
        });
      });
    });
  }

  function collectKwList() {
    const out = [];
    document.querySelectorAll('#kw-list .row[data-kw-idx]').forEach((row) => {
      const keyword = (row.querySelector('.kw-f-key').value || '').trim();
      const name = (row.querySelector('.kw-f-name').value || '').trim();
      const url = (row.querySelector('.kw-f-url').value || '').trim();
      if (keyword && url.includes('%s')) out.push({ keyword, name: name || keyword, url });
    });
    return out;
  }

  on('kw-enable', 'change', () => { scheduleKnobSync(); });
  on('kw-add-btn', 'click', () => {
    const keyword = ($('kw-add-key').value || '').trim();
    const name = ($('kw-add-name').value || '').trim();
    const url = ($('kw-add-url').value || '').trim();
    const hint = document.querySelector('.kw-head-row .row-hint');
    if (!/^[a-zA-Z0-9]{1,12}$/.test(keyword)) { if (hint) hint.textContent = '关键字请使用 1–12 位字母或数字（例如 b、gh、bd）'; return; }
    if (!url.includes('%s')) { if (hint) hint.textContent = 'URL 模板里必须包含 %s 作为关键词占位符'; return; }
    const cur = (Array.isArray(currentSettings.searchKeywords) ? currentSettings.searchKeywords : []).filter((k) => k.keyword !== keyword);
    cur.push({ keyword, name: name || keyword, url });
    renderKeywords(cur);
    saveSettingsPatch({ searchKeywords: cur });
    $('kw-add-key').value = ''; $('kw-add-name').value = ''; $('kw-add-url').value = '';
    if (hint) hint.textContent = `已添加：输入「${keyword} 搜索词」即可直达`;
  });

  /* ================================================================== */
  /* 4. 网络层广告订阅                                                    */
  /* ================================================================== */
  let adStateCache = null;
  function renderAdState(st) {
    if (!st) return;
    adStateCache = st;
    const line = $('ad-stat-line');
    if (line) line.textContent = `引擎已加载 ${st.builtinDomains || 0} 个内置广告域名、${st.pathRules || 0} 条定向规则（白名单例外 ${st.allowDomains || 0} 个），本次会话已拦截广告请求 ${st.blockedRequests || 0} 次`;
    const box = $('ad-sub-list');
    if (!box) return;
    box.innerHTML = '';
    (st.subscriptions || []).forEach((sub) => {
      const row = document.createElement('div');
      row.className = 'row';

      const txt = document.createElement('div');
      txt.className = 'row-text';
      const lab = document.createElement('div');
      lab.className = 'row-label';
      lab.textContent = sub.name + (sub.custom ? '（自定义）' : '');
      const hint = document.createElement('div');
      hint.className = 'row-hint';
      if (sub.error) hint.textContent = '更新失败：' + sub.error;
      else if (sub.updatedAt) hint.textContent = `已收录 ${sub.ruleCount || 0} 条网络规则 · 更新于 ${new Date(sub.updatedAt).toLocaleString('zh-CN')}`;
      else hint.textContent = sub.enabled ? '已启用（尚未下载规则包，点右侧「下载/更新」获取最新规则）' : '未启用（开启开关即自动下载规则）';
      hint.title = sub.url;
      txt.appendChild(lab); txt.appendChild(hint);

      const ctl = document.createElement('div');
      ctl.className = 'row-ctl cs-btns';

      const labSw = document.createElement('label');
      labSw.className = 'switch';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = !!sub.enabled;
      const sp = document.createElement('span');
      labSw.appendChild(cb); labSw.appendChild(sp);
      cb.addEventListener('change', async () => {
        const r = await P.adblock.setEnabled(sub.id, cb.checked);
        renderAdState((r && r.state) || await P.adblock.state());
      });
      ctl.appendChild(labSw);

      const upd = document.createElement('button');
      upd.type = 'button';
      upd.className = 'btn';
      upd.textContent = '下载/更新';
      upd.addEventListener('click', async () => {
        upd.disabled = true; upd.textContent = '下载中…';
        const r = await P.adblock.update(sub.id);
        upd.disabled = false; upd.textContent = '下载/更新';
        showAdMsg(r && r.ok ? `「${sub.name}」规则已更新（${(r.ruleCount !== undefined ? r.ruleCount : (r.state && r.state.subscriptions.find(s => s.id === sub.id) || {}).ruleCount || '')} 条）` : `更新失败：${(r && (r.error || (r.result && r.result.error))) || '请检查网络'}`);
        renderAdState((r && r.state) || await P.adblock.state());
      });
      ctl.appendChild(upd);

      if (sub.custom) {
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'btn ghost';
        del.textContent = '移除';
        del.addEventListener('click', async () => {
          const r = await P.adblock.remove(sub.id);
          renderAdState((r && r.state) || await P.adblock.state());
        });
        ctl.appendChild(del);
      }

      row.appendChild(txt); row.appendChild(ctl);
      box.appendChild(row);
    });
  }

  function showAdMsg(text) {
    const row = $('ad-sub-msg-row'), msg = $('ad-sub-msg');
    if (row && msg) { row.hidden = !text; msg.textContent = text || ''; }
  }

  async function refreshAdState() {
    try { renderAdState(await P.adblock.state()); } catch { /* ignore */ }
  }

  bindSettingSwitch('ad-net-enable', 'adblockNet');
  bindSettingSwitch('ad-cos-enable', 'adblockCosmetic');
  on('ad-sub-add', 'click', async () => {
    const url = ($('ad-sub-url').value || '').trim();
    const name = ($('ad-sub-name').value || '').trim();
    if (!url) { showAdMsg('请填写规则订阅 URL'); return; }
    const btn = $('ad-sub-add');
    btn.disabled = true; btn.textContent = '下载中…';
    showAdMsg('正在下载并解析规则列表…');
    try {
      const r = await P.adblock.addCustom(url, name);
      if (r && r.ok) { showAdMsg('添加成功，新规则已生效'); $('ad-sub-url').value = ''; $('ad-sub-name').value = ''; }
      else showAdMsg('添加失败：' + ((r && (r.error || (r.result && r.result.error))) || 'URL 不可用或网络无法访问'));
      renderAdState((r && r.state) || await P.adblock.state());
    } finally { btn.disabled = false; btn.textContent = '添加并下载'; }
  });

  /* ================================================================== */
  /* 5. 护眼、视频增强、自动播放、隐私三件套                              */
  /* ================================================================== */
  bindSettingSwitch('pv-webrtc', 'webrtcProtect');
  bindSettingSwitch('pv-fp', 'fingerprintProtect');
  bindSettingSwitch('ec-enable', 'eyeCare');
  bindSettingSwitch('ve-enable', 'videoEnhance');
  bindSettingSwitch('ap-block', 'autoplayBlock');
  bindSettingSwitch('kw-enable', 'searchKeywordEnable');
  bindSettingInput('pv-cookie-allow', 'cookieAllowlist');
  bindSettingInput('ap-whitelist', 'autoplayWhitelist');
  on('pv-tpc', 'change', () => { saveSettingsPatch({ thirdPartyCookieMode: $('pv-tpc').value }); });
  on('ec-warmth', 'input', () => {
    const v = Number($('ec-warmth').value) || 35;
    if ($('ec-warmth-val')) $('ec-warmth-val').textContent = v + '%';
  });
  on('ec-warmth', 'change', () => { saveSettingsPatch({ eyeCareWarmth: Number($('ec-warmth').value) || 35 }); });

  on('pv-open-center', 'click', () => {
    // 通过主进程 command 打开隐私体检标签（复用 openPrivacyTab 逻辑）
    if (P.command) P.command('privacy-checkup');
  });
  on('ve-open-sc', 'click', () => {
    const nav = document.querySelector('.nav-item[data-sec="shortcuts"]');
    if (nav) nav.click();
    setTimeout(() => { const f = $('sc-filter'); if (f) { f.value = '视频'; f.dispatchEvent(new Event('input')); f.focus(); } }, 60);
  });

  /* 自定义 DoH 输入 */
  on('p-dns-custom', 'change', () => {
    saveSettingsPatch({ secureDnsCustom: ($('p-dns-custom').value || '').trim(), secureDns: 'custom' });
  });

  /* ================================================================== */
  /* 6. Widevine DRM                                                      */
  /* ================================================================== */
  async function refreshWidevine() {
    const el = $('wv-status-text');
    try {
      const st = await P.widevine.status();
      if (!el) return;
      const emeOk = st.eme && st.eme.ok;
      if (emeOk) {
        el.textContent = `Widevine 已就绪并可用（CDM 实测返回 ${st.eme.keySystem || 'com.widevine.alpha'}）${st.found.length ? ' · 本地版本 ' + (st.found[0].version || '已安装') : ''}`;
      } else if (st.found.length) {
        const ver = st.found[0].version || '已部署';
        el.textContent = `已找到 Widevine 文件（${ver}）${st.switchApplied ? '，运行加载状态：' + (st.eme && st.eme.reason ? st.eme.reason : '待重启') : ''}。${st.restartNeeded ? '请点「立即重启浏览器」使组件生效。' : ''}`;
      } else {
        el.textContent = `尚未安装 Widevine CDM（EME 检测结果：${(st.eme && st.eme.reason) || '不可用'}）。可点「自动下载安装」从 Google 官方组件服务器获取，或手动选择已有的 DLL / 目录。`;
      }
    } catch (err) {
      if (el) el.textContent = '状态检测异常：' + (err && err.message);
    }
  }

  function showWvMsg(text) {
    const r = $('wv-msg-row'), m = $('wv-msg');
    if (r && m) { r.hidden = !text; m.textContent = text || ''; }
  }

  on('wv-download', 'click', async () => {
    const btn = $('wv-download');
    btn.disabled = true; const old = btn.textContent; btn.textContent = '下载安装中…';
    showWvMsg('正在连接 Google 更新服务器查询 Widevine 最新组件包…');
    try {
      const r = await P.widevine.download();
      if (r && r.ok) showWvMsg(`Widevine ${r.version || ''} 安装完成（路径：${r.dir}），请点击下方「立即重启浏览器」生效。`);
      else showWvMsg('自动下载失败：' + ((r && r.error) || '网络无法访问 Google 更新服务') + '。你可以在有网络的电脑下载 Chrome 的 WidevineCdm 文件夹，然后点「选目录…」手动导入。');
    } catch (e) {
      showWvMsg('下载异常：' + (e && e.message));
    } finally { btn.disabled = false; btn.textContent = old; refreshWidevine(); }
  });
  on('wv-pick-dll', 'click', async () => {
    const r = await P.widevine.pickDll();
    if (r && r.ok) { showWvMsg(`已部署到 ${r.dir}，请重启浏览器生效。`); refreshWidevine(); }
    else if (r && !r.canceled) showWvMsg('部署失败：' + (r.error || '未找到有效模块'));
  });
  on('wv-pick-dir', 'click', async () => {
    const r = await P.widevine.pickFolder();
    if (r && r.ok) { showWvMsg(`已部署到 ${r.dir}，请重启浏览器生效。`); refreshWidevine(); }
    else if (r && !r.canceled) showWvMsg('部署失败：' + (r.error || '未找到有效模块'));
  });
  on('wv-recheck', 'click', refreshWidevine);
  on('wv-restart', 'click', async () => {
    showWvMsg('正在重启 Aurora…');
    await P.widevine.restart();
  });

  /* ================================================================== */
  /* 7. 快捷键自定义改键                                                  */
  /* ================================================================== */
  let scItems = [];
  let scConflicts = [];
  let recId = null;
  let recBtn = null;

  function prettyAccel(acc) {
    if (!acc) return '未设置';
    return String(acc)
      .replace(/CommandOrControl/gi, 'Ctrl')
      .replace(/CmdOrCtrl/gi, 'Ctrl')
      .replace(/Command/gi, '⌘')
      .replace(/Control/gi, 'Ctrl')
      .split('+').map((s) => s.trim()).filter(Boolean).join(' + ');
  }

  function renderShortcuts() {
    const box = $('sc-list');
    if (!box) return;
    const q = (($('sc-filter') && $('sc-filter').value) || '').trim().toLowerCase();
    box.innerHTML = '';
    scItems
      .filter((it) => !q || it.label.toLowerCase().includes(q) || it.id.toLowerCase().includes(q) || String(it.accel || '').toLowerCase().includes(q))
      .forEach((it) => {
        const row = document.createElement('div');
        row.className = 'row';
        row.dataset.scId = it.id;

        const txt = document.createElement('div');
        txt.className = 'row-text';
        const lab = document.createElement('div');
        lab.className = 'row-label';
        lab.textContent = it.label + (it.modified ? '（已自定义）' : '');
        txt.appendChild(lab);

        const ctl = document.createElement('div');
        ctl.className = 'row-ctl cs-btns';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn sc-kbd-btn' + (recId === it.id ? ' recording' : '');
        btn.textContent = recId === it.id ? '请按下新组合键…' : prettyAccel(it.accel);
        btn.addEventListener('click', () => startRecording(it.id, btn));
        ctl.appendChild(btn);

        if (it.modified) {
          const resetOne = document.createElement('button');
          resetOne.type = 'button';
          resetOne.className = 'btn ghost';
          resetOne.textContent = '恢复';
          resetOne.addEventListener('click', async () => {
            if (recId === it.id) stopRecordingUi();
            const r = await P.shortcuts.reset(it.id);
            if (r && r.items) { scItems = r.items; scConflicts = r.conflicts || []; renderShortcuts(); showScMsg('已恢复该项默认快捷键', ''); }
          });
          ctl.appendChild(resetOne);
        }

        row.appendChild(txt);
        row.appendChild(ctl);
        box.appendChild(row);
      });
    if (!box.children.length) {
      const empty = document.createElement('div');
      empty.className = 'row';
      empty.innerHTML = '<div class="row-text"><span class="row-hint">没有匹配的快捷键功能</span></div>';
      box.appendChild(empty);
    }
  }

  function showScMsg(text, conflictText) {
    const row = $('sc-msg-row'), msg = $('sc-msg');
    if (!row || !msg) return;
    row.hidden = !text && !conflictText;
    msg.textContent = conflictText ? `${text || ''}　⚠ ${conflictText}` : (text || '');
  }

  function conflictWarning(conflicts, id) {
    const hit = (conflicts || []).filter((c) => (c.ids || []).includes(id));
    if (!hit.length) return '';
    return '注意：以下按键组合被多个功能共用（' + hit.map((c) => `${prettyAccel(c.chord)} → ${c.ids.length} 项`).join('；') + '），建议换一个不冲突的组合';
  }

  function stopRecordingUi() {
    if (recId) P.shortcuts.setRecording(false);
    if (recBtn) { recBtn.classList.remove('recording'); }
    recId = null;
    recBtn = null;
    window.removeEventListener('keydown', onRecordKey, true);
  }

  function startRecording(id, btn) {
    stopRecordingUi();
    recId = id;
    recBtn = btn;
    btn.classList.add('recording');
    btn.textContent = '请按新组合键…';
    showScMsg('录制中：直接按下新的快捷键组合（Esc 取消，Backspace / Delete 解绑）', '');
    P.shortcuts.setRecording(true);
    window.addEventListener('keydown', onRecordKey, true);
  }

  function keyEventToAccel(e) {
    const k = e.key || '';
    if (['Control', 'Shift', 'Alt', 'Meta', 'AltGraph', 'CapsLock', 'NumLock'].includes(k)) return null;
    const parts = [];
    if (e.ctrlKey) parts.push('CommandOrControl');
    if (e.altKey) parts.push('Alt');
    if (e.metaKey) parts.push('Super');
    // 单独 Shift 不作为有效组合（避免输入大写字母时误触发），仅当与 Ctrl/Alt/Meta 同时按下才计入
    if (e.shiftKey && parts.length) parts.push('Shift');

    let keyName = '';
    if (/^F([1-9]|1\d|2[0-4])$/.test(k)) keyName = k.toUpperCase();
    else if (k === ' ') keyName = 'Space';
    else if (k === 'ArrowUp') keyName = 'Up';
    else if (k === 'ArrowDown') keyName = 'Down';
    else if (k === 'ArrowLeft') keyName = 'Left';
    else if (k === 'ArrowRight') keyName = 'Right';
    else if (k === 'Escape') keyName = 'Esc';
    else if (k === 'Enter') keyName = 'Return';
    else if (k === 'Backspace') keyName = 'Backspace';
    else if (k === 'Delete') keyName = 'Delete';
    else if (k === 'Insert') keyName = 'Insert';
    else if (k === 'Home') keyName = 'Home';
    else if (k === 'End') keyName = 'End';
    else if (k === 'PageUp') keyName = 'PageUp';
    else if (k === 'PageDown') keyName = 'PageDown';
    else if (k.length === 1) {
      if (k === '+') { if (!parts.includes('Shift') && parts.length) parts.push('Shift'); keyName = '='; }
      else keyName = k.toUpperCase();
    } else return { error: `暂不支持把「${k}」单独设为快捷键，请搭配 Ctrl / Alt 使用` };

    if (!parts.length) return { error: '快捷键至少需要包含 Ctrl 或 Alt 修饰键（F1–F12 功能键除外）' };
    parts.push(keyName);
    return { accel: parts.join('+') };
  }

  async function onRecordKey(e) {
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    if (e.repeat) return;
    if (e.key === 'Escape') {
      stopRecordingUi();
      renderShortcuts();
      showScMsg('已取消本次改键（未做任何修改）', '');
      return;
    }
    if (!recId) return;
    const id = recId;
    if ((e.key === 'Backspace' || e.key === 'Delete') && !e.ctrlKey && !e.altKey && !e.metaKey) {
      stopRecordingUi();
      const r = await P.shortcuts.set(id, '');
      applyShortcutResult(id, r, '已解绑该快捷键');
      return;
    }
    const conv = keyEventToAccel(e);
    if (!conv) return;
    if (conv.error) { showScMsg(conv.error, ''); return; }
    stopRecordingUi();
    const r = await P.shortcuts.set(id, conv.accel);
    applyShortcutResult(id, r, conv.accel ? `已设置为 ${prettyAccel(conv.accel)}` : '已解绑');
  }

  function applyShortcutResult(id, r, okPrefix) {
    renderShortcuts();
    if (!r || !r.ok) {
      showScMsg('保存失败：' + ((r && r.error) || '组合键格式无效，请换一个试试'), '');
      return;
    }
    scItems = r.items || scItems;
    scConflicts = r.conflicts || [];
    renderShortcuts();
    showScMsg(okPrefix + '，立即生效', conflictWarning(scConflicts, id));
  }

  on('sc-filter', 'input', () => renderShortcuts());
  on('sc-reset-all', 'click', async () => {
    stopRecordingUi();
    const r = await P.shortcuts.resetAll();
    if (r && r.items) { scItems = r.items; scConflicts = []; renderShortcuts(); showScMsg('所有快捷键已恢复为默认设置', ''); }
  });

  async function refreshShortcuts() {
    try {
      const r = await P.shortcuts.list();
      if (r && r.items) { scItems = r.items; scConflicts = r.conflicts || []; renderShortcuts(); }
    } catch { /* ignore */ }
  }

  /* ================================================================== */
  /* 汇总同步                                                             */
  /* ================================================================== */
  function syncFromSettings(s) {
    if (!s || typeof s !== 'object') return;
    currentSettings = { ...currentSettings, ...s };

    setCk('kw-enable', s.searchKeywordEnable !== false);
    if (!document.querySelector('#kw-list input:focus')) {
      const curStr = JSON.stringify(s.searchKeywords || []);
      const domStr = JSON.stringify(collectKwList());
      if (curStr !== domStr && !document.activeElement.closest('#kw-list')) renderKeywords(s.searchKeywords);
      else if (!document.getElementById('kw-list').children.length) renderKeywords(s.searchKeywords);
    }

    setCk('pv-webrtc', s.webrtcProtect !== false);
    setVal('pv-tpc', s.thirdPartyCookieMode || 'standard');
    setVal('pv-cookie-allow', s.cookieAllowlist || '');
    setCk('pv-fp', s.fingerprintProtect !== false);

    setCk('ad-net-enable', s.adblockNet !== false);
    setCk('ad-cos-enable', s.adblockCosmetic !== false);

    setCk('ec-enable', !!s.eyeCare);
    setVal('ec-warmth', Number(s.eyeCareWarmth) || 35);
    if ($('ec-warmth-val') && document.activeElement !== $('ec-warmth')) $('ec-warmth-val').textContent = (Number(s.eyeCareWarmth) || 35) + '%';

    setCk('ve-enable', s.videoEnhance !== false);
    setCk('ap-block', !!s.autoplayBlock);
    setVal('ap-whitelist', s.autoplayWhitelist || '');

    const row = $('p-dns-custom-row');
    if (row) row.hidden = (s.secureDns || 'off') !== 'custom';
    setVal('p-dns-custom', s.secureDnsCustom || '');
  }

  try {
    P.onChanged((s) => syncFromSettings(s));
  } catch { /* ignore */ }

  // 初始加载
  Promise.resolve(P.load()).then((data) => {
    if (data && data.settings) syncFromSettings(data.settings);
  }).catch(() => {});
  syncFromSettings(currentSettings);
  if (!document.getElementById('kw-list').children.length && Array.isArray(currentSettings.searchKeywords)) {
    renderKeywords(currentSettings.searchKeywords);
  }

  refreshShortcuts();
  refreshAdState();
  refreshCsStatus();
  refreshWidevine();
  setTimeout(() => { scanBrowsers().catch(() => {}); }, 500);

  // 切到对应分区时按需补刷
  document.querySelectorAll('.nav-item[data-sec]').forEach((nav) => {
    nav.addEventListener('click', () => {
      const sec = nav.getAttribute('data-sec');
      if (sec === 'shortcuts') refreshShortcuts();
      else if (sec === 'privacy') refreshAdState();
      else if (sec === 'account') refreshCsStatus();
      else if (sec === 'general') refreshWidevine();
      else if (sec === 'backup') { if (!biMap.size) scanBrowsers(); }
    });
  });

  window.__prefs145 = {
    refreshShortcuts,
    refreshAdState,
    refreshWidevine,
    refreshCsStatus,
    scanBrowsers,
    renderKeywords,
    isRecording: () => !!recId,
    collectCsForm
  };
})();
