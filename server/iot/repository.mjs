import { queryDatabase } from '../db.mjs';

const measurementColumns = `id::text AS id, dispositivo_id AS dispositivo, evento,
  visitantes, capacidad, entradas, salidas, ocupacion::float AS ocupacion,
  simulado, recibido_en`;

export function createIotRepository({ query = queryDatabase } = {}) {
  return {
    async saveMeasurement(data, receivedAt) {
      const result = await query(`
        INSERT INTO iot_mediciones (dispositivo_id, destino_id, evento, visitantes,
          capacidad, entradas, salidas, ocupacion, simulado, recibido_en)
        SELECT id, destino_id, $3, $4, $5, $6, $7, $8, $9, $10
        FROM iot_dispositivos
        WHERE id = $1 AND destino_id = $2 AND activo = true AND simulado = true
        RETURNING id::text AS id
      `, [data.dispositivo, data.destino_id, data.evento, data.visitantes, data.capacidad,
        data.entradas, data.salidas, data.ocupacion, data.simulado, receivedAt]);
      if (result.rowCount !== 1) throw new Error('Dispositivo IoT no disponible.');
      return result.rows[0];
    },

    async getLatest(destinationId) {
      const result = await query(`
        SELECT d.id AS destino_id, d.nombre AS destino_nombre, m.*
        FROM destinos d
        LEFT JOIN LATERAL (
          SELECT ${measurementColumns} FROM iot_mediciones
          WHERE destino_id = d.id
          ORDER BY recibido_en DESC, iot_mediciones.id DESC LIMIT 1
        ) m ON true
        WHERE d.id = $1
      `, [destinationId]);
      const row = result.rows[0];
      if (!row) return null;
      const { destino_id, destino_nombre, ...measurement } = row;
      return {
        destino: { id: destino_id, nombre: destino_nombre },
        medicion: measurement.id === null ? null : measurement,
      };
    },

    async getHistory(destinationId, limit) {
      const destination = await query('SELECT id, nombre FROM destinos WHERE id = $1', [destinationId]);
      if (!destination.rows.length) return null;
      const result = await query(`
        SELECT ${measurementColumns} FROM iot_mediciones
        WHERE destino_id = $1 ORDER BY recibido_en DESC, iot_mediciones.id DESC LIMIT $2
      `, [destinationId, limit]);
      return { destino: destination.rows[0], data: result.rows };
    },
  };
}
