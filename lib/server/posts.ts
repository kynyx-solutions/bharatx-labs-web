import { cache } from 'react';
import { isUniqueViolation, one, rows, transaction } from '@/lib/db';
import { blogCats, type BlogCat } from '@/lib/data/content';
import { cleanDoc, docIsEmpty, readingMinutes, type DocNode } from '@/lib/post-doc';
import { audit, diff, type Admin } from './audit';
import { hasFile, savePublicPhoto, sweepPhotos } from './files';
import { shown } from './live';
import { readSeo } from './seo';
import { chooseSlug, forgetSlugs, keepOldSlug } from './slugs';
import { indianDate, pick, text, UserError } from './util';

export type PostRow = {
  id: string; slug: string; title: string; excerpt: string; body: DocNode; category: BlogCat; author: string; cover_id: string | null; cover_alt: string; cover_credit: string; cover_source: string;
  status: 'draft' | 'published'; publish_at: Date | null; was_public: boolean; seo_title: string; seo_description: string; created_at: Date; updated_at: Date;
};
export type PostCard = { slug: string; title: string; excerpt: string; category: BlogCat; cover: string | null; date: string; minutes: number };

export const postState = (p: Pick<PostRow, 'status' | 'publish_at'>) => (p.status === 'draft' ? 'draft' : p.publish_at! > new Date() ? 'scheduled' : 'published');
const LIVE = `status = 'published' and publish_at <= now()`;

/** Posts on the website, newest first. A scheduled post joins them within a minute of its time. */
export const publicPosts = cache(() => rows<PostRow>(`select * from ${shown('posts')} p where ${LIVE} order by publish_at desc`));
export const publicPost = async (slug: string) => (await publicPosts()).find((p) => p.slug === slug) ?? null;
export const toCard = (p: PostRow): PostCard => ({
  slug: p.slug, title: p.title, excerpt: p.excerpt, category: p.category, cover: p.cover_id && `/media/${p.cover_id}`, date: indianDate(p.publish_at ?? new Date()), minutes: readingMinutes(p.body),
});

/* Admin */

export const listPosts = () => rows<PostRow>(`select * from posts order by status, publish_at desc nulls last, updated_at desc`);
export const getPost = (id: string) => one<PostRow>('select * from posts where id = $1', [id]);

/** Date and time typed in India. */
function publishTime(v: unknown) {
  const s = text(v, 16);
  const d = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s) ? new Date(`${s}:00+05:30`) : null;
  if (!d || Number.isNaN(d.getTime())) throw new UserError('Choose the date and time for this post.');
  return d;
}

