// In-memory OTP store for local development ONLY.
// TODO: store hashed OTPs in Redis/Postgres with expiry, and send via MSG91 (SMS) / SMTP (email).
type Entry = { code: string; expires: number; attempts: number };
const g = globalThis as unknown as { __otp?: Map<string, Entry> };
const store = (g.__otp ??= new Map<string, Entry>());

export const otpKey = (type: string, value: string) => `${type}:${value.trim().toLowerCase()}`;

export function issueOtp(key: string) {
  // OTP_TEST_CODE lets you test locally without SMS. Never set it in production.
  const code = process.env.OTP_TEST_CODE || (process.env.NODE_ENV === 'production' ? String(Math.floor(100000 + Math.random() * 900000)) : '123456');
  store.set(key, { code, expires: Date.now() + 10 * 60 * 1000, attempts: 0 });
  return code;
}

export function checkOtp(key: string, code: string) {
  const e = store.get(key);
  if (!e || e.expires < Date.now()) return 'expired' as const;
  if (e.attempts >= 5) return 'locked' as const;
  e.attempts += 1;
  if (e.code !== code) return 'wrong' as const;
  store.delete(key);
  return 'ok' as const;
}

export function maskTarget(type: string, value: string) {
  const v = value.trim();
  if (type === 'email') return v.replace(/^(.).*(@.*)$/, '$1•••••$2');
  if (type === 'mobile') return `+91 ••••••${v.replace(/\D/g, '').slice(-4)}`;
  return 'your registered mobile number';
}
