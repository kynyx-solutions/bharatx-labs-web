// Loads .env.local (then .env) for the command-line scripts. Values already in the environment win.
import fs from 'node:fs';

for (const file of ['.env.local', '.env']) {
  if (fs.existsSync(file)) process.loadEnvFile(file);
}

export function databaseUrl() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error('DATABASE_URL is not set. Copy .env.example to .env.local first.');
    process.exit(1);
  }
  return url;
}

export const isLocal = (url) => ['localhost', '127.0.0.1'].includes(new URL(url).hostname);
