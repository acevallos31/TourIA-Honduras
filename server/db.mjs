let poolPromise;
export const databaseConfigured = () => Boolean(process.env.PGHOST);

async function pool() {
  if (!databaseConfigured()) return null;
  if (!poolPromise) {
    poolPromise = import('pg').then(({ default: pg }) => new pg.Pool({
      host: process.env.PGHOST,
      port: Number(process.env.PGPORT || 5432),
      user: process.env.PGUSER,
      password: process.env.PGPASSWORD,
      database: process.env.PGDATABASE,
      max: 5,
      connectionTimeoutMillis: 5000,
      idleTimeoutMillis: 30000,
    }));
  }
  return poolPromise;
}
export async function dbHealth() {
  const connection = await pool();
  if (!connection) return { configured: false, connected: false };
  const result = await connection.query('SELECT count(*)::int AS total FROM destinos');
  return { configured: true, connected: true, destinations: result.rows[0].total };
}
export async function loadDestinations(fallback) {
  const connection = await pool();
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
