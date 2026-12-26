import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import PostView from '@/components/PostView';
import { publicPost, publicPosts, toCard } from '@/lib/server/posts';
import { buildMetadata } from '@/lib/server/seo';
import { movedTo } from '@/lib/server/slugs';

type Props = { params: { slug: string } };

export async function generateStaticParams() {
  return (await publicPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await publicPost(params.slug);
  if (!p) return {};
  return buildMetadata({ path: `/blog/${p.slug}`, title: p.seo_title || p.title, description: p.seo_description || p.excerpt, image: p.cover_id && `/media/${p.cover_id}`, article: { published: p.publish_at!, modified: p.updated_at, author: p.author } });
}

export default async function PostPage({ params }: Props) {
  const post = await publicPost(params.slug);
  if (!post) {
    const moved = await movedTo('post', params.slug);
    if (moved) permanentRedirect(`/blog/${moved.slug}`);
    notFound();
  }
  // Same category first, then the newest.
  const more = (await publicPosts()).filter((p) => p.id !== post.id).sort((a, b) => Number(b.category === post.category) - Number(a.category === post.category)).slice(0, 3).map(toCard);
  return <PostView post={post} more={more} />;
}
