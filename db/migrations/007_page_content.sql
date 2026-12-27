/* Texts and photos of the public pages. A page without a row shows its starting texts from lib/content/pages.ts. */
create table page_content (
  page text primary key,
  draft jsonb,            -- saved but not published yet
  live jsonb,             -- what visitors see
  published_at timestamptz,
  updated_at timestamptz not null default now()
);
/* Every published version, newest last. The oldest are removed once a page has more than 30. */
create table page_versions (
  id bigint generated always as identity primary key,
  page text not null,
  content jsonb not null,
  admin_email text not null,
  created_at timestamptz not null default now()
);
create index page_versions_page on page_versions (page, id desc);
