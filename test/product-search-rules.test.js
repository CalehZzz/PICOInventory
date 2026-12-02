/**
 * Motor de búsqueda de productos (misma lógica que la tienda).
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const start = html.indexOf('/* PICO_PRODUCT_SEARCH_START');
const end = html.indexOf('/* PICO_PRODUCT_SEARCH_END */');
assert.ok(start > 0 && end > start, 'marcadores de búsqueda');
let src = html.slice(start, end);
src = src.replace(/\/\* PICO_PRODUCT_SEARCH_START[\s\S]*?\*\//, '');
const ctx = {};
vm.createContext(ctx);
vm.runInContext(src, ctx);

const {
  productMatchesSearch,
  scoreProductSearch,
  filterProductsBySearch,
  _searchFold,
  _parseSearchQuery
} = ctx;

assert.strictEqual(_searchFold('Café LED'), 'cafe led');
assert.strictEqual(_parseSearchQuery('Porta Fusibles').compact, 'portafusibles');

const cafe = { name: 'Café LED', desc: 'luz cálida', categoria: 'Iluminación' };
const porta = { name: 'Portafusibles 5x20', desc: 'para fusibles', categoria: 'Protección' };
const arduino = { name: 'Arduino Uno', desc: 'placa', categoria: 'Placas' };
const onlyDesc = { name: 'Otro', desc: 'incluye arduino en la nota', categoria: 'Misc' };

assert.ok(productMatchesSearch(cafe, 'cafe'));
assert.ok(productMatchesSearch(cafe, 'café'));
assert.ok(productMatchesSearch(porta, 'porta fusibles'));
assert.ok(productMatchesSearch(porta, 'portafusible'));
assert.ok(productMatchesSearch(arduino, 'ardunio')); // typo ±1

const ranked = filterProductsBySearch([onlyDesc, arduino], 'arduino');
assert.strictEqual(ranked.searching, true);
assert.strictEqual(ranked.list[0], arduino, 'nombre gana a mención en descripción');
assert.ok(scoreProductSearch(arduino, 'arduino') > scoreProductSearch(onlyDesc, 'arduino'));

assert.strictEqual(productMatchesSearch(cafe, 'zzzz'), false);
assert.deepStrictEqual(filterProductsBySearch([cafe], '').searching, false);

console.log('product-search-rules: ok');
