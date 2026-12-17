import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createApiServer } from '../server/index.mjs';
import { createContactHandler, createContactRepository, createRateLimiter } from '../server/contact.mjs';
import { ErrorContacto, validarContacto } from '../src/lib/contact-input.mjs';

const valid = { nombre: '  Ana   López ', correo: ' Ana@Ejemplo.COM ', perfil: 'viajero',
  mensaje: '  Quiero saber más sobre TourIA para mi próximo viaje.  ', consentimiento: true };

async function api(t, { repository, allow = () => true } = {}) {
  const server = createApiServer({ contactHandler: createContactHandler({ repository, allow }) });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  return 'http://127.0.0.1:' + server.address().port;
}
const post = (base, body, raw = false) => fetch(base + '/api/contact', {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: raw ? body : JSON.stringify(body) });

test('Contacto normaliza nombre, correo y mensaje válidos', () => {
  assert.deepEqual(validarContacto(valid), { nombre: 'Ana López', correo: 'ana@ejemplo.com', perfil: 'viajero',
    mensaje: 'Quiero saber más sobre TourIA para mi próximo viaje.' });
});

for (const [name, change, field] of [
  ['nombre ausente', { nombre: undefined }, 'nombre'],
  ['nombre de una letra', { nombre: 'A' }, 'nombre'],
  ['nombre demasiado largo', { nombre: 'x'.repeat(81) }, 'nombre'],
  ['nombre con caracteres de control', { nombre: 'Ana\u0007' }, 'nombre'],
  ['correo sin dominio', { correo: 'ana@' }, 'correo'],
  ['correo con espacios', { correo: 'ana lopez@ejemplo.com' }, 'correo'],
  ['correo no textual', { correo: 42 }, 'correo'],
  ['perfil desconocido', { perfil: 'admin' }, 'perfil'],
  ['perfil heredado del prototipo', { perfil: 'toString' }, 'perfil'],
  ['mensaje corto', { mensaje: 'Hola' }, 'mensaje'],
  ['mensaje demasiado largo', { mensaje: 'x'.repeat(1001) }, 'mensaje'],
  ['consentimiento ausente', { consentimiento: undefined }, 'consentimiento'],
  ['consentimiento como texto', { consentimiento: 'true' }, 'consentimiento'],
]) {
  test('Contacto rechaza ' + name, () => {
    assert.throws(() => validarContacto({ ...valid, ...change }),
      error => error instanceof ErrorContacto && error.campo === field);
  });
}

test('Contacto rechaza cuerpos que no son objetos', () => {
  for (const value of [null, [], 'texto', 3]) assert.throws(() => validarContacto(value), ErrorContacto);
});

test('API de contacto guarda la solicitud normalizada y responde 201', async t => {
  const saved = [];
  const base = await api(t, { repository: { save: async data => {
    saved.push(data);
    return { id: '7', creado_en: new Date('2026-12-16T18:00:00Z') };
  } } });
  const response = await post(base, valid);
  assert.equal(response.status, 201);
  assert.deepEqual(await response.json(), { ok: true, id: '7', recibido_en: '2026-12-16T18:00:00.000Z' });
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.deepEqual(saved, [validarContacto(valid)]);
});

test('API de contacto indica el campo inválido sin guardar', async t => {
  let calls = 0;
  const base = await api(t, { repository: { save: async () => { calls++; } } });
  const response = await post(base, { ...valid, correo: 'no-es-correo' });
  assert.equal(response.status, 400);
  const body = await response.json();
  assert.equal(body.campo, 'correo');
  assert.match(body.error, /correo/);
  assert.equal(calls, 0);
});

test('API de contacto rechaza JSON inválido y cuerpos demasiado grandes', async t => {
  const base = await api(t, { repository: { save: async () => assert.fail('no debe guardar') } });
  const invalid = await post(base, '{"nombre":', true);
  assert.equal(invalid.status, 400);
  assert.match((await invalid.json()).error, /JSON inválido/);
  const large = await post(base, { ...valid, mensaje: 'x'.repeat(5000) });
  assert.equal(large.status, 400);
  assert.match((await large.json()).error, /límite/);
});

test('API de contacto solo acepta POST', async t => {
  const base = await api(t, { repository: { save: async () => assert.fail('no debe guardar') } });
  const response = await fetch(base + '/api/contact');
  assert.equal(response.status, 405);
  assert.equal(response.headers.get('allow'), 'POST');
});

test('API de contacto ignora envíos con el campo trampa completo', async t => {
  const base = await api(t, { repository: { save: async () => assert.fail('no debe guardar') } });
  const response = await post(base, { ...valid, sitio_web: 'https://spam.example' });
  assert.equal(response.status, 202);
  assert.deepEqual(await response.json(), { ok: true });
});

test('API de contacto limita envíos repetidos con 429', async t => {
  const base = await api(t, { repository: { save: async () => assert.fail('no debe guardar') }, allow: () => false });
  const response = await post(base, valid);
  assert.equal(response.status, 429);
  assert.match((await response.json()).error, /varias solicitudes/);
});

test('API de contacto responde 503 si la persistencia no está disponible', async t => {
  const base = await api(t, { repository: { save: async () => { throw new Error('sin base'); } } });
  const response = await post(base, valid);
  assert.equal(response.status, 503);
  const body = await response.json();
  assert.match(body.error, /No pudimos registrar/);
  assert(!JSON.stringify(body).includes('sin base'));
});

test('Limitador permite cinco envíos por ventana y por cliente', () => {
  let now = 0;
  const allow = createRateLimiter({ max: 5, windowMs: 1000, now: () => now });
  for (let i = 0; i < 5; i++) assert.equal(allow('a'), true);
  assert.equal(allow('a'), false);
  assert.equal(allow('b'), true);
  now = 1001;
  assert.equal(allow('a'), true);
});

test('Repositorio de contacto usa una consulta parametrizada', async () => {
  const calls = [];
  const repository = createContactRepository({ query: async (sql, values) => {
    calls.push({ sql, values });
    return { rows: [{ id: '1', creado_en: new Date() }] };
  } });
  const data = validarContacto(valid);
  assert.equal((await repository.save(data)).id, '1');
  assert.match(calls[0].sql, /INSERT INTO solicitudes_contacto/);
  assert.match(calls[0].sql, /\$1, \$2, \$3, \$4/);
  assert.deepEqual(calls[0].values, [data.nombre, data.correo, data.perfil, data.mensaje]);
});
