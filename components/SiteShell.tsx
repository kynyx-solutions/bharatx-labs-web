import Footer from './Footer';
import Header from './Header';
import PartnerBar from './PartnerBar';
import JsonLd from './JsonLd';
import { pages } from '@/lib/content/pages';
import { content } from '@/lib/server/content';
import { previewing } from '@/lib/server/live';
import PreviewBar from './PreviewBar';
import { site } from '@/lib/site';

const orgJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'EducationalOrganization',
  name: site.name,
  url: site.url,
  logo: `${site.url}${site.logo ?? '/icon.png'}`,
  description: site.description,
  address: { '@type': 'PostalAddress', streetAddress: 'NSIC Technical Services Centre, Okhla Phase III', addressLocality: 'New Delhi', postalCode: '110020', addressCountry: 'IN' },
};

/** Header and footer around every public page. The admin has its own frame. */
export default async function SiteShell({ children }: { children: React.ReactNode }) {
  const { contact } = await content('general');
  return (
    <>
      <a href="#main" className="sr-only">Skip to content</a>
      {previewing() && <PreviewBar pages={Object.entries(pages).filter(([id]) => id !== 'general').map(([id, p]) => ({ id, path: p.path }))} />}
      <PartnerBar />
      <Header />
      {/* The phone number is for messages such as "this could not be sent" (lib/post-form.ts). */}
      <main id="main" data-phone={contact.phone || undefined}>{children}</main>
      <Footer />
      <JsonLd data={{ ...orgJsonLd, ...(contact.phone && { telephone: contact.phone }), ...(contact.email && { email: contact.email }) }} />
    </>
  );
}
