import { db, type Db } from '@/lib/db';

export type Admin = { id: string; email: string };
type Values = Record<string, unknown>;

/** Fields that differ, as { field: [before, after] }. */
export function diff(before: Values, after: Values) {
  const out: Record<string, [unknown, unknown]> = {};
  for (const k of Object.keys(after)) {
    if (JSON.stringify(before[k] ?? null) !== JSON.stringify(after[k] ?? null)) out[k] = [before[k] ?? null, after[k] ?? null];
  }
  return out;
}

/**
 * Records who did what. Keep personal details out of `summary`: "Erase personal data" clears `changes` only.
 */
export function audit(admin: Admin, action: string, entity: string, entityId: string, summary: string, changes?: Values | null, on: Db = db) {
  return on.query('insert into audit_log (admin_id, admin_email, action, entity, entity_id, summary, changes) values ($1, $2, $3, $4, $5, $6, $7)', [
    admin.id, admin.email, action, entity, entityId, summary, changes && Object.keys(changes).length ? JSON.stringify(changes) : null,
  ]);
}
