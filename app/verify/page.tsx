import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import VerifyForm from '@/components/VerifyForm';
import { site } from '@/lib/site';

export const metadata: Metadata = { title: 'Verify a Certificate', description: 'Verify a BharatX Labs certificate by its number or QR code.' };

export default function VerifyPage() {
  return (
    <>
      <section className="hero" style={{ paddingBottom: 120, textAlign: 'center' }}>
        <div className="container" style={{ maxWidth: 880 }}>
          <p className="eyebrow">Certificate verification</p>
          <h1 className="h1" style={{ fontSize: 'clamp(38px, 5vw, 62px)' }}>Verify a BharatX Labs certificate</h1>
          <p className="lead" style={{ marginInline: 'auto', fontSize: 18 }}>Employers and institutions can confirm a certificate in seconds. Enter the certificate number, or scan the QR code printed on it.</p>
        </div>
      </section>
      <section style={{ paddingBottom: 96 }}>
        <div className="container" style={{ maxWidth: 880, marginTop: -72 }}>
          <Suspense fallback={null}><VerifyForm /></Suspense>
          <div className="grid grid-240" style={{ marginTop: 32, gap: 16 }}>
            <div className="topline"><h3>Scan the QR code</h3><p>The QR code on every certificate opens this page with the details already filled in.</p></div>
            <div className="topline"><h3>For employers &amp; HR</h3><p>Need to verify many certificates at once? Email {site.contact.verificationEmail} for bulk verification.</p></div>
            <div className="topline"><h3>Lost your certificate?</h3><p>Learners can <Link href="/my-certificate">download a copy anytime here</Link> using their mobile number, email or registration number.</p></div>
          </div>
        </div>
      </section>
    </>
  );
}
