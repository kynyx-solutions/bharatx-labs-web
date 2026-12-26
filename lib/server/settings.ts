import { db, one, type Db } from '@/lib/db';

export async function getSetting(key: string) {
  return (await one<{ value: string }>('select value from settings where key = $1', [key]))?.value ?? null;
}
export const setSetting = (key: string, value: string, on: Db = db) =>
  on.query('insert into settings (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value', [key, value]);

/** Where alerts about new leads and seat requests go. */
export const alertEmail = async () => (await getSetting('alert_email')) || process.env.ENQUIRY_INBOX || '';
