export const site = {
  name: 'BharatX Labs',
  /** Legal entity shown on certificates and policies */
  legalName: 'BharatX Labs Foundation',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://bharatxlabs.com',
  partnerLine: 'Official AI Partner for Ministry of MSME & NSIC',
  description:
    'AI solutions for businesses and certification programs in AI, technology and digital literacy, delivered with NSIC Technical Services Centre, Okhla, New Delhi.',
  venue: 'NSIC Technical Services Centre, Okhla Phase III, New Delhi – 110020',
  venueShort: 'NSIC TSC, Okhla',
  batchTime: '10 AM – 12 PM',
  seatsPerBatch: 50,
  aiResumeUrl: 'https://airesume.kynyx.com/',
  /**
   * Official logo file, e.g. '/logos/bharatx-labs.png'. Leave null to use the typographic BX mark
   * (components/BrandMark.tsx) until the client supplies the final logo.
   */
  logo: '/logos/bharatx-labs.png' as string | null,
  /** Symbol-only version of the logo, used in the header and favicon */
  logoMark: '/logos/bharatx-labs-mark.png' as string | null,
  linkedinOrgId: process.env.NEXT_PUBLIC_LINKEDIN_ORG_ID || '',
  // TODO: replace placeholders with real details from the client
  contact: {
    phone: '[PHONE / WHATSAPP]',
    email: '[EMAIL ADDRESS]',
    partnershipsEmail: '[EMAIL ADDRESS]',
    supportEmail: '[SUPPORT EMAIL]',
    verificationEmail: '[VERIFICATION EMAIL]',
    careersEmail: '[CAREERS EMAIL]',
    mediaEmail: '[MEDIA EMAIL]',
    office: '[OFFICE ADDRESS]',
    hours: '[Mon – Sat, 10 AM – 6 PM]',
  },
};

export const nav = [
  { href: '/about', label: 'About' },
  { href: '/solutions', label: 'Solutions' },
  { href: '/academy', label: 'Academy' },
  { href: '/batches', label: 'Batches' },
  { href: '/partner', label: 'Partner with us' },
  { href: '/contact', label: 'Contact' },
];
