import { cache } from 'react';
import { db, one, rows, transaction, type Db } from '@/lib/db';
import { changedParts, clean, ContentError, forVisitors, merge, missing, notReady, startValues, type Sections, type SectionValues } from '@/lib/content/fields';
import { isPage, pages, type PageId } from '@/lib/content/pages';
import { site } from '@/lib/site';
import { audit, type Admin } from './audit';
import { publicCourses } from './courses';
import { sweepPhotos } from './files';
import { previewing } from './live';
import { isUuid, UserError } from './util';

export type Content<P extends PageId> = SectionValues<(typeof pages)[P]['sections']>;
type Any = SectionValues<Sections>;
type Row = { page: string; draft: unknown; live: unknown; published_at: Date | null; updated_at: Date };
const KEEP = 30;
const sectionsOf = (page: PageId): Sections => pages[page].sections;

/* Public pages */

const saved = cache(async (draft: boolean) => new Map((await rows<{ page: string; content: unknown }>(`select page, ${draft ? 'coalesce(draft, live)' : 'live'} content from page_content`)).map((r) => [r.page, r.content])));

const words = cache(async (draft: boolean) => {
  const g = merge(pages.general.sections, (await saved(draft)).get('general'));
  const modules = merge(pages.academy.sections, (await saved(draft)).get('academy')).curriculum.items;
  const mail = (own: string) => own || g.contact.email;
  const write = (own: string) => (mail(own) ? { plain: mail(own), marked: `[${mail(own)}](mailto:${mail(own)})` } : { plain: 'us through our contact page', marked: 'us through our [contact page](/contact)' });
  return {
    programs: { plain: String((await publicCourses()).length) }, seats: { plain: String(g.classes.seats) }, time: { plain: g.classes.time }, venue: { plain: site.venue }, partner: { plain: site.partnerLine.replace('Official', 'official') },
    modules: { plain: String(modules.length) }, hours: { plain: String(modules.reduce((sum, m) => sum + m.hours, 0)) },
    email: write(''), support: write(g.contact.support), verify: write(g.contact.verify), careers: write(g.contact.careers), media: write(g.contact.media),
  };
});

export async function readContent<P extends PageId>(page: P, draft = false): Promise<Content<P>> {
  const sections = pages[page].sections as (typeof pages)[P]['sections'];
  return forVisitors(sections as Sections, merge(sections as Sections, (await saved(draft)).get(page)), await words(draft)) as Content<P>;
}
/** What a public page shows: the published texts, or the draft in the admin's preview. */
export const content = <P extends PageId>(page: P) => readContent(page, previewing());

/** The address to write to for this purpose, as a link; without one, the contact page. Reads well after “write to”. */
export const writeTo = async (about: 'support' | 'verify' | 'email') => (await words(previewing()))[about].marked;

/* Admin */

const getRow = (page: PageId, on: Db = db) => one<Row>('select * from page_content where page = $1', [page], on);
const pageId = (id: string): PageId => { if (!isPage(id)) throw new UserError('This page does not exist.'); return id; };
const stamp = (row: Row | null) => row?.updated_at.toISOString() ?? '';

export async function listPages() {
  const all = new Map((await rows<Row>('select * from page_content')).map((r) => [r.page, r]));
  return (Object.keys(pages) as PageId[]).map((id) => {
    const row = all.get(id);
    return { id, name: pages[id].name, path: pages[id].path, draft: Boolean(row?.draft), published: row?.published_at ?? null, missing: missing(sectionsOf(id), merge(sectionsOf(id), row?.draft ?? row?.live)) };
  });
}

export async function editPage(id: PageId) {
  const row = await getRow(id);
  const versions = await rows<{ id: number; admin_email: string; created_at: Date }>('select id, admin_email, created_at from page_versions where page = $1 order by id desc', [id]);
  return { values: merge(sectionsOf(id), row?.draft ?? row?.live) as Any, base: stamp(row), draft: Boolean(row?.draft), published: row?.published_at ?? null, versions };
}

function cleaned(page: PageId, json: string): Any {
  if (json.length > 400_000) throw new UserError('This page has too much text to save.');
  let raw: unknown;
  try { raw = JSON.parse(json); } catch { throw new UserError('The page could not be read. Reload it and try again.'); }
  try { return clean(sectionsOf(page), raw); } catch (e) { throw e instanceof ContentError ? new UserError(e.message) : e; }
}

