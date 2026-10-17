import type { Metadata } from 'next';
import Link from 'next/link';
import Catalogue from '@/components/Catalogue';
import CertificateShowcase from '@/components/CertificateShowcase';
import AiResumePerk from '@/components/AiResumePerk';
import CtaBand from '@/components/CtaBand';
import { flagship } from '@/lib/data/courses';
import { modules, totalHours } from '@/lib/data/curriculum';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'BharatX Academy — 30 AI Certification Programs',
  description: 'Certification programs in AI, technology and digital literacy at NSIC Technical Services Centre, Okhla, New Delhi. Regular and weekend batches.',
};

export default function AcademyPage() {
  return (
    <>
      <section className="hero">
        <div className="container split split--end">
          <div className="grow">
            <p className="eyebrow">BharatX Academy</p>
            <h1 className="h1">30 certification programs in AI, tech and digital skills.</h1>
            <p className="lead">Classroom training at NSIC Technical Services Centre, Okhla, New Delhi. Theory plus practicals, regular and weekend batches, a certificate after your project and test, and a <strong style={{ color: 'var(--on-dark)' }}>free AI Resume subscription</strong> for every learner.</p>
          </div>
          <div className="side grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
            {[['30', 'Programs'], [String(totalHours), 'Curriculum hours'], [String(site.seatsPerBatch), 'Seats per batch'], ['2', 'Batch types']].map(([n, l]) => (
              <div key={l} className="stat-box"><div className="stat-num">{n}</div><div className="small" style={{ color: 'var(--on-dark-2)' }}>{l}</div></div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ paddingTop: 56 }}>
        <div className="container">
          <Link href={`/academy/${flagship.slug}`} className="split split--center" style={{ justifyContent: 'space-between', gap: 20, textDecoration: 'none', color: 'var(--ink)', background: 'var(--accent)', borderRadius: 20, padding: '28px 32px' }}>
            <span className="stack" style={{ gap: 6, maxWidth: 820 }}>
              <span className="mono" style={{ fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Flagship · 40 hours · Enrolling now</span>
              <span style={{ fontFamily: 'var(--f-display)', fontSize: 'clamp(22px, 2.4vw, 30px)', lineHeight: 1.15, fontWeight: 800 }}>{flagship.title}</span>
            </span>
            <span className="btn btn--ink">View program</span>
          </Link>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 64 }}>
        <div className="container">
          <h2 className="h2" style={{ marginBottom: 24 }}>Browse programs</h2>
          <Catalogue />
        </div>
      </section>

      <section className="section section--white">
        <div className="container split">
          <div className="side">
            <p className="eyebrow">Master curriculum</p>
            <h2 className="h2">20 modules, {totalHours} hours.</h2>
            <p className="lead" style={{ fontSize: 17, marginBottom: 24 }}>The full module bank our programs are built from, designed with NSIC Technical Services Centre.</p>
            <Link href="/contact" className="btn btn--ink">Request detailed syllabus</Link>
          </div>
          <ol className="grow" style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', columnGap: 28 }}>
            {modules.map(([t, h], i) => (
              <li key={t} style={{ display: 'flex', alignItems: 'baseline', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--line)' }}>
                <span className="mono small" style={{ minWidth: 22 }}>{String(i + 1).padStart(2, '0')}</span>
                <span style={{ flexGrow: 1 }}>{t}</span>
                <span className="mono" style={{ fontSize: 13, whiteSpace: 'nowrap' }}>{h} hrs</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="certificate" className="section">
        <div className="container stack" style={{ gap: 56 }}>
          <CertificateShowcase />
          <AiResumePerk />
        </div>
      </section>

      <section className="section section--white">
        <div className="container">
          <h2 className="h2" style={{ marginBottom: 32 }}>Batch details</h2>
          <div className="grid grid-200" style={{ gap: 16 }}>
            {[['Venue', site.venue], ['Timing', site.batchTime], ['Batch types', 'Regular (weekday) or Weekend'], ['Batch size', `Up to ${site.seatsPerBatch} learners`], ['Format', 'Theory + practicals in the lab'], ['Certification', 'Project submission + final test']].map(([l, v], i) => (
              <div key={l} className={`card ${i === 5 ? 'card--dark' : ''}`}><div className="small" style={i === 5 ? { color: 'var(--on-dark-3)' } : undefined}>{l}</div><div style={{ fontWeight: 600, marginTop: 4 }}>{v}</div></div>
            ))}
          </div>
        </div>
      </section>

      <CtaBand title="Not sure which program fits you?" text="Tell us your background and goal. Our counsellors will suggest the right program and the next batch date." primary={{ href: '/batches', label: 'See upcoming batches' }} secondary={{ href: '/contact', label: 'Talk to a counsellor' }} />
    </>
  );
}
