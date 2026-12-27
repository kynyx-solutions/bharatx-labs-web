import { db, one, rows, transaction, type Db } from '@/lib/db';
import { conducts, enrollmentStatuses, keys, paymentMethods, type EnrollmentStatus } from '@/lib/labels';
import { formatDate } from '@/lib/format';
import { audit, diff, type Admin } from './audit';
import { getBatch, SEATED, type BatchRow } from './batches';
import { deleteUnusedFiles, hasFile, savePhoto } from './files';
import { allow } from './limits';
import { liveRows } from './live';
import { sendAlert } from './mail';
import { TRAP } from './leads';
import { amount, dateOrNull, isEmail, isPhone, isUuid, normalizePhone, pick, text, today, UserError } from './util';

export type Student = {
  id: string; name: string; guardian_name: string; phone: string; email: string; profile: string; org: string; gstin: string; notes: string;
  photo_id: string | null; erased_at: Date | null; created_at: Date;
};
export type Enrollment = {
  id: string; reg_no: string; student_id: string; batch_id: string; status: EnrollmentStatus; fee: number; grade: string; conduct: string; note: string; photo_id: string | null; source: string; created_at: Date;
  course: string; start_date: string | null; batch_type: string; paid: number; cert_id: string | null; cert_no: string | null;
  student: string; guardian_name: string; phone: string; student_photo: string | null;
};

const ENROLLMENT = `select e.*, c.title course, b.start_date, b.type batch_type, coalesce((select sum(amount) from payments p where p.enrollment_id = e.id), 0) paid,
  k.id cert_id, k.cert_no, s.name student, s.guardian_name, s.phone, s.photo_id student_photo
  from enrollments e join batches b on b.id = e.batch_id join courses c on c.id = b.course_id join students s on s.id = e.student_id
  left join certificates k on k.enrollment_id = e.id and k.status = 'issued'`;

export const batchEnrollments = (batchId: string, on?: Db) => rows<Enrollment>(`${ENROLLMENT} where e.batch_id = $1 order by lower(s.name)`, [batchId], on);
export const studentEnrollments = (studentId: string) => rows<Enrollment>(`${ENROLLMENT} where e.student_id = $1 order by e.created_at desc`, [studentId]);
export const studentPayments = (studentId: string) =>
  rows<{ id: string; enrollment_id: string; amount: number; paid_on: string; method: string; reference: string }>(
    'select p.* from payments p join enrollments e on e.id = p.enrollment_id where e.student_id = $1 order by p.paid_on, p.created_at', [studentId]);

export const PAGE = 50;
const FILTERS: Record<string, string> = {
  pending: `exists (select 1 from enrollments e where e.student_id = s.id and e.status = 'pending')`,
  due: `exists (select 1 from enrollments e where e.student_id = s.id and e.status in ${SEATED} and e.fee > coalesce((select sum(amount) from payments p where p.enrollment_id = e.id), 0))`,
  certificate: `exists (select 1 from enrollments e where e.student_id = s.id and e.status = 'completed' and not exists (select 1 from certificates k where k.enrollment_id = e.id and k.status = 'issued'))`,
};

export type StudentListRow = Student & { courses: string | null; statuses: EnrollmentStatus[] | null; fee: number; paid: number };

