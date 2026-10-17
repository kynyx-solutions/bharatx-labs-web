import type { Metadata } from 'next';
import Link from 'next/link';
import CertificatePortal from '@/components/CertificatePortal';
import { site } from '@/lib/site';

export const metadata: Metadata = { title: 'Download Your Certificate', description: 'Download your BharatX Labs certificate and add it to your LinkedIn profile.' };

export default function MyCertificatePage() {
  return (
    <>
      <section className="hero" style={{ paddingBottom: 120, textAlign: 'center' }}>
        <div className="container" style={{ maxWidth: 880 }}>
          <p className="eyebrow">For learners</p>
          <h1 className="h1" style={{ fontSize: 'clamp(36px, 5vw, 60px)' }}>Download your certificate</h1>
          <p className="lead" style={{ marginInline: 'auto', fontSize: 18 }}>Find your certificate, download it as a PDF and add it to your LinkedIn profile in one click.</p>
        </div>
      </section>
      <section style={{ paddingBottom: 96 }}>
        <div className="container" style={{ maxWidth: 920, marginTop: -72 }}>
          <CertificatePortal />
          <div className="grid grid-240" style={{ marginTop: 32, gap: 16 }}>
            <div className="topline"><h3>Name looks wrong?</h3><p>Write to {site.contact.supportEmail} with your registration number for a corrected certificate.</p></div>
            <div className="topline"><h3>Changed your number?</h3><p>Use your registration number or email instead, or <Link href="/contact">contact us</Link> to update it.</p></div>
            <div className="topline"><h3>Employer checking a certificate?</h3><p>Use our <Link href="/verify">public verification page</Link>; no login needed.</p></div>
          </div>
        </div>
      </section>
    </>
  );
}
