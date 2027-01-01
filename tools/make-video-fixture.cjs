'use strict';
const { app, BrowserWindow } = require('electron');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

app.setPath('userData', path.join(require('os').tmpdir(), 'aurora-fixture-gen-' + Date.now()));
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

let srv;
app.whenReady().then(async () => {
  const fixtureFile = path.join(__dirname, 'fixtures', 'test-clip.webm');
  fs.mkdirSync(path.dirname(fixtureFile), { recursive: true });

  srv = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://127.0.0.1');
    if (u.pathname === '/clip.webm' && fs.existsSync(fixtureFile)) {
      const buf = fs.readFileSync(fixtureFile);
      const range = req.headers.range;
      if (range) {
        const m = /bytes=(\d+)-(\d*)/.exec(range);
        const start = m ? Number(m[1]) : 0;
        const end = m && m[2] ? Number(m[2]) : buf.length - 1;
        res.writeHead(206, { 'Content-Type': 'video/webm', 'Content-Range': `bytes ${start}-${end}/${buf.length}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1 });
        res.end(buf.subarray(start, end + 1));
      } else {
        res.writeHead(200, { 'Content-Type': 'video/webm', 'Content-Length': buf.length, 'Accept-Ranges': 'bytes' });
        res.end(buf);
      }
      return;
    }
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end('<html><body style="background:#111"><canvas id="c" width="320" height="180"></canvas></body></html>');
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const port = srv.address().port;

  const win = new BrowserWindow({ width: 800, height: 600, show: true, backgroundThrottling: false, webPreferences: { backgroundThrottling: false } });
  await win.loadURL(`http://127.0.0.1:${port}/`);
  const b64 = await win.webContents.executeJavaScript(`(async () => {
    const c = document.getElementById('c');
    const cx = c.getContext('2d');
    let t = 0;
    cx.fillStyle = '#223355'; cx.fillRect(0, 0, 320, 180);
    const stream = c.captureStream(30);
    const track = stream.getVideoTracks()[0];
    const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp8') ? 'video/webm;codecs=vp8' : 'video/webm';
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 600000 });
    const chunks = [];
    rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
    const draw = () => {
      t++;
      cx.fillStyle = '#1e3a5f'; cx.fillRect(0, 0, 320, 180);
      cx.fillStyle = '#ffcc44'; cx.fillRect((t * 5) % 260, 50, 50, 50);
      cx.fillStyle = '#ffffff'; cx.font = 'bold 22px sans-serif'; cx.fillText('Frame ' + t, 16, 28);
      if (track && track.requestFrame) try { track.requestFrame(); } catch (e) {}
    };
    draw();
    const timer = setInterval(draw, 30);
    rec.start(100);
    await new Promise(r => setTimeout(r, 3000));
    clearInterval(timer);
    const done = new Promise(r => { rec.onstop = r; });
    rec.stop();
    await done;
    const blob = new Blob(chunks, { type: 'video/webm' });
    const buf = await blob.arrayBuffer();
    const u8 = new Uint8Array(buf);
    let bin = '';
    for (let i = 0; i < u8.length; i += 8192) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 8192));
    return btoa(bin);
  })()`, true);

  fs.writeFileSync(fixtureFile, Buffer.from(b64, 'base64'));
  console.log('WROTE fixture bytes:', fs.statSync(fixtureFile).size);

  const check = await win.webContents.executeJavaScript(`(async () => {
    const v = document.createElement('video');
    v.src = 'http://127.0.0.1:${port}/clip.webm?check=1';
    v.muted = true; v.loop = true; v.playsInline = true;
    document.body.appendChild(v);
    await v.play();
    await new Promise(r => setTimeout(r, 1200));
    return { paused: v.paused, ct: v.currentTime, dur: v.duration, w: v.videoWidth, h: v.videoHeight };
  })()`, true);
  console.log('VERIFY HTTP PLAYBACK:', JSON.stringify(check));
  srv.close();
  app.quit();
  process.exit(0);
});
