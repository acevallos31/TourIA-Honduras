import test from 'node:test';
import assert from 'node:assert/strict';
import { solicitarRecomendacion } from '../src/lib/planner.mjs';
import { ErrorValidacion } from '../src/lib/recommend-input.mjs';

const input = { interes: 'Cultura', presupuesto: 1200, dias: 1, texto: '' };
const validResult = () => ({
  origen: 'reglas', fuente_catalogo: 'postgresql', ajuste: true,
  lugares: [{ id: 'omoa', compatible: true, incumplimientos: [] }],
});
const response = (status, body) => ({
  status, ok: status >= 200 && status < 300, json: async () => body,
});

test('El cliente conserva la procedencia PostgreSQL de una respuesta válida', async () => {
  let sent;
  const result = await solicitarRecomendacion(input, { fetchImpl: async (url, options) => {
    assert.equal(url, '/api/recommend'); sent = JSON.parse(options.body);
    return response(200, validResult());
  } });
  assert.deepEqual(sent, input);
  assert.equal(result.fuente_catalogo, 'postgresql');
  assert.equal(result.origen, 'reglas');
});

test('Los errores locales de validación no hacen peticiones ni generan fallback', async () => {
  let called = false;
  await assert.rejects(solicitarRecomendacion({ presupuesto: -1 }, {
    fetchImpl: async () => { called = true; },
  }), ErrorValidacion);
  assert.equal(called, false);
});

test('HTTP 400 se muestra como error y nunca se convierte en un plan local', async () => {
  await assert.rejects(solicitarRecomendacion(input, {
    fetchImpl: async () => response(400, { error: 'Revisa los días indicados.' }),
  }), { name: 'ErrorValidacion', message: 'Revisa los días indicados.' });
});

test('HTTP 500 no queda oculto por el fallback', async () => {
  await assert.rejects(solicitarRecomendacion(input, {
    fetchImpl: async () => response(500, { error: 'Detalle interno que no debe propagarse' }),
  }), { message: 'No se pudo procesar la recomendación en el servidor.' });
});

for (const status of [502, 503, 504]) {
  test('HTTP ' + status + ' activa un fallback local claramente identificado', async () => {
    const result = await solicitarRecomendacion(
      { interes: 'Playa', presupuesto: 1200, dias: 1 },
      { fetchImpl: async () => response(status, {}) },
    );
    assert.equal(result.origen, 'reglas');
    assert.equal(result.fuente_catalogo, 'catalogo_local');
    assert.match(result.mensaje, /no se consultó PostgreSQL/);
    assert.equal(result.ajuste, false);
    assert(result.lugares.every(d => !d.compatible && d.incumplimientos.length > 0));
  });
}

test('Un error de conexión utiliza datos locales sin atribuirlos a PostgreSQL', async () => {
  const result = await solicitarRecomendacion(input, {
    fetchImpl: async () => { throw new TypeError('Failed to fetch'); },
  });
  assert.equal(result.fuente_catalogo, 'catalogo_local');
  assert.equal(result.origen, 'reglas');
  assert.equal(result.ajuste, true);
  assert.match(result.mensaje, /catálogo local/);
});

test('La identificación generativa solo se conserva cuando la respuesta la declara', async () => {
  const result = await solicitarRecomendacion(input, {
    fetchImpl: async () => response(200, { ...validResult(), origen: 'llm' }),
  });
  assert.equal(result.origen, 'llm');
});

test('Una respuesta incoherente no presenta alternativas como compatibles', async () => {
  await assert.rejects(solicitarRecomendacion(input, {
    fetchImpl: async () => response(200, {
      ...validResult(), lugares: [{ compatible: false, incumplimientos: ['categoria'] }],
    }),
  }), /compatibilidad/);
});

test('JSON de respuesta inválido se comunica sin inventar datos', async () => {
  await assert.rejects(solicitarRecomendacion(input, {
    fetchImpl: async () => ({ status: 200, ok: true, json: async () => { throw new SyntaxError(); } }),
  }), /respuesta no válida/);
});
