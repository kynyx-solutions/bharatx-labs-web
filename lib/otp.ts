import { createHmac, randomInt } from 'node:crypto';
import { db, one } from './db';
import { certSecret } from './session';

/* One-time codes for /my-certificate. Only a keyed hash is stored. */
const hash = (key: string, code: string) => createHmac('sha256', certSecret()).update(`${key}|${code}`).digest('hex');

export const otpKey = (name: string, type: string, value: string) => [type, value, name].map((v) => v.trim().toLowerCase()).join(':');

export async function issueOtp(key: string) {
  // OTP_TEST_CODE lets you test locally without email. Never set it in production.
  const code = process.env.OTP_TEST_CODE || (process.env.NODE_ENV === 'production' ? String(randomInt(100000, 1000000)) : '123456');
  await db.query('delete from otp_codes where expires_at < now()');
  await db.query(
    `insert into otp_codes (key, code_hash, expires_at) values ($1, $2, now() + interval '10 minutes')
     on conflict (key) do update set code_hash = excluded.code_hash, expires_at = excluded.expires_at, attempts = 0`, [key, hash(key, code)]);
  return code;
}

export async function checkOtp(key: string, code: string) {
  const row = await one<{ code_hash: string; attempts: number }>('update otp_codes set attempts = attempts + 1 where key = $1 and expires_at > now() returning code_hash, attempts', [key]);
  if (!row) return 'expired' as const;
  if (row.attempts > 5) return 'locked' as const;
  if (row.code_hash !== hash(key, code)) return 'wrong' as const;
  const used = await db.query('delete from otp_codes where key = $1 and code_hash = $2', [key, row.code_hash]);
  return used.rowCount ? ('ok' as const) : ('expired' as const);
}
