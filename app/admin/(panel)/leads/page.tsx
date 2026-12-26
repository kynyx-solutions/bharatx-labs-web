import Link from 'next/link';
import { Badge, Head, link, Options, pageOf, Pages, param, whatsapp, type Search } from '@/components/admin/ui';
import { formatDate, formatWhen } from '@/lib/format';
import { leadStatuses, leadTypes } from '@/lib/labels';
import { requireAdmin } from '@/lib/server/admin-session';
import { listLeads, PAGE } from '@/lib/server/leads';

export const metadata = { title: 'Leads' };

export default async function LeadsPage({ searchParams }: { searchParams: Search }) {
  await requireAdmin();
  const f = { q: param(searchParams, 'q').slice(0, 100), status: param(searchParams, 'status'), type: param(searchParams, 'type'), since: param(searchParams, 'since'), due: param(searchParams, 'due') };
  const page = pageOf(searchParams);
  const { list, total } = await listLeads({ ...f, due: Boolean(f.due) }, page);
  return (
    <>
      <Head title="Leads" sub={`${total} ${total === 1 ? 'lead' : 'leads'}`}>
        <Link href="/admin/leads/new" className="btn btn--ink">Add lead</Link>
        <a href={link('/admin/leads/export', f)} className="btn btn--plain" download>Download</a>
      </Head>
      <nav className="adm-tabs" aria-label="Lead lists">
        <Link href="/admin/leads" aria-current={!f.due && !f.status && !f.type ? 'page' : undefined}>All enquiries</Link>
        <Link href="/admin/leads?status=new" aria-current={f.status === 'new' && !f.type ? 'page' : undefined}>New</Link>
        <Link href="/admin/leads?due=1" aria-current={f.due ? 'page' : undefined}>Follow-ups due</Link>
        <Link href="/admin/leads?type=careers" aria-current={f.type === 'careers' ? 'page' : undefined}>Career applications</Link>
        <Link href="/admin/leads?type=newsletter" aria-current={f.type === 'newsletter' ? 'page' : undefined}>Newsletter</Link>
      </nav>
      <form className="adm-filters" key={JSON.stringify(f)}>
        <input className="input" type="search" name="q" aria-label="Search" placeholder="Name, phone, email or message" defaultValue={f.q} />
        <select className="input" name="status" aria-label="Status" defaultValue={f.status}><option value="">Any status</option><Options from={leadStatuses} /></select>
        <select className="input" name="type" aria-label="Type" defaultValue={f.type}><option value="">Any type</option><Options from={leadTypes} /></select>
        <select className="input" name="since" aria-label="Date" defaultValue={f.since}><option value="">Any date</option><option value="1">Last 24 hours</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option></select>
        {f.due && <input type="hidden" name="due" value="1" />}
        <button className="btn btn--plain">Show</button>
      </form>
      <div className="adm-table">
        {list.length === 0 ? <p className="adm-empty">{Object.values(f).some(Boolean) ? 'No leads match this.' : 'No leads yet. Enquiries from the website appear here.'}</p> : (
          <table>
            <thead><tr><th>Name</th><th>Wants</th><th>Status</th><th>Follow up</th><th>Received</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {list.map((l) => (
                <tr key={l.id}>
                  <td><Link href={`/admin/leads/${l.id}`}>{l.name || l.phone || l.email}</Link><small>{[l.name && l.phone, l.name && l.email].filter(Boolean).join(' · ')}</small></td>
                  <td data-label="Wants"><span>{leadTypes[l.type]}<small>{l.extra.program || l.org || l.message.slice(0, 70)}</small></span></td>
                  <td data-label="Status"><span><Badge status={l.status} /></span></td>
                  <td data-label="Follow up" className="adm-num">{l.follow_up_on ? formatDate(l.follow_up_on) : '–'}</td>
                  <td data-label="Received" className="adm-num">{formatWhen(l.created_at)}</td>
                  <td>{l.phone && <a className="btn btn--accent btn--sm" href={whatsapp(l.phone)} target="_blank" rel="noopener noreferrer">WhatsApp</a>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <Pages page={page} total={total} size={PAGE} href={(p) => link('/admin/leads', { ...f, page: p })} />
    </>
  );
}
