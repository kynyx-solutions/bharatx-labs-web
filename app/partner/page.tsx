import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import CtaBand from '@/components/CtaBand';

export const metadata: Metadata = { title: 'Partner with us', description: 'AI skilling for colleges, companies, government departments and MSME clusters.' };

const teamMap = [
  ['Leadership', 'Executive Program on AI Leadership & Digital Transformation'],
  ['Sales & marketing', 'AI Powered Digital Marketing · AI Content Creation & Social Media'],
  ['Finance & accounts', 'AI for Finance & Accounting · Data Analytics using Excel & AI'],
  ['Operations & admin', 'AI Tools for Office Productivity · Business Automation using AI'],
  ['Analysts', 'Power BI with AI Insights · Python for AI Beginners'],
  ['Tech teams', 'AI Engineering with LLMs · RAG & Vector Databases · MLOps'],
];

const logos = [
  ['/logos/nsic.png', 'NSIC', 72],
  ['/logos/msme.png', 'Ministry of MSME', 56],
  ['/logos/bharatx.png', 'BharatX Group', 64],
  ['/logos/cehro.png', 'Cehro India', 72],
  ['/logos/digigini.png', 'digiGini', 40],
] as const;

export default function PartnerPage() {
  return (
    <>
      <section className="hero">
        <div className="container">
          <p className="eyebrow">Partner with us</p>
          <h1 className="h1" style={{ maxWidth: 980 }}>AI skilling at scale for campuses, companies and MSME clusters.</h1>
          <p className="lead">Bring our 30 certification programs to your students, employees or members, delivered on your premises, at NSIC Technical Services Centre, or online.</p>
          <div className="row" style={{ marginTop: 36 }}>
            <a href="#institutions" className="btn btn--accent">Colleges &amp; universities</a>
            <a href="#enterprise" className="btn btn--ghost">Companies</a>
            <a href="#government" className="btn btn--ghost">Government &amp; CSR</a>
          </div>
        </div>
      </section>

      <section id="institutions" className="section">
        <div className="container">
          <div className="section-head">
            <div><p className="eyebrow">For colleges &amp; universities</p><h2 className="h2">Make every graduate AI-ready before placement season.</h2></div>
            <Link href="/contact" className="btn btn--ink">Book a campus demo</Link>
          </div>
          <div className="grid grid-260" style={{ gap: 16 }}>
            {[['Value-added courses', 'Certification programs run inside your academic calendar, department by department.'], ['Faculty development programs', 'FDPs on AI for teaching, research and assessment, built on our AI for Educators track.'], ['AI & innovation lab setup', 'Lab design, tool stack, lab manuals and trainer support for an on-campus AI lab.'], ['Placement readiness', 'Job Readiness and Career Accelerator programs for final-year batches, plus free AI Resume access for every student enrolled.'], ['Workshops & hackathons', '2-day AI bootcamps, build-a-thons and guest sessions for the whole campus.'], ['Reports for accreditation', 'Batch-wise attendance, scores and certificates in formats ready for NAAC and NIRF.']].map(([h, p]) => (
              <div key={h} className="card"><h3>{h}</h3><p>{p}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section id="enterprise" className="section section--white">
        <div className="container split">
          <div className="side" style={{ flexBasis: 380 }}>
            <p className="eyebrow">For companies &amp; MSMEs</p>
            <h2 className="h2">Upskill your team, role by role.</h2>
            <p className="lead" style={{ fontSize: 17, marginBottom: 24 }}>We map each role to the right programs, train on-site or at NSIC TSC, and report completion back to HR.</p>
            <Link href="/contact" className="btn btn--accent">Request a training plan</Link>
          </div>
          <div className="grow" style={{ overflowX: 'auto' }}>
            <table className="table" style={{ minWidth: 520 }}>
              <thead><tr><th scope="col">Team</th><th scope="col">Recommended programs</th></tr></thead>
              <tbody>{teamMap.map(([t, p]) => <tr key={t}><td style={{ fontWeight: 600 }}>{t}</td><td className="muted">{p}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
      </section>

      <section id="government" className="section">
        <div className="container">
          <div className="card card--dark split" style={{ borderRadius: 24, padding: 'clamp(28px, 4vw, 56px)', gap: 40 }}>
            <div className="grow">
              <p className="eyebrow" style={{ color: 'var(--accent)' }}>For government, PSUs &amp; CSR</p>
              <h2 className="h2">Digital and AI literacy drives that reach the last mile.</h2>
              <p className="lead" style={{ fontSize: 17, color: 'var(--on-dark-2)' }}>As the official AI partner for the Ministry of MSME &amp; NSIC, we design skilling programs for MSME clusters, government departments and CSR initiatives, with attendance, assessment and outcome reporting built in.</p>
            </div>
            <ul className="side rule-list" style={{ color: 'var(--on-dark)' }}>
              <li>AI for Government &amp; Smart Governance training</li>
              <li>MSME cluster workshops on AI adoption</li>
              <li>CSR-funded digital literacy programs</li>
              <li>Sector programs for agriculture, health and education</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section section--white">
        <div className="container">
          <div className="row" style={{ gap: '24px 48px', paddingBottom: 56, marginBottom: 64, borderBottom: '1px solid var(--line)' }}>
            <span className="eyebrow" style={{ margin: 0 }}>Organisations we work with</span>
            {logos.map(([src, alt, h]) => <Image key={alt} src={src} alt={alt} width={200} height={h} style={{ height: h, width: 'auto' }} />)}
          </div>
          <h2 className="h2" style={{ marginBottom: 32 }}>How a partnership works</h2>
          <ol className="grid grid-200" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {[['Needs assessment', 'A call to understand your learners, goals and calendar.'], ['Program design', 'We pick and adapt programs from our catalogue and share a plan.'], ['Delivery', 'Trainer-led sessions with practicals, at your venue or ours.'], ['Assessment & report', 'Projects, tests, certificates and a completion report.']].map(([h, p], i) => (
              <li key={h} className="topline"><div className="mono small">0{i + 1}</div><h3 style={{ marginTop: 6 }}>{h}</h3><p>{p}</p></li>
            ))}
          </ol>
        </div>
      </section>

      <CtaBand title="Let’s plan a program for your organisation." primary={{ href: '/contact', label: 'Book a 30-minute call' }} />
    </>
  );
}