export async function listStudents(f: { q?: string; show?: string }, page: number | 'all' = 1) {
  const parts = ['true'];
  const values: unknown[] = [];
  if (f.q) { values.push(`%${f.q.replace(/[\\%_]/g, '\\$&')}%`); parts.push(`(concat_ws(' ', s.name, s.phone, s.email, s.org) ilike $1 or exists (select 1 from enrollments e where e.student_id = s.id and e.reg_no ilike $1))`); }
  if (f.show && Object.hasOwn(FILTERS, f.show)) parts.push(FILTERS[f.show]);
  const where = parts.join(' and ');
  const [list, total] = await Promise.all([
    rows<StudentListRow>(
      `select s.*, x.courses, x.statuses, coalesce(x.fee, 0) fee, coalesce(x.paid, 0) paid from students s left join lateral (
         select string_agg(c.title, ', ' order by e.created_at desc) courses, array_agg(e.status order by e.created_at desc) statuses,
           sum(e.fee) filter (where e.status in ${SEATED}) fee, sum((select sum(amount) from payments p where p.enrollment_id = e.id)) paid
         from enrollments e join batches b on b.id = e.batch_id join courses c on c.id = b.course_id where e.student_id = s.id) x on true
       where ${where} order by s.created_at desc ${page === 'all' ? '' : `limit ${PAGE} offset ${(page - 1) * PAGE}`}`, values),
    one<{ n: number }>(`select count(*) n from students s where ${where}`, values),
  ]);
  return { list, total: total!.n };
}

export const getStudent = (id: string) => one<Student>('select * from students where id = $1', [id]);

function readStudent(form: FormData) {
  const s = {
    name: text(form.get('name'), 120), guardian_name: text(form.get('guardian_name'), 120), phone: normalizePhone(form.get('phone')), email: text(form.get('email'), 160).toLowerCase(),
    profile: text(form.get('profile'), 60), org: text(form.get('org'), 160), gstin: text(form.get('gstin'), 20).toUpperCase(),
  };
  if (!s.name) throw new UserError('Enter the student’s name.');
  if (s.phone && !isPhone(s.phone)) throw new UserError('Enter a valid phone number with 10 digits.');
  if (s.email && !isEmail(s.email)) throw new UserError('Enter a valid email address.');
  return s;
}

export async function saveStudent(admin: Admin, id: string | null, form: FormData) {
  const next = { ...readStudent(form), notes: text(form.get('notes'), 4000) };
  const photo = form.get('photo');
  return transaction(async (tx) => {
    const before = id ? await one<Student>('select * from students where id = $1 for update', [id], tx) : null;
    if (id && !before) throw new UserError('This student no longer exists.');
    if (before?.erased_at) throw new UserError('This student’s personal data was erased, so the record cannot be edited.');
    const photoId = hasFile(photo) ? await savePhoto(photo, tx) : before?.photo_id ?? null;
    const values = [next.name, next.guardian_name, next.phone, next.email, next.profile, next.org, next.gstin, next.notes, photoId];
    if (!before) {
      const row = await one<{ id: string }>('insert into students (name, guardian_name, phone, email, profile, org, gstin, notes, photo_id) values ($1, $2, $3, $4, $5, $6, $7, $8, $9) returning id', values, tx);
      await audit(admin, 'add', 'student', row!.id, 'Student added', null, tx);
      return row!.id;
    }
    await tx.query('update students set name = $1, guardian_name = $2, phone = $3, email = $4, profile = $5, org = $6, gstin = $7, notes = $8, photo_id = $9 where id = $10', [...values, id]);
    await audit(admin, 'edit', 'student', id!, 'Student details changed', { ...diff({ ...before }, next), ...(photoId !== before.photo_id ? { photo: ['', 'new photo'] } : {}) }, tx);
    if (photoId !== before.photo_id) await deleteUnusedFiles([before.photo_id], tx);
    return id!;
  });
}

/** Uses the photo that came with a later seat request. */
export async function useRequestPhoto(admin: Admin, enrollmentId: string) {
  await transaction(async (tx) => {
    const e = await one<{ photo_id: string | null; student_id: string; old: string | null }>('select e.photo_id, e.student_id, s.photo_id old from enrollments e join students s on s.id = e.student_id where e.id = $1 for update', [enrollmentId], tx);
    if (!e?.photo_id) return;
    await tx.query('update students set photo_id = $2 where id = $1', [e.student_id, e.photo_id]);
    await tx.query('update enrollments set photo_id = null where id = $1', [enrollmentId]);
    await deleteUnusedFiles([e.old], tx);
    await audit(admin, 'edit', 'student', e.student_id, 'Photo replaced with the newer one', null, tx);
  });
}

