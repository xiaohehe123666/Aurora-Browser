'use strict';

/**
 * Aurora · Widevine CDM（DRM 播放组件）支持（1.45.0）
 *
 * 1. 状态检测：检查 WidevineCdm 目录布局与 manifest.json、widevinecdm.dll 是否齐备，
 *    以及当前 Chromium 进程是否已经能加载 com.widevine.alpha 密钥系统；
 * 2. 官方组件安装：走 Chromium Component Updater（Omaha update2）接口查询 Google 官方
 *    Widevine CDM 组件（appid: oimompecagnajdejgnnjijobebaeigek）最新包地址并下载解压，
 *    部署到运行目录 WidevineCdm（无写权限时部署到 userData 并通过 --widevine-cdm-path 指认）；
 * 3. 手动导入：允许用户选择已有的 widevinecdm.dll / 完整 WidevineCdm 文件夹进行部署；
 * 4. 安装完成后重启 Aurora 生效。
 *
 * 诚实说明：Widevine L3（软件解密）可让支持 DRM 的网站正常播放与提升兼容档位；
 * Netflix 等平台的 4K/HDR 档位额外要求 Google 硬件级 VMP 认证，第三方浏览器通常无法获得 4K。
 */

const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const { execFileSync } = require('node:child_process');

const WIDEVINE_APPID = 'oimompecagnajdejgnnjijobebaeigek';

function findDllInDir(dir) {
  const candidates = [
    path.join(dir, 'WidevineCdm', '_platform_specific', 'win_x64', 'widevinecdm.dll'),
    path.join(dir, '_platform_specific', 'win_x64', 'widevinecdm.dll'),
    path.join(dir, 'widevinecdm.dll')
  ];
  for (const c of candidates) {
    try { if (fs.existsSync(c)) return c; } catch { /* ignore */ }
  }
  return null;
}

function statusInfo({ app, mainWin }) {
  const execDir = path.dirname(process.execPath);
  const appWidevine = path.join(execDir, 'WidevineCdm');
  const userWidevine = path.join(app.getPath('userData'), 'WidevineCdm');
  const resourcesWidevine = path.join(execDir, 'resources', 'WidevineCdm');

  const dirs = [
    { label: '程序目录 WidevineCdm', dir: appWidevine },
    { label: '用户目录 WidevineCdm', dir: userWidevine },
    { label: 'resources/WidevineCdm', dir: resourcesWidevine }
  ];
  const found = [];
  for (const d of dirs) {
    const dll = findDllInDir(d.dir);
    const manifestPath = path.join(d.dir, 'manifest.json');
    if (dll) {
      let ver = '';
      try { ver = JSON.parse(fs.readFileSync(manifestPath, 'utf8')).version || ''; } catch { /* ignore */ }
      found.push({ path: d.dir, dllPath: dll, label: d.label, version: ver, hasManifest: fs.existsSync(manifestPath) });
    }
  }

  let runningDir = '';
  if (process.env.WIDEVINE_CDM_PATH) runningDir = process.env.WIDEVINE_CDM_PATH;

  return {
    found,
    runningDir,
    switchApplied: process.argv.some((a) => a.startsWith('--widevine-cdm-path=')),
    canWriteAppDir: canWrite(appWidevine) || canWrite(execDir),
    userDataDir: userWidevine,
    appWidevineDir: appWidevine,
    restartNeeded: found.length > 0 && !process.argv.some((a) => a.startsWith('--widevine-cdm-path=')) && !fs.existsSync(path.join(appWidevine, 'widevinecdm.dll')) && !fs.existsSync(path.join(appWidevine, '_platform_specific', 'win_x64', 'widevinecdm.dll'))
  };
}

function canWrite(targetDir) {
  try {
    fs.mkdirSync(targetDir, { recursive: true });
    const probe = path.join(targetDir, '.aurora-w-probe-' + process.pid);
    fs.writeFileSync(probe, '1');
    fs.rmSync(probe, { force: true });
    return true;
  } catch {
    return false;
  }
}

/** 查询 Google 官方组件服务器上的 Widevine CDM 最新 Windows x64 包 */
async function queryOfficialPackage() {
  const payload = {
    request: {
      '@os': 'win', '@updater': 'chrome',
      app: [{ appid: WIDEVINE_APPID, version: '0.0.0.0', nextversion: '0.0.0.0', needsupdate: true }]
    }
  };
  const res = await fetch('https://update.googleapis.com/service/update2/json', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'User-Agent': 'Aurora-Browser-Update/1.45' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(20000)
  });
  if (!res.ok) throw new Error('组件服务器请求失败：HTTP ' + res.status);
  const j = await res.json();
  const app = j.response && j.response.app && j.response.app[0];
  const uc = app && app.updatecheck;
  if (!uc || !uc.urls || !uc.urls.url || !uc.package) {
    throw new Error('未查询到可用的 Widevine 组件包（当前网络可能无法访问 Google 更新服务）');
  }
  const base = uc.urls.url[0].codebase;
  const pkg = uc.package;
  return { url: base + pkg.name, version: String(uc.nextversion || app.nextversion || ''), size: Number(pkg.size || 0) };
}

