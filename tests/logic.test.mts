import '../scripts/react-cache.mjs';
import '../scripts/env.mjs';
import { cleanDoc, docText, readingMinutes, type DocNode } from '../lib/post-doc';
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import pg from 'pg';
import { databaseUrl, isLocal } from '../scripts/env.mjs';
import { migrate } from '../scripts/db-migrate.mjs';

// Runs on the separate local database `bharatx_test`, which is emptied first.
const url = new URL(databaseUrl());
if (!isLocal(url.href)) throw new Error('Tests only run on a local database.');
url.pathname = '/bharatx_test';
process.env.DATABASE_URL = url.href;
delete process.env.SMTP_HOST;

type Mods = { db: typeof import('../lib/db'); auth: typeof import('../lib/server/auth'); leads: typeof import('../lib/server/leads'); courses: typeof import('../lib/server/courses'); batches: typeof import('../lib/server/batches'); students: typeof import('../lib/server/students'); certs: typeof import('../lib/server/certs'); util: typeof import('../lib/server/util'); otp: typeof import('../lib/otp'); csv: typeof import('../lib/server/csv'); files: typeof import('../lib/server/files'); reports: typeof import('../lib/server/reports'); posts: typeof import('../lib/server/posts'); slugs: typeof import('../lib/server/slugs'); seo: typeof import('../lib/server/seo'); pub: typeof import('../lib/server/publish') };
let m: Mods;
let admin: { id: string; email: string };
const day = (n: number) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const fd = (o: Record<string, string | File>) => { const f = new FormData(); Object.entries(o).forEach(([k, v]) => f.set(k, v)); return f; };
const png = (name = 'p.png') => new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, ...Buffer.from(name)])], name, { type: 'image/png' });
const fails = (p: Promise<unknown>, message: RegExp) => assert.rejects(p, (e: Error) => { assert.match(e.message, message); return true; });
const count = async (sql: string, v: unknown[] = []) => (await m.db.one<{ n: number }>(`select count(*) n from ${sql}`, v))!.n;

before(async () => {
  const c = new pg.Client(url.href);
  await c.connect();
  await c.query('drop schema public cascade; create schema public');
  await c.end();
  await migrate(url.href);
  m = { db: await import('../lib/db'), auth: await import('../lib/server/auth'), leads: await import('../lib/server/leads'), courses: await import('../lib/server/courses'), batches: await import('../lib/server/batches'), students: await import('../lib/server/students'), certs: await import('../lib/server/certs'), util: await import('../lib/server/util'), otp: await import('../lib/otp'), csv: await import('../lib/server/csv'), files: await import('../lib/server/files'), reports: await import('../lib/server/reports'), posts: await import('../lib/server/posts'), slugs: await import('../lib/server/slugs'), seo: await import('../lib/server/seo'), pub: await import('../lib/server/publish') };
  const { hashPassword } = await import('../lib/server/passwords.mjs');
  admin = (await m.db.one<{ id: string; email: string }>('insert into admins (email, password_hash) values ($1, $2) returning id, email', ['a@example.com', await hashPassword('correct horse battery')]))!;
});
after(() => (globalThis as unknown as { __pool: pg.Pool }).__pool.end());

const publish = () => m.pub.publishSite(admin);
const batch = async (o: Record<string, string> = {}, slug = 'python-for-ai-beginners') =>
  m.batches.saveBatch(admin, null, fd({ course_id: (await m.db.one<{ id: string }>('select id from courses where slug = $1', [slug]))!.id, type: 'Regular', start_date: day(5), end_date: day(25), class_time: '10 AM', centre_id: 'okhla', fee: '5000', seats: '2', status: 'open', ...o }));
const openBatch = async (...a: Parameters<typeof batch>) => { const id = await batch(...a); await publish(); return id; };
const seat = (batchId: string, name: string, phone: string, extra: Record<string, string | File> = {}) => m.students.requestSeat(fd({ batchId, name, guardianName: 'Parent', phone, email: `${phone}@example.com`, photo: png(name), ...extra }));
const enrollment = async (regNo: string) => (await m.db.one<{ id: string; student_id: string; status: string }>('select id, student_id, status from enrollments where reg_no = $1', [regNo]))!;
const set = (id: string, status: string, grade = '') => m.students.updateEnrollment(admin, id, fd({ status, fee: '5000', grade, conduct: 'Good' }));

