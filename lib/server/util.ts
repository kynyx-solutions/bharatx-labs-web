/** An error whose message is safe and useful to show to the person using the form. */
export class UserError extends Error {}

export const text = (v: unknown, max = 200) => (typeof v === 'string' ? v : '').replace(/\u0000/g, '').trim().slice(0, max);

/** Indian numbers become 10 digits; others keep their country code. */
export function normalizePhone(v: unknown) {
  const d = text(v, 40).replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) return d.slice(2);
  if (d.length === 11 && d.startsWith('0')) return d.slice(1);
  return d;
}
export const isPhone = (d: string) => /^\d{10,15}$/.test(d);
export const isEmail = (v: string) => /^[^@\s,;<>"]+@[^@\s,;<>"]+\.[^@\s,;<>"]+$/.test(v);
export const isUuid = (v: unknown): v is string => typeof v === 'string' && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v);

export function isDate(v: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

/** The date in India, as YYYY-MM-DD. */
export const indianDate = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(d);
export const today = () => indianDate(new Date());

export function amount(v: unknown, label: string): number | null {
  const s = text(v, 20).replace(/[₹,\s]/g, '');
  if (!s) return null;
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(s)) throw new UserError(`${label} must be a number, for example 4999.`);
  return Number(s);
}

export function whole(v: unknown, label: string, min: number, max: number): number {
  const s = text(v, 10);
  const n = Number(s);
  if (!/^\d+$/.test(s) || n < min || n > max) throw new UserError(`${label} must be a whole number from ${min} to ${max}.`);
  return n;
}

export function dateOrNull(v: unknown, label: string): string | null {
  const s = text(v, 10);
  if (!s) return null;
  if (!isDate(s)) throw new UserError(`${label} is not a valid date.`);
  return s;
}

export function pick<T extends string>(v: unknown, allowed: readonly T[], label: string): T {
  if (!allowed.includes(v as T)) throw new UserError(`Choose a valid ${label}.`);
  return v as T;
}