/** Locks the batch, so that two people cannot take its last seat at the same moment. */
async function lockBatch(id: string, tx: Db): Promise<BatchRow> {
  await tx.query('select 1 from batches where id = $1 for update', [id]);
  const batch = await getBatch(id, tx);
  if (!batch) throw new UserError('This batch no longer exists.');
  return batch;
}
const usesSeat = (s: string) => ['confirmed', 'completed', 'not_passed'].includes(s);

export async function enrollStudent(admin: Admin, studentId: string, form: FormData) {
  const batchId = form.get('batch_id');
  if (!isUuid(batchId)) throw new UserError('Choose a batch.');
  await transaction(async (tx) => {
    const student = await one<Student>('select * from students where id = $1 for update', [studentId], tx);
    if (!student || student.erased_at) throw new UserError('This student cannot be enrolled.');
    const batch = await lockBatch(batchId, tx);
    if (batch.status === 'cancelled') throw new UserError('This batch is cancelled.');
    if (await one('select 1 from enrollments where student_id = $1 and batch_id = $2', [studentId, batchId], tx)) throw new UserError('This student is already in that batch.');
    const row = await one<{ id: string }>('insert into enrollments (student_id, batch_id, fee) values ($1, $2, $3) returning id', [studentId, batchId, amount(form.get('fee'), 'Fee') ?? batch.fee ?? 0], tx);
    await audit(admin, 'add', 'enrollment', row!.id, `Seat request in ${batch.title}`, null, tx);
  });
}

type Result = { status: EnrollmentStatus; fee?: number; grade: string; conduct: string };

async function applyResult(admin: Admin, before: Enrollment, next: Result, batch: BatchRow, tx: Db) {
  const values = { status: next.status, fee: next.fee ?? before.fee, grade: next.grade, conduct: next.conduct };
  const changes = diff({ status: before.status, fee: before.fee, grade: before.grade, conduct: before.conduct }, values);
  if (!Object.keys(changes).length) return;
  if (before.cert_id && (changes.status || changes.grade || changes.conduct)) throw new UserError(`${before.student} already has a certificate. Correct or cancel the certificate first.`);
  if (values.status === 'completed' && !values.grade) throw new UserError(`Enter a grade for ${before.student}.`);
  if (usesSeat(values.status) && !usesSeat(before.status)) {
    const taken = (await one<{ n: number }>(`select count(*) n from enrollments where batch_id = $1 and status in ${SEATED}`, [batch.id], tx))!.n;
    if (taken >= batch.seats) throw new UserError(`All ${batch.seats} seats in this batch are taken. Add seats to the batch first.`);
  }
  await tx.query('update enrollments set status = $2, fee = $3, grade = $4, conduct = $5 where id = $1', [before.id, values.status, values.fee, values.grade, values.conduct]);
  await audit(admin, 'edit', 'enrollment', before.id, `${before.reg_no}: ${enrollmentStatuses[values.status]}`, changes, tx);
}

export async function updateEnrollment(admin: Admin, id: string, form: FormData) {
  const next: Result = { status: pick(form.get('status'), keys(enrollmentStatuses), 'status'), fee: amount(form.get('fee'), 'Fee') ?? 0, grade: text(form.get('grade'), 10), conduct: pick(form.get('conduct'), conducts, 'conduct') };
  await transaction(async (tx) => {
    const at = await one<{ batch_id: string }>('select batch_id from enrollments where id = $1', [id], tx);
    if (!at) throw new UserError('This enrollment no longer exists.');
    const batch = await lockBatch(at.batch_id, tx);
    const before = await one<Enrollment>(`${ENROLLMENT} where e.id = $1`, [id], tx);
    await applyResult(admin, before!, next, batch, tx);
  });
}

