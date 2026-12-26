import { saveCourseOrder } from '../../../actions';
import CourseOrder from '@/components/admin/CourseOrder';
import { ActionForm, Submit } from '@/components/admin/form';
import { Head } from '@/components/admin/ui';
import { categoryShort } from '@/lib/data/courses';
import { courseStatuses } from '@/lib/labels';
import { requireAdmin } from '@/lib/server/admin-session';
import { listCourses } from '@/lib/server/courses';

export const metadata = { title: 'Order of courses' };

export default async function OrderPage() {
  await requireAdmin();
  const items = (await listCourses()).filter((c) => !c.flagship && c.status !== 'archived')
    .map((c) => ({ id: c.id, title: c.title, note: [categoryShort(c.cat), c.status !== 'published' && courseStatuses[c.status]].filter(Boolean).join(' · ') }));
  return (
    <>
      <Head title="Order of courses" sub="Drag a course, or use its buttons. The website lists courses in this order, also inside each category." back={['/admin/courses', 'courses']} />
      <ActionForm action={saveCourseOrder} className="stack">
        <CourseOrder items={items} />
        <Submit>Save order</Submit>
      </ActionForm>
    </>
  );
}
