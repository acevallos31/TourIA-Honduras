import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { server } from '../server/index.mjs';

let base;
before(async () => {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = 'http://127.0.0.1:' + server.address().port;
});
after(async () => { await new Promise(resolve => server.close(resolve)); });

const invalidRequests = [
  ['presupuesto negativo', { presupuesto: -1 }],
  ['presupuesto no numérico', { presupuesto: 'abc' }],
  ['cadena numérica no requerida por el frontend', { presupuesto: '1200' }],
  ['presupuesto Infinity como cadena', { presupuesto: 'Infinity' }],
  ['presupuesto nulo', { presupuesto: null }],
  ['presupuesto superior al máximo del formulario', { presupuesto: 100001 }],
  ['días negativos', { dias: -1 }],
  ['días cero', { dias: 0 }],
  ['días fraccionarios', { dias: 1.5 }],
  ['días como cadena', { dias: '2' }],
  ['días superiores al máximo del formulario', { dias: 31 }],
  ['categoría desconocida', { interes: 'Museos' }],
  ['categoría nula', { interes: null }],
  ['texto no textual', { texto: 123 }],
  ['texto nulo', { texto: null }],
  ['texto mayor que el límite del formulario', { texto: 'x'.repeat(1201) }],
  ['JSON null', null],
  ['array JSON', []],
];

for (const [name, payload] of invalidRequests) {
  test('HTTP 400: ' + name, async () => {
    const response = await fetch(base + '/api/recommend', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    assert.equal(response.status, 400);
    const result = await response.json();
    assert.equal(typeof result.error, 'string');
    assert(result.error.length > 0);
    assert.equal(result.stack, undefined);
    assert.equal(result.lugares, undefined);
  });
}

for (const [name, body] of [
  ['número no finito representado mediante exponente JSON', '{"presupuesto":1e999}'],
  ['JSON malformado', '{"interes":'],
  ['cuerpo excesivo', JSON.stringify({ texto: 'x'.repeat(8300) })],
]) {
  test('HTTP 400: ' + name, async () => {
    const response = await fetch(base + '/api/recommend', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body,
    });
    assert.equal(response.status, 400);
    assert.equal(typeof (await response.json()).error, 'string');
  });
}

test('El contrato válido mantiene fuente, reglas y compatibilidad coherentes', async () => {
  const response = await fetch(base + '/api/recommend', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ interes: 'Cultura', presupuesto: 1200, dias: 1 }),
  });
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.equal(result.origen, 'reglas');
  assert.equal(result.fuente_catalogo, 'catalogo_local');
  assert.equal(result.ajuste, true);
  assert(result.lugares.every(d => d.compatible && d.incumplimientos.length === 0
    && d.categoria === 'Cultura'));
});

test('Una solicitud vacía conserva los valores predeterminados existentes', async () => {
  const response = await fetch(base + '/api/recommend', { method: 'POST' });
  assert.equal(response.status, 200);
  assert.deepEqual((await response.json()).criterios,
    { tipo: 'Todas', interes: 'Todas', presupuesto: 2500, dias: 2 });
});

test('Los límites válidos y texto UTF-8 se admiten sin convertir tipos', async () => {
  const response = await fetch(base + '/api/recommend', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ presupuesto: 100000, dias: 30, texto: 'ñ'.repeat(1200) }),
  });
  assert.equal(response.status, 200);
});

test('503 corresponde a una dependencia no disponible y la validación sigue siendo 400', async () => {
  const previousHost = process.env.PGHOST, previousPort = process.env.PGPORT;
  // Loopback del contenedor aislado, sin PostgreSQL ni acceso al stack real.
  process.env.PGHOST = '127.0.0.1';
  process.env.PGPORT = '1';
  try {
    const invalid = await fetch(base + '/api/recommend', {
      method: 'POST', body: JSON.stringify({ presupuesto: -1 }),
    });
    assert.equal(invalid.status, 400);
    const unavailable = await fetch(base + '/api/recommend', {
      method: 'POST', body: JSON.stringify({ presupuesto: 1200, dias: 1 }),
    });
    assert.equal(unavailable.status, 503);
    const result = await unavailable.json();
    assert.equal(result.error, 'Catálogo temporalmente no disponible.');
    assert.equal(result.stack, undefined);
  } finally {
    if (previousHost === undefined) delete process.env.PGHOST; else process.env.PGHOST = previousHost;
    if (previousPort === undefined) delete process.env.PGPORT; else process.env.PGPORT = previousPort;
  }
});
