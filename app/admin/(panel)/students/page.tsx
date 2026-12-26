import Link from 'next/link';
import { Badge, Head, link, pageOf, Pages, param, type Search } from '@/components/admin/ui';
import { formatFee } from '@/lib/format';
import { requireAdmin } from '@/lib/server/admin-session';
import { listStudents, PAGE } from '@/lib/server/students';

export const metadata = { title: 'Students' };
const tabs = [['', 'All students'], ['pending', 'Seat requests'], ['due', 'Fees pending'], ['certificate', 'Need a certificate']];

export default async function StudentsPage({ searchParams }: { searchParams: Search }) {
  await requireAdmin();
  const f = { q: param(searchParams, 'q').slice(0, 100), show: param(searchParams, 'show') };
  const page = pageOf(searchParams);
  const { list, total } = await listStudents(f, page);
  return (
    <>
      <Head title="Students" sub={`${total} ${total === 1 ? 'student' : 'students'}`}>
        <Link href="/admin/students/new" className="btn btn--ink">Add student</Link>
        <a href={link('/admin/students/export', f)} className="btn btn--plain" download>Download</a>
      </Head>
      <nav className="adm-tabs" aria-label="Student lists">{tabs.map(([show, label]) => <Link key={show} href={link('/admin/students', { show })} aria-current={f.show === show ? 'page' : undefined}>{label}</Link>)}</nav>
      <form className="adm-filters" key={f.show + f.q}>
        <input className="input" type="search" name="q" aria-label="Search" placeholder="Name, phone, email or registration number" defaultValue={f.q} />
        {f.show && <input type="hidden" name="show" value={f.show} />}
        <button className="btn btn--plain">Search</button>
      </form>
      <div className="adm-table">
        {list.length === 0 ? <p className="adm-empty">{f.q || f.show ? 'No students match this.' : 'No students yet. They appear when someone reserves a seat, or when you convert a lead.'}</p> : (
          <table>
            <thead><tr><th>Student</th><th>Courses</th><th>Latest status</th><th>Fee paid</th></tr></thead>
            <tbody>
              {list.map((s) => (
                <tr key={s.id}>
                  <td><Link href={`/admin/students/${s.id}`}>{s.name}</Link><small>{[s.phone, s.email].filter(Boolean).join(' · ')}</small></td>
                  <td data-label="Courses"><span>{s.courses ?? 'Not in a batch yet'}</span></td>
                  <td data-label="Status"><span>{s.statuses ? <Badge status={s.statuses[0]} /> : '–'}</span></td>
                  <td data-label="Fee paid" className="adm-num"><span>{s.fee || s.paid ? `${formatFee(s.paid)} of ${formatFee(s.fee)}` : '–'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <Pages page={page} total={total} size={PAGE} href={(p) => link('/admin/students', { ...f, page: p })} />
    </>
  );
}
