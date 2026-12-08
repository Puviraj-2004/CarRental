const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const databaseUrl = (process.env.DATABASE_URL || '').trim();
if (!databaseUrl) {
  console.error('DATABASE_URL is required to create a database backup.');
  process.exit(1);
}

const backupDir = path.resolve(process.env.BACKUP_DIR || path.join(process.cwd(), 'backups'));
fs.mkdirSync(backupDir, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const output = path.join(backupDir, `car-rental-${stamp}.dump`);
const pgDump = process.env.PG_DUMP_BIN || 'pg_dump';
const result = spawnSync(pgDump, ['--format=custom', '--no-owner', '--no-privileges', '--file', output, databaseUrl], { stdio: 'inherit', shell: false });

if (result.error || result.status !== 0) {
  try { fs.rmSync(output, { force: true }); } catch { /* best effort cleanup */ }
  console.error(`Database backup failed${result.error ? `: ${result.error.message}` : '.'}`);
  process.exit(result.status || 1);
}

const size = fs.statSync(output).size;
if (size === 0) {
  fs.rmSync(output, { force: true });
  console.error('Database backup failed: pg_dump produced an empty file.');
  process.exit(1);
}
console.log(`Database backup created: ${output} (${size} bytes)`);
