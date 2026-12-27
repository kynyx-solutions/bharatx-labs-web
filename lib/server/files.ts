import { db, one, type Db } from '@/lib/db';
import { UserError } from './util';

export type StoredFile = { id: string; mime: string; name: string; data: Buffer };

const startsWith = (b: Buffer, sig: number[]) => sig.every((v, i) => b[i] === v);
/** Goes by the file's contents, not by the name or type the browser claims. */
function sniff(b: Buffer) {
  if (startsWith(b, [0xff, 0xd8, 0xff])) return 'image/jpeg';
  if (startsWith(b, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'image/png';
  if (startsWith(b, [0x25, 0x50, 0x44, 0x46, 0x2d])) return 'application/pdf';
  return null;
}

async function save(file: File, allowed: string[], on: Db, open = false) {
  const data = Buffer.from(await file.arrayBuffer());
  const mime = sniff(data);
  if (!mime || !allowed.includes(mime)) return null;
  const row = await one<{ id: string }>('insert into files (mime, name, data, public) values ($1, $2, $3, $4) returning id', [mime, file.name.slice(0, 120), data, open], on);
  return row!.id;
}

export const hasFile = (v: unknown): v is File => v instanceof File && v.size > 0;

export async function savePhoto(file: File, on: Db = db, open = false) {
  if (file.size > 2 * 1024 * 1024) throw new UserError('The photo must be under 2 MB.');
  const id = await save(file, ['image/jpeg', 'image/png'], on, open);
  if (!id) throw new UserError('The photo must be a JPG or PNG file.');
  return id;
}

export const savePublicPhoto = (file: File, on: Db = db) => savePhoto(file, on, true);

export async function saveResume(file: File, on: Db = db) {
  if (file.size > 5 * 1024 * 1024) throw new UserError('The resume must be under 5 MB.');
  const id = await save(file, ['application/pdf'], on);
  if (!id) throw new UserError('The resume must be a PDF file.');
  return id;
}

export const getFile = (id: string) => one<StoredFile>('select id, mime, name, data from files where id = $1', [id]);

/** Course, blog, page and share photos, which anyone may open. Students' photos and resumes are in the same table but never public. */
export const getPublicPhoto = (id: string) => one<StoredFile>('select id, mime, name, data from files where id = $1 and public', [id]);

const UNUSED = `not exists (select 1 from students where photo_id = f.id) and not exists (select 1 from enrollments where photo_id = f.id)
  and not exists (select 1 from certificates where photo_id = f.id) and not exists (select 1 from leads where file_id = f.id)
  and not exists (select 1 from courses where photo_id = f.id) and not exists (select 1 from seo_pages where image_id = f.id)
  and not exists (select 1 from posts where cover_id = f.id or body::text like '%' || f.id || '%')
  and not exists (select 1 from page_content where draft::text like '%' || f.id || '%' or live::text like '%' || f.id || '%')
  and not exists (select 1 from page_versions where content::text like '%' || f.id || '%')
  and not exists (select 1 from live_items where data::text like '%' || f.id || '%')`;

/** Removes these files if nothing refers to them any more. */
export const deleteUnusedFiles = (ids: (string | null)[], on: Db = db) => on.query(`delete from files f where f.id = any($1::uuid[]) and ${UNUSED}`, [ids.filter(Boolean)]);

/** Removes public photos that nothing uses. New ones stay for a week, because the post or page they belong to may not be saved yet. */
export const sweepPhotos = (on: Db = db) => on.query(`delete from files f where f.public and f.created_at < now() - interval '7 days' and ${UNUSED}`);
