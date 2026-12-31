'use strict';

/**
 * Aurora · webRequest 事件多路复用器
 *
 * Electron 对每个 Session 的 webRequest 事件（onBeforeRequest / onBeforeSendHeaders / onHeadersReceived）
 * 只允许注册一个监听器，重复注册会静默覆盖前一个。
 * 这里把每个 Session 的这三类事件收敛成“事件链”：PDF 嗅探、HTTPS-Only、跟踪防护、
 * 网络层广告拦截、第三方 Cookie 策略等模块各自注册钩子，按顺序执行，互不覆盖。
 */

const buckets = new WeakMap();

const EVENT_DEFS = [
  { key: 'beforeRequest', method: 'onBeforeRequest', filter: null },
  { key: 'beforeSendHeaders', method: 'onBeforeSendHeaders', filter: null },
  { key: 'headersReceived', method: 'onHeadersReceived', filter: { urls: ['http://*/*', 'https://*/*'] } }
];

function bucketOf(s) {
  let b = buckets.get(s);
  if (!b) {
    b = { beforeRequest: [], beforeSendHeaders: [], headersReceived: [], attached: {} };
    buckets.set(s, b);
  }
  return b;
}

/** 统一把“回调风格 hook(details, next)”或“返回对象/ Promise 风格 hook(details)”转成 Promise 结果 */
function runOne(fn, details, kind) {
  return new Promise((resolve) => {
    let settled = false;
    const done = (res) => {
      if (settled) return;
      settled = true;
      resolve(res && typeof res === 'object' ? res : {});
    };
    try {
      if (fn.length >= 2) {
        const r = fn(details, done);
        if (r && typeof r.then === 'function') r.then(done, () => done({}));
        return;
      }
      const r = fn(details);
      if (r && typeof r.then === 'function') r.then(done, () => done({}));
      else done(r);
    } catch {
      done({});
    }
  });
}

async function runChain(hooks, details, kind) {
  let cur = { ...details };
  if (kind === 'beforeSendHeaders' && details.requestHeaders) cur.requestHeaders = { ...details.requestHeaders };
  if (kind === 'headersReceived' && details.responseHeaders) cur.responseHeaders = { ...details.responseHeaders };

  for (const fn of hooks.slice()) {
    const res = await runOne(fn, cur, kind);
    if (!res) continue;
    if (res.cancel) return { cancel: true };
    if (kind === 'beforeRequest' && res.redirectURL) return { redirectURL: res.redirectURL };
    if (kind !== 'beforeRequest' && res.requestHeaders) {
      cur.requestHeaders = { ...cur.requestHeaders, ...res.requestHeaders };
      Object.keys(res.requestHeaders).forEach((k) => {
        if (res.requestHeaders[k] === null || res.requestHeaders[k] === undefined) delete cur.requestHeaders[k];
      });
    }
    if (kind === 'headersReceived' && res.responseHeaders) {
      cur.responseHeaders = { ...cur.responseHeaders };
      Object.keys(res.responseHeaders).forEach((k) => {
        const v = res.responseHeaders[k];
        if (v === null || v === undefined) delete cur.responseHeaders[k];
        else cur.responseHeaders[k] = v;
      });
    }
    if (typeof res.abort === 'boolean' && res.abort) break;
  }
  if (kind === 'beforeRequest') return {};
  if (kind === 'beforeSendHeaders') return { requestHeaders: cur.requestHeaders || {} };
  return { responseHeaders: cur.responseHeaders || {} };
}

function attachKind(s, b, def) {
  if (b.attached[def.key]) return;
  b.attached[def.key] = true;
  const invoke = (details, callback) => {
    const hooks = b[def.key];
    if (!hooks || !hooks.length) {
      try { callback({}); } catch { /* ignore */ }
      return;
    }
    runChain(hooks, details, def.key)
      .then((res) => { try { callback(res); } catch { /* ignore */ } })
      .catch(() => { try { callback({}); } catch { /* ignore */ } });
  };
  try {
    if (def.filter) s.webRequest[def.method](def.filter, invoke);
    else s.webRequest[def.method](invoke);
  } catch { /* ignore */ }
}

function register(kindKey, s, fn) {
  if (!s || typeof fn !== 'function') return () => {};
  const b = bucketOf(s);
  b[kindKey].push(fn);
  const def = EVENT_DEFS.find((d) => d.key === kindKey);
  attachKind(s, b, def);
  return () => {
    const i = b[kindKey].indexOf(fn);
    if (i >= 0) b[kindKey].splice(i, 1);
  };
}

module.exports = {
  onBeforeRequest: (s, fn) => register('beforeRequest', s, fn),
  onBeforeSendHeaders: (s, fn) => register('beforeSendHeaders', s, fn),
  onHeadersReceived: (s, fn) => register('headersReceived', s, fn)
};