test('login needs the right password, and signing out ends the session', async () => {
  await fails(m.auth.login('a@example.com', 'wrong', 'ip'), /not right/);
  await fails(m.auth.login('nobody@example.com', 'wrong', 'ip'), /not right/);
  const token = await m.auth.login('A@example.com', 'correct horse battery', 'ip');
  assert.equal((await m.auth.findSession(token))!.email, 'a@example.com');
  assert.equal(await m.auth.findSession(`${token}x`), null);
  await m.auth.endSession(token);
  assert.equal(await m.auth.findSession(token), null);
});

test('login pauses after repeated wrong passwords', async () => {
  for (let i = 0; i < 10; i++) await fails(m.auth.login('guess@example.com', 'wrong', `ip${i}`), /not right/);
  await fails(m.auth.login('guess@example.com', 'wrong', 'ip-x'), /Too many/);
});

test('forms are saved, checked, and spam is kept apart', async () => {
  await m.leads.createLeadFromForm({ type: 'learn', name: 'Riya', phone: '+91 90000 00001', email: 'R@Example.com' });
  const { list } = await m.leads.listLeads({ q: 'riya' });
  assert.equal(list[0].phone, '9000000001');
  assert.equal(list[0].email, 'r@example.com');
  assert.equal(list[0].alert_sent, false);
  await fails(m.leads.createLeadFromForm({ type: 'learn', name: 'X', phone: '12', email: 'x@example.com' }), /phone/);
  await fails(m.leads.createLeadFromForm({ type: 'bogus' }), /enquiry type/);
  await m.leads.createLeadFromForm({ type: 'learn', name: 'Bot', phone: '9000000002', email: 'b@example.com', company_website: 'x' });
  assert.equal((await m.leads.listLeads({ q: 'Bot' })).total, 0);
  assert.equal((await m.leads.listLeads({ q: 'Bot', status: 'spam' })).total, 1);
  await fails(m.leads.createLeadFromForm({ type: 'careers', name: 'C', phone: '9000000003', email: 'c@example.com' }, new File(['<script>'], 'cv.pdf', { type: 'application/pdf' })), /PDF/);
  assert.equal(await count(`leads where name = 'C'`), 0);
  assert.equal((await m.leads.listLeads({ q: '%' })).total, 0);
});

test('a lead becomes one student, even when converted twice', async () => {
  const lead = (await m.leads.listLeads({ q: 'riya' })).list[0];
  const id = await m.leads.convertLead(admin, lead.id);
  assert.equal(await m.leads.convertLead(admin, lead.id), id);
  assert.equal(await count('students'), 1);
});

test('courses: address is fixed once published, and used courses cannot be deleted', async () => {
  const form = (title: string) => fd({ title, blurb: 'b', cat: 'found', level: 'Beginner', days: '3', hours: '6', plan: '[]' });
  const id = await m.courses.saveCourse(admin, null, form('Demo Course'));
  await m.courses.saveCourse(admin, id, form('Better Course'));
  assert.equal((await m.courses.getCourseRow(id))!.slug, 'better-course');
  assert.equal(await m.courses.publicCourse('better-course'), null);
  await m.courses.setCourseStatus(admin, id, 'published');
  await m.courses.saveCourse(admin, id, form('Renamed Course'));
  assert.equal((await m.courses.getCourseRow(id))!.slug, 'better-course');
  assert.notEqual((await m.courses.getCourseRow(await m.courses.saveCourse(admin, null, form('Better Course'))))!.slug, 'better-course');
  const b = await batch({}, 'better-course');
  await fails(m.courses.deleteCourse(admin, id), /Archive it/);
  await fails(m.courses.setCourseStatus(admin, id, 'archived'), /open batches/);
  await m.batches.deleteBatch(admin, b);
  await m.courses.deleteCourse(admin, id);
  assert.equal(await m.courses.getCourseRow(id), null);
});

