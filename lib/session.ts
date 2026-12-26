import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Small signed cookie that remembers which certificates a learner unlocked with OTP,
 * so /api/certificates/pdf only serves PDFs to that learner.
 */
export const CERT_COOKIE = 'bxl_cert_session';
const TTL_SECONDS = 30 * 60; // 30 minutes

export function certSecret() {
  const s = process.env.CERT_SESSION_SECRET;
  if (!s && process.env.NODE_ENV === 'production') throw new Error('CERT_SESSION_SECRET is not set');
  return s || 'dev-only-secret-change-me';
}

const sign = (payload: string) => createHmac('sha256', certSecret()).update(payload).digest('base64url');

export function createCertSession(certIds: string[]) {
  const payload = Buffer.from(JSON.stringify({ ids: certIds, exp: Math.floor(Date.now() / 1000) + TTL_SECONDS })).toString('base64url');
  return { value: `${payload}.${sign(payload)}`, maxAge: TTL_SECONDS };
}

export function readCertSession(value: string | undefined): string[] {
  if (!value) return [];
  const [payload, sig] = value.split('.');
  if (!payload || !sig) return [];
  const expected = sign(payload);
  if (sig.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return [];
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString()) as { ids: string[]; exp: number };
    return data.exp > Date.now() / 1000 ? data.ids : [];
  } catch {
    return [];
  }
}
