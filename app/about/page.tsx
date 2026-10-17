import type { Metadata } from 'next';
import Image from 'next/image';
import PageHero from '@/components/PageHero';
import CtaBand from '@/components/CtaBand';
import BrandMark from '@/components/BrandMark';
import { site } from '@/lib/site';

export const metadata: Metadata = { title: 'About', description: 'BharatX Labs builds practical AI systems for organisations and trains learners to use them.' };

const partners = [
  ['/logos/bharatx.png', 'BharatX Group', 120],
  ['/logos/cehro.png', 'Cehro India', 128],
  ['/logos/digigini.png', 'digiGini', 64],
] as const;

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow="About us" title="Making AI useful for India’s businesses and the people who power them." lead="BharatX Labs builds practical AI systems for organisations and trains learners to use them. We work where the need is greatest: MSMEs, students, job seekers and institutions." />

      <section className="section">
        <div className="container split">
          <div className="side">
            <h2 className="h2">Our story</h2>
            <div style={{ marginTop: 28 }}><BrandMark size={200} variant="full" /></div>
          </div>
          <div className="grow stack" style={{ gap: 18, fontSize: 18, color: 'var(--text-2)' }}>
            <p style={{ margin: 0 }}>[Founding story: when BharatX Labs started, who founded it and the problem they saw. Two or three sentences in the founders’ own words.]</p>
            <p style={{ margin: 0 }}>Most AI conversations stop at demos. Small businesses and young professionals need something different: tools that work on their real problems, and training that leads to real skills. That is the gap we exist to close.</p>
            <p style={{ margin: 0 }}>Today we do two things side by side. Our solutions team designs and deploys AI for organisations, and our Academy runs certification programs in AI, technology and digital literacy, delivered with NSIC Technical Services Centre, Okhla.</p>
          </div>
        </div>
      </section>

      <section style={{ paddingBottom: 96 }}>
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

      <section style={{ paddingBottom: 96 }}>
        <div className="container">
          <h2 className="h2">Our partners</h2>
          <p className="lead" style={{ fontSize: 18, marginBottom: 28 }}>Organisations we work with to take AI skills and solutions further.</p>
          <div className="grid grid-240" style={{ gap: 16 }}>
            {partners.map(([src, alt, h]) => (
              <div key={alt} className="card" style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Image src={src} alt={alt} width={300} height={h} style={{ maxHeight: h, width: 'auto', maxWidth: '100%' }} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--white">
        <div className="container">
          <h2 className="h2" style={{ marginBottom: 40 }}>Mission and vision</h2>
          <div className="grid grid-340">
            <div className="card card--dark" style={{ padding: 36 }}><div className="mono" style={{ color: 'var(--accent)', fontSize: 13 }}>MISSION</div><p style={{ margin: '12px 0 0', fontFamily: 'var(--f-display)', fontSize: 26, lineHeight: 1.25, fontWeight: 700, color: 'var(--on-dark)' }}>Help every MSME and learner put AI to productive use, with hands-on training and solutions that deliver measurable results.</p></div>
            <div className="card card--paper" style={{ padding: 36 }}><div className="mono small">VISION</div><p style={{ margin: '12px 0 0', fontFamily: 'var(--f-display)', fontSize: 26, lineHeight: 1.25, fontWeight: 700, color: 'var(--ink)' }}>An India where AI skills are as common as computer skills, and where small businesses compete on equal footing with large ones.</p></div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="h2" style={{ marginBottom: 32 }}>What we stand for</h2>
          <div className="grid grid-240" style={{ gap: 24 }}>
            {[['Practical over hype', 'Every program and project starts with a real problem and ends with something that works.'], ['Learning by building', 'Theory plus practicals in every session, and a project before every certificate.'], ['Access for all', 'Programs for beginners, MSME owners and advanced engineers, on weekdays and weekends.'], ['Responsible AI', 'Data privacy, honest limits and human oversight are part of everything we teach and build.']].map(([h, p]) => (
              <div key={h} className="topline"><h3>{h}</h3><p>{p}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--white">
        <div className="container">
          <h2 className="h2">Leadership and faculty</h2>
          <p className="lead" style={{ fontSize: 18, marginBottom: 32 }}>The people who design our programs and lead our client work.</p>
          <div className="grid grid-240">
            {[['[Founder name]', 'Founder & CEO'], ['Pradeep Kumar', 'Lead Faculty, Professional Certificate Program'], ['[Name]', '[Head of AI Solutions]'], ['[Name]', '[Academic Coordinator]']].map(([n, r]) => (
              <div key={r} className="stack" style={{ gap: 10 }}>
                <div className="placeholder" style={{ aspectRatio: '1 / 1', borderRadius: 18 }}>[Photo]</div>
                <div style={{ fontWeight: 600, fontSize: 18 }}>{n}</div>
                <div className="small">{r}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBand title="Learn with us, build with us, or partner with us." primary={{ href: '/academy', label: 'Explore programs' }} secondary={{ href: '/contact', label: 'Contact us' }} />
    </>
  );
}
