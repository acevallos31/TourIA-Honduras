import { EventEmitter } from 'node:events';

export const entry = Object.freeze({
  destino: 'Copan Ruinas', dispositivo: 'ESP32-COPAN-01', evento: 'entrada',
  visitantes: 1, capacidad: 100, entradas: 2, salidas: 1, ocupacion: 1.0, simulado: true,
});
export const exit = Object.freeze({ ...entry, evento: 'salida', visitantes: 0, salidas: 2, ocupacion: 0.0 });
export const startup = Object.freeze({ ...entry, evento: 'inicio', visitantes: 0, entradas: 0, salidas: 0, ocupacion: 0 });
export const payload = (overrides = {}) => Buffer.from(JSON.stringify({ ...entry, ...overrides }));
export const enabledEnv = Object.freeze({ MQTT_ENABLED: 'true', MQTT_BROKER_URL: 'mqtt://broker.invalid:1883',
  MQTT_TOPIC: 'touria/test/copan/ocupacion' });

export class FakeMqttClient extends EventEmitter {
  subscriptions = [];
  endCalls = 0;
  subscribeError = null;
  subscribe(topic, options, callback) {
    this.subscriptions.push({ topic, options });
    callback(this.subscribeError, this.subscribeError ? undefined : [{ topic, qos: 0 }]);
  }
  end(force, options, callback) {
    this.endCalls++;
    this.emit('close');
    callback();
  }
}
