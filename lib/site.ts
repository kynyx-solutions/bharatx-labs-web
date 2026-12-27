/** Facts that stay fixed. Contact details, class times and texts are in the admin (starting values: lib/content/pages.ts). */
export const site = {
  name: 'BharatX Labs',
  /** Legal entity shown on certificates and policies */
  legalName: 'BharatX Labs Foundation',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://bharatxlabs.com',
  partnerLine: 'Official AI Partner for Ministry of MSME & NSIC',
  description:
    'Certification courses in AI, automation, data and digital skills, delivered with NSIC Technical Services Centre, Okhla, New Delhi. We also build AI solutions for businesses.',
  venue: 'NSIC Technical Services Centre, Okhla Phase III, New Delhi – 110020',
  venueShort: 'NSIC TSC, Okhla',
  /**
   * Official logo file, e.g. '/logos/bharatx-labs.png'. Leave null to use the typographic BX mark
   * (components/BrandMark.tsx) until the client supplies the final logo.
   */
  logo: '/logos/bharatx-labs.png' as string | null,
  /** Symbol-only version of the logo, used in the header and favicon */
  logoMark: '/logos/bharatx-labs-mark.png' as string | null,
  linkedinOrgId: process.env.NEXT_PUBLIC_LINKEDIN_ORG_ID || '',
};

export const nav = [
  { href: '/academy', label: 'Courses' },
  { href: '/batches', label: 'Batches' },
  { href: '/partner', label: 'Partner with us' },
  { href: '/solutions', label: 'AI Solutions' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];
