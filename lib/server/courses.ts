import { cache } from 'react';
import { one, rows, transaction, isUniqueViolation, type Db, db } from '@/lib/db';
import { categories, levels, type Course, type CourseDetails } from '@/lib/data/courses';
import type { CourseStatus } from '@/lib/labels';
import { audit, diff, type Admin } from './audit';
import { readSeo } from './seo';
import { shown } from './live';
import { chooseSlug, forgetSlugs, keepOldSlug } from './slugs';
import { deleteUnusedFiles, hasFile, savePublicPhoto } from './files';
import { amount, text, today, UserError, whole, pick, isUuid } from './util';

export type CourseRow = Course & { id: string; status: CourseStatus; published_at: Date | null; flagship: boolean; photo_id: string | null; seo_title: string; seo_description: string };

/** Public address of a course photo. See app/media. */
export const photoUrl = (id: string | null) => (id ? `/media/${id}` : null);

const FIELDS = `c.id, c.slug, c.title, c.cat, c.level, c.days, c.hours, c.blurb, c.fee, c.details, c.status, c.published_at, c.flagship, c.photo_id, c.key, c.seo_title, c.seo_description`;
/** Start date and fee of the next batch a visitor can still join. */
const next = () => `left join lateral (
  select b.start_date, b.fee from ${shown('batches')} b
  where b.course_id = c.id and b.status = 'open' and b.start_date >= $1
    and b.seats > (select count(*) from enrollments e where e.batch_id = b.id and e.status in ('confirmed', 'completed', 'not_passed'))
  order by b.start_date limit 1) n on true`;

/** Course for the public pages. */
const toPublic = (r: CourseRow & { next_start: string | null; next_fee: number | null }): Course => ({
  key: r.key, slug: r.slug, title: r.title, cat: r.cat, level: r.level, days: r.days, hours: r.hours, blurb: r.blurb,
  fee: r.next_fee ?? r.fee, nextStart: r.next_start, photo: photoUrl(r.photo_id), details: r.details ?? undefined,
});
const publicRows = cache(() =>
  rows<CourseRow & { next_start: string | null; next_fee: number | null }>(
    `select ${FIELDS}, n.start_date next_start, n.fee next_fee from ${shown('courses')} c ${next()} where c.status = 'published' order by c.position, c.created_at`, [today()],
  ));

/** Published courses without their long details, which keeps the page data small. The flagship program is not in this list. */
export const publicCourses = cache(async () => (await publicRows()).filter((c) => !c.flagship).map((c) => ({ ...toPublic(c), details: undefined })));
export const publicCourse = cache(async (slug: string) => {
  const row = (await publicRows()).find((c) => c.slug === slug && !c.flagship);
  return row ? { ...toPublic(row), seo_title: row.seo_title, seo_description: row.seo_description } : null;
});
export const flagshipCourse = cache(async () => {
  const row = (await publicRows()).find((c) => c.flagship);
  return row ? toPublic(row) : null;
});

/* Admin */

export const listCourses = () =>
  rows<CourseRow & { batches: number }>(`select ${FIELDS}, (select count(*) from batches b where b.course_id = c.id) batches from courses c order by c.flagship desc, c.position, c.created_at`);
export const getCourseRow = (id: string) => one<CourseRow>(`select ${FIELDS} from courses c where c.id = $1`, [id]);

/** What a visitor would miss on the course page. */
export function missing(c: CourseRow) {
  if (c.flagship) return c.fee === null ? ['fee'] : [];
  return [c.fee === null && 'fee', !c.details?.outcomes.length && 'what learners will do', !c.details?.plan.length && 'day-by-day plan'].filter((v): v is string => Boolean(v));
}

const lines = (v: unknown, max: number) => text(v, 6000).split('\n').map((l) => l.trim().slice(0, 300)).filter(Boolean).slice(0, max);

/** Rows from RowsEditor: pairs of a title and a longer text. */
function readRows(form: FormData, name: string, max: number) {
  try {
    const raw: unknown = JSON.parse(String(form.get(name) || '[]'));
    return (Array.isArray(raw) ? raw : []).slice(0, max).map((p) => ({ title: text(p?.title, 200), detail: text(p?.detail, 1000) })).filter((p) => p.title || p.detail);
  } catch {
    throw new UserError('The form could not be read. Reload the page and try again.');
  }
}

function readDetails(form: FormData): CourseDetails | null {
  const plan = readRows(form, 'plan', 60);
  const faqs = readRows(form, 'faqs', 20).map((f) => ({ q: f.title, a: f.detail }));
  if (plan.some((p) => !p.title)) throw new UserError('Every session in the plan needs a title.');
  if (faqs.some((f) => !f.q || !f.a)) throw new UserError('Every question needs an answer, and every answer needs a question.');
  const d = { summary: text(form.get('summary'), 1500), audience: text(form.get('audience'), 1500), prereq: text(form.get('prereq'), 1000), tools: lines(form.get('tools'), 40), outcomes: lines(form.get('outcomes'), 30), plan, faqs };
  return d.summary || d.audience || d.prereq || d.tools.length || d.outcomes.length || d.plan.length || d.faqs.length ? d : null;
}

