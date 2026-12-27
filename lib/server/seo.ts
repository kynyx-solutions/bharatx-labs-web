import { cache } from 'react';
import type { Metadata } from 'next';
import { rows, transaction } from '@/lib/db';
import { sitePages } from '@/lib/data/pages';
import { site } from '@/lib/site';
import { withSite } from '@/lib/seo';
import { audit, diff, type Admin } from './audit';
import { hasFile, savePublicPhoto, sweepPhotos } from './files';
import { shown } from './live';
import { setSetting } from './settings';
import { text, UserError } from './util';

export type PageSeo = { path: string; title: string; description: string; image_id: string | null };
const publicPageSeo = cache(() => rows<PageSeo>(`select * from ${shown('seo_pages')} s`));
/** For the admin: as last saved. */
export const allPageSeo = () => rows<PageSeo>('select * from seo_pages');

/** Title, description, own address and share picture, for Google and for links shared on WhatsApp or social media. */
export function buildMetadata(o: { path: string; title: string; description: string; image?: string | null; article?: { published: Date; modified: Date; author: string } }): Metadata {
  const title = withSite(o.title);
  const images = [o.image || '/opengraph-image.png'];
  const shared = { title, description: o.description, url: o.path, siteName: site.name, locale: 'en_IN', images };
  return {
    title: { absolute: title }, description: o.description, alternates: { canonical: o.path }, twitter: { card: 'summary_large_image', title, description: o.description, images },
    openGraph: o.article ? { ...shared, type: 'article', publishedTime: o.article.published.toISOString(), modifiedTime: o.article.modified.toISOString(), authors: o.article.author ? [o.article.author] : undefined } : { ...shared, type: 'website' },
  };
}

/** For the pages listed in lib/data/pages.ts. */
export async function pageMetadata(path: string) {
  const page = sitePages.find((p) => p.path === path)!;
  const own = (await publicPageSeo()).find((p) => p.path === path);
  return buildMetadata({ path, title: own?.title || page.title, description: own?.description || page.description, image: own?.image_id && `/media/${own.image_id}` });
}

export const readSeo = (form: FormData) => ({ seo_title: text(form.get('seo_title'), 200), seo_description: text(form.get('seo_description'), 400) });

export async function savePageSeo(admin: Admin, path: string, form: FormData) {
  const page = sitePages.find((p) => p.path === path);
  if (!page) throw new UserError('This page does not exist.');
  await transaction(async (tx) => {
    const before = (await rows<PageSeo>('select * from seo_pages where path = $1 for update', [path], tx))[0] ?? { title: '', description: '', image_id: null };
    const seo = readSeo(form);
    const next = { title: seo.seo_title, description: seo.seo_description, image_id: before.image_id };
    const photo = form.get('photo');
    if (hasFile(photo)) next.image_id = await savePublicPhoto(photo, tx);
    else if (form.get('remove_photo')) next.image_id = null;
    await tx.query('insert into seo_pages (path, title, description, image_id) values ($1, $2, $3, $4) on conflict (path) do update set title = excluded.title, description = excluded.description, image_id = excluded.image_id', [path, next.title, next.description, next.image_id]);
    await audit(admin, 'edit', 'seo', path, `Google texts: ${page.name}`, diff({ ...before }, next), tx);
    await sweepPhotos(tx);
  });
}

/** Codes for Google Search Console and Google Analytics. */
async function readCodes(from: string) {
  const all = new Map((await rows<{ key: string; value: string }>(`select key, value from ${from} s where key in ('google_verification', 'google_analytics')`)).map((r) => [r.key, r.value]));
  return { verification: all.get('google_verification') ?? '', analytics: all.get('google_analytics') ?? '' };
}
export const siteCodes = cache(() => readCodes(shown('settings')));
/** For the admin: as last saved. */
export const savedCodes = () => readCodes('settings');

export async function saveSiteCodes(admin: Admin, form: FormData) {
  const typed = text(form.get('verification'), 400);
  const verification = /content=["']([^"']+)["']/.exec(typed)?.[1] ?? typed; // the whole tag may be pasted
  const analytics = text(form.get('analytics'), 40).toUpperCase();
  if (verification && !/^[\w-]{20,100}$/.test(verification)) throw new UserError('This is not a Search Console code. Choose “HTML tag” in Search Console and copy what it shows.');
  if (analytics && !/^G-[A-Z0-9]{4,20}$/.test(analytics)) throw new UserError('An Analytics ID starts with G-, for example G-AB12CD34EF.');
  const before = await savedCodes();
  await transaction(async (tx) => {
    await setSetting('google_verification', verification, tx);
    await setSetting('google_analytics', analytics, tx);
    await audit(admin, 'edit', 'setting', 'google', 'Google codes', diff(before, { verification, analytics }), tx);
  });
}
