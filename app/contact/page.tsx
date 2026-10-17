import type { Metadata } from 'next';
import EnquiryForm from '@/components/EnquiryForm';
import { site } from '@/lib/site';

export const metadata: Metadata = { title: 'Contact', description: 'Talk to BharatX Labs about courses, campus partnerships, team training or AI solutions.' };

export default function ContactPage() {
  return (
    <>
      <section className="hero" style={{ paddingBottom: 72 }}>
        <div className="container">
          <p className="eyebrow">Contact</p>
          <h1 className="h1" style={{ maxWidth: 900, fontSize: 'clamp(40px, 5vw, 66px)' }}>Talk to us. A real person replies within one working day.</h1>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 72 }}>
        <div className="container split" style={{ gap: 40 }}>
          <div className="grow">
            <h2 className="h3" style={{ fontSize: 28 }}>Send an enquiry</h2>
            <p className="muted" style={{ margin: '6px 0 24px' }}>Choose what you’re looking for and we’ll route you to the right team.</p>
            <EnquiryForm />
          </div>
          <aside className="side stack" style={{ gap: 16 }}>
            <div className="card card--dark" style={{ padding: 28, borderRadius: 20 }}>
              <div className="mono" style={{ fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--accent)' }}>Training centre</div>
              <h3 className="h3" style={{ margin: '8px 0 6px', fontSize: 20 }}>NSIC Technical Services Centre</h3>
              <p>The National Small Industries Corporation Ltd (A Govt. of India Enterprise), Okhla Phase III, New Delhi – 110020</p>
              <p style={{ marginTop: 12 }}>Classes: {site.batchTime} · Regular &amp; Weekend batches</p>
            </div>
            <div className="card stack" style={{ padding: 28, borderRadius: 20 }}>
              {[['Admissions & courses', site.contact.phone], ['Email', site.contact.email], ['AI solutions & partnerships', site.contact.partnershipsEmail], ['Registered office', site.contact.office], ['Office hours', site.contact.hours]].map(([l, v]) => (
                <div key={l}><div className="small">{l}</div><div style={{ fontWeight: 600 }}>{v}</div></div>
              ))}
            </div>
            {/* TODO: replace with a Google Maps embed of NSIC TSC Okhla */}
            <div className="placeholder" style={{ minHeight: 200, borderRadius: 20, border: '1px dashed #9aa2b1', background: 'transparent' }}>[Google Map — NSIC Technical Services Centre, Okhla Phase III]</div>
          </aside>
        </div>
      </section>
    </>
  );
}
