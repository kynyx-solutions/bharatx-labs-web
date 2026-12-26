import PostForm from '@/components/admin/PostForm';
import { Head } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/server/admin-session';

export const metadata = { title: 'Write a post' };

export default async function NewPost() {
  await requireAdmin();
  return <><Head title="Write a post" sub="Save it as a draft first if you want to see a preview." back={['/admin/blog', 'blog']} /><section className="card"><PostForm /></section></>;
}
