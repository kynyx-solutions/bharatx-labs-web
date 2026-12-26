alter table courses add column photo_id uuid references files (id) on delete set null;
create index courses_photo_idx on courses (photo_id) where photo_id is not null;
