import Image from 'next/image';
import Link from 'next/link';
import { QRCodeSVG } from 'qrcode.react';
import { site } from '@/lib/site';
import { flagship } from '@/lib/data/courses';
import { formatDate } from '@/lib/format';
import { flagshipCourse, publicCourses } from '@/lib/server/courses';
import { content } from '@/lib/server/content';
import Catalogue from '@/components/Catalogue';
import Faq from '@/components/Faq';
import ContactLines from '@/components/ContactLines';
import Marked, { LinkButton } from '@/components/Marked';
import PartnerLogos from '@/components/PartnerLogos';
import Photo from '@/components/Photo';
import Certificate from '@/components/Certificate';
import HeroVisual from '@/components/HeroVisual';
import EnquiryForm from '@/components/EnquiryForm';
import HomeMotion from '@/components/HomeMotion';
import BuildShowcase from '@/components/BuildShowcase';
import LearnerPaths from '@/components/LearnerPaths';
import ResumeScore from '@/components/ResumeScore';
import JsonLd, { faqJsonLd } from '@/components/JsonLd';
import { pageMetadata } from '@/lib/server/seo';

export const generateMetadata = () => pageMetadata('/');

export default async function HomePage() {
  const [courses, program, c, general, { list: stories }] = await Promise.all([publicCourses(), flagshipCourse(), content('home'), content('general'), content('stories')]);
  const quotes = stories.items.slice(0, 3);
  return (
    <>
      <HomeMotion />
      <JsonLd data={faqJsonLd(c.faqs.title ? c.faqs.items : [])} />
      {/* Hero */}
      <section className="hero hero--home">
        <div className="container hero__grid">
          <div className="hero__copy">
            {c.hero.eyebrow && <p className="eyebrow">{c.hero.eyebrow}</p>}
            <h1 className="h1"><Marked hl>{c.hero.title}</Marked></h1>
            {c.hero.text && <p className="lead"><Marked>{c.hero.text}</Marked></p>}
            <div className="row" style={{ marginTop: 36 }}><LinkButton to={c.hero.first} tone="accent" /><LinkButton to={c.hero.second} /></div>
          </div>
          <HeroVisual photo={c.hero.photo} />
        </div>
        <div className="container">
          {c.hero.facts.length > 0 && <ul className="hero-facts">{c.hero.facts.map((f, i) => <li key={i}><strong>{f.title}</strong>{f.text}</li>)}</ul>}
          <div className="card flagship">
            <div>
              <div className="row" style={{ marginBottom: 14 }}>
                {program?.nextStart && <span className="chip chip--live">Enrolling now</span>}
                {c.program.tag && <span className="small">{c.program.tag}</span>}
              </div>
              <h2 className="h3" style={{ fontSize: 26 }}>{flagship.title}</h2>
              <p style={{ margin: '14px 0 20px' }}>
                <Marked hl>{c.program.text}</Marked> {program?.nextStart ? `Next batch starts ${formatDate(program.nextStart)}.` : 'Ask us about the next batch.'}
              </p>
              <Link href={`/academy/${flagship.slug}`} className="btn btn--ink">{c.program.button || 'View program details'}</Link>
            </div>
            <div className="flagship__stats">
              {[['Duration', `${flagship.hours} hours`], ['Batch timing', general.classes.time], ['Batch type', flagship.batchTypes], ['Seats per batch', String(general.classes.seats)]].map(([l, v]) => (
                <div key={l} className="stat-box"><div className="label">{l}</div><div className="value">{v}</div></div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Example projects */}
      {c.build.title && c.build.items.some((b) => b.title) && (
        <section className="section" aria-labelledby="build-heading">
          <div className="container">
            <div className="section-head">
              <div>
                <h2 id="build-heading" className="h2 h2--big">{c.build.title}</h2>
                {c.build.text && <p className="lead" style={{ fontSize: 18 }}><Marked>{c.build.text}</Marked></p>}
              </div>
            </div>
            <BuildShowcase courses={courses} items={c.build.items} />
          </div>
        </section>
      )}

      {/* Learner paths */}
      {c.paths.title && c.paths.items.some((p) => p.who) && (
        <section id="find-your-course" className="section section--white" aria-labelledby="paths-heading">
          <div className="container">
            <div className="section-head">
              <div>
                <h2 id="paths-heading" className="h2 h2--big">{c.paths.title}</h2>
                {c.paths.text && <p className="lead" style={{ fontSize: 18 }}><Marked>{c.paths.text}</Marked></p>}
              </div>
              <LinkButton to={c.paths.button} />
            </div>
            <LearnerPaths courses={courses} learners={c.paths.items} />
          </div>
        </section>
      )}

      {/* Courses */}
      {c.courses.title && (
        <section id="courses" className="section" aria-labelledby="courses-heading">
          <div className="container">
            <div className="section-head">
              <div>
                <h2 id="courses-heading" className="h2 h2--big">{c.courses.title}</h2>
                {c.courses.text && <p className="lead" style={{ fontSize: 18 }}><Marked>{c.courses.text}</Marked></p>}
              </div>
              <LinkButton to={c.courses.button} tone="ink" />
            </div>
            <Catalogue courses={courses} compact />
          </div>
        </section>
      )}

      {/* Certificate, learner support & vision. The certificate part is fixed: its wording must match the signed NSIC agreement. */}
      <section className="section section--green" aria-labelledby="support-heading">
        <div className="container">
          <div className="split split--center" style={{ marginBottom: 72 }}>
            <div className="side" style={{ flexBasis: 400 }}>
              <p className="eyebrow">Training with NSIC</p>
              <h2 id="support-heading" className="h2 h2--big">A certificate issued jointly with NSIC.</h2>
              <p className="lead" style={{ fontSize: 18, marginBottom: 28 }}>{site.legalName} delivers classroom AI training with NSIC, a Government of India Enterprise. We guide you from your first lesson to your final project.</p>
              <Link href="/enroll" className="btn btn--accent">Enroll now</Link>
            </div>
            <div className="grow" style={{ flexBasis: 480 }}>
              <div className="cert-stage" data-anim="cert">
                <div className="cert-stage__sheet"><Certificate /></div>
                <Link href="/verify" className="cert-stage__verify">
                  <QRCodeSVG value={`${site.url}/verify`} size={68} level="M" />
                  <span><strong>Verify a certificate</strong><span>Sample shown. Scan or click to check a real one.</span></span>
                </Link>
              </div>
            </div>
          </div>
          {c.steps.title && c.steps.items.length > 0 && (
            <>
              <h3 className="h2" style={{ fontSize: 34 }}>{c.steps.title}</h3>
              <ol className="grid grid-200 green-steps progress-steps" data-anim="steps">
                {c.steps.items.map((x, i) => <li key={i}><h4>{x.title}</h4><p><Marked>{x.text}</Marked></p></li>)}
              </ol>
            </>
          )}
          {c.steps.vision && <p className="green-vision">{c.steps.vision}</p>}
        </div>
      </section>

      {/* Partners */}
      <section aria-label="Partners" style={{ borderTop: '1px solid var(--line)', padding: '28px 0' }}>
        <div className="container row" style={{ gap: '16px 40px' }}>
          <span className="eyebrow" style={{ margin: 0, fontSize: 12 }}>Official AI partner</span>
          <span className="row" style={{ gap: 14 }}><Image src="/logos/msme.png" alt="" width={128} height={56} style={{ height: 56, width: 'auto' }} /><strong style={{ fontSize: 18 }}>Ministry of MSME, Government of India</strong></span>
          <span className="row" style={{ gap: 14 }}><Image src="/logos/nsic.png" alt="" width={43} height={64} style={{ height: 64, width: 'auto' }} /><strong style={{ fontSize: 18 }}>NSIC — National Small Industries Corporation Ltd</strong></span>
          {general.partners.items.length > 0 && (
            <>
              <span aria-hidden="true" style={{ flexBasis: '100%', height: 1, background: 'var(--line)', margin: '8px 0' }} />
              <span className="eyebrow" style={{ margin: 0, fontSize: 12 }}>Our partners</span>
              <PartnerLogos items={general.partners.items} />
            </>
          )}
        </div>
      </section>

      {/* Career support */}
      {c.career.title && (
        <section className="section section--orange" aria-labelledby="career-heading">
          <div className="container photo-split">
            <div>
              {c.career.badge && <span className="pill-accent">{c.career.badge}</span>}
              <h2 id="career-heading" className="h2 h2--big" style={{ marginTop: 18 }}>{c.career.title}</h2>
              {c.career.text && <p className="lead" style={{ fontSize: 18, marginBottom: 28 }}><Marked>{c.career.text}</Marked></p>}
              <LinkButton to={c.career.button} tone="ink" />
            </div>
            <div className="card career-card">
              <ResumeScore />
              <ul className="rule-list">
                {c.career.points.map((p, i) => <li key={i}>{p}</li>)}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* Groups */}
      {c.groups.title && c.groups.items.length > 0 && (
        <section className="section" aria-labelledby="groups-heading">
          <div className="container">
            <div className="section-head"><div><h2 id="groups-heading" className="h2 h2--big">{c.groups.title}</h2></div></div>
            <div className="group-grid" data-anim="cards">
              {c.groups.items.map((g, i) => (
                <div key={i} className="card group-card" style={g.photo.src ? undefined : { paddingTop: 28 }}>
                  {g.photo.src && <div className="photo"><Photo photo={g.photo} sizes="(max-width: 860px) 100vw, 600px" /></div>}
                  <h3 className="h3">{g.title}</h3>
                  <p>{g.text}</p>
                  <LinkButton to={g.button} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* AI Solutions: kept short, details live on /solutions */}
      {c.solutions.title && (
        <section className="section section--white section--tight" aria-labelledby="solutions-heading">
          <div className="container split split--center" style={{ justifyContent: 'space-between' }}>
            <div style={{ maxWidth: 760 }}>
              <h2 id="solutions-heading" className="h2" style={{ fontSize: 34 }}>{c.solutions.title}</h2>
              {c.solutions.text && <p className="lead" style={{ fontSize: 18 }}><Marked>{c.solutions.text}</Marked></p>}
            </div>
            <LinkButton to={c.solutions.button} />
          </div>
        </section>
      )}

      {/* Results: only once there are numbers or stories */}
      {(c.results.items.length > 0 || quotes.length > 0) && (
        <section className="section" aria-label="Results">
          <div className="container stack" style={{ gap: 48 }}>
            {c.results.items.length > 0 && (
              <div className="grid grid-200">
                {c.results.items.map((r, i) => <div key={i}><div style={{ fontFamily: 'var(--f-display)', fontSize: 48, fontWeight: 800 }}>{r.value}</div><div className="muted">{r.label}</div></div>)}
              </div>
            )}
            {quotes.length > 0 && (
              <div className="grid grid-340">
                {quotes.map((q, i) => (
                  <figure key={i} className="card" style={{ margin: 0, padding: 28 }}><blockquote style={{ margin: 0, fontSize: 18 }}>“{q.quote}”</blockquote><figcaption className="small" style={{ marginTop: 16 }}>{[q.name, q.who].filter(Boolean).join(', ')}</figcaption></figure>
                ))}
              </div>
            )}
            {quotes.length > 0 && <div><LinkButton to={c.results.button} /></div>}
          </div>
        </section>
      )}

      {/* FAQ */}
      {c.faqs.title && c.faqs.items.length > 0 && (
        <section className="section section--white">
          <div className="container" style={{ maxWidth: 880 }}>
            <h2 className="h2" style={{ marginBottom: 32 }}>{c.faqs.title}</h2>
            <Faq items={c.faqs.items} />
          </div>
        </section>
      )}

      {/* Contact */}
      <section className="section section--tint">
        <div className="container split" style={{ gap: 56 }}>
          <div className="side" style={{ flexBasis: 380 }}>
            <h2 className="h2" style={{ fontSize: 'clamp(34px, 4vw, 54px)' }}>{c.contact.title}</h2>
            {c.contact.text && <p className="lead" style={{ fontSize: 18 }}><Marked>{c.contact.text}</Marked></p>}
            <ContactLines contact={general.contact} />
          </div>
          <div className="grow"><EnquiryForm /></div>
        </div>
      </section>
    </>
  );
}
