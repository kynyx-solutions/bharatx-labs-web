import PageHero from '@/components/PageHero';
import Marked, { LinkButton, Paragraphs } from '@/components/Marked';
import NewsGrid from '@/components/NewsGrid';
import Photo from '@/components/Photo';
import { Play } from '@/components/Icons';
import { formatDate } from '@/lib/format';
import { content } from '@/lib/server/content';
import { pageMetadata } from '@/lib/server/seo';

export const generateMetadata = () => pageMetadata('/news');

export default async function NewsPage() {
  const c = await content('news');
  const f = c.featured;
  return (
    <>
      <PageHero eyebrow={c.hero.eyebrow} title={c.hero.title} lead={c.hero.text} />
      {f.title && (
        <section style={{ padding: '64px 0 32px' }}>
          <div className="container">
            <article className="card split" style={{ padding: 0, overflow: 'hidden', gap: 0, borderRadius: 22 }}>
              {f.photo.src && <div className="grow" style={{ position: 'relative', minHeight: 320, flexBasis: 480 }}><Photo photo={f.photo} sizes="(max-width: 960px) 100vw, 700px" /></div>}
              <div className="side stack" style={{ padding: 'clamp(24px, 3vw, 40px)', justifyContent: 'center', flexBasis: 420, ...(!f.photo.src && { flexGrow: 1, maxWidth: 'none' }) }}>
                <span className="mono small">FEATURED{f.date && ` · ${formatDate(f.date)}`}</span>
                <h2 className="h2" style={{ fontSize: 'clamp(26px, 2.8vw, 36px)' }}>{f.title}</h2>
                {f.text && <div className="muted"><Paragraphs style={{ margin: 0 }}>{f.text}</Paragraphs></div>}
                <div className="row"><LinkButton to={f.button} /></div>
              </div>
            </article>
          </div>
        </section>
      )}
      {c.list.items.length > 0 && <section style={{ padding: '32px 0 72px' }}><div className="container"><NewsGrid items={c.list.items} /></div></section>}
      {c.gallery.items.length > 0 && (
        <section className="section section--white" style={{ paddingBlock: 80 }}>
          <div className="container">
            {c.gallery.title && <h2 className="h2" style={{ marginBottom: 24 }}>{c.gallery.title}</h2>}
            <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
              {c.gallery.items.map((p, i) => (
                <figure key={i} style={{ margin: 0 }}>
                  <div className="photo" style={{ borderRadius: 14 }}><Photo photo={{ ...p.photo, alt: p.photo.alt || p.caption }} sizes="(max-width: 600px) 100vw, 400px" /></div>
                  {p.caption && <figcaption className="small" style={{ marginTop: 8 }}>{p.caption}</figcaption>}
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}
      {c.videos.items.length > 0 && (
        <section className="section" style={{ paddingBlock: 80 }}>
          <div className="container">
            {c.videos.title && <h2 className="h2" style={{ marginBottom: 24 }}>{c.videos.title}</h2>}
            <div className="grid grid-340">
              {c.videos.items.map((v, i) => <a key={i} href={v.link} target="_blank" rel="noopener" className="card card--tint stack" style={{ aspectRatio: '16 / 9', alignItems: 'center', justifyContent: 'center', textAlign: 'center', textDecoration: 'none', fontWeight: 600, color: 'var(--ink)' }}><Play color="#086828" />{v.title}<span className="small">Watch on YouTube</span></a>)}
            </div>
          </div>
        </section>
      )}
      {c.media.title && (
        <section className="section section--tint" style={{ paddingBlock: 72 }}>
          <div className="container split split--center" style={{ justifyContent: 'space-between' }}>
            <div><h2 className="h2" style={{ fontSize: 'clamp(26px, 3vw, 38px)' }}>{c.media.title}</h2>{c.media.text && <p style={{ margin: '8px 0 0', color: 'var(--text-2)' }}><Marked>{c.media.text}</Marked></p>}</div>
            <LinkButton to={c.media.button} tone="accent" />
          </div>
        </section>
      )}
    </>
  );
}
