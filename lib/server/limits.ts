import { db, one } from '@/lib/db';

/** Counts one attempt for `key`. Returns false when there were already `max` attempts in the current window. */
export async function allow(key: string, max: number, minutes: number) {
  if (Math.random() < 0.01) await db.query('delete from rate_limits where resets_at < now()');
  const row = await one<{ hits: number }>(
    `insert into rate_limits as r (key, hits, resets_at) values ($1, 1, now() + $2 * interval '1 minute')
     on conflict (key) do update set
       hits = case when r.resets_at < now() then 1 else r.hits + 1 end,
       resets_at = case when r.resets_at < now() then excluded.resets_at else r.resets_at end
     returning hits`,
    [key, minutes],
  );
  return row!.hits <= max;
}

export const clearLimit = (key: string) => db.query('delete from rate_limits where key = $1', [key]);

/**
 * Visitor address. The last entry of X-Forwarded-For is the one added by our own proxy; earlier ones can be faked.
 * Many learners can share one address (a campus or the NSIC lab), so limits by address must stay generous.
 */
export function clientIp(h: { get(name: string): string | null }) {
  return h.get('x-real-ip')?.trim() || h.get('x-forwarded-for')?.split(',').pop()?.trim() || 'unknown';
}
