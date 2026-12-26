-- BharatX Labs database. Applied by `npm run db:migrate`. Never edit a file that has run on the live site: add a new one.

create function set_updated_at() returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

/* Admin login */

create table admins (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  password_hash text not null,
  totp_secret text,
  totp_enabled boolean not null default false,
  totp_last_step bigint not null default 0, -- a code works once
  recovery_hashes text[] not null default '{}',
  created_at timestamptz not null default now()
);
create unique index admins_email_key on admins (lower(email));

-- stage: 'setup' (two-step login not set up yet), 'code' (password accepted, code pending), 'full' (signed in)
create table admin_sessions (
  token_hash text primary key,
  admin_id uuid not null references admins (id) on delete cascade,
  stage text not null check (stage in ('setup', 'code', 'full')),
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

/* Photos and resumes */

create table files (
  id uuid primary key default gen_random_uuid(),
  mime text not null check (mime in ('image/jpeg', 'image/png', 'application/pdf')),
  name text not null default '',
  data bytea not null,
  created_at timestamptz not null default now()
);

/* Courses and batches */

create table courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  cat text not null check (cat in ('found', 'build', 'eng', 'biz', 'sector')),
  level text not null check (level in ('Beginner', 'Intermediate', 'Advanced', 'Leaders')),
  days integer not null check (days between 1 and 365),
  hours integer not null check (hours > 0),
  blurb text not null default '',
  fee numeric(10, 2) check (fee >= 0),
  -- { summary, audience, prereq, tools[], outcomes[], plan[{ title, detail }] }
  details jsonb,
  flagship boolean not null default false, -- has its own designed page
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  published_at timestamptz,
  position integer not null default 1000,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table batches (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references courses (id) on delete restrict,
  type text not null check (type in ('Regular', 'Weekend')),
  start_date date,
  end_date date,
  class_time text not null default '',
  centre_id text not null default 'okhla',
  fee numeric(10, 2) check (fee >= 0),
  seats integer not null default 50 check (seats > 0),
  status text not null default 'draft' check (status in ('draft', 'open', 'full', 'completed', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date >= start_date),
  check (status in ('draft', 'cancelled') or (start_date is not null and end_date is not null and fee is not null))
);
create index batches_start_idx on batches (start_date);

/* Students */

create table students (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  guardian_name text not null default '',
  phone text not null default '',
  email text not null default '',
  profile text not null default '',
  org text not null default '',
  gstin text not null default '',
  notes text not null default '',
  photo_id uuid references files (id) on delete set null,
  erased_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index students_phone_idx on students (phone);
create index students_email_idx on students (lower(email));

create sequence enrollment_no_seq start 10001;

create table enrollments (
  id uuid primary key default gen_random_uuid(),
  reg_no text not null unique default 'BXL-ENR-' || nextval('enrollment_no_seq'),
  student_id uuid not null references students (id) on delete restrict,
  batch_id uuid not null references batches (id) on delete restrict,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'completed', 'not_passed', 'cancelled')),
  fee numeric(10, 2) not null default 0 check (fee >= 0),
  grade text not null default '',
  conduct text not null default 'Good' check (conduct in ('Excellent', 'Very Good', 'Good', 'Satisfactory')),
  note text not null default '',
  photo_id uuid references files (id) on delete set null, -- photo sent with this request, when the student already had one
  source text not null default 'admin' check (source in ('website', 'admin')),
  alert_sent boolean, -- null: no alert needed
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, batch_id)
);
create index enrollments_batch_idx on enrollments (batch_id);

create table payments (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid not null references enrollments (id) on delete restrict,
  amount numeric(10, 2) not null check (amount > 0),
  paid_on date not null,
  method text not null check (method in ('UPI', 'Cash', 'Bank transfer', 'Card', 'Cheque', 'Other')),
  reference text not null default '',
  created_at timestamptz not null default now()
);
create index payments_enrollment_idx on payments (enrollment_id);

/* Leads: every website form, plus leads added by hand */

create table leads (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('learn', 'campus', 'team', 'solution', 'notify', 'careers', 'newsletter', 'manual')),
  name text not null default '',
  phone text not null default '',
  email text not null default '',
  org text not null default '',
  message text not null default '',
  extra jsonb not null default '{}',
  file_id uuid references files (id) on delete set null,
  status text not null default 'new' check (status in ('new', 'contacted', 'interested', 'enrolled', 'closed', 'spam')),
  follow_up_on date,
  student_id uuid references students (id) on delete set null,
  alert_sent boolean,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index leads_created_idx on leads (created_at desc);
create index leads_follow_up_idx on leads (follow_up_on) where follow_up_on is not null;

create table lead_notes (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads (id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);
create index lead_notes_lead_idx on lead_notes (lead_id);

/* Certificates keep their own copy of what was printed */

create table certificate_counters (
  year integer primary key,
  last_no integer not null check (last_no >= 0)
);

create table certificates (
  id uuid primary key default gen_random_uuid(),
  cert_no text not null unique check (cert_no ~ '^BXL/[0-9]{4}/[0-9]{4,}$'),
  serial_no text not null,
  enrollment_id uuid not null references enrollments (id) on delete restrict,
  name text not null,
  guardian_name text not null,
  photo_id uuid not null references files (id) on delete restrict,
  program text not null,
  hours integer not null,
  from_date date not null,
  to_date date not null,
  grade text not null,
  conduct text not null,
  centre_id text not null,
  issued_on date not null,
  status text not null default 'issued' check (status in ('issued', 'cancelled')),
  cancel_reason text not null default '',
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (centre_id, serial_no)
);
create unique index certificates_active_key on certificates (enrollment_id) where status = 'issued';

/* One-time codes, form limits, settings, history */

create table otp_codes (
  key text primary key,
  code_hash text not null,
  attempts integer not null default 0,
  expires_at timestamptz not null
);

create table rate_limits (
  key text primary key,
  hits integer not null,
  resets_at timestamptz not null
);

create table settings (
  key text primary key,
  value text not null
);

create table audit_log (
  id bigint generated always as identity primary key,
  admin_id uuid references admins (id) on delete set null,
  admin_email text not null,
  action text not null,
  entity text not null,
  entity_id text not null default '',
  summary text not null default '',
  changes jsonb, -- { field: [before, after] }
  created_at timestamptz not null default now()
);
create index audit_log_created_idx on audit_log (created_at desc);
create index audit_log_entity_idx on audit_log (entity, entity_id);

create trigger courses_updated before update on courses for each row execute function set_updated_at();
create trigger batches_updated before update on batches for each row execute function set_updated_at();
create trigger students_updated before update on students for each row execute function set_updated_at();
create trigger enrollments_updated before update on enrollments for each row execute function set_updated_at();
create trigger leads_updated before update on leads for each row execute function set_updated_at();
create trigger certificates_updated before update on certificates for each row execute function set_updated_at();
