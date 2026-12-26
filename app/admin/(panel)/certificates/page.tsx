import Link from 'next/link';
import { Badge, Head, link, pageOf, Pages, param, type Search } from '@/components/admin/ui';
import { formatDate } from '@/lib/format';
import { requireAdmin } from '@/lib/server/admin-session';
import { listCertificates } from '@/lib/server/certs';

export const metadata = { title: 'Certificates' };

export default async function CertificatesPage({ searchParams }: { searchParams: Search }) {
  await requireAdmin();
  const q = param(searchParams, 'q').slice(0, 100);
  const page = pageOf(searchParams);
  const list = await listCertificates(q, page);
  const total = list[0]?.total ?? 0;
  return (
    <>
      <Head title="Certificates" sub="To make one, set a student to Completed in their batch.">
        <Link href="/admin/students?show=certificate" className="btn btn--ink">Who needs one</Link>
        <a href={link('/admin/certificates/export', { q })} className="btn btn--plain" download>Download</a>
      </Head>
      <form className="adm-filters" key={q}><input className="input" type="search" name="q" aria-label="Search" placeholder="Name, certificate number or NSIC serial number" defaultValue={q} /><button className="btn btn--plain">Search</button></form>
      <div className="adm-table">
        {list.length === 0 ? <p className="adm-empty">{q ? 'No certificates match this.' : 'No certificates yet.'}</p> : (
          <table>
            <thead><tr><th>Name</th><th>Program</th><th>Number</th><th>Issued</th><th>Status</th></tr></thead>
            <tbody>
              {list.map((c) => (
                <tr key={c.id}>
                  <td><Link href={`/admin/certificates/${c.id}`}>{c.name}</Link><small>{c.reg_no}</small></td>
                  <td data-label="Program"><span>{c.program}</span></td>
                  <td data-label="Number" className="adm-num"><span>{c.cert_no}<small>NSIC {c.serial_no}</small></span></td>
                  <td data-label="Issued" className="adm-num">{formatDate(c.issued_on)}</td>
                  <td data-label="Status"><span><Badge status={c.status} /></span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <Pages page={page} total={total} size={50} href={(p) => link('/admin/certificates', { q, page: p })} />
    </>
  );
}
