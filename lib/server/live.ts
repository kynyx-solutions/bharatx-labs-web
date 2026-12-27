import { draftMode } from 'next/headers';
import type { Db } from '@/lib/db';

/**
 * The website and the admin work on two copies. The admin's is in the normal tables. The website's is in `live_items`,
 * which changes only when the admin presses Publish (publish.ts). So saving can never change the website.
 */
export type Table = 'courses' | 'batches' | 'posts' | 'seo_pages' | 'old_slugs' | 'settings';

/** The preview is switched on by app/admin/preview/website, only for the admin. */
export function previewing() {
  try { return draftMode().isEnabled; } catch { return false; } // no request: tests, builds
}

export const liveRows = (table: Table) => `(select r.* from live_items l cross join lateral jsonb_populate_record(null::${table}, l.data) r where l.kind = '${table}')`;
/** For queries of public pages, in place of the table's name: the published rows, or the admin's in the preview. */
export const shown = (table: Table) => (previewing() ? table : liveRows(table));

const TODAY = `(now() at time zone 'Asia/Kolkata')::date`;
/** The admin's rows that belong on the website. */
export const READY = `
  select 'courses' kind, id::text id, to_jsonb(t) data from courses t where status = 'published'
  union all select 'batches', id::text, to_jsonb(t) from batches t where status in ('open', 'full') and start_date >= ${TODAY}
  union all select 'posts', id::text, to_jsonb(t) from posts t where status = 'published'
  union all select 'seo_pages', path, to_jsonb(t) from seo_pages t where title <> '' or description <> '' or image_id is not null
  union all select 'old_slugs', kind || ':' || slug, to_jsonb(t) from old_slugs t
  union all select 'settings', key, to_jsonb(t) from settings t where key in ('google_verification', 'google_analytics') and value <> ''`;

/** Rows that differ between the two copies. Batches that have started are on neither, and bookkeeping does not count. */
export const DIFFERENT = `
  select coalesce(n.kind, l.kind) kind, coalesce(n.id, l.id) id, l.data before, n.data after
  from (${READY}) n full join (select * from live_items where not (kind = 'batches' and (data->>'start_date')::date < ${TODAY})
    and not (kind = 'seo_pages' and data->>'title' = '' and data->>'description' = '' and data->>'image_id' is null) and not (kind = 'settings' and data->>'value' = '')) l
    on l.kind = n.kind and l.id = n.id
  where (n.data - '{updated_at,was_public}'::text[]) is distinct from (l.data - '{updated_at,was_public}'::text[])`;

/** Puts the admin's rows on the website. */
export async function copyToLive(tx: Db) {
  await tx.query('delete from live_items');
  await tx.query(`insert into live_items (kind, id, data) ${READY}`);
}
