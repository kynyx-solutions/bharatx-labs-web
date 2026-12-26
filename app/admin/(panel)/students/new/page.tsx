import StudentForm from '@/components/admin/StudentForm';
import { Head } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/server/admin-session';

export const metadata = { title: 'Add a student' };

export default async function NewStudent() {
  await requireAdmin();
  return <><Head title="Add a student" back={['/admin/students', 'students']} /><section className="card"><StudentForm /></section></>;
}
