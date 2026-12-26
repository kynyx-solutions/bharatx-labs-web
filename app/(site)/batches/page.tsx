import BatchTable from '@/components/BatchTable';
import NotifyForm from '@/components/NotifyForm';
import { publicBatches } from '@/lib/server/batches';
import { site } from '@/lib/site';
import { pageMetadata } from '@/lib/server/seo';

export const generateMetadata = () => pageMetadata('/batches');

export default async function BatchesPage() {
  const batches = await publicBatches();
  return (
    <>
      <section className="hero">
        <div className="container split split--end">
          <div className="grow">
            <p className="eyebrow">Upcoming batches</p>
            <h1 className="h1" style={{ fontSize: 'clamp(38px, 5vw, 66px)' }}>Pick a start date that works for you.</h1>
            <p className="lead">Classroom batches at {site.venue}. Seats are first come, first served.</p>
          </div>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 64 }}>
        <div className="container">
          {batches.length > 0 ? (
            <>
              <BatchTable batches={batches} />
              <p className="small" style={{ marginTop: 14 }}>Weekend batches run on Saturdays and Sundays.</p>
            </>
          ) : (
            <div className="card" style={{ padding: 28 }}>
              <h2 className="h3">New batch dates are coming soon.</h2>
              <p style={{ marginTop: 8 }}>Leave your WhatsApp number below and we’ll message you as soon as a batch opens.</p>
            </div>
          )}
        </div>
      </section>
      <section className="section section--white" style={{ paddingBlock: 88 }}>
        <div className="container split split--center">
          <div className="grow">
            <h2 className="h2">Don’t see a date that suits you?</h2>
            <p className="lead" style={{ fontSize: 17 }}>Leave your WhatsApp number and the program you want. We’ll message you as soon as a new batch opens.</p>
          </div>
          <div className="side"><NotifyForm /></div>
        </div>
      </section>
    </>
  );
}
