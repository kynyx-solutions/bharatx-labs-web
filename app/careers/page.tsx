import type { Metadata } from 'next';
import PageHero from '@/components/PageHero';
import CareersForm from '@/components/CareersForm';
import { roles } from '@/lib/data/content';
import { site } from '@/lib/site';

export const metadata: Metadata = { title: 'Careers & Join as Trainer', description: 'Teach AI with BharatX Labs or join our team. Trainer, coordinator, counsellor and engineering roles.' };

export default function CareersPage() {
  return (
    <>
      <PageHero eyebrow="Careers & trainers" title="Help bring practical AI skills to India’s learners and MSMEs." lead="Join our team full-time, or teach with us as a trainer or guest expert alongside NSIC Technical Services Centre." />
      <section className="section" style={{ paddingBlock: 80 }}>
        <div className="container">
          <h2 className="h2" style={{ marginBottom: 28 }}>Why work with us</h2>
          <div className="grid grid-240">
            {[['Work that matters', 'Your teaching reaches students, job seekers and small businesses across India.'], ['Government partnership', `Deliver programs as the ${site.partnerLine.replace('Official', 'official')}.`], ['Stay at the frontier', 'Hands-on with the latest AI tools across teaching and client projects.'], ['Flexible models', 'Full-time, part-time, per-batch or guest sessions. Weekday or weekend.']].map(([h, p]) => (
              <div key={h} className="topline"><h3>{h}</h3><p>{p}</p></div>
            ))}
          </div>
        </div>
      </section>
      <section className="section section--white" style={{ paddingBlock: 80 }}>
        <div className="container">
          <h2 className="h2" style={{ marginBottom: 24 }}>Open roles</h2>
          <div style={{ borderTop: '1px solid var(--line)' }}>
            {roles.map((r) => (
              <div key={r.title} className="row" style={{ gap: '12px 24px', padding: '20px 0', borderBottom: '1px solid var(--line)' }}>
                <div style={{ flex: '1 1 360px', minWidth: 0 }}><div style={{ fontWeight: 600, fontSize: 18 }}>{r.title}</div><div className="small">{r.meta}</div></div>
                <span className="chip chip--strong">{r.type}</span>
                <a href="#apply" className="btn btn--accent btn--sm">Apply</a>
              </div>
            ))}
          </div>
          <p className="small" style={{ marginTop: 16 }}>Don’t see your role? Send your profile to {site.contact.careersEmail}.</p>
        </div>
      </section>
      <section id="apply" className="section" style={{ paddingBlock: 80 }}>
        <div className="container split" style={{ gap: 40 }}>
          <div className="side">
            <h2 className="h2">Apply to teach or join the team</h2>
            <ol className="stack" style={{ listStyle: 'none', margin: '24px 0 0', padding: 0 }}>
              {['Submit your application and profile', 'Short call with our academic team', 'Demo session on a topic of your choice', 'Onboarding and your first batch'].map((s, i) => (
                <li key={s} className="row" style={{ gap: 12 }}><span className="mono small">0{i + 1}</span><span>{s}</span></li>
              ))}
            </ol>
          </div>
          <div className="grow"><CareersForm /></div>
        </div>
      </section>
    </>
  );
}
