'use strict';
const fs = require('node:fs');
const path = require('node:path');
const read = (n) =>
  fs
    .readFileSync(path.join(__dirname, n), 'utf8')
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n');
const html = read('shell.html');
if (html.split('/*SOURCE*/').length !== 2) throw Error('Expected a single script marker');
const program = ['maps.js', 'logic.js', 'draw.js'].map(read).join('\n;\n');
const bundled = html.replace('/*SOURCE*/', () => program);
if (process.argv.includes('--check')) {
  if (read('index.html') !== bundled) throw Error('Stale index.html. Run node build.cjs.');
  console.log('PASS standalone HTML matches source');
} else {
  fs.writeFileSync(path.join(__dirname, 'index.html'), bundled);
  console.log('Built index.html');
}
