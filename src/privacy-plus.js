'use strict';

/**
 * Aurora · 隐私与网络增强（1.45.0）
 *
 * - DoH 预设扩充（自动模式 / Cloudflare / 阿里 / DNSPod / Google / Quad9 / 自定义）
 * - WebRTC IP 地址策略（防止 WebRTC 暴露真实局域网 IP）
 * - 第三方 Cookie 分级策略（关闭 / 标准：仅拦已知追踪域名的第三方 Cookie / 严格：拦所有第三方 Cookie，可配白名单）
 * - Canvas 指纹防护脚本（按 会话+站点 固定种子叠加确定性微小噪点，不影响人眼，跨站无法关联同一指纹）
 */

const crypto = require('node:crypto');

const DNS_PROVIDERS = {
  cloudflare: { label: 'Cloudflare (1.1.1.1)', url: 'https://cloudflare-dns.com/dns-query' },
  alidns: { label: '阿里 DNS (AliDNS)', url: 'https://dns.alidns.com/dns-query' },
  dnspod: { label: '腾讯 DNSPod (doh.pub)', url: 'https://doh.pub/dns-query' },
  google: { label: 'Google Public DNS', url: 'https://dns.google/dns-query' },
  quad9: { label: 'Quad9 (9.9.9.9)', url: 'https://dns.quad9.net/dns-query' }
};

/** 多段公共后缀（粗略 PSL，用于准确判断“同站”） */
const MULTI_PART_SUFFIXES = new Set([
  'com.cn', 'net.cn', 'org.cn', 'gov.cn', 'edu.cn', 'ac.cn',
  'com.hk', 'net.hk', 'org.hk', 'com.tw', 'org.tw', 'net.tw',
  'co.uk', 'org.uk', 'ac.uk', 'co.jp', 'ne.jp', 'or.jp',
  'com.au', 'net.au', 'org.au', 'co.kr', 'com.sg', 'com.br', 'com.mx'
]);

let cookieBlocked = 0;

function registrableDomain(host) {
  const h = String(host || '').toLowerCase().replace(/^\[|\]$/g, '').replace(/\.$/, '');
  if (!h || /^\d{1,3}(\.\d{1,3}){3}$/.test(h) || h === 'localhost') return h;
  const parts = h.split('.').filter(Boolean);
  if (parts.length <= 2) return parts.join('.');
  const last2 = parts.slice(-2).join('.');
  if (MULTI_PART_SUFFIXES.has(last2) && parts.length >= 3) return parts.slice(-3).join('.');
  return last2;
}

function hostOf(url) {
  try { return new URL(String(url || '')).hostname.toLowerCase(); } catch { return ''; }
}

function domainListed(host, domains) {
  if (!host) return false;
  const list = Array.isArray(domains)
    ? domains
    : (typeof domains === 'string' ? domains.split(/[\s,，;]+/) : []);
  for (const raw of list) {
    const d = String(raw || '').trim().toLowerCase().replace(/^\.+/, '');
    if (d && (host === d || host.endsWith('.' + d))) return true;
  }
  return false;
}

