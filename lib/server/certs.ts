import { isUniqueViolation, one, rows, transaction, type Db } from '@/lib/db';
import type { CertificateRecord, LookupType, PublicCertificate } from '@/lib/certificates';
import { centres, type CentreId } from '@/lib/data/centres';
import { conducts, keys } from '@/lib/labels';
import { audit, diff, type Admin } from './audit';
import { getBatch } from './batches';
import { deleteUnusedFiles, hasFile, savePhoto } from './files';
import { batchEnrollments, type Enrollment } from './students';
import { dateOrNull, normalizePhone, pick, text, today, UserError, whole } from './util';

export type CertRow = {
  id: string; cert_no: string; serial_no: string; enrollment_id: string; name: string; guardian_name: string; photo_id: string; program: string; hours: number; from_date: string; to_date: string;
  grade: string; conduct: CertificateRecord['conduct']; centre_id: CentreId; issued_on: string; status: 'issued' | 'cancelled'; cancel_reason: string; cancelled_at: Date | null; student_id: string; reg_no: string;
};
const SELECT = 'select k.*, e.student_id, e.reg_no from certificates k join enrollments e on e.id = k.enrollment_id';

export const toRecord = (c: CertRow): CertificateRecord => ({
  id: c.cert_no, serialNo: c.serial_no, name: c.name, guardianName: c.guardian_name, photoUrl: `/api/certificates/photo/${c.photo_id}`, photoId: c.photo_id, program: c.program, hours: c.hours,
  fromDate: c.from_date, toDate: c.to_date, grade: c.grade, conduct: c.conduct, centreId: c.centre_id, issued: c.issued_on,
});
/** Fields anyone may see on /verify. Never the phone, email or registration number. */
export function publicView(c: CertRow): PublicCertificate {
  const { photoId: _photoId, ...view } = toRecord(c);
  return view;
}

export const findByNumber = (no: string) => one<CertRow>(`${SELECT} where k.cert_no = $1`, [no.trim().toUpperCase()]);
export const getCertificate = (id: string) => one<CertRow>(`${SELECT} where k.id = $1`, [id]);

/** Issued certificates of one learner, with the email on record. Erased students are never found. */
export async function findForLearner(name: string, type: LookupType, value: string) {
  const column = { mobile: 's.phone', email: 'lower(s.email)', reg: 'lower(e.reg_no)' }[type];
  const v = type === 'mobile' ? normalizePhone(value) : value.trim().toLowerCase();
  if (!column || !v || !name.trim()) return [];
  return rows<CertRow & { email: string }>(
    `select k.*, e.student_id, e.reg_no, s.email from certificates k join enrollments e on e.id = k.enrollment_id join students s on s.id = e.student_id
     where k.status = 'issued' and s.erased_at is null and s.email <> '' and ${column} = $1 and lower(regexp_replace($2, '\\s+', ' ', 'g')) in (lower(k.name), lower(s.name)) order by k.issued_on desc`, [v, name.trim()]);
}

export function listCertificates(q: string, page: number | 'all' = 1) {
  return rows<CertRow & { total: number }>(
    `select k.*, e.student_id, e.reg_no, count(*) over () total from certificates k join enrollments e on e.id = k.enrollment_id
     where $1 = '' or concat_ws(' ', k.cert_no, k.serial_no, k.name, k.program, e.reg_no) ilike $2 order by k.created_at desc, k.cert_no desc ${page === 'all' ? '' : `limit 50 offset ${(page - 1) * 50}`}`, [q, `%${q.replace(/[\\%_]/g, '\\$&')}%`]);
}

/** Adds n to the digits at the end: 'A-0099' + 1 = 'A-0100'. */
export function addToSerial(serial: string, n: number) {
  const m = serial.match(/^(.*?)(\d+)$/);
  if (!m) throw new UserError('The NSIC serial number must end in a number.');
  return m[1] + String(BigInt(m[2]) + BigInt(n)).padStart(m[2].length, '0');
}

export type Draft = { enrollment: Enrollment; serial: string; problem: string };

