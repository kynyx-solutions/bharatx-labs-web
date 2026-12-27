import Link from 'next/link';
import { deleteCourse, setCourseStatus } from '../../actions';
import { ActionButton } from '@/components/admin/form';
import { Badge, Head, link, Options, param, Waiting, type Search } from '@/components/admin/ui';
import { categories, categoryShort } from '@/lib/data/courses';
import { formatFee } from '@/lib/format';
import { courseStatuses } from '@/lib/labels';
import { requireAdmin } from '@/lib/server/admin-session';
import { listCourses, missing } from '@/lib/server/courses';
import { waitingIds } from '@/lib/server/publish';

export const metadata = { title: 'Courses' };

export default async function CoursesPage({ searchParams }: { searchParams: Search }) {
  await requireAdmin();
  const f = { q: param(searchParams, 'q').slice(0, 100), cat: param(searchParams, 'cat'), show: param(searchParams, 'show') };
  const [all, waits] = await Promise.all([listCourses(), waitingIds('courses')]);
  const list = all.filter((c) =>
    (f.show === 'missing' ? c.status !== 'archived' && missing(c).length > 0 : f.show ? c.status === f.show : c.status !== 'archived')
    && (!f.cat || c.cat === f.cat) && (!f.q || `${c.title} ${c.blurb}`.toLowerCase().includes(f.q.toLowerCase())));
  return (
    <>
      <Head title="Courses" sub={`${all.filter((c) => c.status === 'published').length} visible courses`}>
        <Link href="/admin/courses/new" className="btn btn--ink">Add course</Link>
        <Link href="/admin/courses/order" className="btn btn--plain">Change order</Link>
      </Head>
      <nav className="adm-tabs" aria-label="Course lists">
        {[['', 'Current'], ...Object.entries(courseStatuses), ['missing', 'Details missing']].map(([s, label]) => <Link key={s} href={link('/admin/courses', { ...f, show: s })} aria-current={f.show === s ? 'page' : undefined}>{label}</Link>)}
      </nav>
      <form className="adm-filters" key={JSON.stringify(f)}>
        <input className="input" type="search" name="q" aria-label="Search" placeholder="Course name or description" defaultValue={f.q} />
        <select className="input" name="cat" aria-label="Category" defaultValue={f.cat}><option value="">Any category</option><Options from={Object.fromEntries(categories.map((c) => [c.id, c.label]))} /></select>
        {f.show && <input type="hidden" name="show" value={f.show} />}
        <button className="btn btn--plain">Show</button>
      </form>
      <div className="adm-table">
        {list.length === 0 ? <p className="adm-empty">No courses match this.</p> : (
          <table>
            <thead><tr><th>Course</th><th>Length</th><th>Fee</th><th>Batches</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {list.map((c) => {
                const gaps = missing(c);
                return (
                  <tr key={c.id}>
                    <td><Link href={`/admin/courses/${c.id}`}>{c.title}</Link><small>{c.flagship ? 'Flagship program' : `${categoryShort(c.cat)} · ${c.level}`}</small>{gaps.length > 0 && <small>Missing: {gaps.join(', ')}</small>}</td>
                    <td data-label="Length" className="adm-num">{c.flagship ? `${c.hours} hours` : `${c.days} days`}</td>
                    <td data-label="Fee" className="adm-num">{c.fee === null ? 'Not set' : formatFee(c.fee)}</td>
                    <td data-label="Batches" className="adm-num">{c.batches}</td>
                    <td data-label="Status"><span><Badge status={c.status} /><Waiting on={waits.has(c.id)} /></span></td>
                    <td>
                      <div className="adm-row">
                        <Link href={`/admin/courses/${c.id}`} className="btn btn--plain btn--sm" aria-label={`Edit ${c.title}`}>Edit</Link>
                        {!c.flagship && <ActionButton key={c.status} action={setCourseStatus.bind(null, c.id, c.status === 'published' ? 'draft' : 'published')} tone="plain" small>{c.status === 'published' ? 'Hide' : 'Show on website'}</ActionButton>}
                        {!c.flagship && (c.batches === 0
                          ? <ActionButton action={deleteCourse.bind(null, c.id, true)} tone="danger" small confirm={`Delete “${c.title}”? This cannot be undone.`}>Delete</ActionButton>
                          : c.status !== 'archived' && <ActionButton action={setCourseStatus.bind(null, c.id, 'archived')} tone="plain" small confirm={`Archive “${c.title}”? It has batches, so it cannot be deleted. Archiving takes it off the website with the next Publish and keeps its records.`}>Archive</ActionButton>)}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
