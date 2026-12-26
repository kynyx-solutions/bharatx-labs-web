// Local PostgreSQL for development: `npm run db:local`. Keeps running until Ctrl+C. Data stays in .data/ (not in git).
// The live site uses its own PostgreSQL server instead.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import EmbeddedPostgres from 'embedded-postgres';

// npm may skip the package's own install step, which only links its library files. Run it here so that does not matter.
const platform = `node_modules/@embedded-postgres/${process.platform === 'win32' ? 'windows' : process.platform}-${process.arch}`;
execFileSync(process.execPath, ['scripts/hydrate-symlinks.js'], { cwd: platform });

const databaseDir = '.data/postgres';
const db = new EmbeddedPostgres({
  databaseDir, user: 'bharatx', password: 'bharatx', port: 54871, persistent: true,
  initdbFlags: ['--encoding=UTF8', '--locale=C'],
  postgresFlags: ['-c', 'listen_addresses=127.0.0.1'],
  onLog: () => {},
  onError: (e) => e && console.error(String(e).trim()),
});

const fresh = !fs.existsSync(`${databaseDir}/PG_VERSION`);
if (fresh) await db.initialise();
await db.start();
if (fresh) {
  await db.createDatabase('bharatx');
  await db.createDatabase('bharatx_test');
}
console.log('PostgreSQL is running on 127.0.0.1:54871 (databases: bharatx, bharatx_test).');
setInterval(() => {}, 1 << 30);
