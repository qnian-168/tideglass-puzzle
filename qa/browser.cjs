'use strict';
// Local-only integration check. Serves three known files, never the user's workspace.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { randomUUID } = require('node:crypto');
const candidates = [
  process.env.BROWSER_BIN,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium-browser',
].filter(Boolean);
const browser = candidates.find((p) => fs.existsSync(p));
if (!browser) throw Error('Set BROWSER_BIN to an installed Chrome or Edge executable.');
const routes = new Map(
  ['/qa/browser.html', '/starter/index.html', '/reference/index.html'].map((p) => [
    p,
    fs.readFileSync(path.join(__dirname, '..', p)),
  ]),
);
const scratchRoot = fs.realpathSync(__dirname);
const temp = fs.mkdtempSync(path.join(scratchRoot, '.browser-check-'));
const save = path.join(temp, 'test.png');
let result = '',
  finished = false,
  deadline;
const nonce = randomUUID();
const server = http.createServer((req, res) => {
  const src = routes.get(req.url);
  if (req.method === 'GET' && src) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(
      req.url === '/qa/browser.html'
        ? src.toString().replaceAll("'/result'", "'/result/" + nonce + "'")
        : src,
    );
  } else if (req.method === 'POST' && req.url === '/result/' + nonce) {
    let msg = '';
    req.setEncoding('utf8');
    req.on('data', (c) => {
      if (msg.length < 400) msg += c;
    });
    req.on('end', () => {
      result = msg.slice(0, 400);
      res.end('ok');
    });
  } else {
    res.writeHead(404);
    res.end();
  }
});
server.listen(0, '127.0.0.1', () => {
  const url = 'http://127.0.0.1:' + server.address().port + '/qa/browser.html';
  const args = [
    '--headless',
    '--disable-gpu',
    '--disable-background-networking',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    '--disable-sync',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--user-data-dir=' + path.join(temp, 'profile'),
    '--window-size=1603,904',
    '--screenshot=' + save,
    '--virtual-time-budget=8000',
    url,
  ];
  const p = spawn(browser, args, { stdio: 'ignore', windowsHide: true });
  function finish(error) {
    if (finished) return;
    finished = true;
    clearTimeout(deadline);
    server.close();
    server.closeAllConnections();
    if (error) {
      console.error('FAIL', error);
      process.exitCode = 1;
    } else console.log(result);
    // Wait for the disposable browser profile to close before cleanup.
    if (p.exitCode === null && p.signalCode === null && p.pid) {
      p.once('exit', cleanUp);
      const stop = setTimeout(() => {
        if (p.exitCode === null && p.signalCode === null) p.kill();
      }, 7000);
      stop.unref();
    } else cleanUp();
  }
  function cleanUp() {
    setTimeout(() => releaseProfile(0), 1300);
  }
  function releaseProfile(attempt) {
    try {
      const resolved = fs.realpathSync(temp);
      if (
        path.dirname(resolved) !== scratchRoot ||
        !/^\.browser-check-[0-9a-zA-Z]{6}$/.test(path.basename(resolved))
      )
        throw Error('Invalid scratch path');
      fs.rmSync(resolved, { recursive: true, force: true });
    } catch (e) {
      if (e.code === 'ENOENT' && !fs.existsSync(temp)) return;
      if (attempt < 8) setTimeout(() => releaseProfile(attempt + 1), 1250);
      else console.warn('Close the test browser before removing ' + path.basename(temp), e.code);
    }
  }
  p.on('error', (e) => finish(e.message));
  const began = Date.now();
  deadline = setInterval(() => {
    if (fs.existsSync(save) && fs.statSync(save).size > 1000 && result) {
      const file = fs.readFileSync(save);
      if (!file.subarray(-8, -4).equals(Buffer.from('IEND'))) {
        if (Date.now() - began > 45000) finish('Incomplete screenshot.');
        return;
      }
      if (process.argv.includes('--capture'))
        fs.writeFileSync(path.join(__dirname, '..', 'evidence', 'replay.png'), file);
      finish(
        /^desktop 1180x820 PASS \d+  \/  phone 375x820 PASS \d+  \/  starter PASS$/.test(result)
          ? null
          : result,
      );
    } else if (Date.now() - began > 45000) {
      p.kill();
      finish(result || 'Browser did not report within 45 seconds.');
    }
  }, 300);
});
