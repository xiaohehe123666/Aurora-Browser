// 打包脚本：生成 dist/Aurora Browser-win32-x64/Aurora Browser.exe
// 优先使用本地 electron 压缩包（.cache），避免联网下载
import { packager } from '@electron/packager';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const VERSION = JSON.parse(readFileSync('package.json', 'utf8')).version;

const EXCLUDE = [
  /^\/\.dev($|\/)/,
  /^\/\.cache($|\/)/,
  /^\/\.film($|\/)/,
  /^\/\.tmp-[^/]+($|\/)/,
  /^\/dist($|\/)/,
  /^\/tools($|\/)/,
  /^\/node_modules($|\/)/,
  /^\/electron\.zip$/,
  /^\/electron-builder\.yml$/,
  /^\/assets\/mascot($|\/)/,
  /^\/probe\.js$/,
  /^\/package-lock\.json$/,
  /^\/[^/]+\.log$/,
  /^\/[^/]+\.(png|mp4)$/
];

const zipDir = existsSync('.cache/electron-v45.5.0-win32-x64.zip') ? resolve('.cache') : undefined;

const paths = await packager({
  dir: '.',
  name: 'Aurora Browser',
  platform: 'win32',
  arch: 'x64',
  icon: 'assets/icon.ico',
  out: 'dist',
  overwrite: true,
  prune: true,
  appVersion: VERSION,
  appCopyright: 'Aurora · 堇',
  electronZipDir: zipDir,
  ignore: (p) => EXCLUDE.some((re) => re.test(p)),
  win32metadata: {
    CompanyName: '堇',
    FileDescription: 'Aurora Browser',
    ProductName: 'Aurora Browser',
    InternalName: 'Aurora',
    OriginalFilename: 'Aurora Browser.exe'
  }
});

console.log(paths.join('\n'));
