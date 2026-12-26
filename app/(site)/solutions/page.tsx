import Link from 'next/link';
import PageHero from '@/components/PageHero';
import CtaBand from '@/components/CtaBand';
import ChatDemo from '@/components/ChatDemo';
import HomeMotion from '@/components/HomeMotion';
import SolutionArt from '@/components/SolutionArt';
import { pageMetadata } from '@/lib/server/seo';

export const generateMetadata = () => pageMetadata('/solutions');

const services: { art: 'strategy' | 'automation' | 'enterprise' | 'workforce'; title: string; sub: string; items: string[]; dark?: boolean }[] = [
  { art: 'strategy', title: 'AI Strategy & Readiness', sub: 'Know where AI will pay off before you spend on it.', items: ['Use-case discovery workshops with each department', 'Data and systems readiness audit', 'ROI estimate for each shortlisted use case', '90-day AI roadmap with budget and owners', 'AI usage and data privacy policy', 'Leadership briefing session'] },
  { art: 'automation', title: 'Intelligent Automation', sub: 'Hand repetitive work to AI so your team can focus on customers.', items: ['Lead capture, follow-up and CRM updates', 'Invoice, purchase order and document processing', 'Automated MIS reports and dashboards', 'WhatsApp and email auto-replies', 'HR onboarding and attendance workflows', 'Built on n8n, Make, Power Automate or custom code'] },
  { art: 'enterprise', title: 'Enterprise AI Systems', sub: 'Custom AI that knows your business, your documents and your customers.', items: ['Customer support chatbots on web and WhatsApp', 'Internal knowledge assistants (RAG) on your documents', 'AI agents for sales, research and operations', 'Voice agents for calls in Hindi and English', 'Analytics copilots on Power BI and Excel data', 'Secure deployment, monitoring and support'] },
  { art: 'workforce', title: 'Workforce Transformation', sub: 'Tools only work when people know how to use them.', items: ['Skills assessment across teams', 'Role-wise training from the Academy catalogue', 'Executive program on AI leadership', 'Certification and completion reports'], dark: true },
];

export default function SolutionsPage() {
  return (
    <>
      <HomeMotion />
      <PageHero eyebrow="AI Solutions" title="AI that saves time, cuts cost and grows revenue. Built for how Indian businesses actually work." lead="From a first AI roadmap to production systems your team uses every day. We build in English and Indian languages, and integrate with the tools you already run, including WhatsApp, Tally, Excel and your CRM.">
        <div className="row" style={{ marginTop: 36 }}>
          <Link href="/contact" className="btn btn--accent">Book a free AI assessment</Link>
          <a href="#services" className="btn btn--outline">See what we build</a>
        </div>
      </PageHero>

      <section id="services" className="section">
        <div className="container stack" style={{ gap: 24 }}>
          {services.map((s) => (
            <div key={s.art} className={`card ${s.dark ? 'card--tint' : ''}`} style={{ padding: 'clamp(24px, 3.5vw, 44px)', borderRadius: 22 }}>
              <div className="split" style={{ gap: 40 }}>
                <div className="side">
                  <h2 className="h2" style={{ fontSize: 32, margin: '0 0 12px' }}>{s.title}</h2>
                  <p style={{ fontSize: 17 }}>{s.sub}</p>
                  <SolutionArt name={s.art} />
                </div>
                <ul className="grow rule-list" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px 28px' }}>
                  {s.items.map((i) => <li key={i}>{i}</li>)}
                  {s.dark && <li><Link href="/academy" style={{ color: 'var(--orange-text)', fontWeight: 600 }}>Browse all programs</Link></li>}
                </ul>
              </div>
            </div>
          ))}
          <ChatDemo />
        </div>
      </section>

      <section className="section section--white">
        <div className="container">
          <h2 className="h2">Industries we serve</h2>
          <p className="lead" style={{ fontSize: 18, marginBottom: 32 }}>Use cases we see delivering results in each sector.</p>
          <div className="grid grid-260" style={{ gap: 16 }}>
            {[['MSMEs & manufacturing', 'Quality inspection, predictive maintenance, inventory and order automation.'], ['Retail & D2C', 'Product content, WhatsApp commerce, customer support and demand forecasting.'], ['Education', 'Admissions chatbots, content generation, assessment and student analytics.'], ['Healthcare', 'Appointment assistants, records summarisation and front-desk automation.'], ['Agriculture', 'Crop advisory bots, weather and price alerts in local languages.'], ['Government & PSUs', 'Citizen service assistants, document digitisation and grievance analytics.']].map(([h, p]) => (
              <div key={h} className="card card--paper" style={{ border: 0 }}><h3>{h}</h3><p>{p}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="h2" style={{ marginBottom: 32 }}>How an engagement runs</h2>
          <ol className="grid grid-200" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {[['WEEK 1–2', 'Discover', 'Workshops, process mapping and a shortlist of use cases with expected ROI.'], ['WEEK 3–5', 'Prototype', 'A working proof of concept on your real data, reviewed with your team.'], ['WEEK 6–10', 'Deploy', 'Production build, integrations, security review and go-live.'], ['ONGOING', 'Train & support', 'Team training, monitoring and monthly improvements.']].map(([w, h, p]) => (
              <li key={h} className="topline"><div className="mono small">{w}</div><h3 style={{ marginTop: 6 }}>{h}</h3><p>{p}</p></li>
            ))}
          </ol>
          <p className="small" style={{ marginTop: 20 }}>Timelines are typical and depend on scope.</p>
        </div>
      </section>

      <section className="section section--white">
        <div className="container">
          <h2 className="h2" style={{ marginBottom: 32 }}>Case studies</h2>
          <div className="grid grid-340">
            {[['[X]%', '[Metric improved]'], ['[X] hrs', '[Time saved per week]'], ['[X]x', '[Leads or output increase]']].map(([n, l]) => (
              <article key={l} className="card card--paper" style={{ padding: 28 }}>
                <div className="mono small">[INDUSTRY]</div>
                <h3 className="h3" style={{ margin: '8px 0' }}>[Client / project title]</h3>
                <p style={{ marginBottom: 16 }}>[Problem, what was built, and the result in one or two sentences.]</p>
                <div style={{ fontFamily: 'var(--f-display)', fontSize: 32, fontWeight: 800 }}>{n}</div>
                <div className="small">{l}</div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <CtaBand title="Not sure where AI fits in your business?" text="Book a free 30-minute AI assessment. We’ll suggest three use cases worth trying first." primary={{ href: '/contact', label: 'Book a free assessment' }} />
    </>
  );
}