/** Everyone in a batch who passed and has no certificate yet, with what is still missing. `only` limits it to one enrollment. */
export async function draftCertificates(batchId: string, only: string | null, firstSerial: string, on?: Db) {
  const batch = await getBatch(batchId, on);
  if (!batch) throw new UserError('This batch no longer exists.');
  const list = (await batchEnrollments(batchId, on)).filter((e) => e.status === 'completed' && !e.cert_id && (!only || e.id === only));
  const serials = firstSerial ? list.map((_, i) => addToSerial(firstSerial, i)) : [];
  const used = new Set((await rows<{ serial_no: string }>('select serial_no from certificates where centre_id = $1 and serial_no = any($2)', [batch.centre_id, serials], on)).map((r) => r.serial_no));
  const course = await one<{ title: string; hours: number }>('select title, hours from courses where id = $1', [batch.course_id], on);
  const drafts: Draft[] = list.map((e, i) => {
    const missing = [!e.guardian_name && 'parent’s name', !e.student_photo && 'photo', !e.grade && 'grade'].filter(Boolean);
    return { enrollment: e, serial: serials[i] ?? '', problem: missing.length ? `Missing: ${missing.join(', ')}` : used.has(serials[i]) ? `Serial number ${serials[i]} is already used` : '' };
  });
  return { batch, course: course!, drafts };
}

export async function issueCertificates(admin: Admin, batchId: string, only: string | null, form: FormData) {
  const first = text(form.get('serial'), 30);
  const issuedOn = dateOrNull(form.get('issued_on'), 'Issue date');
  if (!first) throw new UserError('Enter the NSIC serial number.');
  if (!issuedOn) throw new UserError('Enter the issue date.');
  if (issuedOn > today()) throw new UserError('The issue date is in the future.');
  try {
    return await transaction(async (tx) => {
      await tx.query('select 1 from batches where id = $1 for update', [batchId]);
      const { batch, course, drafts } = await draftCertificates(batchId, only, first, tx);
      if (!drafts.length) throw new UserError('Nobody here is waiting for a certificate.');
      // The list must be the one that was previewed, or serial numbers could go to the wrong people.
      if (text(form.get('people'), 40000) !== drafts.map((d) => d.enrollment.id).join(',')) throw new UserError('The list of students changed since the preview. Check the preview again.');
      const bad = drafts.find((d) => d.problem);
      if (bad) throw new UserError(`${bad.enrollment.student}: ${bad.problem}.`);
      if (issuedOn < batch.end_date!) throw new UserError('The issue date is before the end of the batch.');
      const year = Number(issuedOn.slice(0, 4));
      for (const { enrollment: e, serial } of drafts) {
        const n = (await one<{ last_no: number }>('insert into certificate_counters (year, last_no) values ($1, 1) on conflict (year) do update set last_no = certificate_counters.last_no + 1 returning last_no', [year], tx))!.last_no;
        const no = `BXL/${year}/${String(n).padStart(4, '0')}`;
        const row = await one<{ id: string }>(
          `insert into certificates (cert_no, serial_no, enrollment_id, name, guardian_name, photo_id, program, hours, from_date, to_date, grade, conduct, centre_id, issued_on)
           values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14) returning id`,
          [no, serial, e.id, e.student, e.guardian_name, e.student_photo, course.title, course.hours, batch.start_date, batch.end_date, e.grade, e.conduct, batch.centre_id, issuedOn], tx);
        await audit(admin, 'issue', 'certificate', row!.id, no, null, tx);
      }
      return drafts.length;
    });
  } catch (e) {
    if (isUniqueViolation(e, 'certificates_centre_id_serial_no_key')) throw new UserError('One of these serial numbers was just used. Check the preview again.');
    throw e;
  }
}

