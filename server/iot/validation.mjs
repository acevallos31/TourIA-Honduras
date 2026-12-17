import { TextDecoder } from 'node:util';
import { DEMO_DEVICE, MAX_COUNTER, MAX_MESSAGE_BYTES } from './config.mjs';

const fields = ['destino', 'dispositivo', 'evento', 'visitantes', 'capacidad',
  'entradas', 'salidas', 'ocupacion', 'simulado'];
const events = new Set(['inicio', 'entrada', 'salida', 'sincronizacion']);
const decoder = new TextDecoder('utf-8', { fatal: true });

export class InvalidIotMessage extends Error {
  constructor(code) {
    super('Mensaje IoT no válido.');
    this.name = 'InvalidIotMessage';
    this.code = code;
  }
}

export function occupancyPercentage(visitors, capacity) {
  // Redondeo decimal exacto a una décima, como el contrato del firmware.
  const divisor = BigInt(capacity);
  const tenths = (BigInt(visitors) * 1000n + divisor / 2n) / divisor;
  return Number(tenths) / 10;
}

export function validateIotMessage(payload) {
  if (!Buffer.isBuffer(payload) || !payload.length || payload.length > MAX_MESSAGE_BYTES) {
    throw new InvalidIotMessage('tamano');
  }
  let data;
  try { data = JSON.parse(decoder.decode(payload)); }
  catch { throw new InvalidIotMessage('json'); }
  if (!data || typeof data !== 'object' || Array.isArray(data) ||
      Object.keys(data).length !== fields.length ||
      fields.some(key => !Object.hasOwn(data, key))) {
    throw new InvalidIotMessage('estructura');
  }
  if (data.dispositivo !== DEMO_DEVICE.id || data.destino !== DEMO_DEVICE.destinoMensaje) {
    throw new InvalidIotMessage('dispositivo_destino');
  }
  if (!events.has(data.evento)) throw new InvalidIotMessage('evento');
  for (const key of ['visitantes', 'capacidad', 'entradas', 'salidas']) {
    if (!Number.isInteger(data[key]) || data[key] < 0 || data[key] > MAX_COUNTER) {
      throw new InvalidIotMessage('contadores');
    }
  }
  if (data.capacidad === 0) throw new InvalidIotMessage('capacidad');
  if (data.entradas - data.salidas !== data.visitantes) {
    throw new InvalidIotMessage('balance');
  }
  if (typeof data.ocupacion !== 'number' || !Number.isFinite(data.ocupacion) ||
      data.ocupacion < 0 ||
      data.ocupacion !== occupancyPercentage(data.visitantes, data.capacidad)) {
    throw new InvalidIotMessage('ocupacion');
  }
  if (data.simulado !== true) throw new InvalidIotMessage('simulacion');
  return {
    dispositivo: DEMO_DEVICE.id,
    destino_id: DEMO_DEVICE.destinoId,
    evento: data.evento,
    visitantes: data.visitantes,
    capacidad: data.capacidad,
    entradas: data.entradas,
    salidas: data.salidas,
    ocupacion: data.ocupacion,
    simulado: true,
  };
}
