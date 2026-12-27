import Link from 'next/link';
import { notFound } from 'next/navigation';
import { deleteCourse, setCourseStatus } from '../../../actions';
import CourseForm from '@/components/admin/CourseForm';
import { ActionButton } from '@/components/admin/form';
import { Badge, Head, Waiting } from '@/components/admin/ui';
import { one } from '@/lib/db';
import { requireAdmin } from '@/lib/server/admin-session';
import { getCourseRow, missing } from '@/lib/server/courses';
import { waitingIds } from '@/lib/server/publish';
import { isUuid } from '@/lib/server/util';

export const metadata = { title: 'Course' };

export default async function CoursePage({ params }: { params: { id: string } }) {
  await requireAdmin();
  const c = isUuid(params.id) ? await getCourseRow(params.id) : null;
  if (!c) notFound();
  const used = await one('select 1 from batches where course_id = $1 limit 1', [c.id]);
  const gaps = missing(c);
  const waits = (await waitingIds('courses')).has(c.id);
  const live = c.status === 'published' && !waits;
  const to = (s: 'draft' | 'published' | 'archived') => setCourseStatus.bind(null, c.id, s);
  return (
    <>
      <Head title={c.title} sub={<><Badge status={c.status} /> /academy/{c.slug}<Waiting on={waits} /></>} back={['/admin/courses', 'courses']}>
        <a className="btn btn--plain" href={live ? `/academy/${c.slug}` : c.flagship ? '/admin/preview/website?page=flagship' : `/admin/preview/${c.id}`} target="_blank" rel="noopener">{live ? 'View on website' : 'Preview'}</a>
        <Link className="btn btn--plain" href={`/admin/batches/new?course=${c.id}`}>Add batch</Link>
        {c.status !== 'published' && <ActionButton action={to('published')} tone="accent">Show on website</ActionButton>}
      </Head>
      {gaps.length > 0 && <p className="adm-note">Still missing: {gaps.join(', ')}. {c.status === 'published' ? 'The course page leaves out what is missing.' : 'You can show it without these.'}</p>}
      <section className="card"><CourseForm course={c} /></section>
      {!c.flagship && (
        <section className="card stack">
          <h2 style={{ margin: 0 }}>Take it off the website</h2>
          <p>Hide turns it back into a draft. Archive also takes it out of your course list. Both keep its students and certificates, and you can show it again at any time. The website changes with the next Publish.{used ? ' It cannot be deleted because it has batches.' : ''}</p>
          <div className="adm-actions">
            {c.status === 'published' && <ActionButton action={to('draft')} tone="plain" small>Hide</ActionButton>}
            {c.status !== 'archived' && <ActionButton action={to('archived')} tone="plain" small>Archive</ActionButton>}
            {!used && <ActionButton action={deleteCourse.bind(null, c.id, false)} tone="danger" small confirm={`Delete “${c.title}”? This cannot be undone.`}>Delete</ActionButton>}
          </div>
        </section>
      )}
    </>
  );
}
