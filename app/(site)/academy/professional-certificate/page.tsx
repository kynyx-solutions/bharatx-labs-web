import Link from 'next/link';
import Faq from '@/components/Faq';
import CertificateShowcase from '@/components/CertificateShowcase';
import AiResumePerk from '@/components/AiResumePerk';
import { Check } from '@/components/Icons';
import { flagship } from '@/lib/data/courses';
import { formatDate, formatFee } from '@/lib/format';
import { flagshipCourse } from '@/lib/server/courses';
import { programFaqs } from '@/lib/data/content';
import { site } from '@/lib/site';
import { pageMetadata } from '@/lib/server/seo';

export const generateMetadata = () => pageMetadata('/academy/professional-certificate');

export default async function FlagshipPage() {
  const program = await flagshipCourse();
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
              <p className="lead">A 40-hour, hands-on classroom program that takes you from AI basics to automating real business work, ending with a project and a certificate.</p>
            </div>
            <aside id="enroll" className="side card stack" style={{ borderRadius: 20, padding: 28, background: 'var(--paper)' }}>
              <div style={{ fontFamily: 'var(--f-display)', fontSize: 34, fontWeight: 800 }}>{typeof program?.fee === 'number' ? formatFee(program.fee) : 'Ask for the fee'}</div>
              <div className="small">{program?.nextStart ? `Next batch starts ${formatDate(program.nextStart)}` : 'Next batch: dates to be announced'}</div>
              <dl className="grid" style={{ margin: 0, gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
                {[['Duration', `${flagship.hours} hours`], ['Timing', site.batchTime], ['Batch', flagship.batchTypes], ['Seats', `${site.seatsPerBatch} per batch`]].map(([l, v]) => (
                  <div key={l}><dt className="small">{l}</dt><dd style={{ margin: 0, fontWeight: 600 }}>{v}</dd></div>
                ))}
                <div className="full"><dt className="small">Venue</dt><dd style={{ margin: 0, fontWeight: 600 }}>{site.venue}</dd></div>
                <div className="full" style={{ background: 'var(--orange-tint)', color: 'var(--text)', borderRadius: 12, padding: '12px 14px' }}>
                  <dt style={{ fontSize: 13, color: 'var(--orange-text)' }}>Included free</dt>
                  <dd style={{ margin: 0, fontWeight: 600 }}>AI Resume subscription: resume builder, mock interviews &amp; industry connect</dd>
                </div>
              </dl>
              <Link href={`/enroll?course=${flagship.slug}`} className="btn btn--accent btn--block">Reserve my seat</Link>
              <Link href="/contact" className="btn btn--outline btn--block">Download brochure</Link>
            </aside>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container split">
          <div className="side"><h2 className="h2">Who this program is for</h2></div>
          <div className="grow grid grid-240" style={{ gap: 16 }}>
            {[['Students & graduates', 'Add job-ready AI skills and a certified project to your resume.'], ['Working professionals', 'Work faster and take on AI-related responsibilities at work.'], ['MSME owners & teams', 'Automate routine work and use AI in marketing and operations.'], ['Job seekers & career switchers', 'Build a practical skill set for AI-enabled roles. No coding needed.']].map(([h, p]) => (
              <div key={h} className="card"><h3>{h}</h3><p>{p}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--white">
        <div className="container">
          <h2 className="h2">What you’ll cover</h2>
          <p className="lead" style={{ fontSize: 18, marginBottom: 32 }}>Drawn from the BharatX Labs–NSIC master curriculum. Session-wise hours: [to be confirmed by the academic team].</p>
          <ol className="grid grid-260" style={{ listStyle: 'none', margin: 0, padding: 0, gap: 16 }}>
            {flagship.topics.map(([t, p], i) => {
              const last = i === flagship.topics.length - 1;
              return (
                <li key={t} className={`card ${last ? 'card--tint' : 'card--paper'}`}>
                  <h3>{t}</h3>
                  <p>{p}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="container split">
          <div className="grow">
            <h2 className="h2" style={{ marginBottom: 24 }}>What you’ll walk away with</h2>
            <ul className="stack" style={{ listStyle: 'none', margin: 0, padding: 0, fontSize: 17 }}>
              {['Confidence using leading AI tools for everyday work', 'A working business automation you built yourself', 'A capstone project to show employers or clients', 'A Professional Certificate after project submission and test'].map((t) => (
                <li key={t} className="row" style={{ gap: 12, alignItems: 'flex-start' }}><Check /><span>{t}</span></li>
              ))}
              <li className="row" style={{ gap: 12, alignItems: 'flex-start' }}><Check /><span><strong>Free AI Resume subscription</strong> to build your resume, practise interviews and connect with industry</span></li>
            </ul>
          </div>
          <div className="side card" style={{ padding: 28, borderRadius: 20 }}>
            <p className="eyebrow" style={{ fontSize: 12 }}>Lead faculty</p>
            <div className="row" style={{ gap: 16 }}>
              <div className="placeholder" style={{ width: 72, height: 72, borderRadius: '50%', fontSize: 12 }}>[Photo]</div>
              <div><div style={{ fontWeight: 600, fontSize: 19 }}>{flagship.faculty}</div><div className="small">[Designation &amp; years of experience]</div></div>
            </div>
            <p className="muted" style={{ marginTop: 16, fontSize: 15 }}>[Two-line faculty bio: background, industry experience and areas of expertise.]</p>
          </div>
        </div>
      </section>

      <section className="section section--white">
        <div className="container stack" style={{ gap: 56 }}>
          <CertificateShowcase heading="Professional Certificate, verifiable by QR." />
          <AiResumePerk badge="FREE with this program" title="Free AI Resume subscription included." />
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ maxWidth: 880 }}>
          <h2 className="h2" style={{ marginBottom: 28 }}>Program FAQs</h2>
          <Faq items={programFaqs} />
        </div>
      </section>

      <section className="section section--tint" style={{ paddingBlock: 80 }}>
        <div className="container split split--center" style={{ justifyContent: 'space-between' }}>
          <h2 className="h2" style={{ maxWidth: 720 }}>Only {site.seatsPerBatch} seats per batch. Reserve yours.</h2>
          <Link href={`/enroll?course=${flagship.slug}`} className="btn btn--accent">Reserve my seat</Link>
        </div>
      </section>
    </>
  );
}