test('seats: only confirmed students count, and the last seat goes to one person', async () => {
  await fails(batch({ fee: '', start_date: '' }), /start date/);
  const b = await openBatch({ seats: '1' });
  const left = async () => (await m.batches.publicBatches()).find((x) => x.id === b)!.seatsLeft;
  const [one, two] = [await enrollment(await seat(b, 'One', '9100000001')), await enrollment(await seat(b, 'Two', '9100000002'))];
  assert.equal(await left(), 1);
  const results = await Promise.allSettled([set(one.id, 'confirmed'), set(two.id, 'confirmed')]);
  assert.deepEqual(results.map((r) => r.status).sort(), ['fulfilled', 'rejected']);
  assert.equal(await left(), 0);
  await fails(seat(b, 'Three', '9100000003'), /full/);
  assert.equal(await count(`students where name = 'Three'`), 0);
  await fails(seat(await batch({ start_date: day(-3) }), 'Late', '9100000004'), /no longer open/);
});

test('the public form never overwrites an existing student', async () => {
  const [a, b] = [await openBatch(), await openBatch()];
  const first = await enrollment(await seat(a, 'Same Person', '9200000001'));
  assert.equal(await seat(a, 'Same Person', '9200000001'), (await m.db.one<{ reg_no: string }>('select reg_no from enrollments where id = $1', [first.id]))!.reg_no);
  const second = await enrollment(await seat(b, 'same person', '9200000001', { guardianName: 'Someone Else' }));
  assert.equal(second.student_id, first.student_id);
  const s = (await m.students.getStudent(first.student_id))!;
  assert.equal(s.guardian_name, 'Parent');
  const [e] = await m.students.studentEnrollments(s.id);
  assert.match(e.note, /Someone Else/);
  assert.ok(e.photo_id && e.photo_id !== s.photo_id);
  await fails(seat(a, 'No Photo', '9200000002', { photo: new File(['hello'], 'x.png', { type: 'image/png' }) }), /JPG or PNG/);
});

