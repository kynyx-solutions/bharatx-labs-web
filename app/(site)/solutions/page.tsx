import Link from 'next/link';
import PageHero from '@/components/PageHero';
import CtaBand from '@/components/CtaBand';
import Marked, { LinkButton } from '@/components/Marked';
import { content } from '@/lib/server/content';
import ChatDemo from '@/components/ChatDemo';
import HomeMotion from '@/components/HomeMotion';
import SolutionArt from '@/components/SolutionArt';
import { pageMetadata } from '@/lib/server/seo';

export const generateMetadata = () => pageMetadata('/solutions');

/* The drawings, in the order of the services in lib/content/pages.ts. The last one also leads to the courses. */
const arts = ['strategy', 'automation', 'enterprise', 'workforce'] as const;

export default async function SolutionsPage() {
  const c = await content('solutions');
  return (
    <>
      <HomeMotion />
      <PageHero eyebrow={c.hero.eyebrow} title={c.hero.title} lead={c.hero.text}>
        <div className="row" style={{ marginTop: 36 }}><LinkButton to={c.hero.first} tone="accent" /><LinkButton to={c.hero.second} /></div>
      </PageHero>

      <section id="services" className="section">
        <div className="container stack" style={{ gap: 24 }}>
          {arts.map((art, i) => {
            const s = c.services.items[i];
            const training = art === 'workforce';
            return s.title && (
              <div key={art} className={`card ${training ? 'card--tint' : ''}`} style={{ padding: 'clamp(24px, 3.5vw, 44px)', borderRadius: 22 }}>
                <div className="split" style={{ gap: 40 }}>
                  <div className="side">
                    <h2 className="h2" style={{ fontSize: 32, margin: '0 0 12px' }}>{s.title}</h2>
                    <p style={{ fontSize: 17 }}>{s.text}</p>
                    <SolutionArt name={art} />
                  </div>
                  <ul className="grow rule-list" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px 28px' }}>
                    {s.points.map((x, n) => <li key={n}>{x}</li>)}
                    {training && <li><Link href="/academy" style={{ color: 'var(--orange-text)', fontWeight: 600 }}>Browse all programs</Link></li>}
                  </ul>
                </div>
              </div>
            );
          })}
          <ChatDemo />
        </div>
      </section>

      {c.industries.title && c.industries.items.length > 0 && (
        <section className="section section--white">
          <div className="container">
            <h2 className="h2">{c.industries.title}</h2>
            {c.industries.text && <p className="lead" style={{ fontSize: 18 }}><Marked>{c.industries.text}</Marked></p>}
            <div className="grid grid-260" style={{ gap: 16, marginTop: 32 }}>{c.industries.items.map((x, i) => <div key={i} className="card card--paper" style={{ border: 0 }}><h3>{x.title}</h3><p><Marked>{x.text}</Marked></p></div>)}</div>
          </div>
        </section>
      )}

      {c.steps.title && c.steps.items.length > 0 && (
        <section className="section">
          <div className="container">
            <h2 className="h2" style={{ marginBottom: 32 }}>{c.steps.title}</h2>
            <ol className="grid grid-200" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {c.steps.items.map((x, i) => <li key={i} className="topline">{x.when && <div className="mono small">{x.when}</div>}<h3 style={{ marginTop: 6 }}>{x.title}</h3><p>{x.text}</p></li>)}
            </ol>
            {c.steps.note && <p className="small" style={{ marginTop: 20 }}>{c.steps.note}</p>}
          </div>
        </section>
      )}

      {c.cases.items.length > 0 && (
        <section className="section section--white">
          <div className="container">
            {c.cases.title && <h2 className="h2" style={{ marginBottom: 32 }}>{c.cases.title}</h2>}
            <div className="grid grid-340">
              {c.cases.items.map((x, i) => (
                <article key={i} className="card card--paper" style={{ padding: 28 }}>
                  {x.industry && <div className="mono small">{x.industry}</div>}
                  <h3 className="h3" style={{ margin: '8px 0' }}>{x.title}</h3>
                  <p>{x.text}</p>
                  {x.value && <div style={{ marginTop: 16, fontFamily: 'var(--f-display)', fontSize: 32, fontWeight: 800 }}>{x.value}</div>}
                  {x.label && <div className="small">{x.label}</div>}
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <CtaBand band={c.end} />
    </>
  );
}
