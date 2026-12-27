import Link from 'next/link';
import { Badge, Head, Waiting } from '@/components/admin/ui';
import { formatDate, formatFee } from '@/lib/format';
import { requireAdmin } from '@/lib/server/admin-session';
import { listBatches } from '@/lib/server/batches';
import { waitingIds } from '@/lib/server/publish';
import { today } from '@/lib/server/util';

export const metadata = { title: 'Batches' };

export default async function BatchesPage() {
  await requireAdmin();
  const [list, waits] = await Promise.all([listBatches(), waitingIds('batches')]);
  return (
    <>
      <Head title="Batches" sub="Open and Full batches show on the website until the day they start, once you publish them."><Link href="/admin/batches/new" className="btn btn--ink">Add batch</Link></Head>
      <div className="adm-table">
        {list.length === 0 ? <p className="adm-empty">No batches yet. Until you open one, the website offers “Notify me” instead of dates.</p> : (
          <table>
            <thead><tr><th>Course</th><th>Dates</th><th>Fee</th><th>Seats left</th><th>Status</th></tr></thead>
            <tbody>
              {list.map((b) => (
                <tr key={b.id}>
                  <td><Link href={`/admin/batches/${b.id}`}>{b.title}</Link><small>{b.type}{b.pending > 0 && ` · ${b.pending} seat ${b.pending === 1 ? 'request' : 'requests'} to confirm`}</small></td>
                  <td data-label="Dates"><span>{b.start_date ? formatDate(b.start_date) : 'No date yet'}{b.end_date && <small>to {formatDate(b.end_date)}</small>}</span></td>
                  <td data-label="Fee" className="adm-num">{b.fee === null ? '–' : formatFee(b.fee)}</td>
                  <td data-label="Seats left" className="adm-num">{Math.max(0, b.seats - b.taken)} of {b.seats}</td>
                  <td data-label="Status"><span><Badge status={b.status === 'open' && b.taken >= b.seats ? 'full' : b.status} />{b.status === 'open' && b.start_date! < today() && <small>Started, not on the website</small>}<Waiting on={waits.has(b.id)} /></span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
