import type { Metadata } from 'next';
import './fonts.css';
import './globals.css';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — AI Certification Courses with NSIC`, template: `%s | ${site.name}` },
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

/** Headings and text, which every page needs at once. The names must match app/fonts.css. */
const firstFonts = ['bricolage-grotesque-latin-761153d3.woff2', 'ibm-plex-sans-latin-d2849889.woff2'];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>{firstFonts.map((f) => <link key={f} rel="preload" href={`/fonts/${f}`} as="font" type="font/woff2" crossOrigin="anonymous" />)}</head>
      <body>{children}</body>
    </html>
  );
}