test('certificates: numbers, serials, correction, cancelling and erasing', async () => {
  const b = await openBatch({ start_date: day(2), end_date: day(3), seats: '5' });
  const people = [];
  for (const [name, phone] of [['Asha Rao', '9300000001'], ['Bina Das', '9300000002']]) people.push(await enrollment(await seat(b, name, phone)));
  await fails(set(people[0].id, 'completed'), /grade/);
  for (const p of people) await set(p.id, 'completed', 'A1');
  await m.db.db.query('update batches set start_date = $2, end_date = $3 where id = $1', [b, day(-20), day(-5)]);
  const { drafts } = await m.certs.draftCertificates(b, null, '0099');
  assert.deepEqual(drafts.map((d) => [d.enrollment.student, d.serial, d.problem]), [['Asha Rao', '0099', ''], ['Bina Das', '0100', '']]);
  const form = (o = {}) => fd({ serial: '0099', issued_on: day(-1), people: drafts.map((d) => d.enrollment.id).join(), ...o });
  await fails(m.certs.issueCertificates(admin, b, null, form({ people: 'x' })), /changed since the preview/);
  const year = Number(day(-1).slice(0, 4));
  await m.certs.setNextNumber(admin, year, 41);
  await fails(m.certs.setNextNumber(admin, year, 40), /only go up/);
  assert.equal(await m.certs.issueCertificates(admin, b, null, form()), 2);
  const no = `BXL/${year}/0041`;
  const cert = (await m.certs.findByNumber(no.toLowerCase()))!;
  assert.equal(cert.name, 'Asha Rao');
  await fails(set(people[0].id, 'cancelled'), /already has a certificate/);
  assert.deepEqual(Object.keys(m.certs.publicView(cert)).filter((k) => /phone|mobile|email|reg|photoId/i.test(k)), []);

  // Name with mobile number or email: both must match
  assert.equal((await m.certs.findByPerson('asha  rao', '+91 93000 00001')).length, 1);
  assert.equal((await m.certs.findByPerson('Asha Rao', '9300000001@EXAMPLE.com')).length, 1);
  assert.equal((await m.certs.findByPerson('Asha Rao', '9300000002')).length, 0);
  assert.equal((await m.certs.findByPerson('Bina Das', '9300000001')).length, 0);
  assert.equal((await m.certs.findForLearner('Asha Rao', 'mobile', '9300000001')).length, 1);

  const fields = { name: 'Asha R Rao', guardian_name: 'Parent', program: cert.program, hours: '30', from_date: cert.from_date, to_date: cert.to_date, grade: 'A2', conduct: 'Good', centre_id: 'okhla', serial_no: '0100', issued_on: cert.issued_on };
  await fails(m.certs.correctCertificate(admin, cert.id, fd(fields)), /already used/);
  await m.certs.correctCertificate(admin, cert.id, fd({ ...fields, serial_no: '0099' }));
  assert.equal((await m.certs.findByNumber(no))!.name, 'Asha R Rao');

  await fails(m.certs.cancelCertificate(admin, cert.id, ''), /reason/);
  await m.certs.cancelCertificate(admin, cert.id, 'Wrong name');
  assert.deepEqual(Object.keys(m.certs.checkResult((await m.certs.findByNumber(no))!)), ['id', 'cancelledOn']);
  assert.equal((await m.certs.findForLearner('Asha Rao', 'mobile', '9300000001')).length, 0);
  assert.match((await m.certs.draftCertificates(b, null, '0099')).drafts[0].problem, /already used/);
  await m.certs.issueCertificates(admin, b, null, fd({ serial: '0101', issued_on: day(-1), people: people[0].id }));
  assert.ok(await m.certs.findByNumber(`BXL/${year}/0043`));

  await m.students.eraseStudent(admin, people[1].student_id);
  assert.equal((await m.students.getStudent(people[1].student_id))!.phone, '');
  assert.equal((await m.certs.findByNumber(`BXL/${year}/0042`))!.name, 'Bina Das');
  assert.equal((await m.certs.findByPerson('Bina Das', '9300000002')).length, 0);
  assert.equal(await count(`audit_log where changes::text ilike '%9300000002%' or summary ilike '%Bina%'`), 0);
});

test('payments add up and cannot be in the future', async () => {
  const e = await enrollment(await seat(await openBatch(), 'Payer', '9400000001'));
  const pay = (amount: string, paid_on = day(-1)) => m.students.addPayment(admin, e.id, fd({ amount, paid_on, method: 'UPI' }));
  await pay('1,500.50');
  await pay('500');
  await fails(pay('0'), /amount/);
  await fails(pay('-5'), /number/);
  await fails(pay('5', day(3)), /future/);
  assert.equal((await m.students.studentEnrollments(e.student_id))[0].paid, 2000.5);
});

test('one-time codes expire after use and after five wrong tries', async () => {
  await m.otp.issueOtp('k');
  assert.equal(await m.otp.checkOtp('k', '000000'), 'wrong');
  assert.equal(await m.otp.checkOtp('k', '123456'), 'ok');
  assert.equal(await m.otp.checkOtp('k', '123456'), 'expired');
  await m.otp.issueOtp('k');
  for (let i = 0; i < 5; i++) await m.otp.checkOtp('k', '000000');
  assert.equal(await m.otp.checkOtp('k', '123456'), 'locked');
});

test('downloads cannot carry formulas', async () => {
  const csv = await m.csv.csvResponse('x.csv', ['a'], [['=1+1'], ['say "hi"'], [-5]]).text();
  assert.match(csv, /"'=1\+1"/);
  assert.match(csv, /"say ""hi"""/);
  assert.match(csv, /"-5"/);
});

