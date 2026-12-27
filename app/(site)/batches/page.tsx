import BatchTable from '@/components/BatchTable';
import Marked from '@/components/Marked';
import NotifyForm from '@/components/NotifyForm';
import { publicBatches } from '@/lib/server/batches';
import { content } from '@/lib/server/content';
import { pageMetadata } from '@/lib/server/seo';

export const generateMetadata = () => pageMetadata('/batches');

export default async function BatchesPage() {
  const [batches, c] = await Promise.all([publicBatches(), content('batches')]);
  return (
    <>
      <section className="hero">
        <div className="container split split--end">
          <div className="grow">
            {c.hero.eyebrow && <p className="eyebrow">{c.hero.eyebrow}</p>}
            <h1 className="h1" style={{ fontSize: 'clamp(38px, 5vw, 66px)' }}>{c.hero.title}</h1>
            {c.hero.text && <p className="lead"><Marked>{c.hero.text}</Marked></p>}
          </div>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 64 }}>
        <div className="container">
          {batches.length > 0 ? (
            <>
              <BatchTable batches={batches} />
              {c.list.note && <p className="small" style={{ marginTop: 14 }}>{c.list.note}</p>}
            </>
          ) : (
            <div className="card" style={{ padding: 28 }}>
              <h2 className="h3">{c.list.empty}</h2>
              {c.list.emptyText && <p style={{ marginTop: 8 }}>{c.list.emptyText}</p>}
            </div>
          )}
        </div>
      </section>
      {c.notify.title && (
        <section className="section section--white" style={{ paddingBlock: 88 }}>
          <div className="container split split--center">
            <div className="grow">
              <h2 className="h2">{c.notify.title}</h2>
              {c.notify.text && <p className="lead" style={{ fontSize: 17 }}><Marked>{c.notify.text}</Marked></p>}
            </div>
            <div className="side"><NotifyForm /></div>
          </div>
        </section>
      )}
    </>
  );
}
