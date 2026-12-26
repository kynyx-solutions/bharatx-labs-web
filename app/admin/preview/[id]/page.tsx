import { notFound } from 'next/navigation';
import CourseView from '@/components/CourseView';
import SiteShell from '@/components/SiteShell';
import { requireAdmin } from '@/lib/server/admin-session';
import { getCourseRow, photoUrl, publicCourses } from '@/lib/server/courses';
import { isUuid } from '@/lib/server/util';

export const metadata = { title: 'Course preview' };

/** A course as visitors would see it, before it is published. */
export default async function PreviewPage({ params }: { params: { id: string } }) {
  await requireAdmin();
  const c = isUuid(params.id) ? await getCourseRow(params.id) : null;
  if (!c || c.flagship) notFound();
  const related = (await publicCourses()).filter((x) => x.cat === c.cat && x.slug !== c.slug).slice(0, 3);
  return (
    <>
      <p className="adm-note" style={{ borderRadius: 0, textAlign: 'center' }}>Preview. Only you can see this page.</p>
      <SiteShell><CourseView course={{ ...c, nextStart: null, photo: photoUrl(c.photo_id), details: c.details ?? undefined }} related={related} /></SiteShell>
    </>
  );
}
