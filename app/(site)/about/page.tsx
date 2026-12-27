import Image from 'next/image';
import PageHero from '@/components/PageHero';
import CtaBand from '@/components/CtaBand';
import BrandMark from '@/components/BrandMark';
import { content } from '@/lib/server/content';
import Marked, { Paragraphs } from '@/components/Marked';
import PartnerLogos from '@/components/PartnerLogos';
import { Face } from '@/components/Photo';
import { site } from '@/lib/site';
import { pageMetadata } from '@/lib/server/seo';

export const generateMetadata = () => pageMetadata('/about');

export default async function AboutPage() {
  const [c, { partners }] = await Promise.all([content('about'), content('general')]);
  const story = [c.story.founding, c.story.text].filter(Boolean).join('\n\n');
  return (
    <>
      <PageHero eyebrow={c.hero.eyebrow} title={c.hero.title} lead={c.hero.text} />

      {c.story.title && story && (
        <section className="section">
          <div className="container split">
            <div className="side">
              <h2 className="h2">{c.story.title}</h2>
              <div style={{ marginTop: 28 }}><BrandMark size={200} variant="full" /></div>
            </div>
            <div className="grow stack" style={{ gap: 18, fontSize: 18, color: 'var(--text-2)' }}><Paragraphs style={{ margin: 0 }}>{story}</Paragraphs></div>
          </div>
        </section>
      )}

      {/* Fixed: partnership wording depends on written approval. */}
      <section style={{ paddingBottom: 96, ...(!(c.story.title && story) && { paddingTop: 96 }) }}>
        <div className="container">
          <div className="card split split--center" style={{ border: '2px solid var(--ink)', borderRadius: 24, padding: 'clamp(28px, 4vw, 56px)', gap: 40 }}>
            <div className="grow">
              <p className="eyebrow">Government partnership</p>
              <h2 className="h2">{site.partnerLine}</h2>
              <p className="lead" style={{ fontSize: 18 }}>As the official AI partner, we help bring AI skills and adoption to India’s MSME ecosystem. Our classroom programs run at the NSIC Technical Services Centre, Okhla Phase III, New Delhi.</p>
            </div>
            <div className="side row" style={{ justifyContent: 'center', gap: 28, border: '1px solid var(--line)', borderRadius: 16, padding: 24 }}>
              <Image src="/logos/nsic.png" alt="NSIC" width={82} height={120} style={{ height: 120, width: 'auto' }} />
              <Image src="/logos/msme.png" alt="Ministry of MSME, Government of India" width={210} height={92} style={{ height: 92, width: 'auto' }} />
            </div>
          </div>
        </div>
      </section>

      {c.partners.title && partners.items.length > 0 && (
        <section style={{ paddingBottom: 96 }}>
          <div className="container">
            <h2 className="h2">{c.partners.title}</h2>
            {c.partners.text && <p className="lead" style={{ fontSize: 18 }}><Marked>{c.partners.text}</Marked></p>}
            <div className="grid grid-240" style={{ gap: 16, marginTop: 28 }}><PartnerLogos items={partners.items} big /></div>
          </div>
        </section>
      )}

      {c.mission.title && (c.mission.mission || c.mission.vision) && (
        <section className="section section--white">
          <div className="container">
            <h2 className="h2" style={{ marginBottom: 40 }}>{c.mission.title}</h2>
            <div className="grid grid-340">
              {c.mission.mission && <div className="card card--tint" style={{ padding: 36 }}><div className="mono" style={{ color: 'var(--orange-text)', fontSize: 13 }}>MISSION</div><p style={{ margin: '12px 0 0', fontFamily: 'var(--f-display)', fontSize: 26, lineHeight: 1.25, fontWeight: 700, color: 'var(--ink)' }}>{c.mission.mission}</p></div>}
              {c.mission.vision && <div className="card card--paper" style={{ padding: 36 }}><div className="mono small">VISION</div><p style={{ margin: '12px 0 0', fontFamily: 'var(--f-display)', fontSize: 26, lineHeight: 1.25, fontWeight: 700, color: 'var(--ink)' }}>{c.mission.vision}</p></div>}
            </div>
          </div>
        </section>
      )}

      {c.values.title && c.values.items.length > 0 && (
        <section className="section">
          <div className="container">
            <h2 className="h2" style={{ marginBottom: 32 }}>{c.values.title}</h2>
            <div className="grid grid-240" style={{ gap: 24 }}>{c.values.items.map((v, i) => <div key={i} className="topline"><h3>{v.title}</h3><p><Marked>{v.text}</Marked></p></div>)}</div>
          </div>
        </section>
      )}

      {c.team.title && c.team.items.length > 0 && (
        <section className="section section--white">
          <div className="container">
            <h2 className="h2">{c.team.title}</h2>
            {c.team.text && <p className="lead" style={{ fontSize: 18 }}><Marked>{c.team.text}</Marked></p>}
            <div className="grid" style={{ marginTop: 32, gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
              {c.team.items.map((p, i) => (
                <div key={i} className="stack" style={{ gap: 10 }}>
                  <Face photo={p.photo} name={p.name} />
                  <div style={{ fontWeight: 600, fontSize: 18 }}>{p.name}</div>
                  {p.role && <div className="small">{p.role}</div>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <CtaBand band={c.end} />
    </>
  );
}