/** Results for a whole batch. Fields are named status_<id>, grade_<id> and conduct_<id>. All are saved, or none. */
export async function saveResults(admin: Admin, batchId: string, form: FormData) {
  await transaction(async (tx) => {
    const batch = await lockBatch(batchId, tx);
    const list = (await batchEnrollments(batchId, tx)).filter((e) => form.has(`status_${e.id}`));
    const read = (e: Enrollment): Result => ({ status: pick(form.get(`status_${e.id}`), keys(enrollmentStatuses), 'status'), grade: text(form.get(`grade_${e.id}`), 10), conduct: pick(form.get(`conduct_${e.id}`), conducts, 'conduct') });
    // Seats given up first, so that a swap in a full batch works.
    for (const e of [...list].sort((a, b) => Number(usesSeat(read(a).status)) - Number(usesSeat(read(b).status)))) await applyResult(admin, e, read(e), batch, tx);
  });
}

export async function addPayment(admin: Admin, enrollmentId: string, form: FormData) {
  const sum = amount(form.get('amount'), 'Amount');
  const paidOn = dateOrNull(form.get('paid_on'), 'Payment date');
  if (!sum) throw new UserError('Enter the amount paid.');
  if (!paidOn) throw new UserError('Enter the payment date.');
  if (paidOn > today()) throw new UserError('The payment date is in the future.');
  const method = pick(form.get('method'), paymentMethods, 'payment method');
  await transaction(async (tx) => {
    const e = await one<{ reg_no: string }>('select reg_no from enrollments where id = $1', [enrollmentId], tx);
    if (!e) throw new UserError('This enrollment no longer exists.');
    const row = await one<{ id: string }>('insert into payments (enrollment_id, amount, paid_on, method, reference) values ($1, $2, $3, $4, $5) returning id', [enrollmentId, sum, paidOn, method, text(form.get('reference'), 80)], tx);
    await audit(admin, 'add', 'payment', row!.id, `${e.reg_no}: ₹${sum} by ${method} on ${formatDate(paidOn)}`, null, tx);
  });
}

export async function deletePayment(admin: Admin, id: string) {
  await transaction(async (tx) => {
    const p = await one<{ amount: number; paid_on: string; method: string; reg_no: string }>('delete from payments p using enrollments e where p.id = $1 and e.id = p.enrollment_id returning p.amount, p.paid_on, p.method, e.reg_no', [id], tx);
    if (p) await audit(admin, 'delete', 'payment', id, `${p.reg_no}: ₹${p.amount} by ${p.method} on ${formatDate(p.paid_on)}`, null, tx);
  });
}

/**
 * Removes a student's personal details, photo and leads. Enrollments and payments stay for the accounts, and issued
 * certificates keep their own copy so they can still be verified.
 */
export async function eraseStudent(admin: Admin, id: string) {
  await transaction(async (tx) => {
    const s = await one<Student>('select * from students where id = $1 for update', [id], tx);
    if (!s || s.erased_at) return;
    const leads = await rows<{ id: string; file_id: string | null }>(`delete from leads where student_id = $1 or ($2 <> '' and phone = $2) or ($3 <> '' and lower(email) = lower($3)) returning id, file_id`, [id, s.phone, s.email], tx);
    const requests = await rows<{ id: string; photo_id: string | null }>('select id, photo_id from enrollments where student_id = $1', [id], tx);
    await tx.query(`update enrollments set note = '', photo_id = null where student_id = $1`, [id]);
    await tx.query(`update students set name = 'Erased student', guardian_name = '', phone = '', email = '', profile = '', org = '', gstin = '', notes = '', photo_id = null, erased_at = now() where id = $1`, [id]);
    await deleteUnusedFiles([s.photo_id, ...leads.map((l) => l.file_id), ...requests.map((r) => r.photo_id)], tx);
    await tx.query(`update audit_log set changes = null where (entity = 'student' and entity_id = $1) or (entity in ('lead', 'enrollment') and entity_id = any($2))`, [id, [...leads, ...requests].map((r) => r.id)]);
    await audit(admin, 'erase', 'student', id, 'Personal data erased', null, tx);
  });
}

