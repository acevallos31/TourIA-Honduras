import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { planMigrations, applyMigrations } from '../server/migrate.mjs';

function connection(previous = [], failSql = false) {
  const queries = [];
  let releases = 0;
  return { queries, get releases() { return releases; },
    client: {
      query: async (sql, values) => {
        queries.push({ sql, values });
        if (sql.startsWith('SELECT version, sha256')) return { rows: previous };
        if (sql === 'SQL_SIMULADO' && failSql) throw new Error('Fallo simulado.');
        return { rows: [] };
      },
      release: () => { releases++; },
    },
  };
}
const migration = { name: '001_iot.sql', sha256: 'a'.repeat(64), sql: 'SQL_SIMULADO' };

test('Migración prepara plan real con checksum sin abrir PostgreSQL', async () => {
  const plan = await planMigrations();
  assert.deepEqual(plan.map(m => m.name), ['001_iot.sql', '002_contacto.sql']);
  for (const migration of plan) assert.match(migration.sha256, /^[a-f0-9]{64}$/);
  const command = spawnSync(process.execPath, ['server/migrate.mjs', '--plan'], {
    encoding: 'utf8', env: { ...process.env, PGHOST: '127.0.0.1', PGPORT: '1' },
  });
  assert.equal(command.status, 0, command.stderr);
  const result = JSON.parse(command.stdout);
  assert.equal(result.modo, 'plan_sin_conexion');
  assert.equal(result.migraciones[0].sha256, plan[0].sha256);
});

test('Migración CLI predeterminada es plan y argumentos desconocidos no aplican', () => {
  const plan = spawnSync(process.execPath, ['server/migrate.mjs'], { encoding: 'utf8' });
  assert.equal(plan.status, 0, plan.stderr);
  assert.equal(JSON.parse(plan.stdout).modo, 'plan_sin_conexion');
  const invalid = spawnSync(process.execPath, ['server/migrate.mjs', '--force'], { encoding: 'utf8' });
  assert.equal(invalid.status, 1);
  assert.match(invalid.stderr, /Uso:/);
});

test('Migración registra versión y commit en una transacción con bloqueo, usando doble', async () => {
  const db = connection();
  assert.deepEqual(await applyMigrations({ migrations: [migration], getConnection: async () => db.client }), ['001_iot.sql']);
  assert.equal(db.queries[0].sql, 'BEGIN');
  assert(db.queries.some(q => q.sql.includes('pg_advisory_xact_lock')));
  assert(db.queries.some(q => q.sql === 'SQL_SIMULADO'));
  assert.deepEqual(db.queries.find(q => q.sql.startsWith('INSERT INTO schema_migrations')).values,
    [migration.name, migration.sha256]);
  assert.equal(db.queries.at(-1).sql, 'COMMIT');
  assert.equal(db.releases, 1);
});

test('Migración ya aplicada con checksum igual se omite', async () => {
  const db = connection([{ version: migration.name, sha256: migration.sha256 }]);
  assert.deepEqual(await applyMigrations({ migrations: [migration], getConnection: async () => db.client }), []);
  assert(!db.queries.some(q => q.sql === 'SQL_SIMULADO'));
  assert.equal(db.releases, 1);
});

test('Migración rechaza cambio de checksum y hace rollback, usando doble', async () => {
  const db = connection([{ version: migration.name, sha256: 'b'.repeat(64) }]);
  await assert.rejects(applyMigrations({ migrations: [migration], getConnection: async () => db.client }), /Checksum/);
  assert.equal(db.queries.at(-1).sql, 'ROLLBACK');
  assert(!db.queries.some(q => q.sql === 'SQL_SIMULADO'));
  assert.equal(db.releases, 1);
});

test('Migración fallida no registra éxito y libera la conexión, usando doble', async () => {
  const db = connection([], true);
  await assert.rejects(applyMigrations({ migrations: [migration], getConnection: async () => db.client }), /Fallo simulado/);
  assert.equal(db.queries.at(-1).sql, 'ROLLBACK');
  assert(!db.queries.some(q => q.sql.startsWith('INSERT INTO schema_migrations')));
  assert.equal(db.releases, 1);
});

test('Migración propaga conexión no disponible sin ejecutar consultas', async () => {
  await assert.rejects(applyMigrations({ migrations: [migration], getConnection: async () => {
    throw new Error('Conexión simulada no disponible.');
  } }), /Conexión simulada/);
});

test('Migraciones normalizan EOL y rechazan versiones duplicadas', async t => {
  const root = await mkdtemp(path.join(tmpdir(), 'touria-006a-migrations-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await writeFile(path.join(root, '001_demo.sql'), 'SELECT 1;\n');
  const first = await planMigrations(root);
  await writeFile(path.join(root, '001_demo.sql'), 'SELECT 1;\r\n');
  assert.equal((await planMigrations(root))[0].sha256, first[0].sha256);
  await writeFile(path.join(root, '001_otro.sql'), 'SELECT 2;\n');
  await assert.rejects(planMigrations(root), /duplicada/);
});
