'use strict';
const assert = require('node:assert');
const os = require('node:os');
const path = require('node:path');
const fs = require('node:fs');

const shortcuts = require('../src/shortcuts');
const cloud = require('../src/cloud-sync');
const imp = require('../src/browser-import');
const ad = require('../src/adblock-net');
const priv = require('../src/privacy-plus');

let passed = 0;
function t(name, fn) {
  fn();
  passed += 1;
  console.log('PASS', name);
}

t('shortcuts: validate and chord match', () => {
  assert.strictEqual(shortcuts.validateAccelerator('Ctrl+Shift+K').ok, true);
  assert.strictEqual(shortcuts.validateAccelerator('Ctrl+K').chord, 'ctrl+k');
  assert.strictEqual(shortcuts.validateAccelerator('K').ok, false); // 无修饰键拦截
  assert.strictEqual(shortcuts.validateAccelerator('Ctrl+=').chord, 'ctrl+=');
  assert.strictEqual(shortcuts.inputToChord({ type: 'keyDown', key: '+', control: true, shift: true }), 'ctrl+shift+=');
});

t('shortcuts: override match and swallow old default', () => {
  const store = { data: { settings: { shortcutOverrides: { 'new-tab': 'Alt+N', 'open-settings': '' } } } };
  assert.strictEqual(shortcuts.matchOverrideShortcut(store, { type: 'keyDown', key: 'n', alt: true }), 'new-tab');
  // 旧默认 Ctrl+T 被 swallow，避免残留触发 new-tab
  assert.strictEqual(shortcuts.matchOverrideShortcut(store, { type: 'keyDown', key: 't', control: true }), '__swallow__');
  assert.strictEqual(shortcuts.menuAccelerator(store, 'open-settings', 'CommandOrControl+, '), undefined);
  assert.strictEqual(shortcuts.menuAccelerator(store, 'new-tab', 'CommandOrControl+T'), 'Alt+N');
});

t('cloud-sync: AES-256-GCM envelope roundtrip and wrong pass rejection', () => {
  const obj = { v: 1, passwords: [{ origin: 'example.com', username: 'u', password: '秘密!#123' }], bookmarks: [{ url: 'https://a.com/' }] };
  const sealed = cloud.sealEnvelope(obj, 'my-passphrase-123');
  const parsed = JSON.parse(sealed);
  assert.strictEqual(parsed.encrypted, true);
  assert.ok(!sealed.includes('秘密')); // 密文里不能出现明文密码
  const opened = cloud.openEnvelope(sealed, 'my-passphrase-123');
  assert.deepStrictEqual(opened, obj);
  assert.throws(() => cloud.openEnvelope(sealed, 'wrong-pass'));
  const plainSealed = cloud.sealEnvelope(obj, '');
  assert.deepStrictEqual(cloud.openEnvelope(plainSealed, '').bookmarks[0].url, 'https://a.com/');
});

t('cloud-sync: merge bookmarks/history/passwords and device sessions', () => {
  const local = {
    deviceId: 'devA',
    bookmarks: [{ url: 'https://Example.com/', title: 'Example A', addedAt: 100 }],
    history: [{ url: 'https://a.com', title: 'A', time: 1000, count: 2 }],
    passwords: [{ origin: 'a.com', username: 'me', password: 'p1', updatedAt: 100 }],
    settings: { theme: 'dark' },
    sessions: { devA: { deviceName: 'PC1', updatedAt: 1, tabs: [{ url: 'https://a.com' }] } }
  };
  const remote = {
    bookmarks: [{ url: 'https://example.com', title: 'Example Remote', addedAt: 50 }, { url: 'https://b.com', title: 'B', addedAt: 200 }],
    history: [{ url: 'https://a.com#top', title: 'A', time: 2000, count: 1 }, { url: 'https://c.com', title: 'C', time: 500, count: 1 }],
    passwords: [{ origin: 'a.com', username: 'me', password: 'p2', updatedAt: 200 }, { origin: 'b.com', username: 'u', password: 'pb', updatedAt: 150 }],
    settings: { theme: 'light', searchEngine: 'google' },
    sessions: { devB: { deviceName: 'Laptop', updatedAt: 2, tabs: [{ url: 'https://b.com' }] } }
  };
  const { payload, counts } = cloud.mergePayloads(local, remote, { syncPasswords: true });
  assert.strictEqual(payload.bookmarks.length, 2);
  assert.strictEqual(counts.addedBookmarks, 1);
  assert.strictEqual(payload.history.length, 2);
  assert.strictEqual(payload.history[0].time, 2000); // a.com 与 a.com#top 合并取最新时间
  assert.strictEqual(payload.passwords.length, 2);
  const ap = payload.passwords.find((p) => p.origin === 'a.com');
  assert.strictEqual(ap.password, 'p2'); // LWW 最新修改获胜
  assert.strictEqual(payload.settings.theme, 'light');
  assert.strictEqual(Object.keys(payload.sessions).length, 2);
});

t('browser-import: CSV parse with commas/quotes/BOM and export roundtrip', () => {
  const csv = '\uFEFFname,url,username,password\r\n"GitHub, work",https://github.com/login,"user,1","p""ass,1"\r\n测试,baidu.com,u2,pw2\r\n,notavalid,,';
  const r = imp.parsePasswordCsv(csv);
  assert.strictEqual(r.entries.length, 2);
  assert.strictEqual(r.entries[0].password, 'p"ass,1');
  assert.strictEqual(r.entries[0].username, 'user,1');
  assert.strictEqual(r.entries[1].origin, 'baidu.com');
  const out = imp.buildPasswordCsv(r.entries);
  const r2 = imp.parsePasswordCsv(out);
  assert.deepStrictEqual(r2.entries.map((x) => [x.origin, x.username, x.password]), r.entries.map((x) => [x.origin, x.username, x.password]));
});

