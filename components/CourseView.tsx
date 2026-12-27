import Link from 'next/link';
import Certificate from './Certificate';
import Faq from './Faq';
import JsonLd, { faqJsonLd, trailJsonLd } from './JsonLd';
import { Check } from './Icons';
import { categoryLabel, type Course } from '@/lib/data/courses';
import { formatDate, formatFee } from '@/lib/format';
import { content } from '@/lib/server/content';
import { site } from '@/lib/site';

/** The public page of one course. The admin's preview uses it too. */
export default async function CourseView({ course, related }: { course: Course; related: Course[] }) {
  const d = course.details;
  const { classes } = await content('general');
  const outcomes = d?.outcomes ?? [];
  // Parts that are still empty in the admin are left off the page.
  const facts = ([['Who it’s for', d?.audience], ['Prerequisites', d?.prereq], ['Tools you’ll use', d?.tools.join(', ')]] as const).filter(([, text]) => text);

  const courseJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.title,
    description: d?.summary || course.blurb,
    url: `${site.url}/academy/${course.slug}`,
    ...(course.photo && { image: `${site.url}${course.photo}` }),
    provider: { '@type': 'EducationalOrganization', name: site.name, sameAs: site.url },
    ...(course.fee !== null && { offers: { '@type': 'Offer', category: 'Paid', price: course.fee, priceCurrency: 'INR' } }),
    hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'Onsite', courseWorkload: `PT${course.hours}H`, location: site.venue, ...(course.nextStart && { startDate: course.nextStart }) },
  };

  return (
    <>
      <JsonLd data={courseJsonLd} />
      <JsonLd data={trailJsonLd([['Courses', '/academy'], [course.title, `/academy/${course.slug}`]])} />
      {d?.faqs && d.faqs.length > 0 && <JsonLd data={faqJsonLd(d.faqs)} />}
      <section className="hero" style={{ paddingTop: 40 }}>
        <div className="container">
          <p className="small" style={{ margin: '0 0 28px', color: 'var(--text-3)' }}>
            <Link href="/academy" style={{ color: 'var(--text-2)' }}>Academy</Link> / {categoryLabel(course.cat)} / {course.title}
          </p>
          <div className="split" style={{ alignItems: 'flex-start' }}>
            <div className="grow">
              <div className="row" style={{ gap: 8, marginBottom: 20 }}>
                <span className="chip chip--live">{course.nextStart ? `Next batch: ${formatDate(course.nextStart)}` : 'Next batch: to be announced'}</span>
                <span className="chip" style={{ borderColor: 'var(--line-2)' }}>{course.level}</span>
                <span className="chip" style={{ borderColor: 'var(--line-2)' }}>{categoryLabel(course.cat)}</span>
              </div>
              <h1 className="h1" style={{ fontSize: 'clamp(36px, 5vw, 64px)' }}>{course.title}</h1>
              <p className="lead">{d?.summary || course.blurb}</p>
              <div className="grid" style={{ marginTop: 32, gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, maxWidth: 720 }}>
                {[['Duration', `${course.days} days · ${course.hours} hrs`], ['Timing', classes.time], ['Batch', 'Regular / Weekend'], ['Mode', 'Classroom, NSIC TSC']].map(([l, v]) => (
                  <div key={l} className="stat-box"><div className="label">{l}</div><div className="value">{v}</div></div>
                ))}
              </div>
            </div>
            <aside className="side card stack" style={{ borderRadius: 20, padding: 28, background: 'var(--paper)' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {course.photo && <img src={course.photo} alt="" className="course-photo" />}
              <div style={{ fontFamily: 'var(--f-display)', fontSize: 34, fontWeight: 800 }}>{course.fee === null ? 'Ask for the fee' : formatFee(course.fee)}</div>
              <ul className="rule-list" style={{ fontSize: 15 }}>
                <li>Certificate after project and test</li>
                <li>Lab access and practicals every session</li>
                <li><strong>Free AI Resume subscription</strong></li>
                <li>Only {classes.seats} seats per batch</li>
              </ul>
              <Link href={`/enroll?course=${course.slug}`} className="btn btn--accent btn--block">Enroll in this program</Link>
              <Link href="/batches" className="btn btn--outline btn--block">See all batch dates</Link>
            </aside>
          </div>
        </div>
      </section>

      {(outcomes.length > 0 || facts.length > 0) && (
        <section className="section" style={{ paddingBlock: 88 }}>
          <div className="container split">
            {outcomes.length > 0 && (
              <div className="grow">
                <h2 className="h2" style={{ marginBottom: 24 }}>What you’ll be able to do</h2>
                <ul className="grid grid-260" style={{ listStyle: 'none', margin: 0, padding: 0, gap: 14 }}>
                  {outcomes.map((o) => (
                    <li key={o} className="card row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap', gap: 12, padding: 16 }}><Check /><span>{o}</span></li>
                  ))}
                </ul>
              </div>
            )}
            {facts.length > 0 && (
              <div className="side stack" style={{ gap: 16 }}>
                {facts.map(([title, text]) => <div key={title} className="card"><h3>{title}</h3><p>{text}</p></div>)}
              </div>
            )}
          </div>
        </section>
      )}

      {d && d.plan.length > 0 && (
        <section className="section section--white" style={{ paddingBlock: 88 }}>
          <div className="container">
            <h2 className="h2" style={{ marginBottom: 28 }}>Day-by-day plan</h2>
            <ol style={{ listStyle: 'none', margin: 0, padding: 0, borderTop: '1px solid var(--line)' }}>
              {d.plan.map((p, i) => (
                <li key={i} className="row" style={{ gap: '8px 32px', padding: '20px 0', borderBottom: '1px solid var(--line)', alignItems: 'baseline' }}>
                  <span style={{ flex: '1 1 260px', fontWeight: 600, fontSize: 18 }}>{p.title}</span>
                  <span className="muted" style={{ flex: '2 1 360px' }}>{p.detail}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      <section className="section" style={{ paddingBlock: 88 }}>
        <div className="container split split--center">
          <div className="side">
            <h2 className="h2">Earn a verifiable certificate</h2>
            <p className="muted" style={{ marginTop: 16, fontSize: 17 }}>Issued after you submit your project and clear the final test. Every certificate carries a unique number and QR code employers can check on our <Link href="/verify">verification page</Link>.</p>
          </div>
          <div className="grow"><Certificate data={{ program: course.title, hours: course.hours }} /></div>
        </div>
      </section>

      {d?.faqs && d.faqs.length > 0 && (
        <section className="section section--white" style={{ paddingBlock: 88 }}>
          <div className="container split">
            <div className="side"><h2 className="h2">Questions about this course</h2></div>
            <div className="grow"><Faq items={d.faqs} /></div>
          </div>
        </section>
      )}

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
