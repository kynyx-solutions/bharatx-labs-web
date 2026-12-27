import Link from 'next/link';
import Catalogue from '@/components/Catalogue';
import CertificateShowcase from '@/components/CertificateShowcase';
import AiResumePerk from '@/components/AiResumePerk';
import CtaBand from '@/components/CtaBand';
import { flagship } from '@/lib/data/courses';
import { publicCourses } from '@/lib/server/courses';
import { content } from '@/lib/server/content';
import Marked, { LinkButton } from '@/components/Marked';
import { pageMetadata } from '@/lib/server/seo';

export const generateMetadata = () => pageMetadata('/academy');

export default async function AcademyPage() {
  const [courses, c, { classes }] = await Promise.all([publicCourses(), content('academy'), content('general')]);
  const modules = c.curriculum.items;
  const totalHours = modules.reduce((sum, m) => sum + m.hours, 0);
  return (
    <>
      <section className="hero">
        <div className="container split split--end">
          <div className="grow">
            {c.hero.eyebrow && <p className="eyebrow">{c.hero.eyebrow}</p>}
            <h1 className="h1">{c.hero.title}</h1>
            {c.hero.text && <p className="lead"><Marked>{c.hero.text}</Marked></p>}
          </div>
          <div className="side grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
            {[[String(courses.length), 'Programs'], ...(totalHours ? [[String(totalHours), 'Curriculum hours']] : []), [String(classes.seats), 'Seats per batch'], ['2', 'Batch types']].map(([n, l]) => (
              <div key={l} className="stat-box"><div className="stat-num">{n}</div><div className="small" style={{ color: 'var(--text-2)' }}>{l}</div></div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ paddingTop: 56 }}>
        <div className="container">
          <Link href={`/academy/${flagship.slug}`} className="split split--center" style={{ justifyContent: 'space-between', gap: 20, textDecoration: 'none', color: 'var(--ink)', background: 'var(--orange-tint)', borderRadius: 20, padding: '28px 32px' }}>
            <span className="stack" style={{ gap: 6, maxWidth: 820 }}>
              {c.program.tag && <span className="mono" style={{ fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase' }}>{c.program.tag}</span>}
              <span style={{ fontFamily: 'var(--f-display)', fontSize: 'clamp(22px, 2.4vw, 30px)', lineHeight: 1.15, fontWeight: 800 }}>{flagship.title}</span>
            </span>
            <span className="btn btn--ink">{c.program.button || 'View program'}</span>
          </Link>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 64 }}>
        <div className="container">
          <h2 className="h2" style={{ marginBottom: 24 }}>{c.browse.title}</h2>
          <Catalogue courses={courses} />
        </div>
      </section>

      {c.curriculum.title && modules.length > 0 && (
        <section className="section section--white">
          <div className="container split">
            <div className="side">
              {c.curriculum.eyebrow && <p className="eyebrow">{c.curriculum.eyebrow}</p>}
              <h2 className="h2">{c.curriculum.title}</h2>
              {c.curriculum.text && <p className="lead" style={{ fontSize: 17, marginBottom: 24 }}><Marked>{c.curriculum.text}</Marked></p>}
              <LinkButton to={c.curriculum.button} tone="ink" />
            </div>
            <ol className="grow" style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', columnGap: 28 }}>
              {modules.map((m, i) => (
                <li key={i} style={{ display: 'flex', alignItems: 'baseline', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--line)' }}>
                  <span style={{ flexGrow: 1 }}>{m.title}</span>
                  <span className="mono" style={{ fontSize: 13, whiteSpace: 'nowrap' }}>{m.hours} hrs</span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      <section id="certificate" className="section">
        <div className="container stack" style={{ gap: 56 }}>
          <CertificateShowcase />
          <AiResumePerk />
        </div>
      </section>

      {c.batch.title && c.batch.items.length > 0 && (
        <section className="section section--white">
          <div className="container">
            <h2 className="h2" style={{ marginBottom: 32 }}>{c.batch.title}</h2>
            <div className="grid grid-200" style={{ gap: 16 }}>
              {c.batch.items.map((f, i, all) => {
                const last = i === all.length - 1;
                return <div key={i} className={`card ${last ? 'card--tint' : ''}`}><div className="small" style={last ? { color: 'var(--text-3)' } : undefined}>{f.title}</div><div style={{ fontWeight: 600, marginTop: 4 }}><Marked>{f.text}</Marked></div></div>;
              })}
            </div>
          </div>
        </section>
      )}

      <CtaBand band={c.end} />
    </>
  );
}