/** Creates a draft (id null) or updates a course. Its web address: see slugs.ts. */
export async function saveCourse(admin: Admin, id: string | null, form: FormData) {
  try {
    return await transaction(async (tx) => {
      const before = id ? await one<CourseRow>(`select ${FIELDS} from courses c where c.id = $1 for update`, [id], tx) : null;
      if (id && !before) throw new UserError('This course no longer exists.');
      const fee = amount(form.get('fee'), 'Fee');
      if (before?.flagship) {
        await tx.query('update courses set fee = $2 where id = $1', [id, fee]);
        await audit(admin, 'edit', 'course', id!, before.title, diff({ fee: before.fee }, { fee }), tx);
        return id!;
      }
      const next = {
        title: text(form.get('title'), 160), cat: pick(form.get('cat'), categories.map((c) => c.id), 'category'), level: pick(form.get('level'), levels, 'level'),
        days: whole(form.get('days'), 'Days', 1, 365), hours: whole(form.get('hours'), 'Class hours', 1, 2000), blurb: text(form.get('blurb'), 300), fee, details: readDetails(form),
        photo_id: before?.photo_id ?? null, ...readSeo(form),
      };
      if (!next.title) throw new UserError('Enter a title.');
      if (!next.blurb) throw new UserError('Enter a short description. It is shown on the course card.');
      const photo = form.get('photo');
      if (hasFile(photo)) next.photo_id = await savePublicPhoto(photo, tx);
      else if (form.get('remove_photo')) next.photo_id = null;
      const slug = await chooseSlug('course', { id, title: next.title, typed: form.get('slug'), now: before?.slug ?? null, titleChanged: before?.title !== next.title, wasPublic: Boolean(before?.published_at) }, tx);
      const values = [slug, next.title, next.cat, next.level, next.days, next.hours, next.blurb, next.fee, next.details ? JSON.stringify(next.details) : null, next.photo_id, next.seo_title, next.seo_description];
      if (before) {
        await tx.query('update courses set slug = $1, title = $2, cat = $3, level = $4, days = $5, hours = $6, blurb = $7, fee = $8, details = $9, photo_id = $10, seo_title = $11, seo_description = $12 where id = $13', [...values, id]);
        if (before.published_at) await keepOldSlug('course', id!, before.slug, slug, tx);
        if (before.photo_id !== next.photo_id) await deleteUnusedFiles([before.photo_id], tx);
        await audit(admin, 'edit', 'course', id!, next.title, diff({ ...before }, { ...next, slug }), tx);
        return id!;
      }
      const row = await one<{ id: string }>('insert into courses (slug, title, cat, level, days, hours, blurb, fee, details, photo_id, seo_title, seo_description, key) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $1) returning id', values, tx);
      await audit(admin, 'add', 'course', row!.id, next.title, null, tx);
      return row!.id;
    });
  } catch (e) {
    if (isUniqueViolation(e)) throw new UserError('Another course was just saved with this address. Try again.');
    throw e;
  }
}

export async function setCourseStatus(admin: Admin, id: string, status: CourseStatus) {
  await transaction(async (tx) => {
    const c = await one<CourseRow>(`select ${FIELDS} from courses c where c.id = $1 for update`, [id], tx);
    if (!c) throw new UserError('This course no longer exists.');
    if (c.status === status) return;
    if (status !== 'published') {
      if (c.flagship) throw new UserError('The Professional Certificate has its own page on the website, so it stays published.');
      if (await one(`select 1 from batches where course_id = $1 and status in ('open', 'full')`, [id], tx)) throw new UserError('This course has open batches. Complete or cancel them first.');
    }
    await tx.query(`update courses set status = $2, published_at = case when $2 = 'published' then coalesce(published_at, now()) else published_at end where id = $1`, [id, status]);
    await audit(admin, status === 'published' ? 'publish' : status === 'archived' ? 'archive' : 'unpublish', 'course', id, c.title, { status: [c.status, status] }, tx);
  });
}

export async function deleteCourse(admin: Admin, id: string) {
  await transaction(async (tx) => {
    const c = await one<CourseRow>(`select ${FIELDS} from courses c where c.id = $1 for update`, [id], tx);
    if (!c) return;
    if (c.flagship) throw new UserError('The Professional Certificate has its own page on the website, so it cannot be deleted.');
    if (await one('select 1 from batches where course_id = $1', [id], tx)) throw new UserError('This course has batches, so its records must stay. Archive it instead.');
    await tx.query('delete from courses where id = $1', [id]);
    await forgetSlugs('course', id, tx);
    await deleteUnusedFiles([c.photo_id], tx);
    await audit(admin, 'delete', 'course', id, c.title, null, tx);
  });
}

/** Order on the website. Courses that are not in the list (added a moment ago, for example) go after the others. */
export async function saveCourseOrder(admin: Admin, input: unknown) {
  let ids: unknown;
  try { ids = JSON.parse(String(input)); } catch { ids = null; }
  if (!Array.isArray(ids) || !ids.every(isUuid)) throw new UserError('The order could not be read. Reload the page and try again.');
  const wanted = new Map(ids.map((id, i) => [id as string, i]));
  await transaction(async (tx) => {
    const now = (await rows<{ id: string; position: number }>('select id, position from courses where not flagship order by position, created_at for update', [], tx));
    const next = [...now].sort((a, b) => (wanted.get(a.id) ?? Infinity) - (wanted.get(b.id) ?? Infinity) || 0);
    let moved = 0;
    for (const [i, c] of next.entries()) {
      if (now[i].id !== c.id) moved++;
      if (c.position !== i * 10) await tx.query('update courses set position = $2 where id = $1', [c.id, i * 10]);
    }
    if (moved) await audit(admin, 'reorder', 'course', next[0].id, 'Changed the order of courses', null, tx);
  });
}

export const courseOptions = (on: Db = db) => rows<{ id: string; title: string; fee: number | null; status: string }>(`select id, title, fee, status from courses where status <> 'archived' order by flagship desc, title`, [], on);
