import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import db, { closeConnection } from '../src/config/database.js';

const migrationDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../migrations');

async function migrate() {
  await db.none(`CREATE TABLE IF NOT EXISTS schema_migrations (
    filename TEXT PRIMARY KEY,
    applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);

  const files = (await readdir(migrationDirectory))
    .filter((name) => /^\d+_.+\.sql$/.test(name))
    .sort();

  for (const filename of files) {
    const alreadyApplied = await db.oneOrNone(
      'SELECT filename FROM schema_migrations WHERE filename = $1',
      [filename]
    );
    if (alreadyApplied) continue;

    const sql = await readFile(path.join(migrationDirectory, filename), 'utf8');
    await db.tx(async (transaction) => {
      await transaction.none(sql);
      await transaction.none('INSERT INTO schema_migrations (filename) VALUES ($1)', [filename]);
    });
    console.log(`Applied migration ${filename}`);
  }
}

migrate()
  .catch((error) => {
    console.error(`Database migrations failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(closeConnection);
