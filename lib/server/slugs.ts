import { one, type Db, db } from '@/lib/db';
import { slugify } from '@/lib/data/courses';
import { shown } from './live';
import { text, UserError } from './util';

type Kind = 'course' | 'post';
const tables = { course: 'courses', post: 'posts' } as const;
/** These have pages of their own. */
const reserved = ['professional-certificate'];

const base = (s: string) => slugify(s.replace(/[’']/g, '')).slice(0, 90).replace(/-$/, '');

/**
 * Web address for a course or post. It follows the title until it has been public. After that it changes only when the
 * admin types another one, and the old address then forwards to the new one (see `keepOldSlug`).
 */
export async function chooseSlug(kind: Kind, o: { id: string | null; title: string; typed: unknown; now: string | null; titleChanged: boolean; wasPublic: boolean }, tx: Db) {
  const taken = (slug: string) => one(`select 1 from ${tables[kind]} where slug = $1 and id is distinct from $2::uuid`, [slug, o.id], tx);
  const typed = text(o.typed, 200);
  if (typed && typed !== o.now) {
    const slug = base(typed);
    if (!slug) throw new UserError('The web address needs English letters or numbers.');
    if (reserved.includes(slug) || (await taken(slug))) throw new UserError(`The web address “${slug}” is already in use. Choose another one.`);
    return slug;
  }
  if (o.now && (o.wasPublic || !o.titleChanged)) return o.now;
  const start = base(o.title);
  if (!start) throw new UserError('The title has no English letters or numbers. Type a web address in English under “Google and web address”.');
  for (let i = 1; i < 50; i++) {
    const slug = i === 1 ? start : `${start}-${i}`;
    if (!reserved.includes(slug) && !(await taken(slug))) return slug;
  }
  throw new UserError('Too many titles are the same. Choose another one.');
}

/** After a change of address: the old one forwards from now on, and the new one is no longer someone's old one. */
export async function keepOldSlug(kind: Kind, id: string, before: string, after: string, tx: Db) {
  if (before === after) return;
  await tx.query('delete from old_slugs where kind = $1 and slug = $2', [kind, after]);
  await tx.query('insert into old_slugs (kind, slug, target_id) values ($1, $2, $3) on conflict (kind, slug) do update set target_id = excluded.target_id', [kind, before, id]);
}
export const forgetSlugs = (kind: Kind, id: string, tx: Db) => tx.query('delete from old_slugs where kind = $1 and target_id = $2', [kind, id]);

/** Current address of a course or post that used to be at `slug`. */
export const movedTo = (kind: Kind, slug: string, on: Db = db) =>
  one<{ slug: string }>(`select t.slug from ${shown('old_slugs')} o join ${shown(tables[kind])} t on t.id = o.target_id where o.kind = $1 and o.slug = $2 and t.status = 'published'${kind === 'post' ? ' and t.publish_at <= now()' : ''}`, [kind, slug], on);
