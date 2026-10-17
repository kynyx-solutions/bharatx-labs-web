import type { MetadataRoute } from 'next';
import { courses, flagship } from '@/lib/data/courses';
import { policies } from '@/lib/data/policies';
import { site } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['', '/about', '/solutions', '/academy', '/batches', '/partner', '/contact', '/verify', '/my-certificate', '/news', '/stories', '/blog', '/careers'];
  return [
    ...pages.map((p) => ({ url: `${site.url}${p}`, changeFrequency: 'weekly' as const, priority: p === '' ? 1 : 0.7 })),
    { url: `${site.url}/academy/${flagship.slug}`, priority: 0.9 },
    ...courses.map((c) => ({ url: `${site.url}/academy/${c.slug}`, priority: 0.6 })),
    ...policies.map((p) => ({ url: `${site.url}/policies/${p.id}`, priority: 0.2 })),
  ];
}
