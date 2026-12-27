import { notFound } from 'next/navigation';
import { deletePost } from '../../../actions';
import { ActionButton } from '@/components/admin/form';
import PostForm from '@/components/admin/PostForm';
import { Badge, Head, Waiting } from '@/components/admin/ui';
import { formatWhen } from '@/lib/format';
import { requireAdmin } from '@/lib/server/admin-session';
import { getPost, postState } from '@/lib/server/posts';
import { waitingIds } from '@/lib/server/publish';
import { isUuid } from '@/lib/server/util';

export const metadata = { title: 'Post' };

export default async function PostPage({ params }: { params: { id: string } }) {
  await requireAdmin();
  const p = isUuid(params.id) ? await getPost(params.id) : null;
  if (!p) notFound();
  const state = postState(p);
  const waits = (await waitingIds('posts')).has(p.id);
  const live = state === 'published' && !waits;
  return (
    <>
      <Head title={p.title} sub={<><Badge status={state} /> {state === 'draft' ? `/blog/${p.slug}` : formatWhen(p.publish_at!)}<Waiting on={waits} /></>} back={['/admin/blog', 'blog']}>
        <a className="btn btn--plain" href={live ? `/blog/${p.slug}` : `/admin/preview/post/${p.id}`} target="_blank" rel="noopener">{live ? 'View on website' : 'Preview'}</a>
        <ActionButton action={deletePost.bind(null, p.id, false)} tone="danger" confirm={`Delete “${p.title}”? This cannot be undone.`}>Delete</ActionButton>
      </Head>
      <section className="card"><PostForm post={p} /></section>
    </>
  );
}