async function checkPhotos(values: Any, tx: Db) {
  const ids = Array.from(new Set(Array.from(JSON.stringify(values).matchAll(/"src":"\/media\/([0-9a-f-]{36})"/g), (m) => m[1]))).filter(isUuid);
  const found = await rows<{ id: string }>('select id from files where public and id = any($1::uuid[]) for share', [ids], tx);
  if (found.length < ids.length) throw new UserError('One of the photos is no longer there. Add it again.');
}

/**
 * Saves the admin's copy. The website gets it with the next Publish (publish.ts).
 * `base`: when the page was last changed according to the form, so that a second open window cannot undo newer work.
 */
export async function savePage(admin: Admin, id: string, json: string, base: string) {
  const page = pageId(id);
  const values = cleaned(page, json);
  return transaction(async (tx) => {
    await tx.query('select pg_advisory_xact_lock(726002, hashtext($1))', [page]);
    const row = await getRow(page, tx);
    if (stamp(row) !== base) throw new UserError('This page was changed in another window. Copy what you typed, then reload the page.');
    await checkPhotos(values, tx);
    const parts = changedParts(sectionsOf(page), merge(sectionsOf(page), row?.draft ?? row?.live) as Any, values);
    const next = await one<Row>('insert into page_content (page, draft) values ($1, $2) on conflict (page) do update set draft = excluded.draft, updated_at = clock_timestamp() returning *', [page, waits(page, row?.live, values) ? JSON.stringify(values) : null], tx);
    if (parts.length) await audit(admin, 'edit', 'page', page, `${pages[page].name}: ${parts.join(', ')}`.slice(0, 300), null, tx);
    await sweepPhotos(tx);
    return stamp(next);
  });
}
/** Differs from what is on the website. */
const waits = (page: PageId, live: unknown, values: Any) => changedParts(sectionsOf(page), merge(sectionsOf(page), live) as Any, values).length > 0;

/** Pages with saved changes that are not on the website yet. `problem`: what stops them from being published. */
export async function waitingPages(on: Db = db) {
  return (await rows<Row>('select * from page_content where draft is not null order by page', [], on)).filter((r) => isPage(r.page)).map((r) => {
    const id = r.page as PageId;
    const values = merge(sectionsOf(id), r.draft) as Any;
    return { id, name: pages[id].name, parts: changedParts(sectionsOf(id), merge(sectionsOf(id), r.live) as Any, values), problem: notReady(sectionsOf(id), values) };
  }).filter((p) => p.parts.length);
}

/** Part of Publish: every waiting page goes live and is kept as a version. The starting text is always available, so it is not kept. */
export async function publishPages(admin: Admin, tx: Db) {
  for (const { id } of await waitingPages(tx)) {
    await tx.query('insert into page_versions (page, content, admin_email) select page, draft, $2 from page_content where page = $1 and draft is not null', [id, admin.email]);
    await tx.query('delete from page_versions where page = $1 and id not in (select id from page_versions where page = $1 order by id desc limit $2)', [id, KEEP]);
    await tx.query('update page_content set live = draft, draft = null, published_at = now() where page = $1 and draft is not null', [id]);
  }
}

/** Puts an earlier version, or the starting text, in the draft. Visitors see it only after publishing. */
export async function restorePage(admin: Admin, id: string, version: number | 'start') {
  const page = pageId(id);
  await transaction(async (tx) => {
    const old = version === 'start' ? { content: startValues(sectionsOf(page)) as unknown, created_at: null } : await one<{ content: unknown; created_at: Date }>('select content, created_at from page_versions where page = $1 and id = $2', [page, version], tx);
    if (!old) throw new UserError('This version is no longer kept.');
    const values = merge(sectionsOf(page), old.content) as Any;
    const draft = waits(page, (await getRow(page, tx))?.live, values) ? JSON.stringify(values) : null;
    await tx.query('insert into page_content (page, draft) values ($1, $2) on conflict (page) do update set draft = excluded.draft, updated_at = clock_timestamp()', [page, draft]);
    await audit(admin, 'restore', 'page', page, `Earlier version of ${pages[page].name} put in the draft`, null, tx);
  });
}

export async function discardDraft(admin: Admin, id: string) {
  const page = pageId(id);
  await transaction(async (tx) => {
    const { rowCount } = await tx.query('update page_content set draft = null, updated_at = clock_timestamp() where page = $1 and draft is not null', [page]);
    if (rowCount) await audit(admin, 'delete draft', 'page', page, `Draft of ${pages[page].name} deleted`, null, tx);
  });
}
