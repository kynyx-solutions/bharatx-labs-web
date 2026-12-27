import Link from 'next/link';
import { logout } from '../actions';
import Nav from '@/components/admin/Nav';
import WaitingBar from '@/components/admin/WaitingBar';
import { one } from '@/lib/db';
import { requireAdmin } from '@/lib/server/admin-session';
import { waiting } from '@/lib/server/publish';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const [n, changes] = await Promise.all([one<{ leads: number; seats: number }>(`select (select count(*) from leads where status = 'new' and type <> 'newsletter') leads, (select count(*) from enrollments where status = 'pending') seats`), waiting()]);
  return (
    <div className="adm-frame">
      <aside className="adm-side">
        <Link href="/admin" className="adm-side__brand">BharatX Labs</Link>
        <Nav items={[
          { href: '/admin', label: 'Dashboard' }, { href: '/admin/leads', label: 'Leads', count: n!.leads }, { href: '/admin/students', label: 'Students', count: n!.seats },
          { href: '/admin/batches', label: 'Batches' }, { href: '/admin/courses', label: 'Courses' }, { href: '/admin/certificates', label: 'Certificates' }, { href: '/admin/content', label: 'Website pages' }, { href: '/admin/blog', label: 'Blog' }, { href: '/admin/seo', label: 'Google & SEO' }, { href: '/admin/publish', label: 'Publish', count: changes.length }, { href: '/admin/settings', label: 'Settings' },
        ]} />
        <div className="adm-side__foot">
          <a href="/" target="_blank" rel="noopener" className="adm-link">Open website</a>
          <span className="small">{admin.email}</span>
          <form action={logout}><button className="adm-link">Sign out</button></form>
        </div>
      </aside>
      <main className="adm-main"><div className="adm-wrap"><WaitingBar count={changes.length} />{children}</div></main>
    </div>
  );
}
