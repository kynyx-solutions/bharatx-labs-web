import { db, one, rows, transaction } from '@/lib/db';
import { keys, leadStatuses, leadTypes, type LeadStatus, type LeadType } from '@/lib/labels';
import { audit, diff, type Admin } from './audit';
import { deleteUnusedFiles, hasFile, saveResume } from './files';
import { allow } from './limits';
import { sendAlert } from './mail';
import { dateOrNull, isEmail, isPhone, normalizePhone, pick, text, today, UserError } from './util';

export type Lead = {
  id: string; type: LeadType; name: string; phone: string; email: string; org: string; message: string; extra: Record<string, string>;
  file_id: string | null; status: LeadStatus; follow_up_on: string | null; student_id: string | null; alert_sent: boolean | null; created_at: Date; updated_at: Date;
};

const EXTRA = ['program', 'role', 'topics', 'linkedin'] as const;

/** Name of the hidden field that people never see and spam programs fill in. */
export const TRAP = 'company_website';

/** Saves a website form. Suspected spam is kept with the status Spam, never thrown away. */
export async function createLeadFromForm(form: Record<string, unknown>, resume?: unknown) {
  const type = pick(form.type, ['learn', 'campus', 'team', 'solution', 'notify', 'careers', 'newsletter'] as const, 'enquiry type');
  const lead = {
    type, name: text(form.name, 120), phone: normalizePhone(form.phone), email: text(form.email, 160).toLowerCase(), org: text(form.org, 160), message: text(form.message, 4000),
    extra: Object.fromEntries(EXTRA.map((k) => [k, text(form[k], 300)]).filter(([, v]) => v)) as Record<string, string>,
  };
  const needs = { newsletter: ['email'], notify: ['phone', 'program'] }[type as string] ?? ['name', 'phone', 'email'];
  if (needs.includes('name') && !lead.name) throw new UserError('Enter your name.');
  if (needs.includes('phone') && !isPhone(lead.phone)) throw new UserError('Enter a valid phone number with 10 digits.');
  if (needs.includes('email') && !isEmail(lead.email)) throw new UserError('Enter a valid email address.');
  if (needs.includes('program') && !lead.extra.program) throw new UserError('Tell us which program you want.');
  if (!(await allow(`lead:${lead.phone || lead.email}`, 6, 10))) throw new UserError('We already have your details. Please try again in a few minutes.');

  if (type === 'newsletter' && (await one(`select 1 from leads where type = 'newsletter' and email = $1`, [lead.email]))) return;

  const spam = Boolean(text(form[TRAP]));
  const id = await transaction(async (tx) => {
    const fileId = hasFile(resume) ? await saveResume(resume, tx) : null;
    const row = await one<{ id: string }>(
      `insert into leads (type, name, phone, email, org, message, extra, file_id, status, alert_sent) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) returning id`,
      [type, lead.name, lead.phone, lead.email, lead.org, lead.message, JSON.stringify(lead.extra), fileId, spam ? 'spam' : 'new', spam || type === 'newsletter' ? null : false], tx,
    );
    return row!.id;
  });
  if (spam || type === 'newsletter') return;

  const sent = await sendAlert(`New ${leadTypes[type].toLowerCase()} enquiry: ${lead.name || lead.phone}`, [
    ['Name', lead.name], ['Phone', lead.phone], ['Email', lead.email], ['Organisation', lead.org], ...EXTRA.map((k): [string, string] => [k[0].toUpperCase() + k.slice(1), lead.extra[k] ?? '']), ['Message', lead.message],
  ], `/admin/leads/${id}`);
  if (sent) await db.query('update leads set alert_sent = true where id = $1', [id]).catch((e) => console.error('[leads]', e.message));
}

export type LeadFilter = { q?: string; status?: string; type?: string; since?: string; due?: boolean };

/** Newsletter sign-ups appear only when that type is chosen. */
function where(f: LeadFilter) {
  const parts: string[] = [];
  const values: unknown[] = [];
  const add = (sql: string, v: unknown) => { values.push(v); parts.push(sql.replaceAll('?', `$${values.length}`)); };
  if (f.type && f.type in leadTypes) add('l.type = ?', f.type);
  else parts.push(`l.type <> 'newsletter'`);
  if (f.status && f.status in leadStatuses) add('l.status = ?', f.status);
  else if (f.type !== 'newsletter') parts.push(`l.status <> 'spam'`);
  if (f.due) add(`l.follow_up_on <= ? and l.status not in ('closed', 'spam', 'enrolled')`, today());
  if (f.since && /^\d+$/.test(f.since)) add(`l.created_at > now() - ? * interval '1 day'`, Number(f.since));
  if (f.q) add(`concat_ws(' ', l.name, l.phone, l.email, l.org, l.message, l.extra->>'program') ilike ?`, `%${f.q.replace(/[\\%_]/g, '\\$&')}%`);
  return { sql: parts.join(' and '), values };
}

export const PAGE = 50;