function webAddress(v: unknown) {
  const s = text(v, 500);
  if (s && !(/^https?:\/\//i.test(s) && URL.canParse(s))) throw new UserError('The link to the photo’s page must start with https://');
  return s;
}

function checkReady(p: { excerpt: string; body: DocNode }) {
  if (docIsEmpty(p.body)) throw new UserError('Write the article before you show it on the website. You can save it as a draft.');
  if (!p.excerpt) throw new UserError('Add a short summary before you show it on the website. It is shown on the blog page and on Google.');
}

export async function savePost(admin: Admin, id: string | null, form: FormData) {
  let raw: unknown;
  try { raw = JSON.parse(String(form.get('body') || '{}')); } catch { throw new UserError('The article could not be read. Copy your text, reload the page and try again.'); }
  const when = pick(form.get('when'), ['draft', 'now', 'date'] as const, 'time to publish');
  try {
    return await transaction(async (tx) => {
      const before = id ? await one<PostRow>('select * from posts where id = $1 for update', [id], tx) : null;
      if (id && !before) throw new UserError('This post no longer exists.');
      const next = {
        title: text(form.get('title'), 200), excerpt: text(form.get('excerpt'), 400), body: cleanDoc(raw), category: pick(form.get('category'), blogCats.map((c) => c.id), 'category'), author: text(form.get('author'), 120),
        cover_id: before?.cover_id ?? null, cover_alt: text(form.get('cover_alt'), 300), cover_credit: text(form.get('cover_credit'), 200), cover_source: webAddress(form.get('cover_source')), status: when === 'draft' ? 'draft' as const : 'published' as const, publish_at: before?.publish_at ?? null, ...readSeo(form),
      };
      if (!next.title) throw new UserError('Enter a title.');
      if (JSON.stringify(next.body).length > 400_000) throw new UserError('This article is too long for one post. Split it into two.');
      if (when !== 'draft') checkReady(next);
      if (when === 'date') next.publish_at = publishTime(form.get('publish_at'));
      if (when === 'now' && !(before && postState(before) === 'published')) next.publish_at = new Date();
      const photo = form.get('photo');
      // The old photo's credit must not end up under another photo.
      if (before?.cover_id && (hasFile(photo) || form.get('remove_photo'))) {
        if (next.cover_credit === before.cover_credit) next.cover_credit = '';
        if (next.cover_source === before.cover_source) next.cover_source = '';
      }
      if (hasFile(photo)) next.cover_id = await savePublicPhoto(photo, tx);
      else if (form.get('remove_photo')) next.cover_id = null;
      const wasPublic = before ? before.was_public || postState(before) === 'published' : false;
      const slug = await chooseSlug('post', { id, title: next.title, typed: form.get('slug'), now: before?.slug ?? null, titleChanged: before?.title !== next.title, wasPublic }, tx);
      const values = [slug, next.title, next.excerpt, JSON.stringify(next.body), next.category, next.author, next.cover_id, next.cover_alt, next.status, next.publish_at, wasPublic || when === 'now', next.seo_title, next.seo_description, next.cover_credit, next.cover_source];
      if (!before) {
        const row = await one<{ id: string }>('insert into posts (slug, title, excerpt, body, category, author, cover_id, cover_alt, status, publish_at, was_public, seo_title, seo_description, cover_credit, cover_source) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15) returning id', values, tx);
        await audit(admin, 'add', 'post', row!.id, next.title, null, tx);
        return row!.id;
      }
      await tx.query('update posts set slug = $1, title = $2, excerpt = $3, body = $4, category = $5, author = $6, cover_id = $7, cover_alt = $8, status = $9, publish_at = $10, was_public = $11, seo_title = $12, seo_description = $13, cover_credit = $14, cover_source = $15 where id = $16', [...values, id]);
      if (wasPublic) await keepOldSlug('post', id!, before.slug, slug, tx);
      await audit(admin, 'edit', 'post', id!, next.title, diff({ ...before }, { ...next, slug }), tx);
      await sweepPhotos(tx);
      return id!;
    });
  } catch (e) {
    if (isUniqueViolation(e)) throw new UserError('Another post was just saved with this address. Try again.');
    throw e;
  }
}

/** From the list: publish now, or back to draft. */
export async function setPostStatus(admin: Admin, id: string, status: 'draft' | 'published') {
  await transaction(async (tx) => {
    const p = await one<PostRow>('select * from posts where id = $1 for update', [id], tx);
    if (!p) throw new UserError('This post no longer exists.');
    const live = postState(p) === 'published';
    if (status === 'published') {
      if (live) return;
      checkReady(p);
    }
    await tx.query(`update posts set status = $2, publish_at = case when $2 = 'published' then now() else publish_at end, was_public = was_public or $3 where id = $1`, [id, status, live || status === 'published']);
    await audit(admin, status === 'published' ? 'publish' : 'unpublish', 'post', id, p.title, null, tx);
  });
}

export async function deletePost(admin: Admin, id: string) {
  await transaction(async (tx) => {
    const p = await one<{ title: string }>('delete from posts where id = $1 returning title', [id], tx);
    if (!p) return;
    await forgetSlugs('post', id, tx);
    await sweepPhotos(tx);
    await audit(admin, 'delete', 'post', id, p.title, null, tx);
  });
}
