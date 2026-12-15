import test from 'node:test';
import assert from 'node:assert/strict';
import { InvalidIotMessage, validateIotMessage } from '../server/iot/validation.mjs';
import { MAX_COUNTER, MAX_MESSAGE_BYTES, readIotConfig } from '../server/iot/config.mjs';
import { entry, exit, startup, payload } from './fixtures/iot.mjs';

for (const [name, value] of [
  ['entrada real aportada', entry], ['salida real aportada', exit], ['inicio', startup],
  ['sincronización', { ...entry, evento: 'sincronizacion' }],
]) {
  test('IoT admite ' + name, () => {
    const result = validateIotMessage(Buffer.from(JSON.stringify(value)));
    assert.equal(result.destino_id, 'copan');
    assert.equal(result.evento, value.evento);
    assert.equal(result.visitantes, value.visitantes);
    assert.equal(result.simulado, true);
  });
}

test('IoT admite sobreocupación coherente, sin recortar al 100%', () => {
  const result = validateIotMessage(payload({ visitantes: 150, entradas: 151, ocupacion: 150 }));
  assert.equal(result.ocupacion, 150);
});

test('IoT acepta reinicio de contadores; cada mensaje es una instantánea independiente', () => {
  validateIotMessage(payload({ visitantes: 100, entradas: 101, ocupacion: 100 }));
  const result = validateIotMessage(Buffer.from(JSON.stringify(startup)));
  assert.equal(result.visitantes, 0);
  assert.equal(result.entradas, 0);
});

test('IoT respeta redondeo decimal y límite técnico de INTEGER', () => {
  assert.equal(validateIotMessage(payload({ capacidad: 3, ocupacion: 33.3 })).ocupacion, 33.3);
  const maximum = validateIotMessage(payload({ visitantes: MAX_COUNTER, entradas: MAX_COUNTER,
    salidas: 0, capacidad: 1, ocupacion: MAX_COUNTER * 100 }));
  assert.equal(maximum.ocupacion, MAX_COUNTER * 100);
});

const invalid = [
  ['dispositivo desconocido', { dispositivo: 'DESCONOCIDO' }],
  ['destino desconocido', { destino: 'Roatan' }],
  ['evento desconocido', { evento: 'restablecer' }],
  ['evento no textual', { evento: 1 }],
  ['contador negativo', { visitantes: -1 }],
  ['contador fraccionario', { entradas: 2.5 }],
  ['contador como cadena', { entradas: '2' }],
  ['contador nulo', { salidas: null }],
  ['contador fuera de INTEGER', { entradas: MAX_COUNTER + 1 }],
  ['capacidad cero', { capacidad: 0 }],
  ['capacidad negativa', { capacidad: -100 }],
  ['capacidad fraccionaria', { capacidad: 100.5 }],
  ['balance inconsistente', { visitantes: 2, ocupacion: 2 }],
  ['más salidas que entradas', { salidas: 3 }],
  ['porcentaje incorrecto', { ocupacion: 50 }],
  ['porcentaje no redondeado', { capacidad: 3, ocupacion: 33.34 }],
  ['porcentaje negativo', { ocupacion: -1 }],
  ['porcentaje como cadena', { ocupacion: '1.0' }],
  ['datos no simulados', { simulado: false }],
  ['simulación como cadena', { simulado: 'true' }],
  ['campo adicional', { timestamp: 'no-autorizado' }],
];
for (const [name, overrides] of invalid) {
  test('IoT rechaza ' + name, () => {
    assert.throws(() => validateIotMessage(payload(overrides)), InvalidIotMessage);
  });
}
for (const field of Object.keys(entry)) {
  test('IoT exige campo ' + field, () => {
    const data = { ...entry };
    delete data[field];
    assert.throws(() => validateIotMessage(Buffer.from(JSON.stringify(data))), InvalidIotMessage);
  });
}
for (const [name, value] of [
  ['JSON malformado', Buffer.from('{')], ['null', Buffer.from('null')],
  ['array', Buffer.from('[]')], ['escalar', Buffer.from('1')],
  ['UTF-8 inválido', Buffer.from([0xff])], ['vacío', Buffer.alloc(0)],
  ['cuerpo excesivo', Buffer.alloc(MAX_MESSAGE_BYTES + 1, 0x20)],
  ['Infinity mediante JSON', Buffer.from(JSON.stringify(entry).replace('"ocupacion":1', '"ocupacion":1e999'))],
  ['propiedad heredada solicitada', Buffer.from(JSON.stringify(entry).replace('"evento":"entrada"', '"evento":"__proto__"'))],
]) {
  test('IoT rechaza ' + name + ' sin exponer el contenido', () => {
    assert.throws(() => validateIotMessage(value), error =>
      error instanceof InvalidIotMessage && error.message === 'Mensaje IoT no válido.');
  });
}

test('Configuración IoT deshabilitada por defecto y broker ignorado al deshabilitar', () => {
  assert.deepEqual(readIotConfig({ MQTT_BROKER_URL: 'no-url' }), { enabled: false, staleAfterSeconds: 300 });
});

test('Configuración IoT aplica broker, tópico y tiempos explícitos', () => {
  const config = readIotConfig({ MQTT_ENABLED: 'true', MQTT_BROKER_URL: 'mqtts://broker.invalid:8883',
    MQTT_TOPIC: 'demo/copan', MQTT_RECONNECT_MS: '1500', IOT_STALE_AFTER_SECONDS: '60' });
  assert.equal(config.brokerUrl, 'mqtts://broker.invalid:8883');
  assert.equal(config.topic, 'demo/copan');
  assert.equal(config.reconnectMs, 1500);
  assert.equal(config.staleAfterSeconds, 60);
});
for (const overrides of [
  { MQTT_ENABLED: 'yes' }, { MQTT_BROKER_URL: 'https://broker.invalid' },
  { MQTT_BROKER_URL: 'mqtt://user:secret@broker.invalid' },
  { MQTT_TOPIC: 'demo/#' }, { MQTT_TOPIC: 'demo/+' }, { MQTT_TOPIC: 'x'.repeat(257) },
  { MQTT_RECONNECT_MS: '0' }, { IOT_STALE_AFTER_SECONDS: '-1' },
]) {
  test('Configuración IoT rechaza opción insegura o inválida: ' + Object.keys(overrides)[0], () => {
    assert.throws(() => readIotConfig({ MQTT_ENABLED: 'true', ...overrides }), /Configuración IoT inválida/);
  });
}
