/* Files that anyone may open at /media/<id>. Student photos and resumes stay private. */
alter table files add column public boolean not null default false;
update files set public = true where id in (select photo_id from courses);

/* Address and Google texts of courses */
alter table courses add column key text not null default '', add column seo_title text not null default '', add column seo_description text not null default '';
update courses set key = slug; -- picks the drawn picture on the card, also after the address changes

create table posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  excerpt text not null default '',
  body jsonb not null default '{"type":"doc","content":[]}', -- see lib/post-doc.ts
  category text not null check (category in ('basics', 'msme', 'career', 'tech')),
  author text not null default '',
  cover_id uuid references files (id) on delete set null,
  cover_alt text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published')),
  publish_at timestamptz, -- published posts appear from this time
  was_public boolean not null default false, -- its address may be in use elsewhere
  seo_title text not null default '',
  seo_description text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status = 'draft' or publish_at is not null)
);
create index posts_public_idx on posts (publish_at desc) where status = 'published';
create trigger posts_updated before update on posts for each row execute function set_updated_at();

/* Earlier addresses, which forward to the current one */
create table old_slugs (
  kind text not null check (kind in ('course', 'post')),
  slug text not null,
  target_id uuid not null,
  primary key (kind, slug)
);

/* Google title, description and share photo of the other pages */
create table seo_pages (
  path text primary key,
  title text not null default '',
  description text not null default '',
  image_id uuid references files (id) on delete set null
);

/* Topics that were on the blog page as examples, now drafts to write */
insert into posts (slug, category, title, excerpt) values
  ('10-ai-tools-every-msme-owner-should-start-using-this-year', 'msme', '10 AI tools every MSME owner should start using this year', 'Free and low-cost tools for marketing, customer replies, accounts and operations, with a simple way to get started on each.'),
  ('chatgpt-vs-gemini-vs-claude-which-one-should-you-use-for-work', 'basics', 'ChatGPT vs Gemini vs Claude: which one should you use for work?', 'A plain-language comparison with examples for writing, research and data.'),
  ('how-to-write-prompts-that-actually-work-a-beginners-guide', 'basics', 'How to write prompts that actually work: a beginner’s guide', 'Five simple patterns that turn vague answers into useful ones.'),
  ('what-is-agentic-ai-a-simple-explainer', 'basics', 'What is Agentic AI? A simple explainer', 'How AI agents differ from chatbots, and where they are useful today.'),
  ('how-small-businesses-can-automate-whatsapp-replies-with-ai', 'msme', 'How small businesses can automate WhatsApp replies with AI', 'Set up instant answers for common customer questions, step by step.'),
  ('using-ai-for-accounts-and-gst-paperwork', 'msme', 'Using AI for accounts and GST paperwork: what works and what to avoid', 'Where AI saves time in bookkeeping, and where a human must check.'),
  ('how-to-build-an-ats-friendly-resume-with-ai', 'career', 'How to build an ATS-friendly resume with AI', 'Get past screening software and in front of recruiters, using AI Resume.'),
  ('15-ai-interview-questions-freshers-are-being-asked', 'career', '15 AI interview questions freshers are being asked', 'With sample answers and how to practise them out loud.'),
  ('excel-or-power-bi-choosing-the-right-tool-for-your-data', 'tech', 'Excel or Power BI? Choosing the right tool for your data', 'When a spreadsheet is enough and when you need dashboards.'),
  ('python-for-absolute-beginners-your-first-7-days', 'tech', 'Python for absolute beginners: your first 7 days', 'A day-by-day plan to go from zero to your first data script.');
