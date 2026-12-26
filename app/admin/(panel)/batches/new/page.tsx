import BatchForm from '@/components/admin/BatchForm';
import { Head, param, type Search } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/server/admin-session';
import { courseOptions } from '@/lib/server/courses';

export const metadata = { title: 'Add a batch' };

export default async function NewBatch({ searchParams }: { searchParams: Search }) {
  await requireAdmin();
  return <><Head title="Add a batch" back={['/admin/batches', 'batches']} /><section className="card"><BatchForm courses={await courseOptions()} course={param(searchParams, 'course')} /></section></>;
}
