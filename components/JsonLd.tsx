import { plain } from '@/lib/content/fields';
import { site } from '@/lib/site';

/** Facts about the page in the form search engines read (schema.org). */
export default function JsonLd({ data }: { data: object | null }) {
  return data && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}

export function faqJsonLd(faqs: { q: string; a: string }[]) {
  return faqs.length ? { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: plain(f.a) } })) } : null;
}

/** Where the page sits in the site: [name, path] from the top down. */
export const trailJsonLd = (steps: [string, string][]) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: steps.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${site.url}${path}` })),
});
