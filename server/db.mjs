let poolPromise;
export const databaseConfigured = () => Boolean(process.env.PGHOST);

export async function getPool() {
  if (!databaseConfigured()) return null;
  if (!poolPromise) {
    poolPromise = import('pg').then(({ default: pg }) => {
      const connection = new pg.Pool({
        host: process.env.PGHOST,
        port: Number(process.env.PGPORT || 5432),
        user: process.env.PGUSER,
        password: process.env.PGPASSWORD,
        database: process.env.PGDATABASE,
        max: 5,
        connectionTimeoutMillis: 5000,
        idleTimeoutMillis: 30000,
      });
      connection.on('error', () => console.warn('PostgreSQL: conexión inactiva no disponible.'));
      return connection;
    });
  }
  return poolPromise;
}
export async function dbHealth() {
  const connection = await getPool();
  if (!connection) return { configured: false, connected: false };
  const result = await connection.query('SELECT count(*)::int AS total FROM destinos');
  return { configured: true, connected: true, destinations: result.rows[0].total };
}
export async function loadDestinations(fallback) {
  const connection = await getPool();
  if (!connection) return fallback;
  const result = await connection.query(`
    SELECT id, nombre, departamento, categoria, emoji,
       lat::float AS lat, lon::float AS lon,
       costo_estimado_hnl AS costo, dias_estimados AS dias,
       color, descripcion, actividades, tiene_ra AS ar
    FROM destinos ORDER BY nombre ASC
  `);
  return result.rows;
}

export async function queryDatabase(text, values) {
  const connection = await getPool();
  if (!connection) throw new Error('Persistencia no configurada.');
  return connection.query({ text, values, query_timeout: 5000 });
}

export async function closeDatabase() {
  if (!poolPromise) return;
  const connection = await poolPromise;
  poolPromise = undefined;
  await connection.end();
}
