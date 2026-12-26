import { createHash, randomBytes } from 'node:crypto';
import { db, one, transaction } from '@/lib/db';
import { allow, clearLimit } from './limits';
import { hashPassword, MIN_PASSWORD, verifyPassword } from './passwords.mjs';
import { audit, type Admin } from './audit';
import { UserError } from './util';

/*
 * Admin login: email and password.
 * The browser holds a random token; only its hash is stored. Cookie handling is in admin-session.ts.
 */
export const SESSION_HOURS = 12;

const sha = (v: string) => createHash('sha256').update(v).digest('hex');
const WAIT = 'Too many wrong attempts. Wait 15 minutes and try again.';

async function createSession(adminId: string) {
  const token = randomBytes(32).toString('base64url');
  await db.query('delete from admin_sessions where expires_at < now()');
  await db.query(`insert into admin_sessions (token_hash, admin_id, expires_at) values ($1, $2, now() + $3 * interval '1 hour')`, [sha(token), adminId, SESSION_HOURS]);
  return token;
}

export function findSession(token: string | undefined) {
  if (!token) return Promise.resolve(null);
  return one<Admin>(
    'select a.id, a.email from admin_sessions s join admins a on a.id = s.admin_id where s.token_hash = $1 and s.expires_at > now()',
    [sha(token)],
  );
}

export const endSession = (token: string) => db.query('delete from admin_sessions where token_hash = $1', [sha(token)]);

let decoy: Promise<string> | null = null;

/** Returns the token of the new session. */
export async function login(email: string, password: string, ip: string) {
  const account = `login:${email.toLowerCase()}`;
  if (!(await allow(`login-ip:${ip}`, 30, 15)) || !(await allow(account, 10, 15))) throw new UserError(WAIT);
  const admin = await one<Admin & { password_hash: string }>('select id, email, password_hash from admins where lower(email) = lower($1)', [email]);
  // Do the same work for an unknown email, so the response time does not reveal which emails exist.
  const ok = await verifyPassword(password, admin?.password_hash ?? (await (decoy ??= hashPassword('decoy'))));
  if (!admin || !ok) throw new UserError('That email or password is not right.');
  await clearLimit(account);
  await audit(admin, 'login', 'admin', admin.id, 'Signed in');
  return createSession(admin.id);
}

async function requirePassword(admin: Admin, password: string) {
  if (!(await allow(`password:${admin.id}`, 10, 15))) throw new UserError(WAIT);
  const row = await one<{ password_hash: string }>('select password_hash from admins where id = $1', [admin.id]);
  if (!row || !(await verifyPassword(password, row.password_hash))) throw new UserError('Your current password is not right.');
  await clearLimit(`password:${admin.id}`);
}

/** Signs out every other device. */
export async function changePassword(admin: Admin, current: string, next: string, token: string) {
  if (next.length < MIN_PASSWORD) throw new UserError(`Use at least ${MIN_PASSWORD} characters for the new password.`);
  await requirePassword(admin, current);
  const hash = await hashPassword(next);
  await transaction(async (tx) => {
    await tx.query('update admins set password_hash = $2 where id = $1', [admin.id, hash]);
    await tx.query('delete from admin_sessions where admin_id = $1 and token_hash <> $2', [admin.id, sha(token)]);
    await audit(admin, 'password', 'admin', admin.id, 'Changed the password', null, tx);
  });
}
