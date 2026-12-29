/**
 * Cuentas y numeración de cotizaciones. No toca Firestore.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const start = html.indexOf('/* PICO_QUOTE_START');
const end = html.indexOf('/* PICO_QUOTE_END */');
assert.ok(start > 0 && end > start, 'marcadores de cotización');
let src = html.slice(start, end);
src = src.replace(/\/\* PICO_QUOTE_START[\s\S]*?\*\//, '');

const store = {};
const ctx = {
  localStorage: {
    getItem: (k) => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); }
  },
  Date,
  Math,
  JSON,
  parseFloat,
  parseInt,
  isFinite,
  String,
  Number
};
vm.createContext(ctx);
vm.runInContext(src + '\nthis.quoteLineSubtotal=quoteLineSubtotal;this.quoteTotals=quoteTotals;this.quoteSeqFromLabel=quoteSeqFromLabel;this.quotePdfFilename=quotePdfFilename;this.readQuoteSeqState=readQuoteSeqState;this.bumpQuoteSeqAfterUse=bumpQuoteSeqAfterUse;this.formatQuoteNumber=formatQuoteNumber;this.QUOTE_SEQ_START_2026=QUOTE_SEQ_START_2026;', ctx);

assert.strictEqual(ctx.QUOTE_SEQ_START_2026, 128);
assert.strictEqual(ctx.quoteLineSubtotal({ qty: 2, price: 10, discountPct: 10 }), 18);
assert.strictEqual(ctx.quoteLineSubtotal({ qty: 1, price: 0.99, discountPct: '' }), 0.99);

const sample = ctx.quoteTotals([
  { qty: 1, price: 0.99, discountPct: 0 },
  { qty: 1, price: 1.99, discountPct: 0 }
], 0, 3.49);
assert.strictEqual(sample.subtotal, 2.98);
assert.strictEqual(sample.total, 6.47);

const discounted = ctx.quoteTotals([{ qty: 2, price: 10, discountPct: 10 }], 1.5, 3.49);
assert.strictEqual(discounted.subtotal, 18);
assert.strictEqual(discounted.total, 19.99);

assert.strictEqual(ctx.quoteSeqFromLabel('COT-2026-128'), 128);
assert.strictEqual(ctx.quotePdfFilename('COT-2026-128'), 'CotizacionsProductosDisponibles128.pdf');
assert.strictEqual(ctx.quotePdfFilename('COT-2026-150'), 'CotizacionsProductosDisponibles150.pdf');

// Sin valor guardado en 2026, el siguiente número arranca en 128.
const RealDate = Date;
ctx.Date = class extends RealDate {
  constructor(...args) { super(...(args.length ? args : ['2026-12-29T12:00:00Z'])); }
  static now() { return RealDate.parse('2026-12-29T12:00:00Z'); }
};
assert.strictEqual(ctx.readQuoteSeqState().next, 128);
assert.strictEqual(ctx.bumpQuoteSeqAfterUse(128), 129);
assert.strictEqual(ctx.readQuoteSeqState().next, 129);
// Si Miguel sube el número, el siguiente sigue desde ese valor.
assert.strictEqual(ctx.bumpQuoteSeqAfterUse(150), 151);
// Un número más bajo no hace retroceder el correlativo.
assert.strictEqual(ctx.bumpQuoteSeqAfterUse(140), 151);

console.log('cotizacion-rules ok');
