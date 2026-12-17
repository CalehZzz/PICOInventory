/**
 * Reglas puras de Pedidos preventa (inventario).
 * Extrae el bloque PICO_PREVENTA_RULES_* de index.html.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const start = html.indexOf('/* PICO_PREVENTA_RULES_START');
const end = html.indexOf('/* PICO_PREVENTA_RULES_END */');
assert.ok(start > 0 && end > start, 'marcadores de preventa');
let src = html.slice(start, end);
src = src.replace(/\/\* PICO_PREVENTA_RULES_START[\s\S]*?\*\//, '');
const ctx = {};
vm.createContext(ctx);
vm.runInContext(src, ctx);

const {
  preventaSumAbonos,
  preventaClienteRestante,
  preventaPicoRestante,
  preventaClientePct,
  preventaPicoPct,
  preventaClienteCompleto,
  preventaPicoCompleto,
  preventaPuedeCompletar,
  preventaGananciaParcial,
  preventaContactoValido,
  preventaDefaultEta,
  preventaTitulo
} = ctx;

assert.strictEqual(preventaSumAbonos([]), 0);
assert.strictEqual(preventaSumAbonos([{ monto: 10 }, { monto: 5.5 }]), 15.5);

const base = {
  subtotalCliente: 100,
  costoPico: 70,
  abonosCliente: [{ monto: 40 }],
  abonosPico: [{ monto: 20 }],
  status: 'open'
};
assert.strictEqual(preventaClienteRestante(base), 60);
assert.strictEqual(preventaPicoRestante(base), 50);
assert.strictEqual(preventaClientePct(base), 40);
assert.strictEqual(preventaPicoPct(base), 28.6);
assert.strictEqual(preventaGananciaParcial(base), 20);
assert.strictEqual(preventaClienteCompleto(base), false);
assert.strictEqual(preventaPicoCompleto(base), false);
assert.strictEqual(preventaPuedeCompletar(base), false);

const full = {
  subtotalCliente: 100,
  costoPico: 70,
  abonosCliente: [{ monto: 60 }, { monto: 40 }],
  abonosPico: [{ monto: 70 }],
  status: 'open'
};
assert.strictEqual(preventaClienteCompleto(full), true);
assert.strictEqual(preventaPicoCompleto(full), true);
assert.strictEqual(preventaPuedeCompletar(full), true);
assert.strictEqual(preventaPuedeCompletar({ ...full, status: 'completed' }), false);
assert.strictEqual(preventaClientePct(full), 100);
assert.strictEqual(preventaPicoPct(full), 100);

assert.strictEqual(preventaContactoValido('', ''), false);
assert.strictEqual(preventaContactoValido('Ana', ''), true);
assert.strictEqual(preventaContactoValido('', '7777'), true);

assert.strictEqual(preventaDefaultEta(new Date('2026-01-01T12:00:00')), '2026-01-22');
assert.strictEqual(preventaTitulo({ nombre: 'Ana', telefono: '11' }), 'Ana · 11');
assert.strictEqual(preventaTitulo({ telefono: '11' }), '11');

console.log('preventa-rules.test.js OK');
