import type { Metadata } from 'next';
import { Suspense } from 'react';
import EnrollFlow from '@/components/EnrollFlow';

export const metadata: Metadata = { title: 'Enroll', robots: { index: false } };

export default function EnrollPage() {
  return (
    <section className="section" style={{ paddingTop: 48 }}>
      <div className="container" style={{ maxWidth: 1120 }}>
        <h1 className="h1" style={{ fontSize: 'clamp(34px, 4vw, 52px)' }}>Enroll in a program</h1>
        <p className="muted" style={{ margin: '8px 0 32px', fontSize: 17 }}>Takes about 3 minutes. Your seat is confirmed as soon as payment is complete.</p>
        <Suspense fallback={null}><EnrollFlow /></Suspense>
      </div>
    </section>
  );
}