test('course photos: public only while a course uses them, and student photos never are', async () => {
  const form = (o: Record<string, string | File> = {}) => fd({ title: 'Photo Course', blurb: 'b', cat: 'found', level: 'Beginner', days: '3', hours: '6', plan: '[]', ...o });
  const id = await m.courses.saveCourse(admin, null, form({ photo: png('one') }));
  const first = (await m.courses.getCourseRow(id))!.photo_id!;
  assert.ok(await m.files.getPublicPhoto(first));
  await m.courses.saveCourse(admin, id, form());
  assert.equal((await m.courses.getCourseRow(id))!.photo_id, first);
  await m.courses.saveCourse(admin, id, form({ photo: png('two') }));
  assert.equal(await m.files.getFile(first), null);
  const second = (await m.courses.getCourseRow(id))!.photo_id!;
  await m.courses.saveCourse(admin, id, form({ remove_photo: 'on' }));
  assert.equal(await m.files.getFile(second), null);
  await m.courses.saveCourse(admin, id, form({ photo: png('three') }));
  const third = (await m.courses.getCourseRow(id))!.photo_id!;
  await m.courses.deleteCourse(admin, id);
  assert.equal(await m.files.getFile(third), null);
  const student = (await m.db.one<{ photo_id: string }>('select photo_id from students where photo_id is not null limit 1'))!;
  assert.ok(await m.files.getFile(student.photo_id));
  assert.equal(await m.files.getPublicPhoto(student.photo_id), null);
  await fails(m.courses.saveCourse(admin, null, form({ faqs: JSON.stringify([{ title: 'Question?', detail: '' }]) })), /needs an answer/);
});

test('courses keep the order the admin sets, and a course missing from the list goes last', async () => {
  const ids = (await m.courses.listCourses()).filter((c) => !c.flagship).map((c) => c.id);
  const wanted = [ids[2], ids[0], ...ids.slice(3)];
  await m.courses.saveCourseOrder(admin, JSON.stringify(wanted));
  assert.deepEqual((await m.courses.listCourses()).filter((c) => !c.flagship).map((c) => c.id), [...wanted, ids[1]]);
  await fails(m.courses.saveCourseOrder(admin, '["x"]'), /could not be read/);
});

test('the dashboard counts by month in India and leaves out spam, newsletter and careers', async () => {
  const before = await m.reports.report(3);
  const lead = (type: string, status: string, at: string) => m.db.db.query(`insert into leads (type, name, status, created_at) values ($1, 'R', $2, ${at})`, [type, status]);
  const month = `(date_trunc('month', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata')`;
  await lead('learn', 'new', `${month} + interval '1 minute'`);
  await lead('learn', 'new', `${month} - interval '1 minute'`);
  await lead('learn', 'spam', 'now()');
  await lead('newsletter', 'new', 'now()');
  await lead('careers', 'new', 'now()');
  await lead('learn', 'new', `now() - interval '5 months'`);
  const after = await m.reports.report(3);
  assert.equal(after.byMonth.length, 3);
  assert.deepEqual(after.byMonth.map((x, i) => x.enquiries - before.byMonth[i].enquiries), [0, 1, 1]);
  assert.equal((await m.reports.report(12)).enquiries, after.enquiries + 1);
});

const article = (text: string, extra: object[] = []) => JSON.stringify({ type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text }] }, ...extra] });
const post = (o: Record<string, string | File> = {}) => fd({ title: 'First Post', excerpt: 'Short words', category: 'basics', when: 'draft', body: article('Hello there'), ...o });