function secureDnsConfig(st) {
  const mode = st.secureDns || 'off';
  if (mode === 'off') return { mode: 'off', label: '系统默认 DNS', servers: [] };
  if (mode === 'automatic' || mode === 'auto') return { mode: 'automatic', label: '自动（支持 DoH 时自动加密）', servers: [] };
  if (mode === 'custom') {
    const url = String(st.secureDnsCustom || '').trim();
    if (!/^https:\/\//i.test(url)) return { mode: 'off', label: '系统默认 DNS（自定义 DoH 地址无效）', servers: [] };
    return { mode: 'secure', label: url, servers: [url] };
  }
  const p = DNS_PROVIDERS[mode];
  if (p) return { mode: 'secure', label: p.label, servers: [p.url] };
  return { mode: 'off', label: '系统默认 DNS', servers: [] };
}

function applySecureDns(app, st) {
  try {
    const cfg = secureDnsConfig(st);
    if (cfg.mode === 'secure') app.configureHostResolver({ secureDnsMode: 'secure', secureDnsServers: cfg.servers });
    else if (cfg.mode === 'automatic') app.configureHostResolver({ secureDnsMode: 'automatic' });
    else app.configureHostResolver({ secureDnsMode: 'off' });
    return cfg;
  } catch (err) {
    return { mode: 'off', label: '系统默认 DNS（配置失败：' + (err && err.message) + '）', servers: [] };
  }
}

function applyWebRtcPolicy(ses, mode) {
  try {
    if (ses && typeof ses.setWebRTCIPHandlingPolicy === 'function') {
      const m = mode === 'off' ? 'default'
        : (mode === 'strict' || mode === 'disable_non_proxied_udp' ? 'disable_non_proxied_udp' : 'default_public_interface_only');
      ses.setWebRTCIPHandlingPolicy(m);
      return m;
    }
  } catch { /* ignore */ }
  return 'default';
}

function topSiteFor(details) {
  // 优先使用发起页面 URL 判断第一方站点
  let ref = '';
  try {
    if (details.webContents && !details.webContents.isDestroyed()) ref = details.webContents.getURL() || '';
  } catch { /* ignore */ }
  if (!ref || !/^https?:/i.test(ref)) ref = details.referrer || details.initiatorUrl || '';
  if (!ref || !/^https?:/i.test(ref)) {
    if (details.resourceType === 'mainFrame') return '';
    // Referer 不可用时，用 redirect 链上一跳判断是否跨站
    try {
      if (Array.isArray(details.redirectURLs) && details.redirectURLs.length) ref = details.redirectURLs[details.redirectURLs.length - 1];
    } catch { /* ignore */ }
  }
  return ref ? registrableDomain(hostOf(ref)) : '';
}

function isThirdParty(details) {
  const reqHost = hostOf(details.url);
  if (!reqHost || !/^https?:/i.test(details.url || '')) return false;
  const top = topSiteFor(details);
  if (!top) return false; // 无法判定来源时不按第三方处理，避免误伤直接访问
  return registrableDomain(reqHost) !== top;
}

const SSO_SOFT_ALLOW = [
  'accounts.google.com', 'login.microsoftonline.com', 'login.live.com', 'login.windows.net',
  'appleid.apple.com', 'id.qq.com', 'xui.ptlogin2.qq.com', 'passport.weibo.com', 'oauth.weibo.com',
  'open.weixin.qq.com', 'graph.facebook.com', 'www.facebook.com'
];

/** 第三方 Cookie 请求头过滤（onBeforeSendHeaders） */
function filterRequestCookies(details, st, trackers) {
  const mode = st.thirdPartyCookieMode || 'standard';
  if (mode === 'off') return {};
  if (details.resourceType === 'mainFrame') return {};
  if (!isThirdParty(details)) return {};
  const host = hostOf(details.url);
  if (domainListed(host, st.cookieAllowlist || [])) return {};

  if (mode === 'standard') {
    if (!domainListed(host, trackers)) return {};
  } else if (mode === 'strict') {
    if (domainListed(host, SSO_SOFT_ALLOW)) return {};
  } else return {};

  // 注意：Chromium 在 onBeforeSendHeaders（WillSendRequest）之后才从 CookieStore 注入 Cookie 头，
  // 因此 details.requestHeaders 里通常看不到 Cookie。实测必须把 Cookie 显式置为空字符串 ''，
  // 才能压住随后的 CookieStore 注入，服务器端收到的 Cookie 头为空（而不是仅省略键名）。
  const headers = { ...(details.requestHeaders || {}) };
  Object.keys(headers).forEach((k) => {
    if (k.toLowerCase() === 'cookie') headers[k] = '';
  });
  headers.Cookie = '';
  cookieBlocked += 1;
  return { requestHeaders: headers };
}

/** 第三方 Set-Cookie 响应头过滤（onHeadersReceived，与 PDF 嗅探共用事件链） */
function filterResponseCookies(details, st, trackers) {
  const mode = st.thirdPartyCookieMode || 'standard';
  if (mode === 'off') return {};
  if (details.resourceType === 'mainFrame') return {};
  if (!isThirdParty(details)) return {};
  const host = hostOf(details.url);
  if (domainListed(host, st.cookieAllowlist || [])) return {};
  if (mode === 'standard' && !domainListed(host, trackers)) return {};
  if (mode === 'strict' && domainListed(host, SSO_SOFT_ALLOW)) return {};

  const rh = details.responseHeaders || {};
  const out = { ...rh };
  let changed = false;
  Object.keys(rh).forEach((k) => {
    if (k.toLowerCase() !== 'set-cookie') return;
    out[k] = null;
    changed = true;
  });
  if (changed) cookieBlocked += 1;
  return changed ? { responseHeaders: out } : {};
}

/** 生成注入到网页主世界（MAIN world）的 Canvas 指纹防护脚本 */
function fingerprintScript(seedHex) {
  const seed = String(seedHex || 'aurora') + '|' + '';
  // 噪点只由 (固定站点种子, 像素下标) 决定：同一画布读取任意多次结果完全一致，不触发反作弊一致性检测；
  // 不同网站注入脚本时使用 host 加盐（在 main.js 传入 siteSeed），跨站指纹不同。
  return `(() => {
  try {
    if (window.__auroraFpApplied) return true;
    window.__auroraFpApplied = true;
    const seedStr = ${JSON.stringify(seedHex || 'aurora')} + '|' + (location.hostname || 'local');
    let h = 2166136261 >>> 0;
    for (let i = 0; i < seedStr.length; i++) { h ^= seedStr.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    const deltaAt = (idx) => {
      let x = (Math.imul(idx + 1, 2654435761) ^ h) >>> 0;
      x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; x ^= x >>> 13;
      return (x & 1) ? 1 : -1;
    };
    const perturbData = (data, salt) => {
      if (!data || !data.length) return data;
      const step = 53;
      for (let i = (salt % step); i + 3 < data.length; i += step) {
        const cur = data[i];
        if (cur === 0 || cur === 255) continue;
        const idx = i / 4;
        data[i] = cur + deltaAt(idx + salt);
      }
      return data;
    };
    const origGet = CanvasRenderingContext2D.prototype.getImageData;
    CanvasRenderingContext2D.prototype.getImageData = function (x, y, w, h2, ...rest) {
      const res = origGet.call(this, x, y, w, h2, ...rest);
      try { perturbData(res.data, ((w & 0xffff) ^ ((h2 & 0xffff) << 3)) | 0); } catch (e) {}
      return res;
    };
    const origUrl = HTMLCanvasElement.prototype.toDataURL;
    HTMLCanvasElement.prototype.toDataURL = function (...args) {
      try {
        const w = this.width, h2 = this.height;
        if (w > 0 && h2 > 0 && w * h2 < 8000000) {
          const copy = document.createElement('canvas');
          copy.width = w; copy.height = h2;
          const ctx = copy.getContext('2d');
          ctx.drawImage(this, 0, 0);
          const img = origGet.call(ctx, 0, 0, w, h2);
          // 直接对像素扰动（不经过会被 hook 的 getImageData），保证 toDataURL 结果稳定
          const data = img.data;
          const salt = ((w & 0xffff) ^ ((h2 & 0xffff) << 3)) | 0;
          const step = 53;
          for (let i = (salt % step); i + 3 < data.length; i += step) {
            const cur = data[i];
            if (cur === 0 || cur === 255) continue;
            data[i] = cur + deltaAt((i / 4) + salt);
          }
          ctx.putImageData(img, 0, 0);
          return origUrl.apply(copy, args);
        }
      } catch (e) {}
      return origUrl.apply(this, args);
    };
    const origBlob = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function (cb, ...rest) {
      try { const url = this.toDataURL(rest[0] || 'image/png'); const bin = atob(url.split(',')[1]); const arr = new Uint8Array(bin.length); for (let i=0;i<bin.length;i++) arr[i]=bin.charCodeAt(i); return cb(new Blob([arr], { type: rest[0] || 'image/png' })); } catch (e) {}
      return origBlob.call(this, cb, ...rest);
    };
    if (typeof WebGLRenderingContext !== 'undefined') {
      const wrapGL = (proto) => {
        if (!proto || !proto.readPixels) return;
        const origRp = proto.readPixels;
        proto.readPixels = function (x, y, w, h2, format, type, pixels) {
          const r = origRp.apply(this, arguments);
          try { if (pixels && pixels.BYTES_PER_ELEMENT === 1) perturbData(pixels, (w * 13 + h2) | 0); } catch (e) {}
          return r;
        };
      };
      wrapGL(WebGLRenderingContext.prototype);
      if (typeof WebGL2RenderingContext !== 'undefined') wrapGL(WebGL2RenderingContext.prototype);
    }
    return true;
  } catch (e) { return false; }
})()`;
}

function makeSeed(userDataDir, profileId) {
  return crypto.createHash('sha256').update(String(userDataDir) + '|' + String(profileId)).digest('hex').slice(0, 24);
}

function overview({ st, secureDns, webrtcPolicy, adState, trackerBlocked }) {
  return {
    secureDns: secureDns || secureDnsConfig(st || {}),
    secureDnsMode: (st && st.secureDns) || 'off',
    webrtcPolicy: webrtcPolicy || 'default',
    webrtcProtect: st ? st.webrtcProtect !== false : true,
    thirdPartyCookieMode: (st && st.thirdPartyCookieMode) || 'standard',
    cookieBlocked,
    trackerBlocked: trackerBlocked || 0,
    httpsOnly: !!(st && st.httpsOnly),
    doNotTrack: !!(st && st.doNotTrack),
    fingerprintProtect: st ? st.fingerprintProtect !== false : true,
    adblock: adState || null
  };
}

function resetCookieCounter() { cookieBlocked = 0; }

module.exports = {
  DNS_PROVIDERS,
  secureDnsConfig,
  applySecureDns,
  applyWebRtcPolicy,
  filterRequestCookies,
  filterResponseCookies,
  fingerprintScript,
  makeSeed,
  overview,
  resetCookieCounter
};
