/* Who took the cover photo, its licence, and the page it came from. Many free photos may only be used with this. */
alter table posts add column cover_credit text not null default '', add column cover_source text not null default '';