test('articles keep only safe parts', () => {
  const link = (href: string) => ({ type: 'text', text: 'x', marks: [{ type: 'link', attrs: { href, onclick: 'y' } }, { type: 'script' }] });
  const photo = '/media/0b8b0a3e-0000-4000-8000-000000000000';
  const doc = cleanDoc({ type: 'doc', content: [
    { type: 'paragraph', content: [link('https://a.example'), link('javascript:alert(1)'), link('//evil.example'), link('/academy')] },
    { type: 'image', attrs: { src: 'https://a.example/x.png' } }, { type: 'image', attrs: { src: photo, alt: 'A', onerror: 'y' } },
    { type: 'heading', attrs: { level: 1 }, content: [{ type: 'text', text: 'Big' }] }, { type: 'iframe', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'kept words' }] }] },
  ] });
  assert.deepEqual(doc.content![0].content!.map((t) => t.marks), [[{ type: 'link', attrs: { href: 'https://a.example' } }], undefined, undefined, [{ type: 'link', attrs: { href: '/academy' } }]]);
  assert.deepEqual(doc.content!.slice(1), [{ type: 'image', attrs: { src: photo, alt: 'A' } }, { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Big' }] }, { type: 'paragraph', content: [{ type: 'text', text: 'kept words' }] }]);
  assert.deepEqual(cleanDoc(null), { type: 'doc', content: [] });
  assert.equal(readingMinutes(cleanDoc(JSON.parse(article('word '.repeat(1000))))), 5);
});

test('posts: every example post starts with a photo and its credit, and a new photo drops the old credit', async () => {
  const all = (await m.posts.listPosts()).filter((p) => p.cover_id);
  assert.equal(all.length, 10);
  for (const p of all) assert.ok(p.cover_alt && p.cover_credit && p.cover_source.startsWith('https://') && (await m.files.getPublicPhoto(p.cover_id!)), p.slug);
  const credit = { cover_credit: 'A. Kumar, CC BY 2.0', cover_source: 'https://example.com/a' };
  const jpg = () => new File([Buffer.from([0xff, 0xd8, 0xff, 0xe0])], 'a.jpg');
  const id = await m.posts.savePost(admin, null, post({ title: 'Photo Post', photo: jpg(), ...credit }));
  await m.posts.savePost(admin, id, post({ title: 'Photo Post', ...credit }));
  assert.equal((await m.posts.getPost(id))!.cover_credit, credit.cover_credit);
  await m.posts.savePost(admin, id, post({ title: 'Photo Post', photo: jpg(), ...credit }));
  const p = (await m.posts.getPost(id))!;
  assert.deepEqual([p.cover_credit, p.cover_source], ['', '']);
  await fails(m.posts.savePost(admin, id, post({ title: 'Photo Post', cover_source: 'javascript:alert(1)' })), /https/);
  await m.posts.deletePost(admin, id);
});

test('posts: the example articles are complete, stay drafts and link to pages that exist', async () => {
  const all = (await m.posts.listPosts()).filter((p) => p.cover_id);
  const pages = new Set([...(await m.db.rows<{ slug: string }>('select slug from courses')).map((c) => `/academy/${c.slug}`), ...all.map((p) => `/blog/${p.slug}`)]);
  const links = (n: DocNode): string[] => [...(n.marks ?? []).flatMap((k) => (k.type === 'link' ? [k.attrs.href] : [])), ...(n.content ?? []).flatMap(links)];
  assert.equal(all.length, 10);
  for (const p of all) {
    assert.equal(p.status, 'draft');
    assert.ok(readingMinutes(p.body) >= 3, p.slug);
    assert.deepEqual(cleanDoc(p.body), p.body, `${p.slug} uses only allowed parts`);
    assert.doesNotMatch(docText(p.body), /\*\*|\]\(|```|^#/m, p.slug);
    for (const l of links(p.body)) assert.ok(l.startsWith('https://') || pages.has(l), `${p.slug}: ${l}`);
  }
});

test('posts: drafts and scheduled posts are not public, and an empty post cannot be published', async () => {
  const seen = async (slug: string) => { await publish(); return Boolean(await m.posts.publicPost(slug)); };
  await fails(m.posts.savePost(admin, null, post({ when: 'now', body: article('  ') })), /Write the article/);
  await fails(m.posts.savePost(admin, null, post({ when: 'now', excerpt: '' })), /summary/);
  const id = await m.posts.savePost(admin, null, post());
  assert.equal(await seen('first-post'), false);
  const time = (h: number) => new Date(Date.now() + h * 36e5 + 5.5 * 36e5).toISOString().slice(0, 16);
  await m.posts.savePost(admin, id, post({ when: 'date', publish_at: time(2) }));
  assert.equal(m.posts.postState((await m.posts.getPost(id))!), 'scheduled');
  assert.equal(await seen('first-post'), false);
  await m.posts.savePost(admin, id, post({ when: 'date', publish_at: time(-2) }));
  assert.equal(await seen('first-post'), true);
  const at = (await m.posts.getPost(id))!.publish_at!.getTime();
  await m.posts.savePost(admin, id, post({ when: 'now', title: 'Renamed Post' }));
  const p = (await m.posts.getPost(id))!;
  assert.equal(p.publish_at!.getTime(), at, 'saving a published post keeps its date');
  assert.equal(m.posts.toCard({ ...p, publish_at: new Date('2026-12-26T22:00:00Z') }).date, '2026-12-27', 'the date is the one in India');
  assert.equal(p.slug, 'first-post', 'a new title does not move a published post');
  await m.posts.setPostStatus(admin, id, 'draft');
  assert.equal(await seen('first-post'), false);
  await m.posts.deletePost(admin, id);
});

const moved = async (...a: Parameters<typeof m.slugs.movedTo>) => { await publish(); return m.slugs.movedTo(...a); };
test('a changed address forwards, and forwarding ends when the page is hidden or the address is used again', async () => {
  const id = await m.posts.savePost(admin, null, post({ title: 'Old Name', when: 'now' }));
  await m.posts.savePost(admin, id, post({ title: 'Old Name', when: 'now', slug: 'New Name!' }));
  await m.posts.savePost(admin, id, post({ title: 'Old Name', when: 'now', slug: 'newest' }));
  assert.equal((await moved('post', 'old-name'))!.slug, 'newest');
  assert.equal((await moved('post', 'new-name'))!.slug, 'newest');
  await m.posts.setPostStatus(admin, id, 'draft');
  assert.equal(await moved('post', 'old-name'), null);
  await m.posts.setPostStatus(admin, id, 'published');
  await m.posts.savePost(admin, id, post({ title: 'Old Name', when: 'now', slug: 'old-name' }));
  assert.equal(await moved('post', 'old-name'), null, 'a page never forwards to itself');
  const other = await m.posts.savePost(admin, null, post({ title: 'Other', when: 'now' }));
  await fails(m.posts.savePost(admin, other, post({ title: 'Other', when: 'now', slug: 'old-name' })), /already in use/);
  await m.posts.deletePost(admin, id);
  assert.equal(await moved('post', 'newest'), null);

  const course = fd({ title: 'Address Course', blurb: 'b', cat: 'found', level: 'Beginner', days: '3', hours: '6', plan: '[]' });
  const c = await m.courses.saveCourse(admin, null, course);
  course.set('slug', 'professional-certificate');
  await fails(m.courses.saveCourse(admin, c, course), /already in use/);
  await m.courses.setCourseStatus(admin, c, 'published');
  course.set('slug', 'moved-course');
  await m.courses.saveCourse(admin, c, course);
  assert.equal((await moved('course', 'address-course'))!.slug, 'moved-course');
  assert.equal((await m.courses.publicCourse('moved-course'))!.key, 'address-course');
});

test('blog photos are public, and unused ones are removed after a week', async () => {
  const add = async (days: number) => { const id = await m.files.savePublicPhoto(png()); await m.db.db.query(`update files set created_at = now() - $2 * interval '1 day' where id = $1`, [id, days]); return id; };
  const [inText, fresh, unused] = [await add(9), await add(1), await add(9)];
  const id = await m.posts.savePost(admin, null, post({ title: 'With photo', body: article('Hi', [{ type: 'image', attrs: { src: `/media/${inText}`, alt: '' } }]) }));
  await m.files.sweepPhotos();
  assert.ok(await m.files.getPublicPhoto(inText));
  assert.ok(await m.files.getPublicPhoto(fresh));
  assert.equal(await m.files.getFile(unused), null);
  await m.posts.deletePost(admin, id);
  assert.equal(await m.files.getFile(inText), null);
});

test('page texts for Google: own words, else the normal ones, and codes are checked', async () => {
  assert.match(String((await m.seo.pageMetadata('/about')).description), /practical AI systems/);
  await m.seo.savePageSeo(admin, '/about', fd({ seo_title: 'Who we are', seo_description: 'Own words' }));
  assert.match(String((await m.seo.pageMetadata('/about')).description), /practical AI systems/, 'saving alone changes nothing');
  await publish();
  const meta = await m.seo.pageMetadata('/about');
  assert.deepEqual([meta.title, meta.description, meta.alternates!.canonical], [{ absolute: 'Who we are | BharatX Labs' }, 'Own words', '/about']);
  await fails(m.seo.savePageSeo(admin, '/nope', fd({})), /does not exist/);
  await fails(m.seo.saveSiteCodes(admin, fd({ verification: '', analytics: `G-1');alert(1)//` })), /starts with G-/);
  await m.seo.saveSiteCodes(admin, fd({ verification: '<meta name="google-site-verification" content="abcdefghijklmnopqrstuvwxyz123" />', analytics: 'g-ab12cd34' }));
  assert.equal((await m.seo.siteCodes()).analytics, '');
  await publish();
  assert.deepEqual(await m.seo.siteCodes(), { verification: 'abcdefghijklmnopqrstuvwxyz123', analytics: 'G-AB12CD34' });
});

test('courses and batches reach the website only with Publish, all together', async () => {
  await publish();
  const form = (o: Record<string, string | File> = {}) => fd({ title: 'Two Copies', blurb: 'b', cat: 'found', level: 'Beginner', days: '3', hours: '6', plan: '[]', fee: '1000', ...o });
  const id = await m.courses.saveCourse(admin, null, form({ photo: png('live') }));
  assert.deepEqual(await m.pub.waiting(), [], 'a draft is not waiting for anything');
  await m.courses.setCourseStatus(admin, id, 'published');
  const b = await batch({ fee: '1000' }, 'two-copies');
  assert.equal(await m.courses.publicCourse('two-copies'), null);
  await fails(seat(b, 'Early', '9400000001'), /no longer open/);
  assert.deepEqual((await m.pub.waiting()).map((c) => [c.group, c.what]).sort(), [['Batch', 'New'], ['Course', 'New']]);
  assert.equal(await publish(), 2);
  assert.equal((await m.courses.publicCourse('two-copies'))!.fee, 1000);

  // A higher fee and a new photo, saved only: visitors keep the old ones, and pay the fee they saw.
  const old = (await m.courses.getCourseRow(id))!.photo_id!;
  await m.courses.saveCourse(admin, id, form({ title: 'New name', fee: '3000', photo: png('next') }));
  await m.batches.saveBatch(admin, b, fd({ course_id: id, type: 'Regular', start_date: day(5), end_date: day(25), class_time: '10 AM', centre_id: 'okhla', fee: '3000', seats: '2', status: 'open' }));
  const course = (await m.courses.publicCourse('two-copies'))!;
  assert.deepEqual([course.title, course.fee, course.photo], ['Two Copies', 1000, `/media/${old}`]);
  assert.ok(await m.files.getPublicPhoto(old), 'the photo on the website stays');
  const reg = await seat(b, 'Payer', '9400000002');
  assert.equal((await m.db.one<{ fee: number }>('select fee from enrollments where reg_no = $1', [reg]))!.fee, 1000);
  const change = (await m.pub.waiting()).find((c) => c.kind === 'courses')!;
  assert.deepEqual([change.what, [...change.parts].sort()], ['Changed', ['fee', 'photo', 'title']]);
  await publish();
  assert.equal((await m.batches.publicBatches()).find((x) => x.id === b)!.fee, 3000);
  assert.deepEqual(await m.pub.waiting(), []);
  assert.equal(await publish(), 0);

  // Seats are counted at once. Moving courses is one change.
  assert.equal((await m.batches.publicBatches()).find((x) => x.id === b)!.seatsLeft, 2);
  await set((await enrollment(reg)).id, 'confirmed');
  assert.equal((await m.batches.publicBatches()).find((x) => x.id === b)!.seatsLeft, 1);
  const ids = (await m.courses.listCourses()).filter((c) => !c.flagship).map((c) => c.id);
  const first = (await m.courses.publicCourses())[0].slug;
  await m.courses.saveCourseOrder(admin, JSON.stringify([...ids].reverse()));
  assert.deepEqual((await m.pub.waiting()).map((c) => c.name), ['Order of the courses']);
  assert.equal((await m.courses.publicCourses())[0].slug, first);
  await publish();
  assert.notEqual((await m.courses.publicCourses())[0].slug, first);
});
