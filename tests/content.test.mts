import '../scripts/react-cache.mjs';
import '../scripts/env.mjs';
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import pg from 'pg';
import { clean, forVisitors, list, merge, missing, notReady, photo, startValues, text, tokens, type Sections, type SectionValues } from '../lib/content/fields';
import { pages, type PageId } from '../lib/content/pages';
import { databaseUrl, isLocal } from '../scripts/env.mjs';
import { migrate } from '../scripts/db-migrate.mjs';

// Runs on its own local database, which is emptied first, because test files run side by side.
const url = new URL(databaseUrl());
if (!isLocal(url.href)) throw new Error('Tests only run on a local database.');
const main = url.href;
url.pathname = '/bharatx_test_content';
process.env.DATABASE_URL = url.href;

type Any = SectionValues<Sections>;
let c: typeof import('../lib/server/content');
let d: typeof import('../lib/db');
let live_: typeof import('../lib/server/publish');
let files: typeof import('../lib/server/files');
let admin: { id: string; email: string };
const ids = Object.keys(pages) as PageId[];
const sections = (id: PageId): Sections => pages[id].sections;
const start = (id: PageId) => structuredClone(startValues(sections(id))) as Any;
const fails = (p: Promise<unknown>, message: RegExp) => assert.rejects(p, (e: Error) => { assert.match(e.message, message); return true; });
const live = (id: PageId) => c.readContent(id, false) as Promise<Any>;

before(async () => {
  const root = new pg.Client(main);
  await root.connect();
  await root.query('drop database if exists bharatx_test_content with (force)');
  await root.query('create database bharatx_test_content');
  await root.end();
  await migrate(url.href);
  [c, d, files, live_] = [await import('../lib/server/content'), await import('../lib/db'), await import('../lib/server/files'), await import('../lib/server/publish')];
  admin = (await d.one<{ id: string; email: string }>(`insert into admins (email, password_hash) values ('a@example.com', 'x') returning id, email`))!;
});
after(() => (globalThis as unknown as { __pool: pg.Pool }).__pool.end());

test('the starting texts can be saved and published as they are, with no notes left in them', () => {
  for (const id of ids) {
    assert.deepEqual(clean(sections(id), start(id)), start(id), id);
    assert.equal(notReady(sections(id), start(id)), '', id);
  }
});

