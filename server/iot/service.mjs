import { randomUUID } from 'node:crypto';
import { databaseConfigured } from '../db.mjs';
import { MAX_PENDING_MESSAGES, readIotConfig } from './config.mjs';
import { InvalidIotMessage, validateIotMessage } from './validation.mjs';

export function createIotService({
  env = process.env,
  repository,
  loadConnect = async () => (await import('mqtt')).connect,
  isDatabaseConfigured = databaseConfigured,
  now = () => new Date(),
  log = code => console.warn('IoT:', code),
} = {}) {
  let config;
  let configurationError = false;
  try { config = readIotConfig(env); }
  catch { config = { enabled: false, staleAfterSeconds: 300 }; configurationError = true; }
  const state = {
    estado: configurationError ? 'configuracion_invalida' : config.enabled ? 'inactivo' : 'deshabilitado',
    conectado: false,
    suscrito: false,
    ultima_recepcion_valida: null,
    ultima_persistencia: null,
    ultimo_resultado_persistencia: 'sin_intentos',
    recibidos: 0,
    persistidos: 0,
    descartados: 0,
    errores: 0,
    ultimo_error: null,
  };
  let client, starting, stopping, retryTimer, stopPromise;
  let generation = 0;
  let pending = 0;
  let tail = Promise.resolve();
  const loggedAt = new Map();

  function report(code) {
    state.errores++;
    state.ultimo_error = code;
    const time = Date.now();
    if (!loggedAt.has(code) || time - loggedAt.get(code) >= 30000) {
      loggedAt.set(code, time);
      try { log(code); } catch { /* Un logger no puede detener la recepción ni el API. */ }
    }
  }

  function discard(code) {
    state.descartados++;
    report(code);
  }

  function subscribe() {
    clearTimeout(retryTimer);
    if (stopping || !state.conectado) return;
    const attempt = generation;
    const complete = (error, granted) => {
      if (stopping || attempt !== generation || !state.conectado) return;
      if (error || !Array.isArray(granted) || !granted.some(g => g.topic === config.topic && g.qos === 0)) {
        state.suscrito = false;
        state.estado = 'suscripcion_fallida';
        report('suscripcion');
        retryTimer = setTimeout(subscribe, config.reconnectMs);
        retryTimer.unref?.();
        return;
      }
      state.suscrito = true;
      state.estado = 'conectado';
    };
    try { client.subscribe(config.topic, { qos: 0 }, complete); }
    catch { complete(new Error('Suscripción no disponible.')); }
  }

  function disconnected() {
    if (stopping) return;
    generation++;
    clearTimeout(retryTimer);
    state.conectado = false;
    state.suscrito = false;
    state.estado = 'desconectado';
  }

  function receive(topic, payload, packet = {}) {
    if (stopping) return;
    state.recibidos++;
    if (topic !== config.topic) return discard('topico');
    // Sin timestamp de origen, un mensaje retenido podría aparentar ser reciente.
    if (packet.retain) return discard('retenido');
    let data;
    try { data = validateIotMessage(payload); }
    catch (error) {
      return discard(error instanceof InvalidIotMessage ? 'mensaje_' + error.code : 'mensaje_invalido');
    }
    if (pending >= MAX_PENDING_MESSAGES) return discard('cola_llena');
    const receivedAt = now().toISOString();
    state.ultima_recepcion_valida = receivedAt;
    pending++;
    // Serializar preserva el orden de recepción. No se deduplican ni suman contadores.
    tail = tail.then(async () => {
      try {
        await repository.saveMeasurement(data, receivedAt);
        state.persistidos++;
        state.ultima_persistencia = now().toISOString();
        state.ultimo_resultado_persistencia = 'ok';
      } catch {
        state.ultimo_resultado_persistencia = 'error';
        discard('persistencia');
      } finally { pending--; }
    });
  }

  async function start() {
    if (starting) return starting;
    if (stopping) return;
    if (configurationError) { report('configuracion'); return; }
    if (!config.enabled) return;
    starting = (async () => {
      if (!isDatabaseConfigured()) {
        state.estado = 'sin_base_de_datos';
        report('base_no_configurada');
        return;
      }
      state.estado = 'conectando';
      try {
        const connect = await loadConnect();
        if (stopping) return;
        client = connect(config.brokerUrl, {
          clientId: 'touria-' + randomUUID().replaceAll('-', '').slice(0, 16),
          protocolVersion: 4,
          clean: true,
          keepalive: 30,
          connectTimeout: 10000,
          reconnectPeriod: config.reconnectMs,
          reconnectOnConnackError: true,
          resubscribe: false,
          queueQoSZero: false,
        });
        client.on('connect', () => {
          if (stopping) return;
          generation++;
          state.conectado = true;
          state.suscrito = false;
          subscribe();
        });
        client.on('message', receive);
        client.on('reconnect', () => {
          if (!stopping) state.estado = 'reconectando';
        });
        client.on('offline', disconnected);
        client.on('close', disconnected);
        client.on('error', () => {
          if (!stopping) report('conexion');
        });
      } catch {
        state.estado = 'error_inicio';
        report('inicio');
      }
    })();
    return starting;
  }

  function stop() {
    if (stopPromise) return stopPromise;
    stopping = true;
    clearTimeout(retryTimer);
    stopPromise = (async () => {
      await starting;
      if (client) {
        await new Promise(resolve => {
          const timeout = setTimeout(() => { client.stream?.destroy(); resolve(); }, 3000);
          const done = () => { clearTimeout(timeout); resolve(); };
          // Solo suscriptor QoS 0: cerrar transporte, luego drenar las escrituras aceptadas.
          try { client.end(true, {}, done); } catch { done(); }
        });
      }
      await tail;
      state.conectado = false;
      state.suscrito = false;
      if (config.enabled) state.estado = 'detenido';
    })();
    return stopPromise;
  }

  return {
    start,
    stop,
    waitForIdle: () => tail,
    status: () => ({
      habilitado: config.enabled,
      ...state,
      pendientes: pending,
      base_configurada: isDatabaseConfigured(),
      umbral_antiguedad_segundos: config.staleAfterSeconds,
    }),
  };
}
