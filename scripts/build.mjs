// Rebuilds index.html from content.json. The admin panel does the same when you press Publish.
import { createRequire } from 'node:module'; import { readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(import.meta.url), R = require('../js/render.js'), QR = require('../js/vendor/qrcode.js');
const qr = t => { const q = QR(0, 'M'); q.addData(t); q.make(); return q.createSvgTag({ cellSize: 4, margin: 8, scalable: true }); };
const C = JSON.parse(readFileSync(new URL('../content.json', import.meta.url)));
writeFileSync(new URL('../index.html', import.meta.url), R.render(C, { qr })); console.log('index.html rebuilt');
