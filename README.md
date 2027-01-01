# Aurora Browser

English | [简体中文](README.zh-CN.md)

> Browsing, back to browsing itself.

**Aurora** is a desktop-first browser built on Electron / Chromium: a quiet, solid-color interface with nothing unnecessary, yet with all the features you actually use every day — drag tabs to reorder them, drop in a Word / Excel / PPT / PDF file to edit it, and play music right beside the page.

[![Version](https://img.shields.io/badge/version-1.46.0-0060df?style=flat-square)](https://github.com/xiaohehe123666/Aurora-Browser/releases)
[![License](https://img.shields.io/badge/license-MIT-169c54?style=flat-square)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20Android-0b0b0f?style=flat-square)](#download)
[![Website](https://img.shields.io/badge/website-aurorab.cc.cd-4b4b56?style=flat-square)](https://aurorab.cc.cd)

![Aurora new tab](docs/screenshots/newtab.png)

## Features

- **Drag to reorder tabs**: drag a tab and it follows the cursor with a shadow while neighboring tabs smoothly make room; release and it glides into place with a FLIP animation, with the order remembered automatically. Works in both the horizontal tab strip and the vertical sidebar tab strip, and pinned tabs stay in the pinned area.
- **Real website icons**: real site favicons are fetched and cached automatically, and appear consistently in tabs, history, bookmarks and speed-dial tiles.
- **Edit documents right in the browser**: double-click or drag Word (.docx), Excel (.xlsx), PPT (.pptx) and PDF files into the window to open them in a tab, almost like a built-in office suite. Edit text, spreadsheets, slides or annotations and save directly back to the original file without leaving the browser.
- **Native music player**: local library, online search, synced lyrics and a play queue; supports **NetEase Cloud Music** and **QQ Music** with QR-code sign-in from your phone. Both accounts show their own avatar and name in the top bar and stay independent; credentials are stored only on this device.
- **Immersive music mode**: a full-screen player with a blurred album-art background, a spinning vinyl record, animated equalizer bars, lyrics and playback controls all on one screen — restrained solid colors with no unnecessary decoration.
- **Incognito mode**: open with the toolbar mask button, the main menu or `Ctrl + Shift + N`. Uses an isolated in-memory session that does not record history or save cookies, cache, form data or download history; the incognito bar at the top can close all incognito tabs and clear the session in one click.
- **Force dark mode on web pages**: use the address-bar moon button, the page menu or `Ctrl + Alt + D` to turn bright pages dark in one click. Remembered per site and restored automatically across pages; images and videos keep their original colors.
- **Install as app (PWA)**: use “Install as app…” in the page menu or main menu to give a website its own app window and desktop shortcut; open it later from More → Installed apps.
- **Video picture-in-picture**: use “Picture-in-picture” in the page menu or `>pip` in the address bar to detect the page video and float it; click again to exit.
- **Command palette**: `Ctrl + Shift + A` searches tabs by default; type `>` for quick commands and `@` to switch workspaces.
- **Ad clean-up**: automatically detects and hides page ads (banners, in-feed ads, ad-network iframes, etc.) without touching article content; if nothing is detected, click once to enter manual element picking — click what should be removed. Rules are remembered per site.
- **Upgraded download manager**: the downloads panel shows live progress, speed and time remaining, with pause, resume, cancel and retry; open the file or reveal it in its folder when finished.
- **Tab sleeping and memory management**: background tabs can be put to sleep manually or automatically after a period of inactivity, releasing views and memory, and restore on click. The Memory & performance panel shows total memory and per-tab usage in real time, with one-click sleep-others and wake-all actions.
- **Site permissions**: permission requests for camera, microphone, location, notifications, clipboard and more show a native-style prompt card where you can remember the choice or allow it just once. Site permissions can be reviewed, changed or cleared in Settings.
- **System integration**: set Aurora as the default browser, launch it at startup, and minimize it to the system tray on close; the tray menu can open the window, open a new tab or quit.
- **Tab groups and workspaces**: group tabs by color with a colored group dot, and manage groups from the main menu. Each workspace keeps its own tabs, active tab and groups; switching a workspace restores that exact setup immediately.
- **Screenshot OCR and QR scanning**: select a screen region to extract Chinese/English text with Windows OCR and copy it, or scan a QR code in an image to open its link or copy its content.
- **Address-bar suggestions and quick commands**: typing in the address bar shows local bookmarks / history plus remote search suggestions; type `>` to run quick commands such as New tab, Settings, History, Downloads, Memory, Sleep, Workspaces, Groups, Dark, Light, OCR, QR, Permissions and Update.
- **Password manager**: after signing in, a save prompt appears in the top-right corner, and passwords are stored on this device with OS-level encryption (never written to disk in plain text); revisiting a site fills them automatically. The Passwords panel can search, reveal, copy, delete and clear entries, and supports “Never save for this site”.
- **Page translation (multilingual)**: use the address-bar translate button or `Ctrl + Alt + T` to translate titles, body text, placeholders and the page title in one click, and click again to restore the original. Use the small arrow beside the button or right-click to open the language popover, with 16 target languages including Simplified Chinese, Traditional Chinese, English, Japanese, Korean, French, German, Spanish and Russian. Switching language on an already-translated page retranslates it directly, and switching back to a previously used language is served instantly from cache; when the source and target languages match, translation runs in reverse automatically. The main menu and page actions menu also have a “Translation language” entry.
- **Enhanced screenshots**: capture the visible area, capture the full page, or press `Ctrl + Alt + S` to select a region (with live size hints; Esc to cancel). Images are saved to Downloads and copied to the clipboard.
- **Automatic updates**: silently checks GitHub Releases at launch and shows an update window with release notes and download progress when a new version is available; download and click “Restart and install” in one click. Check manually from the main menu at any time.
- **Effortless page zoom**: Firefox-style stepped zoom (− / percentage / +) lives in the three-line main menu, supports `Ctrl + scroll wheel`, ranges from 50% to 220%, and can be remembered per site.
- **DawnUI settings center**: hairline dividers, solid color blocks, a customizable avatar and one-click light / dark switching.
- **And more**: multi-engine search, speed dial, history, bookmarks, extension management and extension popups, languages, privacy and security, keyboard shortcuts, backup and reset.
- **Selection toolbar & read aloud**: select text on any web page to get a compact toolbar (copy, read aloud, search, translate, highlight, save to Read Later, note); the built-in TTS bar can pause, resume and stop.
- **Read Later**: save pages or selections to a reading list from the selection toolbar, page menu or main menu → More → Read Later; mark items as read or remove them.
- **AI sidebar**: an optional right-side assistant with any OpenAI-compatible `/chat/completions` endpoint and your own API key — one-click summarize the current page, translate its body text, or ask follow-up questions. The key stays in local settings and page text is only sent when you click.
- **Mouse gestures & super drag**: hold the right button and drag L/R/U/D (UD refresh, LR close tab, RL new tab, RD/LU reopen closed tab); drag a link or selected text to open it or search it in a new tab.
- **Tab hover previews**: hover a tab to see a live thumbnail, title and address.
- **Web media sniffer & download**: the Media panel lists video/audio streams sniffed on the current page and hands direct links to the download manager; unencrypted m3u8 (HLS) streams are fetched and merged into a single `.ts` file under `Downloads/Aurora-Video`.
- **Screen recorder**: record a screen or window to WebM (up to 30 fps) and save straight to Downloads with a floating timer bar.
- **Tracker blocking, HTTPS-Only & clear on exit**: block common ad/analytics/tracker domains, auto-upgrade http page loads to HTTPS, and optionally clear cookies/cache or history when Aurora quits.
- **Proxy settings & password generator**: follow system proxy, connect directly or set manual HTTP/HTTPS/SOCKS rules with a bypass list; generate strong random passwords (8–64 chars, per-class toggles) from the Passwords panel.
- **Save page as PDF & multiple profiles**: export the current web page to a PDF file from the page menu; create up to 12 profiles with independent bookmarks, history, passwords, cookies and settings, and switch with one click (restarts Aurora).
- **Multilingual interface**: switch instantly between 9 interface languages — Simplified Chinese, Traditional Chinese, English, Japanese, Korean, French, German, Spanish and Russian — from More → Interface language in the main menu; the language list in Settings stays in sync.
- **Encrypted cloud sync (Desktop 1.45 / Android 1.15)**: sync bookmarks (with folder hierarchy), history, Read Later, settings, open-tab sessions and (optionally) your password vault across devices via **WebDAV** (Jianguoyun, Nextcloud, etc.), **GitHub private Gist**, **OneDrive** or a **local / shared folder**. Protected end-to-end with PBKDF2-SHA256 (120,000 iterations) + AES-256-GCM — the server only ever sees ciphertext, and wrong passwords are rejected cleanly. Open tabs on your other devices can be picked up and opened with one click. The Android 1.15 client reads and writes the exact same `aurora-sync-v1` format.
- **Import from other browsers**: import bookmarks (preserving nested folders) and SQLite history from **Chrome, Edge and Brave**, plus password **CSV import and export**. Chrome's recent App-Bound local password encryption is respected — use the browser's official CSV password export, then import that CSV into Aurora.
- **Network-level ad blocking with subscriptions**: block ad/tracker requests **before they leave the browser** using a built-in domain ruleset plus custom filter subscriptions (e.g. EasyList URLs) — no guessing at `class` names and no hiding video players. The legacy cosmetic class scanner stays off by default (`blockAds: false`), and media players are explicitly protected.
- **Web video enhancer & autoplay guard**: remember playback speed per site with an on-video floating bar, capture the current frame as a lossless PNG, adjust brightness / contrast / saturation live; optional **autoplay blocking** pauses non-interactive videos behind a tappable play pill, with a customizable site allowlist.
- **Tear-off tabs & multi-window**: drag a tab out to become its own browser window and merge windows; shortcuts and window IPC handle multiple shell windows cleanly.
- **Widevine DRM support**: point Settings at a Widevine CDM folder (or let Aurora fetch it automatically) so DRM-protected video services can play in Aurora.
- **Custom keyboard shortcuts**: rebind all 50 commands from Settings, with conflict checks and one-click restore to defaults.
- **Address-bar site-search keywords**: type `b 关键词` for Bilibili, `gh` for GitHub, `zh` for Zhihu, `yt` for YouTube and more — 10 built-in keywords with `%s` query placeholders, fully editable in Settings.
- **Secure DNS (DoH) & privacy toolkit**: choose Off / Automatic / Cloudflare / Google / Quad9 or a custom DoH URL; **WebRTC IP-leak protection**, **third-party cookie levels** (Standard / Strict wire-level header stripping / Off, with domain allowlist), **deterministic Canvas fingerprint noise**, and a grayscale privacy checkup page at `aurora://privacy` with a live score, fingerprint matrix and WebRTC leak test.
- **Eye-care warm filter**: an adjustable warm overlay to reduce eye strain at night, toggled instantly without reloading pages.
- **Android 1.15 catch-up**: native music player (search, LRC synced lyrics, favorites, queue, repeat/shuffle, background playback via a foreground media service with notification controls, mini player bar above the bottom bar), cross-device cloud sync, network-level ad blocking, Android system **Picture-in-Picture**, per-site video speed memory, eye-care warm filter, site-search keywords and Read Later.

| Music player | Built-in document editor | Settings (DawnUI) |
| --- | --- | --- |
| ![Music](docs/screenshots/music.png) | ![Documents](docs/screenshots/office.png) | ![Settings](docs/screenshots/settings.png) |

![Page translation · language switching](docs/screenshots/translate.png)

## Download

Get the latest build from [Releases](https://github.com/xiaohehe123666/Aurora-Browser/releases/latest):

| Platform | File | Notes |
| --- | --- | --- |
| Windows 10 / 11 x64 | [`Aurora-Browser-Setup-1.46.0.exe`](https://github.com/xiaohehe123666/Aurora-Browser/releases/download/v1.46.0/Aurora-Browser-Setup-1.46.0.exe) | NSIS installer with a Simplified Chinese setup wizard and selectable install folder |
| Windows 10 / 11 x64 | [`Aurora-Browser-Portable-1.46.0.exe`](https://github.com/xiaohehe123666/Aurora-Browser/releases/download/v1.46.0/Aurora-Browser-Portable-1.46.0.exe) | Portable build — just double-click to run |
| Android | [`Aurora-Browser-1.15.0-android.apk`](https://github.com/xiaohehe123666/Aurora-Browser/releases/download/v1.45.0/Aurora-Browser-1.15.0-android.apk) | Android build 1.15.0 (separate version number) |

### Known limits (please read)

- **Widevine**: 4K / HDR playback depends on hardware VMP (Verified Media Path) certification — without VMP, services may cap resolution to HD/SD. Automatic CDM download requires access to `update.googleapis.com`.
- **OneDrive sync**: no built-in Azure Client ID — register your own public client application in Microsoft Entra (Azure AD) and enter its Client ID in sync settings.
- **Password CSV & Chrome App-Bound encryption**: Chrome protects its on-disk passwords with App-Bound encryption, so use the browser's official "Export passwords CSV" option and import that file. Exported CSV files contain plain-text passwords — keep them safe and delete them after importing.
- **Canvas & privacy timing**: Canvas noise is injected into the top frame on `dom-ready`; reload open pages after changing privacy switches. Early inline scripts and nested iframes may not be covered.
- **Android music & sync**: Android music uses public NetEase Cloud Music stream URLs — VIP-only or copyright-restricted tracks may refuse to play and show a clear notice. Android cloud sync supports WebDAV, GitHub Gist and local/SAF folders (use OneDrive on desktop).

Website: <https://aurorab.cc.cd>

## Quick start

Requires Node.js 18+ and npm.

```bash
git clone https://github.com/xiaohehe123666/Aurora-Browser.git
cd Aurora-Browser
npm install
npm start            # run in development mode
npm run build        # create the portable folder: dist/Aurora Browser-win32-x64/Aurora Browser.exe
npx electron-builder --win        # build NSIS + portable: dist/installer/Aurora-Browser-Setup-<version>.exe & Aurora-Browser-Portable-<version>.exe
```

## Project structure

```
src/
  main.js            Main process: windows, tabs, protocols, IPC
  preload.js         Web page preload script
  prefs-preload.js   Settings preload script
  music-main.js      Music main process (local library / NetEase Cloud Music / QQ Music)
  cloud-sync.js      Encrypted WebDAV / Gist / OneDrive / folder cloud sync
  adblock-net.js     Network-level ad blocking & subscriptions
  privacy-plus.js    WebRTC, third-party cookies, DoH, Canvas fingerprint protection
  widevine.js        Widevine CDM downloader and loader
  shortcuts.js       Shortcut catalog & overrides
  browser-import.js  Chrome/Edge/Brave bookmark & history import, password CSV
  extensions.js      Extension management
  ext-popup.js       Extension popup
  locales.js         Localized strings
  renderer/          UI layer (vanilla HTML / CSS / JS, no framework)
    index.html  app.js  styles.css
    music/             Music player page
    office/            Built-in Word / Excel / PPT viewer and editor
    pdf/               Built-in PDF reader and annotator
    settings/          DawnUI settings center
    guide/             Getting-started guide
    map/               Map page
assets/              App icons, file-type icons, DawnUI resources, etc.
tools/               Build and UI self-test scripts
electron-builder.yml NSIS installer configuration
docs/screenshots/    UI screenshots
```

## Tech stack

- [Electron](https://www.electronjs.org/) 45 (Chromium) · vanilla JavaScript / HTML / CSS, no frontend framework or build tooling
- Document editing: built-in office / pdf renderers (pure frontend)
- Packaging: [electron-builder](https://www.electron.build/) (NSIS) and @electron/packager

## Changelog

| Version | Highlights |
| --- | --- |
| **1.46.0** | Native music player UI overhaul (clean white / studio dark, large cover + synced lyrics layout, per-track list thumbnails, studio tonearm in immersive mode, theme-accent sync); Settings UI polish (theme-accent controls, Microsoft sign-in card pinned to top, grouped sidebar with smooth glider, `/` search shortcut with keyword highlights); new **Team & Special Thanks** section with member profiles, custom avatars, localization & promo teams credits and open-source acknowledgements. |
| **1.45.0** | Encrypted cloud sync (WebDAV / Gist / OneDrive / folder, PBKDF2 + AES-256-GCM, cross-device tab handoff, interop with Android 1.15); Chrome/Edge/Brave bookmark (with folders) & history import + password CSV; MV3 extension compatibility layer & compatibility hints; network-level ad rules & subscriptions (no player hiding); web video speed memory / lossless PNG frame capture / color filters; autoplay guard with allowlist; tear-off tabs to separate windows; Widevine CDM support; custom keyboard shortcuts (fixed `tab-search` prefix collision); site-search keywords; DoH presets & custom DoH; WebRTC leak guard, third-party cookie levels, Canvas anti-fingerprinting and `aurora://privacy` privacy center; eye-care warm filter. Android **1.15.0**: native music player with synced lyrics, favorites, queue and background service + mini bar; matching encrypted cloud sync; network-level ad blocking; PiP; per-site video speed; eye-care filter; search keywords and Read Later |
| **1.44.1** | Fixed auto ad-clean misidentifying video player state classes (`ad-showing`, `ad-interrupting`, `ads-enabled`, etc.) as ads on YouTube and other video sites; auto scan now protects video/audio containers, common web players, page main content and oversized layout wrappers. Genuine banner/ad-container rules and manual element picking remain unchanged. |
| **1.44.0** | Selection toolbar (copy / read aloud / search / translate / highlight / Read Later / note); web-page read aloud bar with pause-resume-stop; Read Later panel and quick commands; optional AI sidebar (OpenAI-compatible endpoint, summarize page, translate body, Q&A); mouse gestures (right-drag L/R/U/D/UD/LR/RL/RD/LU) and super drag for links & selected text; tab hover previews with live thumbnails; web media sniffer with HLS (.m3u8) merger to .ts; screen recorder (screen/window → WebM); tracker blocking, HTTPS-Only and clear-on-exit switches; system/direct/manual proxy settings; secure password generator; Save page as PDF; up to 12 profiles with isolated data and one-click switch (relaunches). |
| **1.43.1** | Main menu trimmed to 14 everyday entries; 22 secondary items — Split view, Draw, Reader view, Force dark mode, Install as app, Page translation language, Text recognition (OCR), QR scan from screenshot, etc. — moved into the More submenu, and the nested submenu hover-close bug is fixed. Added More → Interface language with 9 UI languages: Simplified Chinese, Traditional Chinese, English, Japanese, Korean, French, German, Spanish and Russian. Filled 323 missing UI strings and corrected key menu and zoom-control translations |
| **1.43.0** | Incognito mode (isolated in-memory session, incognito bar, `Ctrl + Shift + N`, close all incognito tabs and clear session); force dark mode on web pages (moon button / `Ctrl + Alt + D`, remembered per site, restored across pages, images and videos unchanged); install a website as an app (dedicated window + desktop shortcut + Installed apps list); video picture-in-picture; tab search upgraded to a command palette (`Ctrl + Shift + A`, `>` commands, `@` workspaces) |
| **1.42.1** | Main menu cleanup: Memory & performance, Site permissions, Password manager, Notes, Calendar, Map, Music, Vertical tabs, Extensions & themes, User guide, About and Check for updates moved into the More submenu, leaving only everyday entries in the main menu |
| **1.42.0** | Upgraded download manager (live speed / time remaining / pause / resume / cancel / retry); tab sleeping and memory management (auto-sleep, memory panel, one-click release); site permissions and permission cards; system integration (default browser, launch at startup, minimize to tray); tab groups and workspaces; screenshot OCR and QR recognition; remote address-bar search suggestions and `>` quick commands. New feature icons redrawn in a minimal native line style |
| **1.41.0** | Translation system with language switching: 16 target languages in a popover (button arrow / right-click / main menu / page actions menu), retranslate already-translated pages directly, cached instant results when switching back, automatic reverse translation when source and target match, and translated page titles; upgraded translation engine (language voting, retries, MyMemory long-sentence fallback, LRU cache, zero-width character cleanup) |
| 1.40.0 | Password saving and autofill, page translation, enhanced screenshots (full page / region / clipboard), automatic updates (GitHub Release check + one-click download and install) |
| 1.39.0 | Ad clean-up: automatically detect and hide ads, with manual element picking when nothing is detected; rules remembered per site |
| 1.38.0 | Immersive music mode: full-screen player with Gaussian-blurred album-art background, spinning vinyl record and animated equalizer bars |
| 1.37.0 | QQ Music QR-code sign-in; separate avatars and names for both NetEase Cloud Music and QQ Music accounts |
| 1.36.0 | Drag to reorder tabs: following hover, neighbor reflow and FLIP landing animation in both horizontal and vertical strips |
| 1.35.0 | Page zoom moved into the three-line menu: Firefox-style stepped zoom, Ctrl + scroll wheel and per-site memory |
| 1.34.0 | Native music player: local library, lyrics, play queue and online search/playback for NetEase Cloud Music and QQ Music |
| 1.33.0 | Music player rebuilt in Aurora's native style with solid-color UI and light / dark support |
| 1.30.0 | DawnUI settings center, custom avatar, built-in Word / Excel / PPT / PDF editing and minimal file-type icons |

## License

Open source under the [MIT License](LICENSE), Copyright © 2026 堇.