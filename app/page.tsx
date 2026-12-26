import Image from 'next/image';
import Link from 'next/link';
import { QRCodeSVG } from 'qrcode.react';
import { site } from '@/lib/site';
import { flagship } from '@/lib/data/courses';
import { modules, totalHours } from '@/lib/data/curriculum';
import { homeFaqs } from '@/lib/data/content';
import Catalogue from '@/components/Catalogue';
import Faq from '@/components/Faq';
import Certificate from '@/components/Certificate';
import HeroVisual from '@/components/HeroVisual';
import EnquiryForm from '@/components/EnquiryForm';

const services = [
  ['AI Strategy & Readiness', 'Use-case discovery, ROI mapping, data readiness audit and a 90-day AI roadmap your leadership can act on.'],
  ['Intelligent Automation', 'Workflow automation across sales, HR, finance and support using n8n, Make, Power Automate and custom AI agents.'],
  ['Enterprise AI Systems', 'Chatbots trained on your documents, AI assistants for internal teams, document processing and analytics copilots.'],
  ['Workforce Transformation', 'Role-wise AI upskilling for your teams, from leadership briefings to hands-on bootcamps, linked to the Academy.'],
];

const support = [
  ['Handholding', 'Faculty guidance, practical sessions and project support.'],
  ['Certification', 'Issued jointly with NSIC after your project and final test, and verifiable by QR code.'],
  ['Career readiness', 'Resume and interview preparation.'],
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="hero" style={{ paddingTop: 72, paddingBottom: 96 }}>
        <div className="container split split--center" style={{ gap: 56 }}>
          <div className="grow">
            <div className="row" style={{ display: 'inline-flex', gap: 12, marginBottom: 28, padding: '10px 20px 10px 10px', border: '2px solid var(--accent)', borderRadius: 32 }}>
              <span className="partner-bar__logos" style={{ borderRadius: 999, padding: '6px 14px' }}>
                <Image src="/logos/nsic.png" alt="NSIC" width={23} height={34} style={{ height: 34, width: 'auto' }} />
                <Image src="/logos/msme.png" alt="Ministry of MSME" width={68} height={30} style={{ height: 30, width: 'auto' }} />
              </span>
              <strong style={{ fontSize: 'clamp(16px, 1.6vw, 20px)', fontWeight: 800 }}>{site.partnerLine}</strong>
            </div>
            <p className="eyebrow">AI solutions · AI academy · India</p>
            <h1 className="h1">We build AI for your business. Then we teach your people to run it.</h1>
            <p className="lead">Strategy, automation and custom AI systems for companies, plus certification programs in AI, technology and digital literacy for students, professionals and institutions.</p>
            <div className="row" style={{ marginTop: 36 }}>
              <Link href="/solutions" className="btn btn--accent">Explore AI solutions</Link>
              <Link href="/academy" className="btn btn--ghost">Browse certification courses</Link>
            </div>
          </div>
          <div className="side" style={{ flexBasis: 460 }}><HeroVisual /></div>
        </div>
        <div className="container">
          <div className="card card--panel flagship">
            <div>
              <div className="row" style={{ marginBottom: 14 }}>
                <span className="chip chip--live">Enrolling now</span>
                <span className="small" style={{ color: 'var(--on-dark-2)' }}>Flagship program with NSIC</span>
              </div>
              <h2 className="h3" style={{ fontSize: 26 }}>{flagship.title}</h2>
              <p style={{ margin: '14px 0 20px' }}>
                Classroom training at NSIC Technical Services Centre, Okhla Phase III, New Delhi. Lead faculty: {flagship.faculty}. Next batch starts [START DATE].
                Certificate after project submission and test, plus a <strong style={{ color: 'var(--accent)' }}>free AI Resume subscription</strong>.
              </p>
              <Link href={`/academy/${flagship.slug}`} className="btn btn--light">View program details</Link>
            </div>
            <div className="flagship__stats">
              {[['Duration', '40 hours'], ['Batch timing', site.batchTime], ['Batch type', flagship.batchTypes], ['Seats per batch', String(site.seatsPerBatch)]].map(([l, v]) => (
                <div key={l} className="stat-box" style={{ background: 'var(--ink)' }}><div className="label">{l}</div><div className="value">{v}</div></div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Learner support & vision. Partnership wording must match the signed NSIC agreement. */}
      <section className="section section--white" aria-labelledby="support-heading">
        <div className="container">
          <div className="split split--center" style={{ marginBottom: 56 }}>
            <div className="side" style={{ flexBasis: 400 }}>
              <p className="eyebrow">Training with NSIC</p>
              <h2 id="support-heading" className="h2">Learn AI with hands-on support. Earn a certificate issued jointly with NSIC.</h2>
              <p className="lead" style={{ fontSize: 18, marginBottom: 28 }}>{site.legalName} delivers classroom AI training with NSIC, a Government of India Enterprise. We guide you from your first lesson to your final project.</p>
              <Link href="/batches" className="btn btn--ink">See upcoming batches</Link>
            </div>
            <div className="grow" style={{ flexBasis: 480 }}>
              <div className="cert-stage">
                <div className="cert-stage__sheet"><Certificate /></div>
                <Link href="/verify" className="cert-stage__verify">
                  <QRCodeSVG value={`${site.url}/verify`} size={68} level="M" />
                  <span><strong>Verify a certificate</strong><span>Sample shown. Scan or click to check a real one.</span></span>
                </Link>
              </div>
            </div>
          </div>
          <div className="grid grid-260">
            {support.map(([h, p]) => (
              <div key={h} className="card card--paper" style={{ padding: 28 }}><h3>{h}</h3><p>{p}</p></div>
            ))}
          </div>
          <div className="card card--dark" style={{ marginTop: 20, padding: 28 }}>
            <h3>Our vision</h3>
            <p style={{ fontSize: 18 }}>We share the national goal of a developed India by 2047, and aim to help build the AI skills it needs.</p>
          </div>
          <p className="small" style={{ margin: '16px 0 0' }}>{site.name} is an independent organisation, not affiliated with or endorsed by the IndiaAI Mission.</p>
        </div>
      </section>

      {/* Partners */}
      <section aria-label="Partners" style={{ borderBottom: '1px solid var(--line)', padding: '28px 0' }}>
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

      {/* Solutions */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div><p className="eyebrow">01 · AI Solutions</p><h2 className="h2">From AI idea to working system, without the hype.</h2></div>
            <p className="muted" style={{ margin: 0, maxWidth: 420 }}>We start with the business problem, not the tool. Every engagement ends with something running in production and a team that knows how to use it.</p>
          </div>
          <div className="grid grid-260">
            {services.map(([h, p]) => (
              <div key={h} className="card" style={{ padding: 28 }}><h3 className="h3" style={{ marginBottom: 12 }}>{h}</h3><p>{p}</p></div>
            ))}
          </div>
          <div className="card card--dark grid grid-200" style={{ marginTop: 56, padding: 40, borderRadius: 22, gap: 28 }}>
            {[['Discover', 'Workshops with your team to find the highest-value use cases.'], ['Prototype', 'A working proof of concept on your real data in weeks.'], ['Deploy', 'Secure rollout, integrations and monitoring in production.'], ['Train & scale', 'Certify the people who use it, then expand to new teams.']].map(([h, p], i) => (
              <div key={h}><div className="mono" style={{ color: 'var(--accent)', fontSize: 13 }}>STEP 0{i + 1}</div><h3 className="h3" style={{ margin: '8px 0 6px' }}>{h}</h3><p>{p}</p></div>
            ))}
          </div>
        </div>
      </section>

      {/* Academy */}
      <section id="academy" className="section section--white">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">02 · BharatX Academy</p>
              <h2 className="h2">Certification courses in AI, tech and digital literacy.</h2>
              <p className="lead" style={{ fontSize: 18 }}>30 certification programs delivered with NSIC Technical Services Centre, from 2-day workshops to 15-day deep dives. Every program ends with a project submission and test.</p>
            </div>
            <Link href="/academy" className="btn btn--ink">See all programs</Link>
          </div>
          <Catalogue compact />

          <div className="card card--dark" style={{ marginTop: 80, borderRadius: 24, padding: 'clamp(24px, 4vw, 48px)' }}>
            <div className="section-head" style={{ marginBottom: 32 }}>
              <div><p className="eyebrow" style={{ color: 'var(--accent)' }}>Master curriculum · NSIC Technical Services Centre</p><h3 className="h2" style={{ fontSize: 'clamp(28px, 3vw, 40px)' }}>20 modules. From digital basics to AI agents and a capstone.</h3></div>
              <div className="row" style={{ gap: 28 }}>
                <div><div className="stat-num">20</div><div className="small" style={{ color: 'var(--on-dark-2)' }}>Modules</div></div>
                <div><div className="stat-num">{totalHours}</div><div className="small" style={{ color: 'var(--on-dark-2)' }}>Hours of training</div></div>
              </div>
            </div>
            <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 320px), 1fr))', columnGap: 32 }}>
              {modules.map(([t, h], i) => (
                <li key={t} style={{ display: 'flex', alignItems: 'baseline', gap: 14, padding: '14px 0', borderBottom: '1px solid var(--panel-line)' }}>
                  <span className="mono" style={{ fontSize: 13, color: 'var(--on-dark-3)', minWidth: 24 }}>{String(i + 1).padStart(2, '0')}</span>
                  <span style={{ flexGrow: 1 }}>{t}</span>
                  <span className="mono" style={{ fontSize: 13, color: 'var(--accent)', whiteSpace: 'nowrap' }}>{h} hrs</span>
                </li>
              ))}
            </ol>
          </div>

          <div style={{ marginTop: 80 }}>
            <h3 className="h2" style={{ fontSize: 34 }}>How you get certified</h3>
            <div className="grid grid-200" style={{ marginTop: 24, gap: 16 }}>
              {[['Enroll in a batch', 'Choose a regular or weekend batch. Up to 50 learners per batch.'], ['Learn by doing', 'Theory plus hands-on practicals in the lab, every session.'], ['Submit a project', 'Apply what you learned to a real problem and submit it for review.'], ['Pass the test', 'Clear the final assessment and receive your certificate.']].map(([h, p], i) => (
                <div key={h} className={`card ${i === 3 ? 'card--dark' : 'card--paper'}`}><div className="mono small" style={i === 3 ? { color: 'var(--accent)' } : undefined}>STEP {i + 1}</div><h3 className="h3" style={{ margin: '6px 0' }}>{h}</h3><p>{p}</p></div>
              ))}
            </div>
          </div>

          <div className="split" style={{ marginTop: 80, gap: 24, alignItems: 'stretch' }}>
            <div className="grow stack">
              <h3 className="h2" style={{ fontSize: 34 }}>Your certificate</h3>
              <p className="muted" style={{ margin: 0 }}>QR-verifiable, with a unique number, program hours and grade. Issued by BharatX Labs, <strong>{site.partnerLine}</strong>.</p>
              <Certificate />
            </div>
            <div className="side card card--dark stack" style={{ padding: 32, borderRadius: 22 }}>
              <span className="pill-accent" style={{ alignSelf: 'flex-start' }}>FREE with every course</span>
              <h3 className="h3" style={{ fontSize: 30 }}>Free AI Resume subscription for all learners</h3>
              <ul className="rule-list" style={{ flexGrow: 1, color: '#d9dce2', fontSize: 15 }}>
                <li>ATS resume score with fixes for your target role</li>
                <li>Resume builder with templates and PDF download</li>
                <li>Spoken mock interviews with instant feedback</li>
                <li>Connect with recruiters and industry experts</li>
              </ul>
              <a href={site.aiResumeUrl} className="btn btn--accent btn--block" target="_blank" rel="noopener">Explore AI Resume</a>
            </div>
          </div>
        </div>
      </section>

      {/* Institutions */}
      <section className="section">
        <div className="container split" style={{ gap: 56 }}>
          <div className="side" style={{ flexBasis: 400 }}>
            <p className="eyebrow">03 · For colleges &amp; universities</p>
            <h2 className="h2">Make every graduate AI-ready before placement season.</h2>
            <p className="lead" style={{ fontSize: 18, marginBottom: 28 }}>One partner for AI curriculum, faculty training, student certification and placement readiness, with reports your management and accreditation teams can use.</p>
            <Link href="/partner#institutions" className="btn btn--accent">Book a campus demo</Link>
          </div>
          <div className="grow grid grid-240" style={{ gap: 16 }}>
            {[['AI curriculum integration', 'Credit-linked electives and value-added courses mapped to your syllabus.'], ['Faculty development programs', 'FDPs that help teachers use AI in teaching, research and assessment.'], ['AI lab setup', 'Design and launch an on-campus AI & innovation lab with ready lab manuals.'], ['Placement readiness', 'AI resume reviews, mock interviews and project portfolios for final-years.'], ['Hackathons & workshops', 'AI weeks, build-a-thons and guest masterclasses that energise the campus.'], ['Progress dashboards', 'Batch-wise completion, scores and certificates for NAAC and NIRF reporting.']].map(([h, p]) => (
              <div key={h} className="card"><h3>{h}</h3><p>{p}</p></div>
            ))}
          </div>
        </div>
      </section>

      {/* Enterprise */}
      <section className="section section--dark">
        <div className="container split split--center">
          <div className="grow">
            <p className="eyebrow">04 · For enterprises &amp; government</p>
            <h2 className="h2">Upskill whole teams, role by role.</h2>
            <p className="lead">Leadership AI briefings, department-wise bootcamps for HR, finance, marketing and operations, and digital literacy drives for field staff and citizens. Delivered on-site or online, with completion reports.</p>
          </div>
          <div className="side stack">
            <Link href="/partner#enterprise" className="btn btn--accent btn--block">Request a corporate training plan</Link>
            <Link href="/partner#government" className="btn btn--ghost btn--block">Talk to us about CSR digital literacy</Link>
          </div>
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
      <section className="section section--dark">
        <div className="container split" style={{ gap: 56 }}>
          <div className="side" style={{ flexBasis: 380 }}>
            <h2 className="h2" style={{ fontSize: 'clamp(34px, 4vw, 54px)' }}>Start with a 30-minute conversation.</h2>
            <p className="lead" style={{ fontSize: 18 }}>Tell us whether you want to learn, train a team, partner as an institution or build an AI solution. A real person replies within one working day.</p>
            <div className="stack" style={{ marginTop: 32, gap: 10, color: '#d9dce2' }}>
              <span>{site.contact.email}</span><span>{site.contact.phone}</span><span>{site.contact.office}</span>
            </div>
          </div>
          <div className="grow"><EnquiryForm dark /></div>
        </div>
      </section>
    </>
  );
}
