import CourseForm from '@/components/admin/CourseForm';
import { Head } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/server/admin-session';

export const metadata = { title: 'Add a course' };

export default async function NewCourse() {
  await requireAdmin();
  return <><Head title="Add a course" sub="It is saved as a draft. You can preview it before it goes on the website." back={['/admin/courses', 'courses']} /><section className="card"><CourseForm /></section></>;
}
