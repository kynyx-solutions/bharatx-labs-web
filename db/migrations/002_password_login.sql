-- Login is email and password only (owner's decision). Sessions go first, so a half-finished login cannot become a full one.
delete from admin_sessions;
alter table admin_sessions drop column stage;
alter table admins drop column totp_secret, drop column totp_enabled, drop column totp_last_step, drop column recovery_hashes;
