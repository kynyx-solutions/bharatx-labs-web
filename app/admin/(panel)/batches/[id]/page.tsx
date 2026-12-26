import Link from 'next/link';
import { notFound } from 'next/navigation';
import { deleteBatch, saveResults } from '../../../actions';
import BatchForm from '@/components/admin/BatchForm';
import { ActionButton, ActionForm, Submit } from '@/components/admin/form';
import { Badge, Head, Options } from '@/components/admin/ui';
import { formatDate, formatFee } from '@/lib/format';
import { conducts, enrollmentStatuses } from '@/lib/labels';
import { requireAdmin } from '@/lib/server/admin-session';
import { getBatch } from '@/lib/server/batches';
import { courseOptions } from '@/lib/server/courses';
import { batchEnrollments } from '@/lib/server/students';
import { isUuid } from '@/lib/server/util';

export const metadata = { title: 'Batch' };

export default async function BatchPage({ params }: { params: { id: string } }) {
  await requireAdmin();
  const b = isUuid(params.id) ? await getBatch(params.id) : null;
  if (!b) notFound();
  const [list, courses] = await Promise.all([batchEnrollments(b.id), courseOptions()]);
  const waiting = list.filter((e) => e.status === 'completed' && !e.cert_id).length;
  return (
    <>
      <Head title={b.title} sub={<><Badge status={b.status} /> {b.type}{b.start_date && ` · Starts ${formatDate(b.start_date)}`} · {Math.max(0, b.seats - b.taken)} of {b.seats} seats left</>} back={['/admin/batches', 'batches']}>
        {waiting > 0 && <Link href={`/admin/batches/${b.id}/certificates`} className="btn btn--accent">Make {waiting} {waiting === 1 ? 'certificate' : 'certificates'}</Link>}
      </Head>
      <section className="card">
        <h2>Students and results</h2>
        {list.length === 0 ? <p>No students yet. Seat requests from the website appear here. You can also add a student from their own page.</p> : (
          <ActionForm action={saveResults.bind(null, b.id)} className="stack">
            <datalist id="grades">{['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((g) => <option key={g} value={g} />)}</datalist>
            <div className="adm-table">
              <table>
                <thead><tr><th>Student</th><th>Fee paid</th><th>Status</th><th>Grade</th><th>Conduct</th><th>Certificate</th></tr></thead>
                <tbody>
                  {list.map((e) => (
                    <tr key={e.id}>
                      <td><Link href={`/admin/students/${e.student_id}`}>{e.student}</Link><small>{e.reg_no}{!e.student_photo && ' · No photo'}</small></td>
                      <td data-label="Fee paid" className="adm-num"><span>{formatFee(e.paid)}<small>of {formatFee(e.fee)}</small></span></td>
                      {e.cert_id ? (
                        <><td data-label="Status"><span><Badge status={e.status} /></span></td><td data-label="Grade">{e.grade}</td><td data-label="Conduct">{e.conduct}</td><td data-label="Certificate"><Link href={`/admin/certificates/${e.cert_id}`}>{e.cert_no}</Link></td></>
                      ) : (
                        <>
                          <td data-label="Status"><select className="input" name={`status_${e.id}`} aria-label={`Status of ${e.student}`} defaultValue={e.status}><Options from={enrollmentStatuses} /></select></td>
                          <td data-label="Grade"><input className="input" name={`grade_${e.id}`} aria-label={`Grade of ${e.student}`} maxLength={10} list="grades" defaultValue={e.grade} /></td>
                          <td data-label="Conduct"><select className="input" name={`conduct_${e.id}`} aria-label={`Conduct of ${e.student}`} defaultValue={e.conduct}><Options from={conducts} /></select></td>
                          <td data-label="Certificate">–</td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="hint">Confirmed students take a seat. Set Completed and a grade for those who passed, then make their certificates.</p>
            <Submit>Save results</Submit>
          </ActionForm>
        )}
      </section>
      <section className="card"><h2>Batch details</h2><BatchForm batch={b} courses={courses} /></section>
      {list.length === 0 && <ActionButton action={deleteBatch.bind(null, b.id)} tone="danger" small confirm="Delete this batch? This cannot be undone.">Delete batch</ActionButton>}
    </>
  );
}