t('privacy-plus: DoH providers & third party cookie rules', () => {
  assert.strictEqual(priv.secureDnsConfig({ secureDns: 'google' }).servers[0], 'https://dns.google/dns-query');
  assert.strictEqual(priv.secureDnsConfig({ secureDns: 'custom', secureDnsCustom: 'https://doh.example.com/dns-query' }).mode, 'secure');
  assert.strictEqual(priv.secureDnsConfig({ secureDns: 'custom', secureDnsCustom: 'http://insecure' }).mode, 'off');
  const st = { thirdPartyCookieMode: 'standard' };
  const trackers = ['doubleclick.net'];
  const res = priv.filterRequestCookies({
    url: 'https://ads.doubleclick.net/pixel', resourceType: 'script',
    requestHeaders: { Cookie: 'id=123' }, webContents: { isDestroyed: () => false, getURL: () => 'https://www.bilibili.com/video/BV1' }
  }, st, trackers);
  assert.strictEqual(res.requestHeaders.Cookie, '');
  // 同站 Cookie 绝不删除
  const sameSite = priv.filterRequestCookies({
    url: 'https://api.bilibili.com/x/web-interface/nav', resourceType: 'xhr',
    requestHeaders: { Cookie: 'SESSDATA=abc' }, webContents: { isDestroyed: () => false, getURL: () => 'https://www.bilibili.com/video/BV1' }
  }, { thirdPartyCookieMode: 'strict' }, trackers);
  assert.deepStrictEqual(sameSite, {});
  // off 模式完全不干预
  const offRes = priv.filterRequestCookies({
    url: 'https://ads.doubleclick.net/pixel', resourceType: 'image',
    requestHeaders: { Cookie: 'id=123' }, webContents: { isDestroyed: () => false, getURL: () => 'https://www.bilibili.com/' }
  }, { thirdPartyCookieMode: 'off' }, trackers);
  assert.deepStrictEqual(offRes, {});
  // standard 模式不拦非追踪白名单外普通第三方域名，strict 模式拦截非追踪普通第三方域名
  const stdPlain = priv.filterRequestCookies({
    url: 'https://cdn-normal-example.com/a.js', resourceType: 'script',
    requestHeaders: { Cookie: 'x=1' }, webContents: { isDestroyed: () => false, getURL: () => 'https://www.bilibili.com/' }
  }, { thirdPartyCookieMode: 'standard' }, trackers);
  assert.deepStrictEqual(stdPlain, {});
  const strictPlain = priv.filterRequestCookies({
    url: 'https://cdn-normal-example.com/a.js', resourceType: 'script',
    requestHeaders: { Cookie: 'x=1' }, webContents: { isDestroyed: () => false, getURL: () => 'https://www.bilibili.com/' }
  }, { thirdPartyCookieMode: 'strict' }, trackers);
  assert.strictEqual(strictPlain.requestHeaders.Cookie, '');
  // 用户白名单豁免（逗号字符串形式，子域后缀匹配）
  const allowRes = priv.filterRequestCookies({
    url: 'https://static.trusted-example.com/a.js', resourceType: 'script',
    requestHeaders: { Cookie: 'x=1' }, webContents: { isDestroyed: () => false, getURL: () => 'https://www.bilibili.com/' }
  }, { thirdPartyCookieMode: 'strict', cookieAllowlist: 'trusted-example.com, other.org' }, trackers);
  assert.deepStrictEqual(allowRes, {});
  // 主文档导航永不删 Cookie（防误伤登录跳转）
  const mainDoc = priv.filterRequestCookies({
    url: 'https://accounts.example.com/oauth', resourceType: 'mainFrame',
    requestHeaders: { Cookie: 'sess=1' }, webContents: { isDestroyed: () => false, getURL: () => 'https://www.bilibili.com/' }
  }, { thirdPartyCookieMode: 'strict' }, trackers);
  assert.deepStrictEqual(mainDoc, {});
  // Set-Cookie 响应头大小写兼容删除
  const rhRes = priv.filterResponseCookies({
    url: 'https://cdn-normal-example.com/a.js', resourceType: 'script', responseHeaders: { 'set-cookie': ['x=1; Path=/'] },
    webContents: { isDestroyed: () => false, getURL: () => 'https://www.bilibili.com/' }
  }, { thirdPartyCookieMode: 'strict' }, trackers);
  assert.strictEqual(rhRes.responseHeaders['set-cookie'], null);
});

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'aurora-ad-test-'));
  ad.init({ userDataPath: tmp });
  assert.strictEqual(ad.shouldBlock({ url: 'https://www.youtube.com/watch?v=abc', resourceType: 'mainFrame' }), false);
  assert.strictEqual(ad.shouldBlock({ url: 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js', resourceType: 'script' }), false || true); // 正常应为 true
  assert.strictEqual(ad.shouldBlock({ url: 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js', resourceType: 'script' }), true);
  // 核心回归点：googlevideo 视频流绝不拦截
  assert.strictEqual(ad.shouldBlock({ url: 'https://rr1---sn-abc.googlevideo.com/videoplayback?expire=123', resourceType: 'media' }), false);
  assert.strictEqual(ad.shouldBlock({ url: 'https://www.youtube.com/api/stats/qoe', resourceType: 'xhr' }), false);
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log('ALL MODULE TESTS PASSED:', passed);
})().catch((e) => { console.error(e); process.exit(1); });
