'use strict';

/**
 * Aurora · 网络层广告净化（1.45.0 新增）
 *
 * 与旧版“按 class 名隐藏 DOM”不同，网络层在 HTTP 请求发出前直接拦截广告 / 广告联盟域名与素材：
 * - 永不拦截主文档（mainFrame），不会把网页本身拦掉；
 * - 永不拦截通用视频流域名（googlevideo / bilibili 视频 CDN 等），广告域名规则精准匹配；
 * - 支持订阅标准 EasyList 兼容规则表（EasyList China 等），解析 ||domain^ 与 @@ 例外规则；
 * - 元素隐藏规则只采纳明确指向广告模块的选择器，且页面侧绝不隐藏包含 video/audio 的元素。
 */

const fs = require('node:fs');
const path = require('node:path');
const net = require('node:net');

/** 内置高置信广告/广告联盟域名（子资源拦截，永不作用于主文档） */
const BUILTIN_AD_DOMAINS = [
  'doubleclick.net', 'googlesyndication.com', 'googleadservices.com', 'adservice.google.com',
  'ads.google.com', 'pagead2.googlesyndication.com', 'partner.googleadservices.com',
  'googletagservices.com', 'g.doubleclick.net', 'ad.doubleclick.net', 'cm.g.doubleclick.net',
  'securepubads.g.doubleclick.net', 'pubads.g.doubleclick.net',
  'adnxs.com', 'adsrvr.org', 'advertising.com', 'adform.net', 'adformdsp.net',
  'criteo.com', 'criteo.net', 'casalemedia.com', 'contextweb.com', 'rubiconproject.com',
  'pubmatic.com', 'openx.net', 'yieldmo.com', 'sharethrough.com', 'smartadserver.com',
  'smartadserver.fr', 'smartadserver.de', 'indexww.com', 'lijit.com', '3lift.com',
  'bidswitch.net', 'bidswitch.com', 'mathtag.com', 'simpli.fi', 'agkn.com', 'krxd.net',
  'bluekai.com', 'demdex.net', 'omtrdc.net', 'everesttech.net', '2o7.net',
  'amazon-adsystem.com', 'assoc-amazon.com', 'aax.amazon-adsystem.com', 's.amazon-adsystem.com',
  'taboola.com', 'outbrain.com', 'mgid.com', 'revcontent.com', 'adblade.com', 'zergnet.com',
  'disqusads.com', 'adroll.com', 'adroll.com.cn', 'quantserve.com', 'scorecardresearch.com',
  'moatads.com', 'moatpixel.com', 'adsafeprotected.com', 'iasds01.com', 'imrworldwide.com',
  'flashtalking.com', 'mediamath.com', 'brealtime.com', 'turn.com', 'exelator.com',
  'adcolony.com', 'applovin.com', 'inmobi.com', 'mintegral.net', 'mobvista.com', 'unityads.unity3d.com',
  'vungle.com', 'chartboost.com', 'ironsrc.com', 'supersonicads.com', 'tapjoy.com', 'fyber.com',
  'adsense.com', 'adwords.com', 'facebook.net', 'connect.facebook.net',
  // 国内常见广告与营销素材域名（均只作子资源拦截）
  'cpro.baidu.com', 'pos.baidu.com', 'cbjs.baidu.com', 'dup.baidustatic.com', 'ad.baidu.com',
  'union.baidu.com', 'cm.baidu.com', 'bdstatic.com/a.js', 'eclick.baidu.com',
  'gdt.qq.com', 'lqq.gdt.qq.com', 't.gdt.qq.com', 'v.gdt.qq.com', 'bass.gdt.qq.com',
  'pgdt.gtimg.cn', 'pgdt.ugdtimg.com', 'adsmind.gdtimg.com', 'e.qq.com/ads',
  'cm.bilibili.com', 'ads.bilibili.com', 'bilibili.com/bfs/ads',
  'ads.sohu.com', 'ads.sina.com', 'ad.sina.com.cn', 'sax.sina.com.cn', 'saxn.sina.com.cn',
  'sina.com.cn/ad', 'ad.163.com', 'union.163.com', 'netease.com/ads', 'ads.126.net',
  'atimg.sunteng.com', 'miaozhen.com', 'admaster.com.cn', 'adstil.cn', 'doubleclick-cn.net',
  'ads.platform.zygn.org', 'ad.se.360.cn', 'ad.360.cn', 's.ad.e.360.cn', 'e.360.cn/ads',
  'union.sogou.com', 'ads.sogou.com', 'int.sogou.com/ad', 'iads.ifeng.com', 'ad.ifeng.com',
  'ads.7k7k.com', 'ads.4399.com', 'ad.4399.com', 'union.ucweb.com', 'ads.uc.cn',
  'umeng.com', 'alog.umeng.com', 'ulogs.umeng.com', 'cnzz.com', 'c.cnzz.com', 'hm.baidu.com'
];

