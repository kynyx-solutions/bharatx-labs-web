/* What visitors see of courses, batches, posts, Google texts, earlier addresses and Google codes. The admin changes the
   normal tables, and "Publish" copies them here in one go (lib/server/live.ts). Page texts have draft and live in page_content.
   A later file that adds a column to one of these tables must also set it here, or every row counts as changed. */
create table live_items (
  kind text not null, -- name of the table
  id text not null,
  data jsonb not null,
  primary key (kind, id)
);

/* Everything that was on the website until now stays on it. */
insert into live_items (kind, id, data)
  select 'courses', id::text, to_jsonb(t) from courses t where status = 'published'
  union all select 'batches', id::text, to_jsonb(t) from batches t where status in ('open', 'full') and start_date >= (now() at time zone 'Asia/Kolkata')::date
  union all select 'posts', id::text, to_jsonb(t) from posts t where status = 'published'
  union all select 'seo_pages', path, to_jsonb(t) from seo_pages t
  union all select 'old_slugs', kind || ':' || slug, to_jsonb(t) from old_slugs t
  union all select 'settings', key, to_jsonb(t) from settings t where key in ('google_verification', 'google_analytics');
