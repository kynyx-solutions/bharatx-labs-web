import type { MetadataRoute } from 'next';
import { sitePages } from '@/lib/data/pages';
import { publicCourses } from '@/lib/server/courses';
import { publicPosts } from '@/lib/server/posts';
import { site } from '@/lib/site';

/** Made for each request: saving in the admin does not refresh a stored sitemap. */
export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [courses, posts] = await Promise.all([publicCourses(), publicPosts()]);
  return [
    ...sitePages.map((p) => ({ url: `${site.url}${p.path === '/' ? '' : p.path}`, priority: p.priority })),
    ...courses.map((c) => ({ url: `${site.url}/academy/${c.slug}`, priority: 0.6 })),
    ...posts.map((p) => ({ url: `${site.url}/blog/${p.slug}`, lastModified: p.updated_at, priority: 0.6 })),
  ];
}
