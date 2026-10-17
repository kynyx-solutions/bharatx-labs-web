import type { Metadata } from 'next';
import BatchTable from '@/components/BatchTable';
import NotifyForm from '@/components/NotifyForm';
import { batches } from '@/lib/data/batches';
import { site } from '@/lib/site';

export const metadata: Metadata = { title: 'Upcoming Batches', description: `Upcoming AI certification batches at ${site.venue}. Regular and weekend batches, ${site.batchTime}.` };

export default function BatchesPage() {
  return (
    <>
      <section className="hero">
        <div className="container split split--end">
          <div className="grow">
            <p className="eyebrow">Upcoming batches</p>
            <h1 className="h1" style={{ fontSize: 'clamp(38px, 5vw, 66px)' }}>Pick a start date that works for you.</h1>
            <p className="lead">All batches run {site.batchTime} at {site.venue}. {site.seatsPerBatch} seats per batch, first come, first served.</p>
          </div>
          <div className="stat-box row" style={{ gap: 28, padding: '20px 24px' }}>
            <div><div className="stat-num">{batches.length}</div><div className="small" style={{ color: 'var(--on-dark-2)' }}>Batches listed</div></div>
            <div><div className="stat-num">{site.seatsPerBatch}</div><div className="small" style={{ color: 'var(--on-dark-2)' }}>Seats each</div></div>
          </div>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 64 }}>
        <div className="container">
          <BatchTable />
          <p className="small" style={{ marginTop: 14 }}>Weekend batches run on Saturdays and Sundays.</p>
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
