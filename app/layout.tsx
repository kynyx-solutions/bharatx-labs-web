import type { Metadata } from 'next';
import './globals.css';
import { body, display, hindi, mono, serif } from '@/lib/fonts';
import { site } from '@/lib/site';
import PartnerBar from '@/components/PartnerBar';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — AI Solutions & AI Certification Programs`, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: {
    type: 'website',
    siteName: site.name,
    title: `${site.name} — ${site.partnerLine}`,
    description: site.description,
    locale: 'en_IN',
  },
  twitter: { card: 'summary_large_image' },
};

const orgJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'EducationalOrganization',
  name: site.name,
  url: site.url,
  logo: `${site.url}/icon`,
  description: site.description,
  address: { '@type': 'PostalAddress', streetAddress: 'NSIC Technical Services Centre, Okhla Phase III', addressLocality: 'New Delhi', postalCode: '110020', addressCountry: 'IN' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable} ${serif.variable} ${hindi.variable}`}>
      <body>
        <a href="#main" className="sr-only">Skip to content</a>
        <PartnerBar />
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
      </body>
    </html>
  );
}
