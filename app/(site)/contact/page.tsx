import EnquiryForm from '@/components/EnquiryForm';
import Marked from '@/components/Marked';
import { telHref } from '@/components/ContactLines';
import { content } from '@/lib/server/content';
import { pageMetadata } from '@/lib/server/seo';
import { site } from '@/lib/site';

export const generateMetadata = () => pageMetadata('/contact');

const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.venue)}`;

export default async function ContactPage() {
  const [c, { contact, classes }] = await Promise.all([content('contact'), content('general')]);
  const mail = (address: string) => address && <a href={`mailto:${address}`}>{address}</a>;
  const details = ([
    ['Admissions & courses', contact.phone && <a href={telHref(contact.phone)}>{contact.phone}</a>], ['Email', mail(contact.email)],
    ['AI solutions & partnerships', mail(contact.partnerships)], ['Registered office', contact.office], ['Office hours', contact.hours],
  ] as const).filter(([, v]) => v);
  return (
    <>
      <section className="hero" style={{ paddingBottom: 72 }}>
        <div className="container">
          {c.hero.eyebrow && <p className="eyebrow">{c.hero.eyebrow}</p>}
          <h1 className="h1" style={{ maxWidth: 900, fontSize: 'clamp(40px, 5vw, 66px)' }}>{c.hero.title}</h1>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 72 }}>
        <div className="container split" style={{ gap: 40 }}>
          <div className="grow">
            <h2 className="h3" style={{ fontSize: 28 }}>{c.form.title}</h2>
            {c.form.text && <p className="muted" style={{ margin: '6px 0 24px' }}><Marked>{c.form.text}</Marked></p>}
            <EnquiryForm />
          </div>
          <aside className="side stack" style={{ gap: 16 }}>
            {/* Fixed: the training centre belongs to NSIC. */}
            <div className="card card--tint" style={{ padding: 28, borderRadius: 20 }}>
              <div className="mono" style={{ fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--orange-text)' }}>Training centre</div>
              <h3 className="h3" style={{ margin: '8px 0 6px', fontSize: 20 }}>NSIC Technical Services Centre</h3>
              <p>The National Small Industries Corporation Ltd (A Govt. of India Enterprise), Okhla Phase III, New Delhi – 110020</p>
              <p style={{ margin: '12px 0 18px' }}>Classes: {classes.time} · Regular &amp; Weekend batches</p>
              <a href={map} className="btn btn--outline" target="_blank" rel="noopener">Open in Google Maps</a>
            </div>
            {details.length > 0 && (
              <div className="card stack" style={{ padding: 28, borderRadius: 20 }}>
                {details.map(([l, v]) => <div key={l}><div className="small">{l}</div><div style={{ fontWeight: 600, whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{v}</div></div>)}
              </div>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
