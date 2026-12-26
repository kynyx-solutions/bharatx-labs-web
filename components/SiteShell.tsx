import Footer from './Footer';
import Header from './Header';
import PartnerBar from './PartnerBar';
import JsonLd from './JsonLd';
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
export default function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="sr-only">Skip to content</a>
      <PartnerBar />
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <JsonLd data={orgJsonLd} />
    </>
  );
}
