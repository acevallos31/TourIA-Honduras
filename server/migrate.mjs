import { readdir, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { closeDatabase, getPool } from './db.mjs';

const directory = fileURLToPath(new URL('../db/migrations/', import.meta.url));

export async function planMigrations(migrationsDirectory = directory) {
  const names = (await readdir(migrationsDirectory)).filter(name => name.endsWith('.sql')).sort();
  const versions = new Set();
  const plan = [];
  for (const name of names) {
    if (!/^\d{3}_[a-z0-9_]+\.sql$/.test(name)) throw new Error('Nombre de migración inválido.');
    const version = name.split('_')[0];
    if (versions.has(version)) throw new Error('Versión de migración duplicada.');
    versions.add(version);
    const sql = (await readFile(path.join(migrationsDirectory, name), 'utf8')).replaceAll('\r\n', '\n');
    plan.push({ name, sha256: createHash('sha256').update(sql).digest('hex'), sql });
  }
  return plan;
}

async function databaseConnection() {
  const pool = await getPool();
  if (!pool) throw new Error('Persistencia no configurada.');
  return pool.connect();
}

export async function applyMigrations({ migrations, getConnection = databaseConnection } = {}) {
  const plan = migrations ?? await planMigrations();
  const client = await getConnection();
  try {
    await client.query('BEGIN');
    await client.query("SET LOCAL lock_timeout = '5s'");
    await client.query("SET LOCAL statement_timeout = '15s'");
    await client.query('SELECT pg_advisory_xact_lock(720006)');
    await client.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
      version VARCHAR(160) PRIMARY KEY,
      sha256 CHAR(64) NOT NULL,
      aplicado_en TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp()
    )`);
    const previous = await client.query('SELECT version, sha256 FROM schema_migrations');
    const applied = new Map(previous.rows.map(row => [row.version, row.sha256]));
    const changes = [];
    for (const migration of plan) {
      if (applied.has(migration.name)) {
        if (applied.get(migration.name) !== migration.sha256) {
          throw new Error('Checksum de migración aplicada diferente; revisión requerida.');
        }
        continue;
      }
      await client.query(migration.sql);
      await client.query('INSERT INTO schema_migrations (version, sha256) VALUES ($1, $2)',
        [migration.name, migration.sha256]);
      changes.push(migration.name);
    }
    await client.query('COMMIT');
    return changes;
  } catch (error) {
    try { await client.query('ROLLBACK'); } catch { /* Conservar el error original. */ }
    throw error;
  } finally { client.release(); }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length > 1 || (args.length && !['--plan', '--apply'].includes(args[0]))) {
    console.error('Uso: node server/migrate.mjs [--plan|--apply]');
    process.exitCode = 1;
  } else {
    try {
      const migrations = await planMigrations();
      if (args[0] !== '--apply') {
        console.log(JSON.stringify({ modo: 'plan_sin_conexion',
          migraciones: migrations.map(({ name, sha256 }) => ({ archivo: name, sha256 })) }, null, 2));
      } else {
        const changes = await applyMigrations({ migrations });
        console.log(JSON.stringify({ aplicadas: changes }));
      }
    } catch {
      console.error('No se pudo completar la migración. Revise configuración, permisos y versiones; no se muestran detalles internos.');
      process.exitCode = 1;
    } finally { await closeDatabase(); }
  }
}