/** 永不拦截的媒体/播放器域名保护名单（即使订阅规则误配也不会伤到视频流本身） */
const MEDIA_SAFE_DOMAINS = [
  'googlevideo.com', 'youtube.com', 'youtu.be', 'ytimg.com', 'ggpht.com',
  'bilivideo.com', 'bilivideo.cn', 'hdslb.com', 'acgvideo.com', 'bilibili.com',
  'iqiyi.com', 'iqiyipic.com', 'qiyi.com', 'qpic.cn', 'gtimg.com', 'youku.com', 'ykimg.com',
  'v.qq.com', 'qqvideo.qq.com', 'wemeet.tencent.com', 'microsoft.com', 'windowsupdate.com',
  'apple.com', 'mzstatic.com', 'steamcontent.com', 'steampowered.com', 'steamstatic.com'
];

/** 元素隐藏白名单级的“精确广告选择器”（绝不使用泛 [class*=ad] 匹配，绝不碰视频播放器容器） */
const SAFE_BUILTIN_CSS_SELECTORS = [
  'ins.adsbygoogle',
  'iframe[src*="googlesyndication.com"]',
  'iframe[src*="doubleclick.net"]',
  'iframe[id^="google_ads_"]',
  'div[id^="div-gpt-ad"]',
  'ytd-ad-slot-renderer',
  'ytd-display-ad-renderer',
  '[id^="ad_"][class*="banner"]',
  '.adsbygoogle-noablate'
];

const DEFAULT_SUBSCRIPTIONS = [
  {
    id: 'easylist-china',
    name: 'EasyList China（中文广告过滤主规则）',
    url: 'https://easylist-downloads.adblockplus.org/easylistchina.txt',
    enabled: false
  },
  {
    id: 'adguard-base',
    name: 'AdGuard Base 网络规则镜像',
    url: 'https://adguardteam.github.io/AdGuardSDNSFilter/Filters/filter.txt',
    enabled: false
  }
];

let deps = null;
let listsDir = null;
let blockDomains = new Set();
let allowDomains = new Set();
let domainPaths = [];           // [{ domain, regex }] 限定域名+路径片段的高精度规则
let cosmeticSelectors = [];     // 来自订阅的规则白名单筛选后的安全选择器
let subs = [];                  // 当前订阅配置 [{ id, name, url, enabled, updatedAt, ruleCount, path, error }]
let adRequestsBlocked = 0;
let lastEngineRebuild = 0;

function normalizeHost(h) {
  return String(h || '').trim().toLowerCase().replace(/\.$/, '').replace(/^\*+\./, '');
}

function hostMatchesList(host, setOrArr) {
  if (!host) return false;
  if (setOrArr instanceof Set) {
    let h = host;
    while (h) {
      if (setOrArr.has(h)) return true;
      const dot = h.indexOf('.');
      if (dot < 0) break;
      h = h.slice(dot + 1);
    }
    return false;
  }
  for (const d of setOrArr) {
    const nd = normalizeHost(d);
    if (nd && (host === nd || host.endsWith('.' + nd))) return true;
  }
  return false;
}