test('visitors never see an unfilled {word} or [note]', async () => {
  for (const id of ids) {
    const shown = JSON.stringify(await live(id));
    assert.doesNotMatch(shown, /\{\w+\}/, id);
    assert.doesNotMatch(shown, /\[[A-Z][^\]"]*\](?!\()/, id);
  }
});

const small: Sections = { a: { title: 'Part', fields: {
  title: text('Title', 'Hello', { required: true }), logo: photo('Logo', '/images/a.jpg', 'A'),
  people: list('People', 'person', { name: text('Name'), quote: text('Quote') }, [], { must: ['name', 'quote'], need: true }),
} } };
const make = (o: object) => ({ a: { title: 'Hello', logo: { src: '', alt: '' }, people: [], ...o } });

test('what the admin types is checked', () => {
  const bad = (o: object, m: RegExp) => assert.throws(() => clean(small, make(o)), m);
  bad({ title: 'x'.repeat(201) }, /at most 200/);
  bad({ title: 'For {everyone}' }, /not a word the website can fill in/);
  bad({ logo: { src: 'https://elsewhere.com/a.jpg', alt: '' } }, /add the photo again/);
  bad({ people: Array(61).fill({ name: 'x' }) }, /at most 60/);
  assert.deepEqual((clean(small, { ...make({ extra: 1 }), other: {} }) as Any), make({}));
  assert.deepEqual((clean(small, make({ people: [{ name: ' ', quote: '' }, { name: 'Asha' }] })) as Any).a.people, [{ name: 'Asha', quote: '' }]);
  const home = start('home');
  const key = Object.entries(sections('home')).flatMap(([s, x]) => Object.entries(x.fields).filter(([, f]) => f.kind === 'button').map(([f]) => [s, f]))[0];
  for (const href of ['javascript:alert(1)', 'data:text/html,x', '//elsewhere.com x']) {
    home[key[0]][key[1]] = { label: 'Go', href };
    assert.throws(() => clean(sections('home'), home), /not a web address/, href);
  }
});

test('unfinished items are hidden and reported as missing', () => {
  const values = make({ people: [{ name: 'Asha', quote: '' }, { name: 'Ravi', quote: 'For {seats}' }] }) as Any;
  assert.deepEqual(forVisitors(small, values, { seats: { plain: '30' } }).a.people, [{ name: 'Ravi', quote: 'For 30' }]);
  assert.deepEqual(missing(small, make({ people: [{ name: 'Asha', quote: '' }] }) as Any), ['People']);
  assert.deepEqual(missing(small, values), []);
  assert.match(notReady(small, make({ title: '' }) as Any), /cannot be empty/);
  assert.match(notReady(small, make({ title: 'Call [phone]' }) as Any), /still a note/);
  assert.equal(notReady(small, make({ title: 'See [this](/contact)' }) as Any), '');
  assert.equal((merge(small, { a: { title: 'Old' } }) as Any).a.title, 'Old');
  assert.ok(Object.keys(tokens).length);
});

test('a draft stays private until it is published', async () => {
  const v = start('general');
  v.contact.email = 'hello@example.com';
  const base = await c.savePage(admin, 'general', JSON.stringify(v), '');
  assert.equal((await live('general')).contact.email, '');
  assert.equal((await c.readContent('general', true) as Any).contact.email, 'hello@example.com');
  await fails(c.savePage(admin, 'general', JSON.stringify(v), ''), /another window/);
  await live_.publishSite(admin);
  await c.savePage(admin, 'general', JSON.stringify(v), base); // the same form, still open
  assert.equal(await live_.publishSite(admin), 0, 'saving the same text again leaves nothing to publish');
  assert.equal((await live('general')).contact.email, 'hello@example.com');
  const page = await c.editPage('general');
  assert.deepEqual([page.draft, page.versions.length], [false, 1]);
  await fails(c.savePage(admin, 'nope', '{}', ''), /does not exist/);
  await fails(c.savePage(admin, 'home', '{', ''), /could not be read/);
});

test('earlier versions come back as a draft, and thirty are kept', async () => {
  const key = Object.entries(sections('contact')).flatMap(([s, x]) => Object.entries(x.fields).filter(([, f]) => f.kind === 'text').map(([f]) => [s, f]))[0];
  let base = '';
  for (let i = 1; i <= 32; i++) { const v = start('contact'); v[key[0]][key[1]] = `Words ${i}`; base = await c.savePage(admin, 'contact', JSON.stringify(v), base); await live_.publishSite(admin); }
  const { versions } = await c.editPage('contact');
  assert.equal(versions.length, 30);
  await c.restorePage(admin, 'contact', versions[29].id);
  const now = await c.editPage('contact');
  assert.deepEqual([now.draft, now.values[key[0]][key[1]], (await live('contact'))[key[0]][key[1]]], [true, 'Words 3', 'Words 32']);
  await c.discardDraft(admin, 'contact');
  assert.equal((await c.editPage('contact')).values[key[0]][key[1]], 'Words 32');
  await c.restorePage(admin, 'contact', 'start');
  assert.deepEqual((await c.editPage('contact')).values, start('contact'));
  await fails(c.restorePage(admin, 'contact', 999999), /no longer kept/);
});

test('photos used by a page or an earlier version are kept', async () => {
  const png = new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1])], 'p.png', { type: 'image/png' });
  const id = await files.savePublicPhoto(png);
  await d.db.query(`update files set created_at = now() - interval '9 days' where id = $1`, [id]);
  const key = ids.flatMap((p) => Object.entries(sections(p)).flatMap(([s, x]) => Object.entries(x.fields).filter(([, f]) => f.kind === 'photo').map(([f]) => [p, s, f] as const)))[0];
  const v = start(key[0]);
  v[key[1]][key[2]] = { src: `/media/${id}`, alt: 'Class' };
  const base = await c.savePage(admin, key[0], JSON.stringify(v), '');
  await live_.publishSite(admin);
  await c.savePage(admin, key[0], JSON.stringify(start(key[0])), base);
  await live_.publishSite(admin);
  await files.sweepPhotos();
  assert.ok(await files.getPublicPhoto(id));
  v[key[1]][key[2]] = { src: '/media/00000000-0000-4000-8000-000000000000', alt: '' };
  await fails(c.savePage(admin, key[0], JSON.stringify(v), (await c.editPage(key[0])).base), /no longer there/);
});

test('one unfinished page holds back everything, and nothing is published by halves', async () => {
  const [page, part, f] = ids.filter((p) => p !== 'general').flatMap((p) => Object.entries(sections(p)).flatMap(([s, x]) => Object.entries(x.fields).filter(([, y]) => y.required).map(([y]) => [p, s, y] as const)))[0];
  const now = await c.editPage(page);
  now.values[part][f] = '';
  await c.savePage(admin, page, JSON.stringify(now.values), now.base);
  const g = await c.editPage('general');
  g.values.contact.email = 'second@example.com';
  await c.savePage(admin, 'general', JSON.stringify(g.values), g.base);
  await fails(live_.publishSite(admin), /cannot be empty/);
  assert.equal((await live('general')).contact.email, 'hello@example.com');
  await c.discardDraft(admin, page);
  assert.equal(await live_.publishSite(admin), 1);
  assert.equal((await live('general')).contact.email, 'second@example.com');
});
