'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { PublicBatch } from '@/lib/data/batches';
import { formatDate } from '@/lib/format';

export default function BatchTable({ batches }: { batches: PublicBatch[] }) {
  const [type, setType] = useState<'all' | 'Regular' | 'Weekend'>('all');
  const rows = batches.filter((b) => type === 'all' || b.type === type);
  return (
    <>
      <div className="row" style={{ justifyContent: 'space-between', marginBottom: 24 }}>
        <div role="tablist" aria-label="Batch type" className="tabs">
          {([['all', 'All batches'], ['Regular', 'Regular (weekday)'], ['Weekend', 'Weekend']] as const).map(([id, label]) => (
            <button key={id} type="button" role="tab" className="tab" aria-selected={type === id} onClick={() => setType(id)}>{label}</button>
          ))}
        </div>
        <span className="small" aria-live="polite">Showing {rows.length} {rows.length === 1 ? 'batch' : 'batches'}</span>
      </div>
      {rows.length === 0 ? <p className="card">No {type.toLowerCase()} batches are open right now. Leave your number below and we’ll message you when one opens.</p> : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th scope="col" style={{ paddingLeft: 20 }}>Program</th><th scope="col">Starts</th><th scope="col">Duration</th><th scope="col">Batch</th><th scope="col">Fee</th><th scope="col">Seats left</th><th scope="col"><span className="sr-only">Action</span></th></tr>
            </thead>
            <tbody>
              {rows.map((b) => (
                <tr key={b.id}>
                  <td style={{ paddingLeft: 20 }}><Link href={`/academy/${b.slug}`} style={{ fontWeight: 600, textDecoration: 'none' }}>{b.title}</Link><div className="small">{b.level}</div></td>
                  <td className="mono" style={{ fontSize: 14 }}>{formatDate(b.startDate)}</td>
                  <td>{b.duration}<div className="small">{b.classTime}</div></td>
                  <td><span className={`chip ${b.type === 'Weekend' ? 'chip--ink' : 'chip--strong'}`}>{b.type}</span></td>
                  <td>₹{b.fee.toLocaleString('en-IN')}</td>
                  <td>{b.seatsLeft} / {b.seats}</td>
                  <td style={{ textAlign: 'right', paddingRight: 20 }}>{b.seatsLeft > 0 ? <Link href={`/enroll?batch=${b.id}`} className="btn btn--accent btn--sm">Enroll</Link> : <strong>Full</strong>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
