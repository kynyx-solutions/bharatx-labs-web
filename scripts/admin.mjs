// Creates the admin login, or resets its password: `npm run admin -- you@example.com`
// Asks for the password, so that it never ends up in the shell history.
import readline from 'node:readline';
import pg from 'pg';
import { hashPassword, MIN_PASSWORD } from '../lib/server/passwords.mjs';
import { databaseUrl } from './env.mjs';

const email = process.argv[2]?.trim().toLowerCase();
if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
  console.error('Usage: npm run admin -- you@example.com');
  process.exit(1);
}

function ask(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
    rl.question(question, (answer) => { rl.close(); if (process.stdin.isTTY) process.stdout.write('\n'); resolve(answer); });
    if (process.stdin.isTTY) rl._writeToOutput = () => {}; // do not show the password
  });
}

const db = new pg.Client({ connectionString: databaseUrl() });
await db.connect();
try {
  const { rows } = await db.query('select id, email from admins');
  const existing = rows.find((r) => r.email.toLowerCase() === email);
  if (!existing && rows.length) throw new Error('An admin login already exists with another email. This version has one admin.');
  process.stdout.write(existing ? 'New password: ' : 'Choose a password: ');
  const password = await ask('');
  if (password.length < MIN_PASSWORD) throw new Error(`Use at least ${MIN_PASSWORD} characters.`);
  const hash = await hashPassword(password);
  if (existing) {
    await db.query('update admins set password_hash = $2 where id = $1', [existing.id, hash]);
    await db.query('delete from admin_sessions where admin_id = $1', [existing.id]);
    console.log('Password changed. Sign in at /admin.');
  } else {
    await db.query('insert into admins (email, password_hash) values ($1, $2)', [email, hash]);
    console.log('Admin created. Sign in at /admin.');
  }
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  await db.end();
}