export async function listLeads(f: LeadFilter, page = 1) {
  const w = where(f);
  const [list, total] = await Promise.all([
    rows<Lead>(`select l.* from leads l where ${w.sql} order by l.created_at desc limit ${PAGE} offset ${(page - 1) * PAGE}`, w.values),
    one<{ n: number }>(`select count(*) n from leads l where ${w.sql}`, w.values),
  ]);
  return { list, total: total!.n };
}
export const allLeads = (f: LeadFilter) => {
  const w = where(f);
  return rows<Lead>(`select l.* from leads l where ${w.sql} order by l.created_at desc`, w.values);
};

export const getLead = (id: string) => one<Lead>('select * from leads where id = $1', [id]);
export const leadNotes = (id: string) => rows<{ id: string; body: string; created_at: Date }>('select id, body, created_at from lead_notes where lead_id = $1 order by created_at desc', [id]);

/** Other leads and students with the same phone or email. */
export async function related(lead: Lead) {
  const args = [lead.id, lead.phone, lead.email];
  const [others, students] = await Promise.all([
    rows<Lead>(`select * from leads where id <> $1 and (($2 <> '' and phone = $2) or ($3 <> '' and email = $3)) order by created_at desc limit 20`, args),
    rows<{ id: string; name: string }>(`select id, name from students where $1::uuid is not null and (($2 <> '' and phone = $2) or ($3 <> '' and lower(email) = $3)) order by created_at desc limit 5`, args),
  ]);
  return { others, students };
}

export async function addLead(admin: Admin, form: FormData) {
  const lead = { name: text(form.get('name'), 120), phone: normalizePhone(form.get('phone')), email: text(form.get('email'), 160).toLowerCase(), org: text(form.get('org'), 160), message: text(form.get('message'), 4000), program: text(form.get('program'), 200) };
  if (!lead.name) throw new UserError('Enter a name.');
  if (!lead.phone && !lead.email) throw new UserError('Enter a phone number or an email.');
  if (lead.phone && !isPhone(lead.phone)) throw new UserError('Enter a valid phone number with 10 digits.');
  if (lead.email && !isEmail(lead.email)) throw new UserError('Enter a valid email address.');
  const row = await one<{ id: string }>(`insert into leads (type, name, phone, email, org, message, extra) values ('manual', $1, $2, $3, $4, $5, $6) returning id`, [
    lead.name, lead.phone, lead.email, lead.org, lead.message, JSON.stringify(lead.program ? { program: lead.program } : {}),
  ]);
  await audit(admin, 'add', 'lead', row!.id, 'Added a lead by hand');
  return row!.id;
}

/** Status, follow-up date and an optional note, saved together. */
export async function updateLead(admin: Admin, id: string, form: FormData) {
  const next = { status: pick(form.get('status'), keys(leadStatuses), 'status'), follow_up_on: dateOrNull(form.get('follow_up_on'), 'Follow-up date') };
  const note = text(form.get('note'), 4000);
  await transaction(async (tx) => {
    const before = await one<Lead>('select * from leads where id = $1 for update', [id], tx);
    if (!before) throw new UserError('This lead no longer exists.');
    const changes = diff({ status: before.status, follow_up_on: before.follow_up_on }, next);
    if (Object.keys(changes).length) {
      await tx.query('update leads set status = $2, follow_up_on = $3 where id = $1', [id, next.status, next.follow_up_on]);
      await audit(admin, 'edit', 'lead', id, `Lead: ${leadStatuses[next.status]}`, changes, tx);
    }
    if (note) await tx.query('insert into lead_notes (lead_id, body) values ($1, $2)', [id, note]);
  });
}

export async function deleteLead(admin: Admin, id: string) {
  await transaction(async (tx) => {
    const gone = await one<{ file_id: string | null }>('delete from leads where id = $1 returning file_id', [id], tx);
    if (!gone) return;
    await deleteUnusedFiles([gone.file_id], tx);
    await tx.query(`update audit_log set changes = null where entity = 'lead' and entity_id = $1`, [id]);
    await audit(admin, 'delete', 'lead', id, 'Deleted a lead', null, tx);
  });
}

/** Makes a student from a lead, or links the student who already has this name and phone or email. */
export async function convertLead(admin: Admin, id: string) {
  return transaction(async (tx) => {
    const lead = await one<Lead>('select * from leads where id = $1 for update', [id], tx);
    if (!lead) throw new UserError('This lead no longer exists.');
    if (lead.student_id) return lead.student_id;
    if (!lead.name) throw new UserError('This lead has no name. Add the student from the Students page.');
    const found = await one<{ id: string }>(
      `select id from students where erased_at is null and lower(name) = lower($1) and (($2 <> '' and phone = $2) or ($3 <> '' and lower(email) = $3)) order by created_at limit 1`, [lead.name, lead.phone, lead.email], tx,
    );
    const student = found ?? (await one<{ id: string }>('insert into students (name, phone, email, org) values ($1, $2, $3, $4) returning id', [lead.name, lead.phone, lead.email, lead.org], tx))!;
    await tx.query(`update leads set student_id = $2, status = 'enrolled' where id = $1`, [id, student.id]);
    await audit(admin, found ? 'link' : 'add', 'student', student.id, found ? 'Linked a lead to this student' : 'Student added from a lead', null, tx);
    return student.id;
  });
}
