import Image from 'next/image';
import Link from 'next/link';
import { QRCodeSVG } from 'qrcode.react';
import { site } from '@/lib/site';
import { flagship } from '@/lib/data/courses';
import { formatDate } from '@/lib/format';
import { flagshipCourse, publicCourses } from '@/lib/server/courses';
import { homeFaqs } from '@/lib/data/content';
import Catalogue from '@/components/Catalogue';
import Faq from '@/components/Faq';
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

const certSteps = [
  ['Enroll in a batch', `Choose a regular or weekend batch, with up to ${site.seatsPerBatch} learners.`],
  ['Learn by doing', 'Theory and lab practicals in every session, with faculty to guide you.'],
  ['Submit a project', 'Apply what you learned to a real problem and submit it for review.'],
  ['Pass the test', 'Clear the final test and receive your certificate.'],
];

export default async function HomePage() {
  const [courses, program] = await Promise.all([publicCourses(), flagshipCourse()]);
  return (
    <>
      <HomeMotion />
      <JsonLd data={faqJsonLd(homeFaqs)} />
      {/* Hero */}
      <section className="hero hero--home">
        <div className="container hero__grid">
          <div className="hero__copy">
            <p className="eyebrow">Certification courses · New Delhi</p>
            <h1 className="h1">Learn AI. Build real projects. Get certified <span className="hl">with NSIC.</span></h1>
            <p className="lead">{courses.length} classroom programs in AI, automation, data and digital skills, from 2 to 15 days. For students, professionals and business owners.</p>
            <div className="row" style={{ marginTop: 36 }}>
              <a href="#find-your-course" className="btn btn--accent">Find your course</a>
              <Link href="/batches" className="btn btn--outline">See upcoming batches</Link>
            </div>
          </div>
          <HeroVisual />
        </div>
        <div className="container">
          <ul className="hero-facts">
            {[[`${courses.length} programs`, '2 to 15 days'], ['All levels', 'Beginner to advanced'], ['Certificate', 'Verified by QR code'], ['AI Resume', 'Free with every course']].map(([h, p]) => <li key={h}><strong>{h}</strong>{p}</li>)}
          </ul>
          <div className="card flagship">
            <div>
              <div className="row" style={{ marginBottom: 14 }}>
                <span className="chip chip--live">Enrolling now</span>
                <span className="small">Flagship program with NSIC</span>
              </div>
              <h2 className="h3" style={{ fontSize: 26 }}>{flagship.title}</h2>
              <p style={{ margin: '14px 0 20px' }}>
                Classroom training at NSIC Technical Services Centre, Okhla Phase III, New Delhi. Lead faculty: {flagship.faculty}. {program?.nextStart ? `Next batch starts ${formatDate(program.nextStart)}.` : 'Ask us about the next batch.'}
                Certificate after project submission and test, plus a <strong className="hl">free AI Resume subscription</strong>.
              </p>
              <Link href={`/academy/${flagship.slug}`} className="btn btn--ink">View program details</Link>
            </div>
            <div className="flagship__stats">
              {[['Duration', '40 hours'], ['Batch timing', site.batchTime], ['Batch type', flagship.batchTypes], ['Seats per batch', String(site.seatsPerBatch)]].map(([l, v]) => (
                <div key={l} className="stat-box"><div className="label">{l}</div><div className="value">{v}</div></div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Example projects */}
      <section className="section" aria-labelledby="build-heading">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 id="build-heading" className="h2 h2--big">See what you will build.</h2>
              <p className="lead" style={{ fontSize: 18 }}>Every course ends with your own project. Here are four examples.</p>
            </div>
          </div>
          <BuildShowcase courses={courses} />
        </div>
      </section>

      {/* Learner paths */}
      <section id="find-your-course" className="section section--white" aria-labelledby="paths-heading">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 id="paths-heading" className="h2 h2--big">Which course is right for you?</h2>
              <p className="lead" style={{ fontSize: 18 }}>Tell us who you are. We’ll show you where to start.</p>
            </div>
            <Link href="/contact" className="btn btn--outline">Ask a counsellor</Link>
          </div>
          <LearnerPaths courses={courses} />
        </div>
      </section>

      {/* Courses */}
      <section id="courses" className="section" aria-labelledby="courses-heading">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 id="courses-heading" className="h2 h2--big">Browse our certification courses.</h2>
              <p className="lead" style={{ fontSize: 18 }}>Delivered with NSIC Technical Services Centre, from 2-day workshops to 15-day deep dives. Every program ends with a project and a test.</p>
            </div>
            <Link href="/academy" className="btn btn--ink">See all {courses.length} programs</Link>
          </div>
          <Catalogue courses={courses} compact />
        </div>
      </section>

      {/* Certificate, learner support & vision. Partnership wording must match the signed NSIC agreement. */}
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
          <h3 className="h2" style={{ fontSize: 34 }}>How you get certified</h3>
          <ol className="grid grid-200 green-steps progress-steps" data-anim="steps">
            {certSteps.map(([h, p]) => <li key={h}><h4>{h}</h4><p>{p}</p></li>)}
          </ol>
          <p className="green-vision">We share the national goal of a developed India by 2047, and aim to help build the AI skills it needs.</p>
        </div>
      </section>

      {/* Partners */}
      <section aria-label="Partners" style={{ borderTop: '1px solid var(--line)', padding: '28px 0' }}>
        <div className="container row" style={{ gap: '16px 40px' }}>
          <span className="eyebrow" style={{ margin: 0, fontSize: 12 }}>Official AI partner</span>
          <span className="row" style={{ gap: 14 }}><Image src="/logos/msme.png" alt="" width={128} height={56} style={{ height: 56, width: 'auto' }} /><strong style={{ fontSize: 18 }}>Ministry of MSME, Government of India</strong></span>
          <span className="row" style={{ gap: 14 }}><Image src="/logos/nsic.png" alt="" width={43} height={64} style={{ height: 64, width: 'auto' }} /><strong style={{ fontSize: 18 }}>NSIC — National Small Industries Corporation Ltd</strong></span>
          <span aria-hidden="true" style={{ flexBasis: '100%', height: 1, background: 'var(--line)', margin: '8px 0' }} />
          <span className="eyebrow" style={{ margin: 0, fontSize: 12 }}>Our partners</span>
          <Image src="/logos/bharatx.png" alt="BharatX Group" width={100} height={64} style={{ height: 64, width: 'auto' }} />
          <Image src="/logos/cehro.png" alt="Cehro India" width={56} height={72} style={{ height: 72, width: 'auto' }} />
          <Image src="/logos/digigini.png" alt="digiGini" width={134} height={40} style={{ height: 40, width: 'auto' }} />
        </div>
      </section>

      {/* Career support */}
      <section className="section section--orange" aria-labelledby="career-heading">
        <div className="container photo-split">
          <div>
            <span className="pill-accent">FREE with every course</span>
            <h2 id="career-heading" className="h2 h2--big" style={{ marginTop: 18 }}>Finish the course. Then get ready for the job.</h2>
            <p className="lead" style={{ fontSize: 18, marginBottom: 28 }}>Every learner gets a free AI Resume subscription, along with help for resumes and interviews.</p>
            <a href={site.aiResumeUrl} className="btn btn--ink" target="_blank" rel="noopener">Explore AI Resume</a>
          </div>
          <div className="card career-card">
            <ResumeScore />
            <ul className="rule-list">
              <li>ATS resume score with fixes for your target role</li>
              <li>Resume builder with templates and PDF download</li>
              <li>Spoken mock interviews with instant feedback</li>
              <li>Connect with recruiters and industry experts</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Groups. The photos are illustrations: update `alt` when real ones replace them. */}
      <section className="section" aria-labelledby="groups-heading">
        <div className="container">
          <div className="section-head"><div><h2 id="groups-heading" className="h2 h2--big">Training a whole campus or team?</h2></div></div>
          <div className="group-grid" data-anim="cards">
            <div className="card group-card">
              <div className="photo"><Image src="/images/campus-lab.jpg" alt="Illustration of college students discussing a project in a computer lab" fill sizes="(max-width: 860px) 100vw, 600px" /></div>
              <h3 className="h3">Colleges &amp; universities</h3>
              <p>AI courses for students, faculty training, lab setup and placement readiness, with reports for NAAC and NIRF.</p>
              <Link href="/partner#institutions" className="btn btn--outline">Book a campus demo</Link>
            </div>
            <div className="card group-card">
              <div className="photo"><Image src="/images/team-training.jpg" alt="Illustration of a trainer helping office staff at a meeting table" fill sizes="(max-width: 860px) 100vw, 600px" /></div>
              <h3 className="h3">Companies &amp; government</h3>
              <p>Role-wise training for HR, finance, marketing and operations, and digital literacy drives. On-site or online.</p>
              <Link href="/partner#enterprise" className="btn btn--outline">Request a training plan</Link>
            </div>
          </div>
        </div>
      </section>

      {/* AI Solutions: kept short, details live on /solutions */}
      <section className="section section--white section--tight" aria-labelledby="solutions-heading">
        <div className="container split split--center" style={{ justifyContent: 'space-between' }}>
          <div style={{ maxWidth: 760 }}>
            <h2 id="solutions-heading" className="h2" style={{ fontSize: 34 }}>We also build AI for businesses.</h2>
            <p className="lead" style={{ fontSize: 18 }}>AI strategy, workflow automation, chatbots and custom AI agents, built by the same organisation that teaches you.</p>
          </div>
          <Link href="/solutions" className="btn btn--outline">Explore AI solutions</Link>
        </div>
      </section>

      {/* Outcomes */}
      <section className="section">
        <div className="container">
          <div className="grid grid-200" style={{ borderBottom: '1px solid var(--line)', paddingBottom: 48 }}>
            {['Learners certified', 'Partner institutions', 'AI projects delivered', 'Average learner rating'].map((l, i) => (
              <div key={l}><div style={{ fontFamily: 'var(--f-display)', fontSize: 48, fontWeight: 800 }}>{i === 3 ? '[X]/5' : '[X]+'}</div><div className="muted">{l}</div></div>
            ))}
          </div>
          <div className="grid grid-340" style={{ marginTop: 48 }}>
            {[['[Learner testimonial: what they built and what changed for them after the course.]', '[Name], [Course] · [City]'], ['[Institution testimonial from a principal or placement head.]', '[Name], [Designation] · [College]'], ['[Client testimonial about an AI solution and its business result.]', '[Name], [Role] · [Company]']].map(([q, by]) => (
              <figure key={by} className="card" style={{ margin: 0, padding: 28 }}><blockquote style={{ margin: 0, fontSize: 18 }}>“{q}”</blockquote><figcaption className="small" style={{ marginTop: 16 }}>{by}</figcaption></figure>
            ))}
          </div>
          <div style={{ marginTop: 32 }}><Link href="/stories" className="btn btn--outline">Read success stories</Link></div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section section--white">
        <div className="container" style={{ maxWidth: 880 }}>
          <h2 className="h2" style={{ marginBottom: 32 }}>Frequently asked questions</h2>
          <Faq items={homeFaqs} />
        </div>
      </section>

      {/* Contact */}
      <section className="section section--tint">
        <div className="container split" style={{ gap: 56 }}>
          <div className="side" style={{ flexBasis: 380 }}>
            <h2 className="h2" style={{ fontSize: 'clamp(34px, 4vw, 54px)' }}>Not sure where to start? Talk to us.</h2>
            <p className="lead" style={{ fontSize: 18 }}>Tell us your background and goal, and we’ll suggest the right course and batch. You can also ask about campus, team or AI solution projects. A real person replies within one working day.</p>
            <div className="stack" style={{ marginTop: 32, gap: 10 }}>
              <span>{site.contact.email}</span><span>{site.contact.phone}</span><span>{site.contact.office}</span>
            </div>
          </div>
          <div className="grow"><EnquiryForm /></div>
        </div>
      </section>
    </>
  );
}
