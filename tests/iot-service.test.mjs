import test from 'node:test';
import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { createIotService } from '../server/iot/service.mjs';
import { MAX_PENDING_MESSAGES } from '../server/iot/config.mjs';
import { FakeMqttClient, enabledEnv, payload, startup } from './fixtures/iot.mjs';

function setup(options = {}) {
  const client = new FakeMqttClient();
  const saved = [], logs = [], connections = [];
  const service = createIotService({
    env: enabledEnv,
    repository: { saveMeasurement: async (...args) => { saved.push(args); } },
    isDatabaseConfigured: () => true,
    loadConnect: async () => (...args) => { connections.push(args); return client; },
    now: () => new Date('2026-12-15T04:00:00Z'),
    log: code => logs.push(code),
    ...options,
  });
  return { client, saved, logs, connections, service };
}

test('MQTT deshabilitado no carga cliente ni abre conexiones', async () => {
  const { service, connections } = setup({ env: {} });
  await service.start();
  assert.equal(service.status().estado, 'deshabilitado');
  assert.equal(connections.length, 0);
  await service.stop();
});

test('MQTT con configuración inválida se aísla del API', async () => {
  const { service, connections, logs } = setup({ env: { MQTT_ENABLED: 'true', MQTT_BROKER_URL: 'bad' } });
  await service.start();
  assert.equal(service.status().estado, 'configuracion_invalida');
  assert.equal(connections.length, 0);
  assert.equal(service.status().ultimo_error, 'configuracion');
  assert.deepEqual(logs, ['configuracion']);
});

test('MQTT sin PostgreSQL configurado no intenta conectar al broker', async () => {
  const { service, connections } = setup({ isDatabaseConfigured: () => false });
  await service.start();
  assert.equal(service.status().estado, 'sin_base_de_datos');
  assert.equal(connections.length, 0);
});

test('MQTT suscribe automáticamente con QoS 0 y reconexión controlada', async () => {
  const { service, client, connections } = setup();
  await service.start();
  await service.start();
  client.emit('connect');
  assert.equal(connections.length, 1);
  const [url, options] = connections[0];
  assert.equal(url, enabledEnv.MQTT_BROKER_URL);
  assert.equal(options.reconnectPeriod, 5000);
  assert.equal(options.clean, true);
  assert.equal(options.resubscribe, false);
  assert.equal(options.queueQoSZero, false);
  assert.equal(options.connectTimeout, 10000);
  assert.equal(options.password, undefined);
  assert.deepEqual(client.subscriptions, [{ topic: enabledEnv.MQTT_TOPIC, options: { qos: 0 } }]);
  assert.equal(service.status().suscrito, true);
  client.emit('close');
  assert.equal(service.status().conectado, false);
  client.emit('reconnect');
  assert.equal(service.status().estado, 'reconectando');
  client.emit('connect');
  assert.equal(client.subscriptions.length, 2);
  assert.equal(service.status().suscrito, true);
  await service.stop();
});

test('MQTT persiste instantáneas en orden, incluyendo reinicio y duplicados', async () => {
  const { service, client, saved } = setup();
  await service.start();
  client.emit('connect');
  client.emit('message', enabledEnv.MQTT_TOPIC, payload());
  client.emit('message', enabledEnv.MQTT_TOPIC, payload());
  client.emit('message', enabledEnv.MQTT_TOPIC, Buffer.from(JSON.stringify(startup)));
  await service.waitForIdle();
  assert.deepEqual(saved.map(([data]) => data.visitantes), [1, 1, 0]);
  assert.equal(saved[0][1], '2026-12-15T04:00:00.000Z');
  assert.equal(service.status().persistidos, 3);
  assert.equal(service.status().ultimo_resultado_persistencia, 'ok');
  await service.stop();
});

test('MQTT descarta JSON inválido, tópico ajeno y mensajes retenidos', async () => {
  const { service, client, saved } = setup();
  await service.start();
  client.emit('connect');
  client.emit('message', enabledEnv.MQTT_TOPIC, Buffer.from('{'));
  client.emit('message', 'otro/topico', payload());
  client.emit('message', enabledEnv.MQTT_TOPIC, payload(), { retain: true });
  await service.waitForIdle();
  assert.equal(saved.length, 0);
  assert.equal(service.status().descartados, 3);
  assert.equal(service.status().ultima_persistencia, null);
  await service.stop();
});

