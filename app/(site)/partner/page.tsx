import Image from 'next/image';
import CtaBand from '@/components/CtaBand';
import Marked, { LinkButton } from '@/components/Marked';
import PartnerLogos from '@/components/PartnerLogos';
import { content } from '@/lib/server/content';
import { pageMetadata } from '@/lib/server/seo';

export const generateMetadata = () => pageMetadata('/partner');

export default async function PartnerPage() {
  const [c, { partners }] = await Promise.all([content('partner'), content('general')]);
  return (
    <>
      <section className="hero">
        <div className="container">
          {c.hero.eyebrow && <p className="eyebrow">{c.hero.eyebrow}</p>}
          <h1 className="h1" style={{ maxWidth: 980 }}>{c.hero.title}</h1>
          {c.hero.text && <p className="lead"><Marked>{c.hero.text}</Marked></p>}
          <div className="row" style={{ marginTop: 36 }}><LinkButton to={c.hero.first} tone="accent" /><LinkButton to={c.hero.second} /><LinkButton to={c.hero.third} /></div>
        </div>
      </section>

      {c.institutions.title && (
        <section id="institutions" className="section">
          <div className="container">
            <div className="section-head">
              <div>{c.institutions.eyebrow && <p className="eyebrow">{c.institutions.eyebrow}</p>}<h2 className="h2">{c.institutions.title}</h2></div>
              <LinkButton to={c.institutions.button} tone="ink" />
            </div>
            <div className="grid grid-260" style={{ gap: 16 }}>{c.institutions.items.map((x, i) => <div key={i} className="card"><h3>{x.title}</h3><p><Marked>{x.text}</Marked></p></div>)}</div>
          </div>
        </section>
      )}

      {c.enterprise.title && (
        <section id="enterprise" className="section section--white">
          <div className="container split">
            <div className="side" style={{ flexBasis: 380 }}>
              {c.enterprise.eyebrow && <p className="eyebrow">{c.enterprise.eyebrow}</p>}
              <h2 className="h2">{c.enterprise.title}</h2>
              {c.enterprise.text && <p className="lead" style={{ fontSize: 17, marginBottom: 24 }}><Marked>{c.enterprise.text}</Marked></p>}
              <LinkButton to={c.enterprise.button} tone="accent" />
            </div>
            {c.enterprise.items.length > 0 && (
              <div className="grow" style={{ overflowX: 'auto' }}>
                <table className="table" style={{ minWidth: 520 }}>
                  <thead><tr><th scope="col">Team</th><th scope="col">Recommended programs</th></tr></thead>
                  <tbody>{c.enterprise.items.map((t, i) => <tr key={i}><td style={{ fontWeight: 600 }}>{t.title}</td><td className="muted">{t.text}</td></tr>)}</tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}

      {c.government.title && (
        <section id="government" className="section">
          <div className="container">
            <div className="card card--tint split" style={{ borderRadius: 24, padding: 'clamp(28px, 4vw, 56px)', gap: 40 }}>
              <div className="grow">
                {c.government.eyebrow && <p className="eyebrow" style={{ color: 'var(--orange-text)' }}>{c.government.eyebrow}</p>}
                <h2 className="h2">{c.government.title}</h2>
                {c.government.text && <p className="lead" style={{ fontSize: 17, color: 'var(--text-2)' }}><Marked>{c.government.text}</Marked></p>}
              </div>
              {c.government.points.length > 0 && <ul className="side rule-list" style={{ color: 'var(--ink)' }}>{c.government.points.map((x, i) => <li key={i}>{x}</li>)}</ul>}
            </div>
          </div>
        </section>
      )}

      <section className="section section--white">
        <div className="container">
          <div className="row" style={{ gap: '24px 48px' }}>
            <span className="eyebrow" style={{ margin: 0 }}>Organisations we work with</span>
            <Image src="/logos/nsic.png" alt="NSIC" width={49} height={72} style={{ height: 72, width: 'auto' }} />
            <Image src="/logos/msme.png" alt="Ministry of MSME" width={128} height={56} style={{ height: 56, width: 'auto' }} />
            <PartnerLogos items={partners.items} />
          </div>
          {c.how.title && c.how.items.length > 0 && (
            <div style={{ marginTop: 56, paddingTop: 64, borderTop: '1px solid var(--line)' }}>
              <h2 className="h2" style={{ marginBottom: 32 }}>{c.how.title}</h2>
              <ol className="grid grid-200" style={{ listStyle: 'none', margin: 0, padding: 0 }}>{c.how.items.map((x, i) => <li key={i} className="topline"><h3>{x.title}</h3><p><Marked>{x.text}</Marked></p></li>)}</ol>
            </div>
          )}
        </div>
      </section>

      <CtaBand band={c.end} />
    </>
  );
}