export async function correctCertificate(admin: Admin, id: string, form: FormData) {
  const next = {
    name: text(form.get('name'), 120), guardian_name: text(form.get('guardian_name'), 120), program: text(form.get('program'), 200), hours: whole(form.get('hours'), 'Hours', 1, 2000),
    from_date: dateOrNull(form.get('from_date'), 'From date'), to_date: dateOrNull(form.get('to_date'), 'To date'), grade: text(form.get('grade'), 10), conduct: pick(form.get('conduct'), conducts, 'conduct'),
    centre_id: pick(form.get('centre_id'), keys(centres), 'centre'), serial_no: text(form.get('serial_no'), 30), issued_on: dateOrNull(form.get('issued_on'), 'Issue date'),
  };
  if (Object.values(next).some((v) => !v)) throw new UserError('Every field on a certificate must be filled in.');
  if (next.to_date! < next.from_date!) throw new UserError('The training end date is before the start date.');
  const photo = form.get('photo');
  try {
    await transaction(async (tx) => {
      const before = await one<CertRow>('select * from certificates where id = $1 for update', [id], tx);
      if (!before) throw new UserError('This certificate no longer exists.');
      if (before.status === 'cancelled') throw new UserError('A cancelled certificate cannot be changed.');
      const photoId = hasFile(photo) ? await savePhoto(photo, tx) : before.photo_id;
      await tx.query('update certificates set name = $2, guardian_name = $3, program = $4, hours = $5, from_date = $6, to_date = $7, grade = $8, conduct = $9, centre_id = $10, serial_no = $11, issued_on = $12, photo_id = $13 where id = $1', [id, ...Object.values(next), photoId]);
      await audit(admin, 'correct', 'certificate', id, before.cert_no, { ...diff({ ...before }, next), ...(photoId !== before.photo_id ? { photo: ['', 'new photo'] } : {}) }, tx);
      if (photoId !== before.photo_id) await deleteUnusedFiles([before.photo_id], tx);
    });
  } catch (e) {
    if (isUniqueViolation(e)) throw new UserError('This serial number is already used at that centre.');
    throw e;
  }
}

export async function cancelCertificate(admin: Admin, id: string, reason: string) {
  if (!reason) throw new UserError('Enter the reason. It is kept in the admin and not shown to the public.');
  await transaction(async (tx) => {
    const c = await one<{ cert_no: string }>(`update certificates set status = 'cancelled', cancel_reason = $2, cancelled_at = now() where id = $1 and status = 'issued' returning cert_no`, [id, reason], tx);
    if (!c) throw new UserError('This certificate is already cancelled.');
    await audit(admin, 'cancel', 'certificate', id, c.cert_no, null, tx);
  });
}

export async function nextNumber(year: number) {
  return ((await one<{ last_no: number }>('select last_no from certificate_counters where year = $1', [year]))?.last_no ?? 0) + 1;
}

/** Moves numbering forward, for example when certificates were issued before this system. It can never go back. */
export async function setNextNumber(admin: Admin, year: number, next: number) {
  await transaction(async (tx) => {
    const done = await one('insert into certificate_counters (year, last_no) values ($1, $2) on conflict (year) do update set last_no = $2 where certificate_counters.last_no <= $2 returning year', [year, next - 1], tx);
    if (!done) throw new UserError('Lower numbers have already been used this year. The next number can only go up.');
    await audit(admin, 'edit', 'settings', '', `Next certificate number: BXL/${year}/${String(next).padStart(4, '0')}`, null, tx);
  });
}

/** For /verify: certificates of the person whose registered name and mobile number or email both match. */
export async function findByPerson(name: string, contact: string) {
  const email = contact.includes('@');
  const v = email ? contact.trim().toLowerCase() : normalizePhone(contact);
  if (!v || !name.trim()) return [];
  return rows<CertRow>(
    `select k.*, e.student_id, e.reg_no from certificates k join enrollments e on e.id = k.enrollment_id join students s on s.id = e.student_id
     where s.erased_at is null and ${email ? 'lower(s.email)' : 's.phone'} = $1 and lower(regexp_replace($2, '\\s+', ' ', 'g')) in (lower(k.name), lower(s.name))
     order by k.status desc, k.issued_on desc limit 50`, [v, name.trim()]);
}

export type CheckResult = PublicCertificate | { id: string; cancelledOn: string };
/** What /verify shows for a certificate. A cancelled one gives away nothing but its number and date. */
export const checkResult = (c: CertRow): CheckResult => (c.status === 'cancelled' ? { id: c.cert_no, cancelledOn: c.cancelled_at!.toISOString() } : publicView(c));
