// Made-up leads, students and batches for trying the admin on your own computer: `npm run db:demo`.
import './react-cache.mjs';
import { databaseUrl, isLocal } from './env.mjs';
import fs from 'node:fs';

if (!isLocal(databaseUrl())) { console.error('Demo data is only for a local database.'); process.exit(1); }

const { db, one } = await import('../lib/db');
const { createLeadFromForm } = await import('../lib/server/leads');
if (await one('select 1 from leads limit 1')) { console.error('This database already has leads, so nothing was added.'); process.exit(1); }

const day = (n: number) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(Date.now() + n * 864e5);
const course = async (slug: string) => (await one<{ id: string }>('select id from courses where slug = $1', [slug]))!.id;
const batch = async (slug: string, type: string, from: number, to: number, fee: number, seats: number, status: string) =>
  (await one<{ id: string }>(`insert into batches (course_id, type, start_date, end_date, class_time, fee, seats, status) values ($1, $2, $3, $4, '10 AM – 12 PM', $5, $6, $7) returning id`, [await course(slug), type, day(from), day(to), fee, seats, status]))!.id;

await createLeadFromForm({ type: 'learn', name: 'Demo Riya', phone: '9000000001', email: 'riya@example.com', message: 'Is there a weekend batch for Power BI?' });
await createLeadFromForm({ type: 'campus', name: 'Demo Principal', phone: '9000000002', email: 'principal@example.com', org: 'Demo College', message: 'AI training for 120 second-year students.' });
await createLeadFromForm({ type: 'notify', phone: '9000000003', program: 'Python for AI Beginners' });
await createLeadFromForm({ type: 'newsletter', email: 'news@example.com' });
await db.query(`update leads set status = 'contacted', follow_up_on = $1 where type = 'campus'`, [day(0)]);

const open = await batch('power-bi-with-ai-insights', 'Weekend', 14, 35, 4999, 50, 'open');
await batch('prompt-engineering-masterclass', 'Regular', 9, 13, 2999, 30, 'open');
const done = await batch('python-for-ai-beginners', 'Regular', -30, -10, 7999, 40, 'completed');
const photo = (await one<{ id: string }>(`insert into files (mime, name, data) values ('image/jpeg', 'sample.jpg', $1) returning id`, [fs.readFileSync('public/certificates/sample-photo.jpg')]))!.id;
const people: [string, string, string, string, string, string][] = [['Demo Aman', '9000000011', open, 'pending', '', '0'], ['Demo Neha', '9000000012', open, 'confirmed', '', '2000'], ['Demo Kabir', '9000000013', done, 'completed', 'A1', '7999'], ['Demo Sana', '9000000014', done, 'completed', 'A2', '5000']];
for (const [name, phone, batchId, status, grade, paid] of people) {
  const s = await one<{ id: string }>(`insert into students (name, guardian_name, phone, email, profile, photo_id) values ($1, 'Demo Parent', $2, $3, 'Student', $4) returning id`, [name, phone, `${name.split(' ')[1].toLowerCase()}@example.com`, photo]);
  const e = await one<{ id: string }>(`insert into enrollments (student_id, batch_id, status, grade, fee) select $1, id, $3, $4, fee from batches where id = $2 returning id`, [s!.id, batchId, status, grade]);
  if (paid !== '0') await db.query(`insert into payments (enrollment_id, amount, paid_on, method) values ($1, $2, $3, 'UPI')`, [e!.id, paid, day(-1)]);
}
await (await import('../lib/server/live')).copyToLive(db);
console.log('Demo data added.');
process.exit(0);
