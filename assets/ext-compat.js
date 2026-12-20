/* Aurora 兼容层 —— 安装插件时注入到后台脚本之前
 * 作用：补齐 Electron 扩展环境里缺失 / 语义不对的 chrome.* 接口，
 * 让插件后台能正常启动，popup 才能拿到数据（否则界面会一直转圈）。
 * 只依赖 chrome 对象本身，不碰 DOM，MV3 service worker / MV2 后台页都能跑。
 */
(function () {
  var c = typeof chrome !== 'undefined' ? chrome : null;
  if (!c) return;

  function isFn(v) { return typeof v === 'function'; }
  function noop() {}
  function event() {
    return {
      addListener: noop,
      removeListener: noop,
      hasListener: function () { return false; }
    };
  }
  function answer(val, cb) {
    if (isFn(cb)) { try { cb(val); } catch (e) { /* ignore */ } return undefined; }
    return Promise.resolve(val);
  }

  /* ---------- chrome.extension ---------- */
  if (!c.extension) c.extension = {};
  if (!isFn(c.extension.isAllowedFileSchemeAccess)) {
    c.extension.isAllowedFileSchemeAccess = function (cb) { return answer(true, cb); };
  }
  if (!isFn(c.extension.isAllowedIncognitoAccess)) {
    c.extension.isAllowedIncognitoAccess = function (cb) { return answer(false, cb); };
  }
  if (!isFn(c.extension.getBackgroundPage)) {
    c.extension.getBackgroundPage = function () { return null; };
  }
  if (!isFn(c.extension.getViews)) {
    c.extension.getViews = function () { return []; };
  }

  /* ---------- MV2 的 browserAction ---------- */
  if (!c.browserAction && c.action) c.browserAction = c.action;
  if (!c.pageAction) {
    c.pageAction = {
      show: function (id, cb) { return answer(undefined, cb); },
      hide: function (id, cb) { return answer(undefined, cb); },
      setTitle: function (d, cb) { return answer(undefined, cb); },
      setIcon: function (d, cb) { return answer(undefined, cb); },
      setPopup: function (d, cb) { return answer(undefined, cb); },
      onClicked: event()
    };
  }

  /* ---------- 宿主同步过来的当前页 ---------- */
  var hostTab = null;

  /* ---------- chrome.tabs ---------- */
  var tabs = c.tabs || (c.tabs = {});
  var nativeQuery = isFn(tabs.query) ? tabs.query.bind(tabs) : null;
  var tabEvents = ['onCreated', 'onUpdated', 'onActivated', 'onRemoved', 'onMoved', 'onHighlighted', 'onDetached', 'onAttached', 'onReplaced'];
  tabEvents.forEach(function (name) {
    if (!tabs[name]) tabs[name] = event();
  });

  function pickActive(list) {
    var arr = Array.isArray(list) ? list : [];
    if (!arr.length) return null;
    var wanted = hostTab && hostTab.url ? String(hostTab.url).split('#')[0] : '';
    var hit = null;
    if (wanted) {
      hit = arr.filter(function (t) {
        return t && String(t.url || '').split('#')[0] === wanted;
      })[0] || null;
    }
    if (!hit) {
      hit = arr.filter(function (t) { return t && /^https?:/i.test(t.url || ''); })[0] || arr[0];
    }
    var out = {};
    Object.keys(hit).forEach(function (k) { out[k] = hit[k]; });
    out.active = true;
    out.highlighted = true;
    out.selected = true;
    if (wanted && hostTab.title) out.title = hostTab.title;
    return out;
  }

  if (nativeQuery) {
    tabs.query = function (info, cb) {
      var q = info || {};
      var wantActive = q.active === true;
      var base = {};
      Object.keys(q).forEach(function (k) { base[k] = q[k]; });
      delete base.active;
      delete base.currentWindow;
      delete base.lastFocusedWindow;

      function finish(list) {
        var out = Array.isArray(list) ? list.slice() : [];
        if (wantActive) {
          var one = pickActive(out);
          out = one ? [one] : [];
        }
        if (isFn(cb)) { try { cb(out); } catch (e) { /* ignore */ } return undefined; }
        return Promise.resolve(out);
      }

      if (isFn(cb)) {
        try { nativeQuery(base, function (list) { finish(list); }); } catch (e) { try { cb([]); } catch (e2) { /* ignore */ } }
        return undefined;
      }
      try {
        return Promise.resolve(nativeQuery(base)).then(finish, function () { return finish([]); });
      } catch (e) {
        return finish([]);
      }
    };
  }

  if (!isFn(tabs.create)) {
    tabs.create = function (props, cb) {
      var url = (props && props.url) || '';
      // 后台无法直接开窗，交给宿主的弹窗转达；没有弹窗时静默失败
      try {
        c.runtime.sendMessage({ type: '__aurora_call', call: 'tab-open', url: url });
      } catch (e) { /* ignore */ }
      return answer({ id: -1, index: 0, windowId: 0, active: true, url: url, title: url, status: 'complete' }, cb);
    };
  }

  if (!isFn(tabs.getCurrent)) {
    tabs.getCurrent = function (cb) {
      var tab = pickActive(null);
      return answer(tab, cb);
    };
  }

  /* ---------- chrome.windows ---------- */
  function fakeWindow(extra) {
    var w = {
      id: 0, focused: true, top: 0, left: 0, width: 1200, height: 800,
      incognito: false, type: 'normal', state: 'normal', alwaysOnTop: false
    };
    if (extra) Object.keys(extra).forEach(function (k) { w[k] = extra[k]; });
    return w;
  }
  if (!c.windows) {
    c.windows = {
      WINDOW_ID_NONE: -1,
      WINDOW_ID_CURRENT: -2,
      get: function (id, cb) { return answer(fakeWindow(), cb); },
      getCurrent: function (cb) { return answer(fakeWindow(), cb); },
      getLastFocused: function (cb) { return answer(fakeWindow(), cb); },
      getAll: function (cb) { return answer([fakeWindow()], cb); },
      create: function (props, cb) {
        var url = props && props.url;
        if (url) { try { c.runtime.sendMessage({ type: '__aurora_call', call: 'tab-open', url: url }); } catch (e) { /* ignore */ } }
        return answer(fakeWindow(), cb);
      },
      update: function (id, props, cb) { return answer(fakeWindow(), cb); },
      remove: function (id, cb) { return answer(undefined, cb); },
      onCreated: event(), onRemoved: event(), onFocusChanged: event(), onBoundsChanged: event()
    };
  }

  /* ---------- 常用但 Electron 没实现的命名空间 ---------- */
  if (!c.contextMenus) {
    c.contextMenus = {
      create: function (props, cb) { return answer(props && props.id, cb); },
      update: function (id, props, cb) { return answer(undefined, cb); },
      remove: function (id, cb) { return answer(undefined, cb); },
      removeAll: function (cb) { return answer(undefined, cb); },
      onClicked: event()
    };
  }
  if (!c.commands) {
    c.commands = {
      getAll: function (cb) { return answer([], cb); },
      onCommand: event()
    };
  }
  if (!c.notifications) {
    c.notifications = {
      create: function (id, opts, cb) {
        var nid = typeof id === 'string' ? id : '';
        return answer(nid, typeof opts === 'function' ? opts : cb);
      },
      update: function (id, opts, cb) { return answer(true, cb); },
      clear: function (id, cb) { return answer(true, cb); },
      getAll: function (cb) { return answer({}, cb); },
      onClicked: event(), onClosed: event(), onButtonClicked: event()
    };
  }
  if (!c.omnibox) {
    c.omnibox = {
      setDefaultSuggestion: noop,
      onInputChanged: event(), onInputEntered: event(), onInputStarted: event(), onInputCancelled: event()
    };
  }
  if (!c.identity) {
    c.identity = {
      getRedirectURL: function (p) { return c.runtime.getURL(p || ''); },
      getAuthToken: function (d, cb) { return answer(undefined, cb); },
      removeCachedAuthToken: function (d, cb) { return answer(undefined, cb); },
      launchWebAuthFlow: function (d, cb) { return answer(undefined, cb); },
      onSignInChanged: event()
    };
  }
  if (!c.idle) {
    c.idle = {
      queryState: function (n, cb) { return answer('active', cb); },
      setDetectionInterval: noop,
      onStateChanged: event()
    };
  }
  if (!c.fontSettings) {
    c.fontSettings = {
      getFontList: function (cb) { return answer({}, cb); },
      getDefaultFontSize: function (cb) { return answer(16, cb); },
      getDefaultFixedFontSize: function (cb) { return answer(13, cb); },
      onDefaultFontSizeChanged: event()
    };
  }
  if (!c.offscreen) {
    c.offscreen = {
      createDocument: function (opts, cb) { return answer(undefined, cb); },
      closeDocument: function (cb) { return answer(undefined, cb); },
      hasDocument: function (cb) { return answer(false, cb); }
    };
  }
  if (!c.devtools && false) { /* devtools 只在对应页面存在，不伪造 */ }

  /* session 存储退化为 local，避免取不到就崩 */
  if (c.storage && !c.storage.session && c.storage.local) {
    c.storage.session = c.storage.local;
  }

  /* ---------- 接收弹窗同步过来的当前页 ---------- */
  try {
    if (c.runtime && isFn(c.runtime.onMessage.addListener)) {
      c.runtime.onMessage.addListener(function (msg) {
        if (msg && msg.type === '__aurora_sync' && msg.tab) {
          hostTab = { url: msg.tab.url || '', title: msg.tab.title || '' };
        }
      });
    }
  } catch (e) { /* ignore */ }
})();
