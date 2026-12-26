import { notFound } from 'next/navigation';
import { deletePost } from '../../../actions';
import { ActionButton } from '@/components/admin/form';
import PostForm from '@/components/admin/PostForm';
import { Badge, Head } from '@/components/admin/ui';
import { formatWhen } from '@/lib/format';
import { requireAdmin } from '@/lib/server/admin-session';
import { getPost, postState } from '@/lib/server/posts';
import { isUuid } from '@/lib/server/util';

export const metadata = { title: 'Post' };

export default async function PostPage({ params }: { params: { id: string } }) {
  await requireAdmin();
  const p = isUuid(params.id) ? await getPost(params.id) : null;
  if (!p) notFound();
  const state = postState(p);
  return (
    <>
      <Head title={p.title} sub={<><Badge status={state} /> {state === 'draft' ? `/blog/${p.slug}` : formatWhen(p.publish_at!)}</>} back={['/admin/blog', 'blog']}>
        <a className="btn btn--plain" href={state === 'published' ? `/blog/${p.slug}` : `/admin/preview/post/${p.id}`} target="_blank" rel="noopener">{state === 'published' ? 'View on website' : 'Preview'}</a>
        <ActionButton action={deletePost.bind(null, p.id, false)} tone="danger" confirm={`Delete “${p.title}”? This cannot be undone.`}>Delete</ActionButton>
      </Head>
      <section className="card"><PostForm post={p} /></section>
    </>
  );
}