test('MQTT aísla fallos de persistencia y continúa con el siguiente mensaje', async () => {
  let attempts = 0;
  const { service, client, logs } = setup({ repository: { saveMeasurement: async () => {
    if (++attempts === 1) throw new Error('password=secreto; sql interno');
  } } });
  await service.start();
  client.emit('connect');
  client.emit('message', enabledEnv.MQTT_TOPIC, payload());
  await service.waitForIdle();
  assert.equal(service.status().ultimo_resultado_persistencia, 'error');
  client.emit('message', enabledEnv.MQTT_TOPIC, payload());
  await service.waitForIdle();
  assert.equal(service.status().persistidos, 1);
  assert.equal(service.status().descartados, 1);
  assert.equal(service.status().ultimo_resultado_persistencia, 'ok');
  assert.deepEqual(logs, ['persistencia']);
  assert(!JSON.stringify(service.status()).includes('secreto'));
  await service.stop();
});

test('MQTT limita la cola de escritura sin bloquear al receptor', async () => {
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  const { service, client } = setup({ repository: { saveMeasurement: () => gate } });
  await service.start();
  client.emit('connect');
  for (let i = 0; i <= MAX_PENDING_MESSAGES; i++) client.emit('message', enabledEnv.MQTT_TOPIC, payload());
  assert.equal(service.status().pendientes, MAX_PENDING_MESSAGES);
  assert.equal(service.status().descartados, 1);
  release();
  await service.waitForIdle();
  assert.equal(service.status().persistidos, MAX_PENDING_MESSAGES);
  assert.equal(service.status().pendientes, 0);
  await service.stop();
});

test('MQTT captura fallos de inicio y errores del broker sin exponer detalles', async () => {
  const failed = setup({ loadConnect: async () => { throw new Error('credencial privada'); } });
  await failed.service.start();
  assert.equal(failed.service.status().estado, 'error_inicio');
  assert.deepEqual(failed.logs, ['inicio']);
  const { service, client, logs } = setup();
  await service.start();
  client.emit('error', new Error('credencial privada'));
  client.emit('error', new Error('credencial privada'));
  client.emit('offline');
  assert.equal(service.status().estado, 'desconectado');
  assert.deepEqual(logs, ['conexion']);
  await service.stop();
});

test('MQTT reintenta una suscripción fallida con espera controlada', async () => {
  const { service, client } = setup({ env: { ...enabledEnv, MQTT_RECONNECT_MS: '1000' } });
  await service.start();
  client.subscribeError = new Error('rechazada');
  client.emit('connect');
  assert.equal(service.status().estado, 'suscripcion_fallida');
  assert.equal(client.subscriptions.length, 1);
  client.subscribeError = null;
  await delay(1100);
  assert.equal(client.subscriptions.length, 2);
  assert.equal(service.status().suscrito, true);
  await service.stop();
});

test('MQTT cierra una vez, drena escrituras y rechaza nuevos mensajes al detener', async () => {
  const { service, client, saved } = setup();
  await service.start();
  client.emit('connect');
  client.emit('message', enabledEnv.MQTT_TOPIC, payload());
  const stopping = service.stop();
  client.emit('message', enabledEnv.MQTT_TOPIC, payload());
  await stopping;
  await service.stop();
  assert.equal(saved.length, 1);
  assert.equal(client.endCalls, 1);
  assert.equal(service.status().estado, 'detenido');
});

test('MQTT no conecta si el cierre ocurre durante la carga del cliente', async () => {
  let release;
  const ready = new Promise(resolve => { release = resolve; });
  let connections = 0;
  const { service } = setup({ loadConnect: () => ready });
  const starting = service.start();
  const stopping = service.stop();
  release(() => { connections++; return new FakeMqttClient(); });
  await starting;
  await stopping;
  assert.equal(connections, 0);
});
