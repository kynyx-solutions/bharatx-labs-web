import { cache } from 'react';
import { one, rows, transaction, type Db } from '@/lib/db';
import { centres, type CentreId } from '@/lib/data/centres';
import type { PublicBatch } from '@/lib/data/batches';
import { batchStatuses, batchTypes, keys, type BatchStatus } from '@/lib/labels';
import { audit, diff, type Admin } from './audit';
import { shown } from './live';
import { amount, dateOrNull, isUuid, pick, text, today, UserError, whole } from './util';

export type BatchRow = {
  id: string; course_id: string; title: string; slug: string; type: 'Regular' | 'Weekend'; start_date: string | null; end_date: string | null; class_time: string;
  centre_id: CentreId; fee: number | null; seats: number; status: BatchStatus; taken: number; pending: number;
};

/** Enrollment statuses that use up a seat. */
export const SEATED = `('confirmed', 'completed', 'not_passed')`;
const select = (batches = 'batches', courses = 'courses') => `select b.*, c.title, c.slug,
  (select count(*) from enrollments e where e.batch_id = b.id and e.status in ${SEATED}) taken,
  (select count(*) from enrollments e where e.batch_id = b.id and e.status = 'pending') pending
  from ${batches} b join ${courses} c on c.id = b.course_id`;

/** Open and full batches that have not started yet. */
export const publicBatches = cache(async (): Promise<PublicBatch[]> => {
  const list = await rows<BatchRow & { level: string; days: number; hours: number; flagship: boolean }>(
    `select x.*, c.level, c.days, c.hours, c.flagship from (${select(shown('batches'), shown('courses'))}) x join ${shown('courses')} c on c.id = x.course_id
     where x.status in ('open', 'full') and c.status = 'published' and x.start_date >= $1 order by x.start_date, x.title`, [today()],
  );
  return list.map((b) => ({
    id: b.id, slug: b.slug, title: b.title, type: b.type, level: b.level, duration: b.flagship ? `${b.hours} hours` : `${b.days} days`,
    startDate: b.start_date!, classTime: b.class_time, venue: centres[b.centre_id]?.venueText ?? '', fee: b.fee!, seats: b.seats, seatsLeft: b.status === 'full' ? 0 : Math.max(0, b.seats - b.taken),
  }));
});

export const listBatches = () => rows<BatchRow>(`${select()} order by case when b.status in ('draft', 'open', 'full') then 0 else 1 end, b.start_date desc nulls first, b.created_at desc`);
export const getBatch = (id: string, on?: Db) => one<BatchRow>(`${select()} where b.id = $1`, [id], on);

export async function saveBatch(admin: Admin, id: string | null, form: FormData) {
  const course = form.get('course_id');
  if (!isUuid(course)) throw new UserError('Choose a course.');
  const next = {
    course_id: course, type: pick(form.get('type'), batchTypes, 'batch type'), start_date: dateOrNull(form.get('start_date'), 'Start date'), end_date: dateOrNull(form.get('end_date'), 'End date'),
    class_time: text(form.get('class_time'), 60), centre_id: pick(form.get('centre_id'), keys(centres), 'centre'), fee: amount(form.get('fee'), 'Fee'),
    seats: whole(form.get('seats'), 'Seats', 1, 1000), status: pick(form.get('status'), keys(batchStatuses), 'status'),
  };
  if (next.start_date && next.end_date && next.end_date < next.start_date) throw new UserError('The end date is before the start date.');

  return transaction(async (tx) => {
    const c = await one<{ title: string; status: string; fee: number | null }>('select title, status, fee from courses where id = $1 for share', [course], tx);
    if (!c) throw new UserError('Choose a course.');
    next.fee ??= c.fee;
    if (!['draft', 'cancelled'].includes(next.status) && (!next.start_date || !next.end_date || next.fee === null)) throw new UserError('Add the start date, end date and fee before you open this batch.');
    if (['open', 'full'].includes(next.status) && c.status !== 'published') throw new UserError('Choose “Show on website” for the course before you open a batch for it.');
    const values = [next.course_id, next.type, next.start_date, next.end_date, next.class_time, next.centre_id, next.fee, next.seats, next.status];
    if (!id) {
      const row = await one<{ id: string }>('insert into batches (course_id, type, start_date, end_date, class_time, centre_id, fee, seats, status) values ($1, $2, $3, $4, $5, $6, $7, $8, $9) returning id', values, tx);
      await audit(admin, 'add', 'batch', row!.id, c.title, null, tx);
      return row!.id;
    }
    await tx.query('select 1 from batches where id = $1 for update', [id]);
    const before = await getBatch(id, tx);
    if (!before) throw new UserError('This batch no longer exists.');
    if (next.seats < before.taken) throw new UserError(`${before.taken} seats are already confirmed, so the batch cannot have fewer.`);
    if (next.course_id !== before.course_id && (await one('select 1 from enrollments where batch_id = $1', [id], tx))) throw new UserError('Students are in this batch, so its course cannot change. Make a new batch instead.');
    await tx.query('update batches set course_id = $1, type = $2, start_date = $3, end_date = $4, class_time = $5, centre_id = $6, fee = $7, seats = $8, status = $9 where id = $10', [...values, id]);
    await audit(admin, 'edit', 'batch', id, c.title, diff({ ...before }, next), tx);
    return id;
  });
}

export async function deleteBatch(admin: Admin, id: string) {
  await transaction(async (tx) => {
    await tx.query('select 1 from batches where id = $1 for update', [id]);
    const b = await getBatch(id, tx);
    if (!b) return;
    if (await one('select 1 from enrollments where batch_id = $1', [id], tx)) throw new UserError('Students are in this batch, so its records must stay. Set it to Cancelled instead.');
    await tx.query('delete from batches where id = $1', [id]);
    await audit(admin, 'delete', 'batch', id, b.title, null, tx);
  });
}
