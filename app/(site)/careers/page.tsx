import PageHero from '@/components/PageHero';
import CareersForm from '@/components/CareersForm';
import Marked from '@/components/Marked';
import { content } from '@/lib/server/content';
import { pageMetadata } from '@/lib/server/seo';

export const generateMetadata = () => pageMetadata('/careers');

export default async function CareersPage() {
  const c = await content('careers');
  return (
    <>
      <PageHero eyebrow={c.hero.eyebrow} title={c.hero.title} lead={c.hero.text} />
      {c.why.title && c.why.items.length > 0 && (
        <section className="section" style={{ paddingBlock: 80 }}>
          <div className="container">
            <h2 className="h2" style={{ marginBottom: 28 }}>{c.why.title}</h2>
            <div className="grid grid-240">{c.why.items.map((x, i) => <div key={i} className="topline"><h3>{x.title}</h3><p><Marked>{x.text}</Marked></p></div>)}</div>
          </div>
        </section>
      )}
      {c.roles.title && (c.roles.items.length > 0 || c.roles.note) && (
        <section className="section section--white" style={{ paddingBlock: 80 }}>
          <div className="container">
            <h2 className="h2" style={{ marginBottom: 24 }}>{c.roles.title}</h2>
            {c.roles.items.length > 0 ? (
              <div style={{ borderTop: '1px solid var(--line)' }}>
                {c.roles.items.map((r, i) => (
                  <div key={i} className="row" style={{ gap: '12px 24px', padding: '20px 0', borderBottom: '1px solid var(--line)' }}>
                    <div style={{ flex: '1 1 360px', minWidth: 0 }}><div style={{ fontWeight: 600, fontSize: 18 }}>{r.title}</div>{r.text && <div className="small">{r.text}</div>}</div>
                    {r.type && <span className="chip chip--strong">{r.type}</span>}
                    <a href="#apply" className="btn btn--accent btn--sm">Apply</a>
                  </div>
                ))}
              </div>
            ) : <p>There are no open roles right now.</p>}
            {c.roles.note && <p className="small" style={{ marginTop: 16 }}><Marked>{c.roles.note}</Marked></p>}
          </div>
        </section>
      )}
      <section id="apply" className="section" style={{ paddingBlock: 80 }}>
        <div className="container split" style={{ gap: 40 }}>
          <div className="side">
            <h2 className="h2">{c.apply.title}</h2>
            {c.apply.steps.length > 0 && <ol className="rule-list" style={{ marginTop: 24 }}>{c.apply.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>}
          </div>
          <div className="grow"><CareersForm /></div>
        </div>
      </section>
    </>
  );
}