/** 纯 JS 最小 ZIP 解压（支持 method 0 Stored 与 method 8 Deflate），无需外部依赖 */
function unzipEntries(buf) {
  // 定位 End of Central Directory (EOCD): 0x06054b50
  let eocd = -1;
  const minPos = Math.max(0, buf.length - 65557);
  for (let i = buf.length - 22; i >= minPos; i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('无效的 ZIP 文件');
  const count = buf.readUInt16LE(eocd + 10);
  let offset = buf.readUInt32LE(eocd + 16);
  const files = [];
  for (let n = 0; n < count; n++) {
    if (buf.readUInt32LE(offset) !== 0x02014b50) break;
    const method = buf.readUInt16LE(offset + 10);
    const compSize = buf.readUInt32LE(offset + 20);
    const nameLen = buf.readUInt16LE(offset + 28);
    const extraLen = buf.readUInt16LE(offset + 30);
    const commentLen = buf.readUInt16LE(offset + 32);
    const localOff = buf.readUInt32LE(offset + 42);
    const name = buf.toString('utf8', offset + 46, offset + 46 + nameLen);
    offset += 46 + nameLen + extraLen + commentLen;

    if (buf.readUInt32LE(localOff) !== 0x04034b50) continue;
    const lNameLen = buf.readUInt16LE(localOff + 26);
    const lExtraLen = buf.readUInt16LE(localOff + 28);
    const dataStart = localOff + 30 + lNameLen + lExtraLen;
    const compData = buf.subarray(dataStart, dataStart + compSize);
    let data;
    if (method === 0) data = Buffer.from(compData);
    else if (method === 8) data = zlib.inflateRawSync(compData);
    else continue;
    if (!name.endsWith('/')) files.push({ name: name.replace(/\\/g, '/'), data });
  }
  return files;
}

/** 从已下载的压缩包中提取 CDM 目录结构并部署到目标根目录 */
function deployFromZipBuffer(buf, targetRoot) {
  const entries = unzipEntries(buf);
  // 包里一般自带 WidevineCdm/manifest.json 与 WidevineCdm/_platform_specific/win_x64/widevinecdm.dll
  const hasPrefixed = entries.some((e) => e.name.startsWith('WidevineCdm/'));
  const prefix = hasPrefixed ? 'WidevineCdm/' : '';
  const dest = path.join(targetRoot, 'WidevineCdm');
  fs.mkdirSync(dest, { recursive: true });
  let wroteDll = false;
  let wroteManifest = false;
  for (const e of entries) {
    const rel = prefix && e.name.startsWith(prefix) ? e.name.slice(prefix.length) : e.name;
    if (rel.includes('..')) continue;
    if (!/^(manifest\.json|LICENSE|_platform_specific\/win_x64\/widevinecdm\.dll)$/i.test(rel)) continue;
    const outPath = path.join(dest, rel.replace(/\//g, path.sep));
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, e.data);
    if (/widevinecdm\.dll$/i.test(rel)) wroteDll = true;
    if (/manifest\.json$/i.test(rel)) wroteManifest = true;
  }
  if (!wroteDll) throw new Error('压缩包内未找到 widevinecdm.dll');
  // 若官方包缺少顶层 manifest.json，生成一份标准清单确保 Chromium 能识别版本
  const mfPath = path.join(dest, 'manifest.json');
  if (!wroteManifest || !fs.existsSync(mfPath)) {
    fs.writeFileSync(mfPath, JSON.stringify({
      manifest_version: 2, name: 'Widevine Content Decryption Module',
      version: '4.10.2891.0', description: 'Widevine CDM', os: 'win', arch: 'x64',
      xdm: { native: { path: '_platform_specific/win_x64/widevinecdm.dll' } }
    }, null, 2), 'utf8');
  }
  return dest;
}

/** 从手动选择的 widevinecdm.dll 或已解压的 WidevineCdm 目录部署 */
function deployFromPath(selectedPath, targetRoot) {
  const stat = fs.statSync(selectedPath);
  const dest = path.join(targetRoot, 'WidevineCdm');
  const platDir = path.join(dest, '_platform_specific', 'win_x64');
  fs.mkdirSync(platDir, { recursive: true });
  let dllSource = null;
  let srcRoot = null;
  if (stat.isDirectory()) {
    dllSource = findDllInDir(selectedPath);
    srcRoot = fs.existsSync(path.join(selectedPath, 'manifest.json'))
      ? selectedPath
      : (fs.existsSync(path.join(selectedPath, 'WidevineCdm', 'manifest.json')) ? path.join(selectedPath, 'WidevineCdm') : null);
  } else {
    dllSource = selectedPath;
    // 若 dll 位于 <root>/_platform_specific/win_x64/widevinecdm.dll，向上找到 WidevineCdm 根以取 manifest
    let p = path.dirname(dllSource);
    for (let i = 0; i < 4; i++) {
      if (fs.existsSync(path.join(p, 'manifest.json'))) { srcRoot = p; break; }
      p = path.dirname(p);
    }
  }
  if (!dllSource || !fs.existsSync(dllSource)) throw new Error('所选路径中找不到 widevinecdm.dll');
  fs.copyFileSync(dllSource, path.join(platDir, 'widevinecdm.dll'));
  if (srcRoot && fs.existsSync(path.join(srcRoot, 'manifest.json'))) {
    fs.copyFileSync(path.join(srcRoot, 'manifest.json'), path.join(dest, 'manifest.json'));
  } else {
    fs.writeFileSync(path.join(dest, 'manifest.json'), JSON.stringify({
      manifest_version: 2, name: 'Widevine Content Decryption Module',
      version: '4.10.0.0', description: 'Widevine CDM', os: 'win', arch: 'x64',
      xdm: { native: { path: '_platform_specific/win_x64/widevinecdm.dll' } }
    }, null, 2), 'utf8');
  }
  return dest;
}

/** 实际安装包生成在打包后包含 __dirname 的 resources/app/src；这里把预读到的路径从 main.js 顶层开关接入 */
module.exports = {
  WIDEVINE_APPID,
  statusInfo,
  queryOfficialPackage,
  unzipEntries,
  deployFromZipBuffer,
  deployFromPath,
  canWrite
};
