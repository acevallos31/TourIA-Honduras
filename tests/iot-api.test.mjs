import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { createApiServer } from '../server/index.mjs';
import { createIotHandler } from '../server/iot/http.mjs';
import { createIotService } from '../server/iot/service.mjs';
import { FakeMqttClient, enabledEnv } from './fixtures/iot.mjs';

const destination = { id: 'copan', nombre: 'Copán Ruinas' };
const measurement = { id: '17', dispositivo: 'ESP32-COPAN-01', evento: 'entrada',
  visitantes: 1, capacidad: 100, entradas: 2, salidas: 1, ocupacion: 1,
  simulado: true, recibido_en: '2026-12-15T04:00:00.000Z' };
const defaultStatus = () => ({ habilitado: false, conectado: false, suscrito: false,
  estado: 'deshabilitado', umbral_antiguedad_segundos: 300 });

async function api(t, { repository, status = defaultStatus, now = '2026-12-15T04:00:10Z' } = {}) {
  const handler = createIotHandler({ repository, status, now: () => new Date(now) });
  const server = createApiServer({ iotHandler: handler });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  return 'http://127.0.0.1:' + server.address().port;
}

test('IoT API sin mediciones devuelve null y sin_datos, sin inventar cero visitantes', async t => {
  const base = await api(t, { repository: { getLatest: async () => ({ destino: destination, medicion: null }) } });
  const response = await fetch(base + '/api/destinations/copan/occupancy');
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.estado, 'sin_datos');
  assert.equal(body.medicion, null);
  assert.equal(body.antiguedad_segundos, null);
  assert.equal(body.visitantes, undefined);
  assert.equal(body.fuente, 'postgresql');
});

test('IoT API distingue dato vigente, procedencia y antigüedad', async t => {
  const base = await api(t, { repository: { getLatest: async id => {
    assert.equal(id, 'copan');
    return { destino: destination, medicion: measurement };
  } } });
  const response = await fetch(base + '/api/destinations/copan/occupancy');
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.estado, 'vigente');
  assert.equal(body.antiguedad_segundos, 10);
  assert.equal(body.medicion.simulado, true);
  assert.equal(body.medicion.id, '17');
  assert.equal(body.recepcion.habilitado, false);
  assert(body.advertencia.includes('no está autenticado'));
  assert.equal(response.headers.get('cache-control'), 'no-store');
});

for (const [name, now, state, age] of [
  ['en el umbral', '2026-12-15T04:05:00Z', 'vigente', 300],
  ['antiguo', '2026-12-15T04:05:01Z', 'desactualizado', 301],
  ['reloj anterior', '2026-12-15T03:59:59Z', 'vigente', 0],
]) {
  test('IoT API clasifica dato ' + name, async t => {
    const base = await api(t, { now, repository: { getLatest: async () => ({ destino: destination, medicion: measurement }) } });
    const body = await (await fetch(base + '/api/destinations/copan/occupancy')).json();
    assert.equal(body.estado, state);
    assert.equal(body.antiguedad_segundos, age);
  });
}

test('IoT API historial devuelve el límite solicitado y estado del primer registro', async t => {
  const base = await api(t, { repository: { getHistory: async (id, limit) => {
    assert.equal(id, 'copan');
    assert.equal(limit, 2);
    return { destino: destination, data: [measurement] };
  } } });
  const response = await fetch(base + '/api/destinations/copan/occupancy/history?limite=2');
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.total, 1);
  assert.equal(body.limite, 2);
  assert.equal(body.estado, 'vigente');
  assert.equal(body.data[0].visitantes, 1);
});

test('IoT API historial vacío mantiene ausencia de datos y límite predeterminado', async t => {
  const base = await api(t, { repository: { getHistory: async (id, limit) => {
    assert.equal(limit, 20);
    return { destino: destination, data: [] };
  } } });
  const body = await (await fetch(base + '/api/destinations/copan/occupancy/history')).json();
  assert.equal(body.estado, 'sin_datos');
  assert.equal(body.antiguedad_segundos, null);
  assert.deepEqual(body.data, []);
  assert.equal(body.total, 0);
});