/** A seat request from the website. Existing details are never overwritten, because anyone can fill in this form. */
export async function requestSeat(form: FormData) {
  const batchId = form.get('batchId');
  if (!isUuid(batchId)) throw new UserError('Choose a batch.');
  form.set('guardian_name', text(form.get('guardianName'), 120));
  const s = readStudent(form);
  if (!s.guardian_name || !s.phone || !s.email) throw new UserError('Name, parent’s name, phone and email are required.');
  const photo = form.get('photo');
  if (!hasFile(photo)) throw new UserError('Add a passport-size photo.');
  if (text(form.get(TRAP))) throw new UserError('We couldn’t accept this form. Turn off form autofill and try again.');
  if (!(await allow(`seat:${s.phone}`, 6, 10))) throw new UserError('We already have your request. Please try again in a few minutes.');

  const saved = await transaction(async (tx) => {
    const batch = await lockBatch(batchId, tx);
    if (batch.status !== 'open' || batch.start_date! < today()) throw new UserError('This batch is no longer open. Choose another one.');
    // The visitor must have seen this batch, and pays the fee shown there.
    const seen = await one<{ status: string; fee: number | null }>(`select b.status, b.fee from ${liveRows('batches')} b where b.id = $1`, [batchId], tx);
    if (seen?.status !== 'open') throw new UserError('This batch is no longer open. Choose another one.');
    const found = await one<Student>('select * from students where erased_at is null and phone = $1 and lower(email) = $2 and lower(name) = lower($3) order by created_at limit 1 for update', [s.phone, s.email, s.name], tx);
    const earlier = found && (await one<{ id: string; reg_no: string; status: string }>('select id, reg_no, status from enrollments where student_id = $1 and batch_id = $2', [found.id, batchId], tx));
    if (earlier && earlier.status !== 'cancelled') return { regNo: earlier.reg_no, studentId: found.id, enrollmentId: earlier.id, title: batch.title, isNew: false };
    if (batch.taken >= batch.seats) throw new UserError('This batch is full. Choose another one.');

    const photoId = await savePhoto(photo, tx);
    const student = found ?? (await one<Student>('insert into students (name, guardian_name, phone, email, profile, org, gstin, photo_id) values ($1, $2, $3, $4, $5, $6, $7, $8) returning *', [s.name, s.guardian_name, s.phone, s.email, s.profile, s.org, s.gstin, photoId], tx))!;
    let note = '';
    let spare: string | null = null;
    if (found) {
      await tx.query(`update students set guardian_name = case when guardian_name = '' then $2 else guardian_name end, org = case when org = '' then $3 else org end, photo_id = coalesce(photo_id, $4) where id = $1`, [found.id, s.guardian_name, s.org, photoId]);
      if (found.guardian_name && found.guardian_name.toLowerCase() !== s.guardian_name.toLowerCase()) note = `Gave a different parent’s name this time: ${s.guardian_name}`;
      if (found.photo_id) spare = photoId;
    }
    const e = earlier
      ? await one<{ id: string; reg_no: string }>(`update enrollments set status = 'pending', note = $2, photo_id = $3, source = 'website', alert_sent = false where id = $1 returning id, reg_no`, [earlier.id, note, spare], tx)
      : await one<{ id: string; reg_no: string }>(`insert into enrollments (student_id, batch_id, fee, note, photo_id, source, alert_sent) values ($1, $2, $3, $4, $5, 'website', false) returning id, reg_no`, [student.id, batchId, seen.fee ?? 0, note, spare], tx);
    return { regNo: e!.reg_no, studentId: student.id, enrollmentId: e!.id, title: batch.title, isNew: true };
  });

  if (saved.isNew) {
    const sent = await sendAlert(`New seat request: ${saved.title}`, [['Name', s.name], ['Phone', s.phone], ['Email', s.email], ['Course', saved.title], ['Registration no.', saved.regNo]], `/admin/students/${saved.studentId}`);
    if (sent) await db.query('update enrollments set alert_sent = true where id = $1', [saved.enrollmentId]).catch((e) => console.error('[seat]', e.message));
  }
  return saved.regNo;
}
