import { Pool, types, type PoolClient, type QueryResultRow } from 'pg';

types.setTypeParser(1082, (v) => v); // date → 'YYYY-MM-DD', so no timezone can shift it
types.setTypeParser(1700, Number); // numeric (fees)
types.setTypeParser(20, Number); // bigint (counts)

const g = globalThis as unknown as { __pool?: Pool };

function pool() {
  if (!g.__pool) {
    if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set');
    g.__pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 10, connectionTimeoutMillis: 8000 });
    g.__pool.on('error', (e) => console.error('[db]', e.message));
  }
  return g.__pool;
}

/** Runs queries, either on the pool or inside a transaction. */
export type Db = { query<T extends QueryResultRow>(text: string, values?: unknown[]): Promise<{ rows: T[]; rowCount: number | null }> };

export const db: Db = { query: (text, values) => pool().query(text, values) };

export async function rows<T extends QueryResultRow>(text: string, values?: unknown[], on: Db = db) {
  return (await on.query<T>(text, values)).rows;
}

export async function one<T extends QueryResultRow>(text: string, values?: unknown[], on: Db = db): Promise<T | null> {
  return (await on.query<T>(text, values)).rows[0] ?? null;
}

export async function transaction<T>(work: (tx: Db) => Promise<T>): Promise<T> {
  const client: PoolClient = await pool().connect();
  try {
    await client.query('begin');
    const result = await work(client as unknown as Db);
    await client.query('commit');
    return result;
  } catch (e) {
    await client.query('rollback').catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}

export const isUniqueViolation = (e: unknown, constraint?: string) => {
  const err = e as { code?: string; constraint?: string } | null;
  return err?.code === '23505' && (!constraint || err.constraint === constraint);
};
