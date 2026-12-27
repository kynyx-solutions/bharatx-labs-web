import PageHero from '@/components/PageHero';
import StoriesGrid from '@/components/StoriesGrid';
import CtaBand from '@/components/CtaBand';
import { LinkButton } from '@/components/Marked';
import { Face } from '@/components/Photo';
import { content } from '@/lib/server/content';
import { pageMetadata } from '@/lib/server/seo';

export const generateMetadata = () => pageMetadata('/stories');

export default async function StoriesPage() {
  const c = await content('stories');
  const f = c.featured;
  const featured = f.quote && f.name;
  return (
    <>
      <PageHero eyebrow={c.hero.eyebrow} title={c.hero.title} lead={c.hero.text} />
      {featured && (
        <section style={{ padding: '64px 0 24px' }}>
          <div className="container">
            <div className="card stack" style={{ borderRadius: 22, padding: 'clamp(24px, 4vw, 48px)', gap: 20, alignItems: 'flex-start' }}>
              <span className="mono small">FEATURED STORY</span>
              <blockquote style={{ margin: 0, fontFamily: 'var(--f-display)', fontSize: 'clamp(22px, 2.4vw, 30px)', lineHeight: 1.25, fontWeight: 700 }}>“{f.quote}”</blockquote>
              <div className="row" style={{ gap: 14, flexWrap: 'nowrap' }}><Face photo={f.photo} name={f.name} size={64} /><div><strong>{f.name}</strong>{f.who && <div className="small">{f.who}</div>}</div></div>
              <LinkButton to={{ label: f.video && 'Watch the video', href: f.video }} />
            </div>
          </div>
        </section>
      )}
      <section style={{ padding: '56px 0 80px' }}>
        <div className="container">
          {c.list.items.length > 0 ? <StoriesGrid items={c.list.items} /> : !featured && (
            <div className="card" style={{ padding: 28 }}><h2 className="h3">Our first stories are on the way.</h2><p style={{ marginTop: 8 }}>We publish them once learners and partners have shared them with us.</p></div>
          )}
        </div>
      </section>
      <CtaBand band={c.end} />
    </>
  );
}
