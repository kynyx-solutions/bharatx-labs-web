import { cache } from 'react';
import { one, rows, transaction, db, type Db } from '@/lib/db';
import { sitePages } from '@/lib/data/pages';
import { formatDate } from '@/lib/format';
import { audit, type Admin } from './audit';
import { publishPages, waitingPages } from './content';
import { sweepPhotos } from './files';
import { copyToLive, DIFFERENT, type Table } from './live';
import { UserError } from './util';

/** `kind` and `id` are those of the row. `id` is '' for the order of the courses. */
export type Change = { kind: Table | 'page'; id: string; group: string; name: string; what: 'New' | 'Changed' | 'Comes off'; parts: string[]; href: string; problem?: string };
type Row = { kind: Table; id: string; before: Record<string, unknown> | null; after: Record<string, unknown> | null };

const parts: Record<string, string> = { cat: 'category', slug: 'web address', blurb: 'short description', details: 'course details', photo_id: 'photo', cover_id: 'photo', image_id: 'share photo', cover_alt: 'photo description', body: 'article', excerpt: 'summary', publish_at: 'date', centre_id: 'centre', course_id: 'course', seo_title: 'Google title', seo_description: 'Google description' };
const lists: Partial<Record<Table, [string, string]>> = { courses: ['Course', '/admin/courses'], batches: ['Batch', '/admin/batches'], posts: ['Blog post', '/admin/blog'] };
const hidden = ['updated_at', 'was_public', 'position', 'published_at', 'created_at', 'id', 'key'];

async function find(on: Db): Promise<Change[]> {
  const [changed, titles, pages] = [await rows<Row>(DIFFERENT, [], on), new Map((await rows<{ id: string; title: string }>('select id, title from courses', [], on)).map((c) => [c.id, c.title])), await waitingPages(on)];
  const out: Change[] = pages.map((p) => ({ kind: 'page', id: p.id, group: 'Page', name: p.name, what: 'Changed', parts: p.parts, href: `/admin/content/${p.id}`, problem: p.problem }));
  let moved = false;
  for (const { kind, id, before, after } of changed) {
    if (kind === 'old_slugs') continue; // goes along with the course or post that got a new address
    const differs = before && after ? Object.keys(after).filter((k) => JSON.stringify(before[k] ?? null) !== JSON.stringify(after[k] ?? null)) : [];
    if (kind === 'courses' && differs.includes('position')) moved = true;
    const shown = differs.filter((k) => !hidden.includes(k)).map((k) => parts[k] ?? k.replace(/_/g, ' '));
    if (before && after && !shown.length) continue;
    const row = (after ?? before)!;
    const base = { kind, id, what: !before ? 'New' as const : !after ? 'Comes off' as const : 'Changed' as const, parts: shown };
    if (kind === 'seo_pages') out.push({ ...base, what: 'Changed', group: 'Google texts', name: sitePages.find((p) => p.path === id)?.name ?? id, href: `/admin/seo/edit?path=${encodeURIComponent(id)}` });
    else if (kind === 'settings') out.push({ ...base, what: 'Changed', parts: [], group: 'Google', name: id === 'google_analytics' ? 'Analytics ID' : 'Search Console code', href: '/admin/seo' });
    else {
      const [group, list] = lists[kind]!;
      const name = kind === 'batches' ? `${titles.get(String(row.course_id)) ?? 'Batch'}, ${formatDate(String(row.start_date))}` : String(row.title);
      out.push({ ...base, group, name, href: after ? `${list}/${id}` : list });
    }
  }
  if (moved) out.push({ kind: 'courses', id: '', group: 'Courses', name: 'Order of the courses', what: 'Changed', parts: [], href: '/admin/courses/order' });
  return out;
}

/** What is saved but not on the website yet. */
export const waiting = cache(() => find(db));
/** The same as ids, to mark rows in the admin's lists. */
export const waitingIds = async (kind: Change['kind']) => new Set((await waiting()).filter((c) => c.kind === kind).map((c) => c.id));
export const lastPublished = async () => (await one<{ created_at: Date }>(`select created_at from audit_log where entity = 'site' order by id desc limit 1`))?.created_at ?? null;

/** Puts every saved change on the website at once, or none of them. Returns how many. */
export async function publishSite(admin: Admin) {
  return transaction(async (tx) => {
    // Nobody saves in between, so what goes live is exactly what was checked.
    await tx.query('lock table page_content, courses, batches, posts, seo_pages, old_slugs, settings in share row exclusive mode');
    const list = await find(tx);
    const stuck = list.find((c) => c.problem);
    if (stuck) throw new UserError(`Nothing was published yet. ${stuck.name}: ${stuck.problem}`);
    await publishPages(admin, tx);
    await copyToLive(tx);
    if (list.length) await audit(admin, 'publish', 'site', '', `Published ${list.length} ${list.length === 1 ? 'change' : 'changes'}: ${list.map((c) => c.name).join('; ')}`.slice(0, 500), null, tx);
    await sweepPhotos(tx);
    return list.length;
  });
}
