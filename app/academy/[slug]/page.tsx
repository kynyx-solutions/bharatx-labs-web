import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Certificate from '@/components/Certificate';
import { Check } from '@/components/Icons';
import { categoryLabel, courses, getCourse, HOURS_PER_DAY } from '@/lib/data/courses';
import { site } from '@/lib/site';

type Props = { params: { slug: string } };

export function generateStaticParams() {
  return courses.map((c) => ({ slug: c.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const c = getCourse(params.slug);
  if (!c) return {};
  return { title: c.title, description: `${c.blurb} ${c.days}-day certification program at NSIC Technical Services Centre, Okhla, New Delhi.` };
}

export default function CoursePage({ params }: Props) {
  const course = getCourse(params.slug);
  if (!course) notFound();
  const d = course.details;
  const hours = course.days * HOURS_PER_DAY;
  const related = courses.filter((c) => c.cat === course.cat && c.slug !== course.slug).slice(0, 3);

  const courseJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.title,
    description: course.blurb,
    provider: { '@type': 'Organization', name: site.name, sameAs: site.url },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(courseJsonLd) }} />
      <section className="hero" style={{ paddingTop: 40 }}>
        <div className="container">
          <p className="small" style={{ margin: '0 0 28px', color: 'var(--on-dark-3)' }}>
            <Link href="/academy" style={{ color: 'var(--on-dark-2)' }}>Academy</Link> / {categoryLabel(course.cat)} / {course.title}
          </p>
          <div className="split" style={{ alignItems: 'flex-start' }}>
            <div className="grow">
              <div className="row" style={{ gap: 8, marginBottom: 20 }}>
                <span className="chip chip--live">Next batch: [START DATE]</span>
                <span className="chip" style={{ borderColor: '#5a6272' }}>{course.level}</span>
                <span className="chip" style={{ borderColor: '#5a6272' }}>{categoryLabel(course.cat)}</span>
              </div>
              <h1 className="h1" style={{ fontSize: 'clamp(36px, 5vw, 64px)' }}>{course.title}</h1>
              <p className="lead">{d?.summary ?? course.blurb}</p>
              <div className="grid" style={{ marginTop: 32, gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, maxWidth: 720 }}>
                {[['Duration', `${course.days} days · ${hours} hrs`], ['Timing', site.batchTime], ['Batch', 'Regular / Weekend'], ['Mode', 'Classroom, NSIC TSC']].map(([l, v]) => (
                  <div key={l} className="stat-box"><div className="label">{l}</div><div className="value">{v}</div></div>
                ))}
              </div>
            </div>
            <aside className="side card stack" style={{ borderRadius: 20, padding: 28, background: 'var(--paper)' }}>
              <div style={{ fontFamily: 'var(--f-display)', fontSize: 34, fontWeight: 800 }}>[PROGRAM FEE]</div>
              <div className="small">Inclusive of GST · [EMI / concession details]</div>
              <ul className="rule-list" style={{ fontSize: 15 }}>
                <li>Certificate after project and test</li>
                <li>Lab access and practicals every session</li>
                <li><strong>Free AI Resume subscription</strong></li>
                <li>Only {site.seatsPerBatch} seats per batch</li>
              </ul>
              <Link href={`/enroll?course=${course.slug}`} className="btn btn--accent btn--block">Enroll in this program</Link>
              <Link href="/batches" className="btn btn--outline btn--block">See all batch dates</Link>
            </aside>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingBlock: 88 }}>
        <div className="container split">
          <div className="grow">
            <h2 className="h2" style={{ marginBottom: 24 }}>What you’ll be able to do</h2>
            {d ? (
              <ul className="grid grid-260" style={{ listStyle: 'none', margin: 0, padding: 0, gap: 14 }}>
                {d.outcomes.map((o) => (
                  <li key={o} className="card row" style={{ alignItems: 'flex-start', gap: 12, padding: 16 }}><Check /><span>{o}</span></li>
                ))}
              </ul>
            ) : (
              <p className="card" style={{ borderStyle: 'dashed' }}>[Learning outcomes to be added in the CMS by the academic team.]</p>
            )}
          </div>
          <div className="side stack" style={{ gap: 16 }}>
            <div className="card"><h3>Who it’s for</h3><p>{d?.audience ?? '[Audience to be added in the CMS.]'}</p></div>
            <div className="card"><h3>Prerequisites</h3><p>{d?.prereq ?? '[Prerequisites to be added in the CMS.]'}</p></div>
            <div className="card">
              <h3>Tools you’ll use</h3>
              <div className="row" style={{ gap: 8, marginTop: 10 }}>
                {(d?.tools ?? ['[Tools]']).map((t) => <span key={t} className="chip">{t}</span>)}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--white" style={{ paddingBlock: 88 }}>
        <div className="container">
          <h2 className="h2">Day-by-day plan</h2>
          <p className="muted" style={{ margin: '8px 0 28px' }}>Each day: {HOURS_PER_DAY} hours of theory and hands-on practicals in the lab.</p>
          <ol style={{ listStyle: 'none', margin: 0, padding: 0, borderTop: '1px solid var(--line)' }}>
            {(d?.plan ?? Array.from({ length: course.days }, (_, i) => ({ day: String(i + 1).padStart(2, '0'), title: '[Session title]', detail: '[Session details to be added in the CMS.]' }))).map((p) => (
              <li key={p.day} className="row" style={{ gap: '8px 32px', padding: '20px 0', borderBottom: '1px solid var(--line)', alignItems: 'baseline' }}>
                <span className="mono small" style={{ flex: '0 0 96px' }}>DAY {p.day}</span>
                <span style={{ flex: '1 1 260px', fontWeight: 600, fontSize: 18 }}>{p.title}</span>
                <span className="muted" style={{ flex: '2 1 360px' }}>{p.detail}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section" style={{ paddingBlock: 88 }}>
        <div className="container split split--center">
          <div className="side">
            <h2 className="h2">Earn a verifiable certificate</h2>
            <p className="muted" style={{ marginTop: 16, fontSize: 17 }}>Issued after you submit your project and clear the final test. Every certificate carries a unique number and QR code employers can check on our <Link href="/verify">verification page</Link>.</p>
          </div>
          <div className="grow"><Certificate data={{ program: course.title, hours }} /></div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section section--white" style={{ paddingBlock: 88 }}>
          <div className="container">
            <h2 className="h2" style={{ fontSize: 38, marginBottom: 28 }}>Related programs</h2>
            <div className="grid grid-300">
              {related.map((r) => (
                <Link key={r.slug} href={`/academy/${r.slug}`} className="card card--paper stack" style={{ textDecoration: 'none', gap: 10 }}>
                  <span className="mono small">{r.days} DAYS · {r.level.toUpperCase()}</span>
                  <span className="h3" style={{ fontSize: 21 }}>{r.title}</span>
                  <span style={{ fontWeight: 600, fontSize: 14 }}>View program</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
