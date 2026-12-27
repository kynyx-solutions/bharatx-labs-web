import Link from 'next/link';
import Faq from '@/components/Faq';
import CertificateShowcase from '@/components/CertificateShowcase';
import AiResumePerk from '@/components/AiResumePerk';
import { Check } from '@/components/Icons';
import { flagship } from '@/lib/data/courses';
import { formatDate, formatFee } from '@/lib/format';
import { flagshipCourse } from '@/lib/server/courses';
import { content } from '@/lib/server/content';
import Marked, { LinkButton } from '@/components/Marked';
import { Face } from '@/components/Photo';
import { site } from '@/lib/site';
import { pageMetadata } from '@/lib/server/seo';

export const generateMetadata = () => pageMetadata('/academy/professional-certificate');

export default async function FlagshipPage() {
  const [program, c, { classes }] = await Promise.all([flagshipCourse(), content('flagship'), content('general')]);
  const enroll = { label: c.hero.button, href: `/enroll?course=${flagship.slug}` };
  return (
    <>
      <section className="hero" style={{ paddingTop: 48 }}>
        <div className="container">
          <p className="small" style={{ margin: '0 0 28px', color: 'var(--text-3)' }}><Link href="/academy" style={{ color: 'var(--text-2)' }}>Academy</Link> / Flagship program</p>
          <div className="split" style={{ alignItems: 'flex-start' }}>
            <div className="grow">
              <div className="row" style={{ gap: 10, marginBottom: 20 }}>
                {program?.nextStart && <span className="chip chip--live">Enrolling now</span>}
                <span className="chip" style={{ borderColor: 'var(--line-2)' }}>In association with NSIC Technical Services Centre</span>
              </div>
              <h1 className="h1" style={{ fontSize: 'clamp(34px, 4.6vw, 62px)' }}>{flagship.title}</h1>
              {c.hero.text && <p className="lead"><Marked>{c.hero.text}</Marked></p>}
            </div>
            <aside id="enroll" className="side card stack" style={{ borderRadius: 20, padding: 28, background: 'var(--paper)' }}>
              <div style={{ fontFamily: 'var(--f-display)', fontSize: 34, fontWeight: 800 }}>{typeof program?.fee === 'number' ? formatFee(program.fee) : 'Ask for the fee'}</div>
              <div className="small">{program?.nextStart ? `Next batch starts ${formatDate(program.nextStart)}` : 'Next batch: dates to be announced'}</div>
              <dl className="grid" style={{ margin: 0, gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
                {[['Duration', `${flagship.hours} hours`], ['Timing', classes.time], ['Batch', flagship.batchTypes], ['Seats', `${classes.seats} per batch`]].map(([l, v]) => (
                  <div key={l}><dt className="small">{l}</dt><dd style={{ margin: 0, fontWeight: 600 }}>{v}</dd></div>
                ))}
                <div className="full"><dt className="small">Venue</dt><dd style={{ margin: 0, fontWeight: 600 }}>{site.venue}</dd></div>
                {c.hero.included && (
                  <div className="full" style={{ background: 'var(--orange-tint)', color: 'var(--text)', borderRadius: 12, padding: '12px 14px' }}>
                    <dt style={{ fontSize: 13, color: 'var(--orange-text)' }}>Included free</dt>
                    <dd style={{ margin: 0, fontWeight: 600 }}>{c.hero.included}</dd>
                  </div>
                )}
              </dl>
              <LinkButton to={enroll} tone="accent" />
              <LinkButton to={c.hero.second} />
            </aside>
          </div>
        </div>
      </section>

      {c.audience.title && c.audience.items.length > 0 && (
        <section className="section">
          <div className="container split">
            <div className="side"><h2 className="h2">{c.audience.title}</h2></div>
            <div className="grow grid grid-240" style={{ gap: 16 }}>{c.audience.items.map((x, i) => <div key={i} className="card"><h3>{x.title}</h3><p><Marked>{x.text}</Marked></p></div>)}</div>
          </div>
        </section>
      )}

      {c.topics.title && c.topics.items.length > 0 && (
        <section className="section section--white">
          <div className="container">
            <h2 className="h2">{c.topics.title}</h2>
            {c.topics.text && <p className="lead" style={{ fontSize: 18 }}><Marked>{c.topics.text}</Marked></p>}
            <ol className="grid grid-260" style={{ listStyle: 'none', margin: '32px 0 0', padding: 0, gap: 16 }}>
              {c.topics.items.map((t, i, all) => <li key={i} className={`card ${i === all.length - 1 ? 'card--tint' : 'card--paper'}`}><h3>{t.title}</h3><p><Marked>{t.text}</Marked></p></li>)}
            </ol>
          </div>
        </section>
      )}

      {((c.outcomes.title && c.outcomes.items.length > 0) || c.faculty.name) && (
        <section className="section">
          <div className="container split">
            {c.outcomes.title && c.outcomes.items.length > 0 && (
              <div className="grow">
                <h2 className="h2" style={{ marginBottom: 24 }}>{c.outcomes.title}</h2>
                <ul className="stack" style={{ listStyle: 'none', margin: 0, padding: 0, fontSize: 17 }}>
                  {c.outcomes.items.map((t, i) => <li key={i} className="row" style={{ gap: 12, alignItems: 'flex-start', flexWrap: 'nowrap' }}><Check /><span><Marked>{t}</Marked></span></li>)}
                </ul>
              </div>
            )}
            {c.faculty.name && (
              <div className="side card" style={{ padding: 28, borderRadius: 20, alignSelf: 'flex-start' }}>
                <p className="eyebrow" style={{ fontSize: 12 }}>Lead faculty</p>
                <div className="row" style={{ gap: 16, flexWrap: 'nowrap' }}>
                  <Face photo={c.faculty.photo} name={c.faculty.name} size={72} />
                  <div><div style={{ fontWeight: 600, fontSize: 19 }}>{c.faculty.name}</div>{c.faculty.role && <div className="small">{c.faculty.role}</div>}</div>
                </div>
                {c.faculty.bio && <p className="muted" style={{ marginTop: 16, fontSize: 15 }}>{c.faculty.bio}</p>}
              </div>
            )}
          </div>
        </section>
      )}

      <section className="section section--white">
        <div className="container stack" style={{ gap: 56 }}>
          <CertificateShowcase heading="Professional Certificate, verifiable by QR." />
          <AiResumePerk badge={c.resume.badge} title={c.resume.title} />
        </div>
      </section>

      {c.faqs.title && c.faqs.items.length > 0 && (
        <section className="section">
          <div className="container" style={{ maxWidth: 880 }}>
            <h2 className="h2" style={{ marginBottom: 28 }}>{c.faqs.title}</h2>
            <Faq items={c.faqs.items} />
          </div>
        </section>
      )}

      {c.end.title && (
        <section className="section section--tint" style={{ paddingBlock: 80 }}>
          <div className="container split split--center" style={{ justifyContent: 'space-between' }}>
            <h2 className="h2" style={{ maxWidth: 720 }}>{c.end.title}</h2>
            <LinkButton to={{ ...enroll, label: c.end.button }} tone="accent" />
          </div>
        </section>
      )}
    </>
  );
}
