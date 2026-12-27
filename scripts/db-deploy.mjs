// Runs before the build on Vercel. Only the live site changes the database: previews use the same one, and their code may never go live.
import { migrate } from './db-migrate.mjs';

if (process.env.VERCEL_ENV === 'production') {
  const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL; // the lock needs one lasting connection
  if (!url) throw new Error('DATABASE_URL is not set in the Vercel project.');
  await migrate(url);
  console.log('Database is up to date.');
}
