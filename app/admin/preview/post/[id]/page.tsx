import { notFound } from 'next/navigation';
import PostView from '@/components/PostView';
import SiteShell from '@/components/SiteShell';
import { requireAdmin } from '@/lib/server/admin-session';
import { getPost } from '@/lib/server/posts';
import { isUuid } from '@/lib/server/util';

export const metadata = { title: 'Post preview' };

/** A post as visitors would see it, before it is published. Shows the last saved version. */
export default async function PostPreview({ params }: { params: { id: string } }) {
  await requireAdmin();
  const post = isUuid(params.id) ? await getPost(params.id) : null;
  if (!post) notFound();
  return (
    <>
      <p className="adm-note" style={{ borderRadius: 0, textAlign: 'center' }}>Preview. Only you can see this page.</p>
      <SiteShell><PostView post={post} more={[]} /></SiteShell>
    </>
  );
}
