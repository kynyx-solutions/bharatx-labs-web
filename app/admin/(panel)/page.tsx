import Link from 'next/link';
import Columns from '@/components/admin/Columns';
import { Head, param, type Search } from '@/components/admin/ui';
import { one, rows } from '@/lib/db';
import { formatDate, formatFee, formatWhen } from '@/lib/format';
import { leadTypes, type LeadType } from '@/lib/labels';
import { requireAdmin } from '@/lib/server/admin-session';
import { listBatches, SEATED } from '@/lib/server/batches';
import { mailReady } from '@/lib/server/mail';
import { periods, report } from '@/lib/server/reports';
import { alertEmail } from '@/lib/server/settings';
import { today } from '@/lib/server/util';

export const metadata = { title: 'Dashboard' };

export default async function Dashboard({ searchParams }: { searchParams: Search }) {
  await requireAdmin();
  const months = periods.find((p) => String(p) === param(searchParams, 'months')) ?? 6;
  const [n, newest, due, batches, to, r] = await Promise.all([
    one<Record<'fresh' | 'due' | 'seats' | 'fees' | 'certs' | 'unsent', number>>(
      `select (select count(*) from leads where status = 'new' and type <> 'newsletter') fresh,
         (select count(*) from leads where follow_up_on <= $1 and type <> 'newsletter' and status not in ('closed', 'spam', 'enrolled')) due,
         (select count(*) from enrollments where status = 'pending') seats,
         (select coalesce(sum(greatest(0, e.fee - coalesce((select sum(amount) from payments p where p.enrollment_id = e.id), 0))), 0) from enrollments e where e.status in ${SEATED}) fees,
         (select count(*) from enrollments e where e.status = 'completed' and not exists (select 1 from certificates k where k.enrollment_id = e.id and k.status = 'issued')) certs,
         (select count(*) from leads where alert_sent = false and created_at > now() - interval '7 days') + (select count(*) from enrollments where alert_sent = false and created_at > now() - interval '7 days') unsent`, [today()]),
    rows<{ id: string; name: string; phone: string; type: LeadType; created_at: Date }>(`select id, name, phone, type, created_at from leads where status = 'new' and type <> 'newsletter' order by created_at desc limit 6`),
    rows<{ id: string; name: string; phone: string; follow_up_on: string }>(`select id, name, phone, follow_up_on from leads where follow_up_on <= $1 and type <> 'newsletter' and status not in ('closed', 'spam', 'enrolled') order by follow_up_on limit 6`, [today()]),
    listBatches(),
    alertEmail(),
    report(months),
  ]);
  const labels = r.byMonth.map((m) => m.month);
  const most = Math.max(...r.demand.map((d) => d.seats + d.alerts));
  const upcoming = batches.filter((b) => ['open', 'full'].includes(b.status) && b.start_date! >= today()).sort((a, b) => a.start_date!.localeCompare(b.start_date!)).slice(0, 6);
  const c = n!;
  const stats: [string, string, string, boolean][] = [
    ['/admin/leads?status=new', String(c.fresh), 'New leads', c.fresh > 0],
    ['/admin/leads?due=1', String(c.due), 'Follow-ups due', c.due > 0],
    ['/admin/students?show=pending', String(c.seats), 'Seat requests to confirm', c.seats > 0],
    ['/admin/students?show=due', formatFee(c.fees), 'Fees pending', false],
    ['/admin/students?show=certificate', String(c.certs), 'Passed, no certificate yet', false],
  ];
  return (
    <>
      <Head title="Dashboard" />
      {(!mailReady() || !to) ? <p className="adm-note">Email alerts are not set up yet, so check Leads here for new enquiries. <Link href="/admin/settings">Open settings</Link></p>
        : c.unsent > 0 && <p className="adm-note" data-tone="bad">{c.unsent} email {c.unsent === 1 ? 'alert was' : 'alerts were'} not sent in the last 7 days. The enquiries are saved here.</p>}
      <div className="adm-stats">
        {stats.map(([href, value, label, hot]) => <Link key={href} href={href} className="adm-stat" data-hot={hot}><strong>{value}</strong><span>{label}</span></Link>)}
      </div>
      <div className="adm-cols">
        <section className="card">
          <div className="card__head"><h2>New leads</h2><Link href="/admin/leads" className="adm-link">All leads</Link></div>
          {newest.length === 0 ? <p>No new leads. Enquiries from the website appear here.</p> : (
            <ul className="adm-list">{newest.map((l) => <li key={l.id}><span><Link href={`/admin/leads/${l.id}`}>{l.name || l.phone}</Link><br /><span className="small">{leadTypes[l.type]}</span></span><span className="small">{formatWhen(l.created_at)}</span></li>)}</ul>
          )}
        </section>
        <div className="adm-col">
          <section className="card">
            <h2>Follow up today</h2>
            {due.length === 0 ? <p>Nothing due today.</p> : (
              <ul className="adm-list">{due.map((l) => <li key={l.id}><Link href={`/admin/leads/${l.id}`}>{l.name || l.phone}</Link><span className="small">{l.follow_up_on < today() ? `Was due ${formatDate(l.follow_up_on)}` : 'Today'}</span></li>)}</ul>
            )}
          </section>
          <section className="card">
            <h2>Upcoming batches</h2>
            {upcoming.length === 0 ? <p>No open batches. <Link href="/admin/batches/new">Add a batch</Link></p> : (
              <ul className="adm-list">{upcoming.map((b) => <li key={b.id} style={{ display: 'block' }}><Link href={`/admin/batches/${b.id}`}>{b.title}</Link><br /><span className="small">Starts {formatDate(b.start_date!)} · {b.taken} of {b.seats} seats filled</span><span className="adm-meter" aria-hidden="true"><i style={{ width: `${Math.min(100, (b.taken / b.seats) * 100)}%` }} /></span></li>)}</ul>
            )}
          </section>
        </div>
      </div>

      <div className="adm-head" style={{ marginTop: 16 }}>
        <h2 className="adm-h2">How it is going</h2>
        <nav className="adm-tabs" aria-label="Period">{periods.map((p) => <Link key={p} href={`/admin?months=${p}`} scroll={false} aria-current={p === months ? 'page' : undefined}>{p} months</Link>)}</nav>
      </div>
      <div className="adm-stats">
        {([[String(r.enquiries), 'Enquiries'], [r.enquiries ? `${Math.round((r.joined / r.enquiries) * 100)}%` : '–', `Became students (${r.joined} of ${r.enquiries})`], [String(r.admissions), 'Admissions'], [formatFee(r.fees), 'Fees received']]).map(([value, label]) => <div key={label} className="adm-stat"><strong>{value}</strong><span>{label}</span></div>)}
      </div>
      <div className="adm-halves">
        <section className="card">
          <h2>Enquiries and admissions</h2>
          {r.enquiries + r.admissions === 0 ? <p>Nothing in this period yet.</p>
            : <Columns label="Enquiries and admissions by month" months={labels} series={[{ name: 'Enquiries', color: 'var(--orange)', values: r.byMonth.map((m) => m.enquiries) }, { name: 'Admissions', color: 'var(--green)', values: r.byMonth.map((m) => m.admissions) }]} />}
        </section>
        <section className="card">
          <h2>Fees received</h2>
          {r.fees === 0 ? <p>No payments in this period yet.</p>
            : <Columns label="Fees received by month" months={labels} series={[{ name: 'Fees received', color: 'var(--green)', values: r.byMonth.map((m) => m.fees) }]} format={formatFee} axis={72} />}
        </section>
      </div>
      <section className="card">
        <h2>Most wanted courses</h2>
        {r.demand.length === 0 ? <p>Nobody has asked for a specific course in this period yet.</p> : (
          <ul className="adm-bars">
            {r.demand.map((d) => (
              <li key={d.id}>
                <Link href={`/admin/courses/${d.id}`} style={{ color: 'var(--ink)', fontWeight: 600 }}>{d.title}</Link>
                <div><i style={{ width: `${((d.seats + d.alerts) / most) * 80}%` }} /><strong>{d.seats + d.alerts}</strong></div>
                <small>{d.seats} {d.seats === 1 ? 'seat' : 'seats'} taken or requested, {d.alerts} {d.alerts === 1 ? 'enquiry' : 'enquiries'}</small>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