/** 判断规则字符串是否属于高精度可安全网络拦截的规则 */
function parseFilterLine(line) {
  const raw = String(line || '').trim();
  if (!raw || raw.startsWith('!') || raw.startsWith('[') || raw.startsWith('#')) return null;

  // 纯元素隐藏规则：##selector 或 #@#selector（仅采纳明确广告关键词的短选择器）
  const cosmeticIdx = raw.indexOf('##');
  const cosmeticExceptIdx = raw.indexOf('#@#');
  if (cosmeticExceptIdx >= 0 || cosmeticIdx >= 0) {
    if (cosmeticExceptIdx >= 0) return null;
    const domainPart = raw.slice(0, cosmeticIdx).trim();
    let sel = raw.slice(cosmeticIdx + 2).trim();
    if (sel.startsWith('+js(') || sel.startsWith('+scriptlet')) return null;
    if (!sel || sel.length > 110) return null;
    if (/(^|,)\s*(video|html|body|main)\s*(,|$)/i.test(sel)) return null;
    const low = sel.toLowerCase();
    const strongAdSignal = /(adsbygoogle|doubleclick|google_ads_|div-gpt-ad|ad-banner|ad-banner-|banner-ad|ad-container|ad-wrapper|ad-placeholder|ad-slot|adslot|advert-banner|sponsored-banner|广告)/.test(low);
    if (!strongAdSignal) return null;
    if (/\[class\*=|\[id\*=|\[href\*=/.test(low)) return null; // 拒绝模糊子串属性选择器
    return { kind: 'css', selector: sel, domainPart };
  }

  const isException = raw.startsWith('@@');
  let body = isException ? raw.slice(2) : raw;
  let opts = null;
  const dollar = body.indexOf('$');
  if (dollar >= 0) {
    opts = body.slice(dollar + 1).toLowerCase();
    body = body.slice(0, dollar);
  }
  if (opts) {
    const badOpt = /(scriptlet|csp=|redirect=|replace=|header=|removeparam|popunder|stealth|badfilter|generichide|specifichide|elemhide|jsinject|document|subdocument|dtd|object_subrequest|websocket|ping|media$)/.test(opts);
    if (badOpt) return null;
    if (/(^|,)\s*media\s*(,|$)/.test(opts) && !isException) return null; // 含 media 选项的规则不拦截媒体流
  }

  // ||domain^ 或 ||domain.tld/path^ 规则（标准 ABP 网络规则）
  if (body.startsWith('||')) {
    const rest = body.slice(2);
    const m = rest.match(/^([a-z0-9][a-z0-9.-]*\.[a-z]{2,})(.*)$/i);
    if (!m) return null;
    const domain = normalizeHost(m[1]);
    const tail = m[2] || '';
    if (tail.includes('*')) return null; // 含通配符的复杂规则仅保守跳过
    const cleanPath = tail.replace(/\^.*$/, '').replace(/\/$/, '');
    return {
      kind: 'domain', domain, exception: isException, path: cleanPath || null,
      thirdPartyOnly: !!(opts && /(^|,)\s*third-party\s*(,|$)/.test(opts) && !/\s*,\s*~third-party/.test(opts)),
      domainRestrict: parseDomainRestrict(opts),
      nonHttpsOnly: false
    };
  }
  return null;
}

function parseDomainRestrict(opts) {
  if (!opts) return null;
  const m = opts.match(/(?:^|,)\s*domain=([^,]+)/);
  if (!m) return null;
  const inc = [];
  const exc = [];
  m[1].split('|').forEach((part) => {
    const p = part.trim();
    if (!p) return;
    if (p.startsWith('~')) exc.push(normalizeHost(p.slice(1)));
    else inc.push(normalizeHost(p));
  });
  return { inc, exc };
}

function domainMatchesRestrict(initHost, restrict) {
  if (!restrict) return true;
  const ih = initHost || '';
  if (restrict.exc.some((d) => ih === d || ih.endsWith('.' + d))) return false;
  if (!restrict.inc.length) return true;
  return restrict.inc.some((d) => ih === d || ih.endsWith('.' + d));
}

function rebuildEngine() {
  const nextBlock = new Set(BUILTIN_AD_DOMAINS.filter((d) => !d.includes('/')));
  const nextPath = [];
  const nextAllow = new Set();
  const nextCss = new Set(SAFE_BUILTIN_CSS_SELECTORS);
  const seenRules = new Set();

  for (const d of BUILTIN_AD_DOMAINS) {
    if (d.includes('/')) nextPath.push({ domain: normalizeHost(d.split('/')[0]), path: d.split('/').slice(1).join('/') });
  }

  for (const sub of subs) {
    if (!sub.enabled || !sub.path || !fs.existsSync(sub.path)) continue;
    let text = '';
    try { text = fs.readFileSync(sub.path, 'utf8'); } catch { continue; }
    let cnt = 0;
    for (const line of text.split(/\r?\n/)) {
      const r = parseFilterLine(line);
      if (!r) continue;
      cnt += 1;
      if (r.kind === 'css') {
        if (!r.domainPart || !r.domainPart.includes(',')) nextCss.add(r.selector);
        else if (r.domainPart.length < 120) nextCss.add(r.selector); // 限定站点的小众选择器同样不会泛化误伤
        continue;
      }
      const key = (r.exception ? '@' : '') + r.domain + '|' + (r.path || '') + '|' + (r.thirdPartyOnly ? '3p' : 'all');
      if (seenRules.has(key) && !r.domainRestrict) continue;
      seenRules.add(key);
      if (r.exception) {
        if (!r.path && !r.thirdPartyOnly && !r.domainRestrict) nextAllow.add(r.domain);
        continue;
      }
      if (!r.path && !r.thirdPartyOnly && !r.domainRestrict) {
        // 简单 ||domain^ 走 O(后缀深度) 的 Set 快路径
        nextBlock.add(r.domain);
      } else {
        nextPath.push({
          domain: r.domain, path: r.path, thirdPartyOnly: r.thirdPartyOnly, domainRestrict: r.domainRestrict
        });
      }
    }
    sub.ruleCount = cnt;
  }

  blockDomains = nextBlock;
  allowDomains = nextAllow;
  domainPaths = nextPath;
  cosmeticSelectors = Array.from(nextCss);
  lastEngineRebuild = Date.now();
  subs.forEach((s) => { s.ruleCount = Number(s.ruleCount) || 0; });
  persistStateMeta();
}

function listPathFor(id) {
  return path.join(listsDir, String(id || 'list').replace(/[^a-zA-Z0-9_-]/g, '_') + '.txt');
}

function metaFile() {
  return path.join(listsDir, 'subscriptions.json');
}

function persistStateMeta() {
  try {
    fs.mkdirSync(listsDir, { recursive: true });
    fs.writeFileSync(metaFile(), JSON.stringify({ subs }, null, 2), 'utf8');
  } catch { /* ignore */ }
}

function loadSubsFromDisk() {
  let saved = [];
  try { saved = JSON.parse(fs.readFileSync(metaFile(), 'utf8')).subs || []; } catch { saved = []; }
  const byId = new Map(saved.map((s) => [s.id, s]));
  const out = DEFAULT_SUBSCRIPTIONS.map((d) => ({ ...d, ...(byId.get(d.id) || {}), id: d.id, name: d.name, url: d.url, path: listPathFor(d.id) }));
  saved.forEach((s) => {
    if (!out.some((o) => o.id === s.id) && s.custom) {
      out.push({ ...s, path: listPathFor(s.id), custom: true });
    }
  });
  return out;
}

async function fetchText(url, timeoutMs = 25000) {
  const u = new URL(url);
  if (!/^https?:$/.test(u.protocol)) throw new Error('仅支持 http/https 规则源');
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), timeoutMs);
  try {
    const res = await fetch(u.toString(), {
      signal: ac.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Aurora/1.45' },
      redirect: 'follow'
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

async function updateSubscription(id) {
  const sub = subs.find((s) => s.id === id);
  if (!sub) return { ok: false, error: '未找到该规则订阅' };
  try {
    const text = await fetchText(sub.url);
    if (!text || !text.trim()) throw new Error('下载内容为空');
    fs.mkdirSync(listsDir, { recursive: true });
    sub.path = listPathFor(sub.id);
    fs.writeFileSync(sub.path, text, 'utf8');
    sub.updatedAt = Date.now();
    sub.error = null;
    rebuildEngine();
    persistStateMeta();
    return { ok: true, subscription: publicSub(sub), blockedDomains: blockDomains.size };
  } catch (err) {
    sub.error = String((err && err.message) || err);
    persistStateMeta();
    return { ok: false, error: sub.error };
  }
}

function publicSub(s) {
  return {
    id: s.id, name: s.name, url: s.url, enabled: !!s.enabled, custom: !!s.custom,
    updatedAt: Number(s.updatedAt) || 0, ruleCount: Number(s.ruleCount) || 0, error: s.error || null
  };
}

/** 判断某次请求是否应当被广告规则拦截 */
function shouldBlock(details) {
  try {
    if (details.resourceType === 'mainFrame') return false; // 永不拦截网页主文档
    const url = details.url || '';
    if (!/^https?:\/\//i.test(url)) return false;

    let host = '';
    let pathname = '';
    try {
      const u = new URL(url);
      host = normalizeHost(u.hostname);
      pathname = u.pathname || '';
    } catch { return false; }

    if (!host) return false;
    if (net.isIP(host)) return false;

    // 例外域名永远放行
    if (hostMatchesList(host, allowDomains)) return false;

    // 通用媒体/播放器保护域：不套用第三方复杂路径规则，只拦该域名下极其明确的广告路径
    const onSafeMedia = hostMatchesList(host, MEDIA_SAFE_DOMAINS);

    if (!onSafeMedia && hostMatchesList(host, blockDomains)) {
      adRequestsBlocked += 1;
      return true;
    }

    // 复杂（带路径/仅第三方/限定站点）规则匹配
    let initiatorHost = '';
    try {
      const ref = details.webContents && !details.webContents.isDestroyed() ? details.webContents.getURL() : (details.referrer || '');
      if (ref) initiatorHost = normalizeHost(new URL(ref).hostname);
    } catch { initiatorHost = ''; }

    const sameParty = initiatorHost && (initiatorHost === host || initiatorHost.endsWith('.' + host.split('.').slice(-2).join('.')) || host.endsWith('.' + initiatorHost));

    for (const r of domainPaths) {
      if (!hostMatchesList(host, [r.domain]) || !(host === r.domain || host.endsWith('.' + r.domain))) continue;
      if (r.path) {
        if (!pathname.toLowerCase().includes(String(r.path).toLowerCase())) continue;
      }
      if (r.thirdPartyOnly && (!initiatorHost || sameParty)) continue;
      if (!domainMatchesRestrict(initiatorHost, r.domainRestrict)) continue;
      adRequestsBlocked += 1;
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

function publicState() {
  return {
    builtinDomains: blockDomains.size,
    pathRules: domainPaths.length,
    allowDomains: allowDomains.size,
    blockedRequests: adRequestsBlocked,
    cosmeticSelectors,
    subscriptions: subs.map(publicSub),
    lastEngineRebuild
  };
}

function init(options) {
  deps = options || {};
  listsDir = path.join(deps.userDataPath, 'adblock-lists');
  fs.mkdirSync(listsDir, { recursive: true });
  subs = loadSubsFromDisk();
  subs.forEach((s) => {
    s.path = listPathFor(s.id);
  });
  rebuildEngine();
  api.initialized = true;
  return api;
}

function setEnabled(id, enabled) {
  const s = subs.find((x) => x.id === id);
  if (!s) return { ok: false, error: '未找到该订阅' };
  s.enabled = !!enabled;
  persistStateMeta();
  rebuildEngine();
  return { ok: true, state: publicState() };
}

async function addCustom(url, name) {
  const u = String(url || '').trim();
  try { const p = new URL(u); if (!/^https?:$/.test(p.protocol)) throw new Error('bad'); }
  catch { return { ok: false, error: '请输入有效的规则列表 URL（http/https）' }; }
  const id = 'custom-' + Math.random().toString(36).slice(2, 8);
  const sub = { id, name: String(name || '').trim() || ('自定义规则 ' + (subs.length + 1)), url: u, enabled: true, custom: true, path: listPathFor(id) };
  subs.push(sub);
  const res = await updateSubscription(id);
  if (!res.ok) {
    subs = subs.filter((s) => s.id !== id);
    persistStateMeta();
    rebuildEngine();
    return res;
  }
  return { ok: true, state: publicState() };
}

function removeSubscription(id) {
  const s = subs.find((x) => x.id === id);
  if (!s || !s.custom) return { ok: false, error: '内置订阅只能停用，不能删除' };
  subs = subs.filter((x) => x.id !== id);
  try { fs.rmSync(listPathFor(id), { force: true }); } catch { /* ignore */ }
  persistStateMeta();
  rebuildEngine();
  return { ok: true, state: publicState() };
}

function resetBuiltinCounter() { adRequestsBlocked = 0; }

const api = {
  initialized: false,
  init,
  shouldBlock,
  publicState,
  setEnabled,
  addCustom,
  removeSubscription,
  updateSubscription,
  resetBuiltinCounter
};

module.exports = api;
