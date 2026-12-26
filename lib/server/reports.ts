import { one, rows } from '@/lib/db';
import { SEATED } from './batches';
import { today } from './util';

export const periods = [3, 6, 12] as const;

/** Leads that ask for something: no spam, newsletter sign-ups or job applications. */
const ENQUIRY = `l.type not in ('newsletter', 'careers') and l.status <> 'spam'`;
/** First day of the oldest month in the report. $1 is today, $2 the number of months. */
const START = `(date_trunc('month', $1::date) - ($2::int - 1) * interval '1 month')`;
const local = (column: string) => `(${column} at time zone 'Asia/Kolkata')`;

export type Month = { month: string; enquiries: number; admissions: number; fees: number };

/** Figures for the last `months` calendar months, this one included. Months follow the calendar in India. */
export async function report(months: number) {
  const args = [today(), months];
  const [byMonth, joined, demand] = await Promise.all([
    rows<Month>(
      `select to_char(m, 'YYYY-MM') "month",
         (select count(*) from leads l where ${ENQUIRY} and ${local('l.created_at')} >= m and ${local('l.created_at')} < m + interval '1 month') enquiries,
         (select count(*) from enrollments e where e.status in ${SEATED} and ${local('e.created_at')} >= m and ${local('e.created_at')} < m + interval '1 month') admissions,
         (select coalesce(sum(p.amount), 0) from payments p where p.paid_on >= m and p.paid_on < m + interval '1 month') fees
       from generate_series(${START}, date_trunc('month', $1::date), interval '1 month') m order by m`, args),
    one<{ n: number }>(`select count(*) n from leads l where ${ENQUIRY} and l.student_id is not null and ${local('l.created_at')} >= ${START}`, args),
    rows<{ id: string; title: string; seats: number; alerts: number }>(
      `select * from (
         select c.id, c.title,
           (select count(*) from enrollments e join batches b on b.id = e.batch_id where b.course_id = c.id and e.status <> 'cancelled' and ${local('e.created_at')} >= ${START}) seats,
           (select count(*) from leads l where ${ENQUIRY} and lower(l.extra->>'program') = lower(c.title) and ${local('l.created_at')} >= ${START}) alerts
         from courses c) x
       where seats + alerts > 0 order by seats + alerts desc, title limit 6`, args),
  ]);
  const sum = (k: 'enquiries' | 'admissions' | 'fees') => byMonth.reduce((n, m) => n + m[k], 0);
  return { byMonth, demand, enquiries: sum('enquiries'), admissions: sum('admissions'), fees: sum('fees'), joined: joined!.n };
}
