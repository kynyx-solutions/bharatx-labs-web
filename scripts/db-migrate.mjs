// Applies new files in db/migrations and loads the starting courses once: `npm run db:migrate`. Safe to run again.
import fs from 'node:fs';
import pg from 'pg';
import { articleDoc } from './article.mjs';
import { databaseUrl } from './env.mjs';

export async function migrate(connectionString) {
  const db = new pg.Client({ connectionString });
  await db.connect();
  try {
    await db.query('select pg_advisory_lock(726001)');
    await db.query('create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())');
    const done = new Set((await db.query('select name from schema_migrations')).rows.map((r) => r.name));
    for (const name of fs.readdirSync('db/migrations').filter((f) => f.endsWith('.sql')).sort()) {
      if (done.has(name)) continue;
      await db.query('begin');
      try {
        await db.query(fs.readFileSync(`db/migrations/${name}`, 'utf8'));
        if (name === '001_init.sql') await loadCourses(db); // later files may change these rows
        if (name === '005_post_covers.sql') await loadCovers(db);
        if (name === '006_post_articles.sql') await loadArticles(db);
        await db.query('insert into schema_migrations (name) values ($1)', [name]);
        await db.query('commit');
      } catch (e) {
        await db.query('rollback');
        throw new Error(`${name}: ${e.message}`);
      }
      console.log(`Applied ${name}`);
    }
  } finally {
    await db.end();
  }
}

async function loadCourses(db) {
  const courses = JSON.parse(fs.readFileSync('db/courses.json', 'utf8'));
  for (const [i, c] of courses.entries()) {
    await db.query(
      `insert into courses (slug, title, cat, level, days, hours, blurb, details, flagship, status, published_at, position)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'published', now(), $10)`,
      [c.slug, c.title, c.cat, c.level, c.days, c.hours, c.blurb, c.details ? JSON.stringify(c.details) : null, Boolean(c.flagship), i * 10],
    );
  }
}

/** Photos for the example posts. A post that already has a cover keeps it. */
async function loadCovers(db) {
  for (const c of JSON.parse(fs.readFileSync('db/covers/covers.json', 'utf8'))) {
    const { rows: [post] } = await db.query('select id from posts where slug = $1 and cover_id is null', [c.slug]);
    if (!post) continue;
    const { rows: [file] } = await db.query("insert into files (mime, name, data, public) values ('image/jpeg', $1, $2, true) returning id", [`${c.slug}.jpg`.slice(0, 120), fs.readFileSync(`db/covers/${c.slug}.jpg`)]);
    await db.query('update posts set cover_id = $2, cover_alt = $3, cover_credit = $4, cover_source = $5 where id = $1', [post.id, file.id, c.alt, c.credit, c.source]);
  }
}

/** Texts for the example posts. Only fills drafts in which nothing has been written. */
async function loadArticles(db) {
  for (const file of fs.readdirSync('db/articles').filter((f) => f.endsWith('.md'))) {
    await db.query(
      `update posts set body = $2 where slug = $1 and status = 'draft' and body::text not like '%"text": %' and body::text not like '%"image"%'`,
      [file.replace('.md', ''), JSON.stringify(articleDoc(fs.readFileSync(`db/articles/${file}`, 'utf8')))],
    );
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  await migrate(databaseUrl());
  console.log('Database is up to date.');
}