for (const path of ['/occupancy', '/occupancy/history']) {
  test('IoT API destino inexistente devuelve 404: ' + path, async t => {
    const base = await api(t, { repository: { getLatest: async () => null, getHistory: async () => null } });
    const response = await fetch(base + '/api/destinations/desconocido' + path);
    assert.equal(response.status, 404);
  });
  test('IoT API fallo de persistencia devuelve 503 sin datos inventados: ' + path, async t => {
    const fail = async () => { throw new Error('password=privado; relation iot_mediciones'); };
    const base = await api(t, { repository: { getLatest: fail, getHistory: fail } });
    const response = await fetch(base + '/api/destinations/copan' + path);
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { error: 'Datos IoT temporalmente no disponibles.', estado: 'no_disponible' });
  });
}

for (const path of [
  '/api/destinations/copan/occupancy/history?limite=0',
  '/api/destinations/copan/occupancy/history?limite=-1',
  '/api/destinations/copan/occupancy/history?limite=1.5',
  '/api/destinations/copan/occupancy/history?limite=101',
  '/api/destinations/copan/occupancy/history?limite=abc',
  '/api/destinations/copan/occupancy/history?limite=',
  '/api/destinations/copan/occupancy/history?limite=1&limite=2',
  '/api/destinations/copan/occupancy?limite=2',
  '/api/destinations/copan/occupancy/history?offset=1',
  '/api/destinations/%ZZ/occupancy',
  '/api/destinations/%27%20OR%201%3D1/occupancy',
  '/api/iot/status?extra=1',
]) {
  test('IoT API HTTP 400 antes de consultar PostgreSQL: ' + path, async t => {
    const fail = () => assert.fail('La consulta inválida no debe llegar al repositorio.');
    const base = await api(t, { repository: { getLatest: fail, getHistory: fail } });
    const response = await fetch(base + path);
    assert.equal(response.status, 400);
  });
}

test('IoT API no admite escritura HTTP', async t => {
  const base = await api(t, { repository: {} });
  const response = await fetch(base + '/api/destinations/copan/occupancy', { method: 'POST', body: '{}' });
  assert.equal(response.status, 404);
});

test('IoT API sigue atendiendo salud y recomendaciones con broker desconectado', async t => {
  const client = new FakeMqttClient();
  const service = createIotService({ env: enabledEnv, repository: {},
    isDatabaseConfigured: () => true, loadConnect: async () => () => client, log: () => {} });
  t.after(() => service.stop());
  await service.start();
  client.emit('error', new Error('fallo simulado, sin red'));
  client.emit('offline');
  const base = await api(t, { repository: {}, status: service.status });
  const status = await (await fetch(base + '/api/iot/status')).json();
  assert.equal(status.estado, 'desconectado');
  assert.equal(status.conectado, false);
  assert.equal((await fetch(base + '/api/health')).status, 200);
  const response = await fetch(base + '/api/recommend', {
    method: 'POST', body: JSON.stringify({ interes: 'Cultura', presupuesto: 1200, dias: 1 }),
  });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).ajuste, true);
});

test('IoT API integrada informa MQTT deshabilitado y no usa fallback para ocupación', async t => {
  const server = createApiServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = 'http://127.0.0.1:' + server.address().port;
  assert.equal((await (await fetch(base + '/api/iot/status')).json()).estado, 'deshabilitado');
  assert.equal((await fetch(base + '/api/destinations/copan/occupancy')).status, 503);
});

test('API cierra ordenadamente por SIGTERM con MQTT deshabilitado', { timeout: 5000, skip: process.platform === 'win32' && 'Windows termina el proceso sin entregar SIGTERM' }, async t => {
  const child = spawn(process.execPath, ['server/index.mjs'], { env: { ...process.env,
    PORT: '0', HOST: '127.0.0.1', MQTT_ENABLED: 'false', PGHOST: '',
    OPENROUTER_API_KEY: '', OPENROUTER_MODEL: '' }, stdio: ['ignore', 'pipe', 'pipe'] });
  t.after(() => { if (child.exitCode === null) child.kill('SIGKILL'); });
  const closed = once(child, 'close');
  const [output] = await once(child.stdout, 'data');
  assert(output.toString().includes('API TourIA:'));
  child.kill('SIGTERM');
  const [code, signal] = await closed;
  assert.equal(code, 0);
  assert.equal(signal, null);
});
