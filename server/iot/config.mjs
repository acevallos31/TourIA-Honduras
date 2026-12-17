export const DEMO_DEVICE = Object.freeze({
  id: 'ESP32-COPAN-01',
  destinoId: 'copan',
  destinoMensaje: 'Copan Ruinas',
});

export const MAX_MESSAGE_BYTES = 2048;
export const MAX_COUNTER = 2147483647; // INTEGER de PostgreSQL.
export const MAX_PENDING_MESSAGES = 100;

function integerOption(env, key, fallback, min, max) {
  const raw = env[key];
  if (raw === undefined || raw === '') return fallback;
  if (!/^\d+$/.test(raw)) throw new Error('Configuración IoT inválida.');
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value < min || value > max) {
    throw new Error('Configuración IoT inválida.');
  }
  return value;
}

export function readIotConfig(env = process.env) {
  const enabled = env.MQTT_ENABLED ?? 'false';
  if (!['true', 'false'].includes(enabled)) throw new Error('Configuración IoT inválida.');
  const staleAfterSeconds = integerOption(env, 'IOT_STALE_AFTER_SECONDS', 300, 1, 86400);
  // Un broker mal configurado no impide usar el API con MQTT deshabilitado.
  if (enabled === 'false') return { enabled: false, staleAfterSeconds };

  let broker;
  try { broker = new URL(env.MQTT_BROKER_URL || 'mqtt://test.mosquitto.org:1883'); }
  catch { throw new Error('Configuración IoT inválida.'); }
  if (!['mqtt:', 'mqtts:'].includes(broker.protocol) || !broker.hostname ||
      broker.username || broker.password || broker.search || broker.hash ||
      !['', '/'].includes(broker.pathname)) {
    throw new Error('Configuración IoT inválida.');
  }
  const topic = env.MQTT_TOPIC || 'touria/483442755384051713/copan/ocupacion';
  if (typeof topic !== 'string' || Buffer.byteLength(topic, 'utf8') > 256 ||
      !topic.length || /[+#\u0000-\u001f\u007f]/u.test(topic)) {
    throw new Error('Configuración IoT inválida.');
  }
  return {
    enabled: true,
    brokerUrl: broker.href,
    topic,
    staleAfterSeconds,
    reconnectMs: integerOption(env, 'MQTT_RECONNECT_MS', 5000, 1000, 60000),
  };
}
