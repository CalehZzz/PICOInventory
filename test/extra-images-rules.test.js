/**
 * Normalización de fotos extra (misma lógica que inventario / tienda).
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const start = html.indexOf('/* PICO_EXTRA_IMAGES_START');
const end = html.indexOf('/* PICO_EXTRA_IMAGES_END */');
assert.ok(start > 0 && end > start, 'marcadores de fotos extra');
let src = html.slice(start, end);
src = src.replace(/\/\* PICO_EXTRA_IMAGES_START[\s\S]*?\*\//, '');
// Solo las funciones puras (sin DOM / firebase).
src = src.split('function collectExtraImageUrls')[0];
const ctx = {};
vm.createContext(ctx);
vm.runInContext(src, ctx);

const { normalizeExtraImageUrls } = ctx;
assert.ok(typeof normalizeExtraImageUrls === 'function', 'normalizeExtraImageUrls');
function same(a, b, msg) {
  assert.strictEqual(JSON.stringify([].concat(a)), JSON.stringify(b), msg);
}
same(normalizeExtraImageUrls(null), []);
same(normalizeExtraImageUrls([]), []);
same(
  normalizeExtraImageUrls([' https://a.com/1.jpg ', 'https://a.com/1.jpg', 'https://a.com/2.jpg']),
  ['https://a.com/1.jpg', 'https://a.com/2.jpg']
);
same(
  normalizeExtraImageUrls(['https://a.com/1.jpg', 'https://a.com/2.jpg'], 'https://a.com/1.jpg'),
  ['https://a.com/2.jpg']
);
assert.strictEqual(
  normalizeExtraImageUrls(Array.from({ length: 12 }, (_, i) => 'https://x/' + i)).length,
  8
);

console.log('extra-images-rules: ok');
