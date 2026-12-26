import Link from 'next/link';
import { notFound } from 'next/navigation';
import { addPayment, deletePayment, enrollStudent, eraseStudent, updateEnrollment, useRequestPhoto } from '../../../actions';
import { ActionButton, ActionForm, Submit } from '@/components/admin/form';
import StudentForm from '@/components/admin/StudentForm';
import { Badge, Head, Options, Reach } from '@/components/admin/ui';
import { formatDate, formatFee } from '@/lib/format';
import { conducts, enrollmentStatuses, paymentMethods } from '@/lib/labels';
import { requireAdmin } from '@/lib/server/admin-session';
import { listBatches } from '@/lib/server/batches';
import { getStudent, studentEnrollments, studentPayments } from '@/lib/server/students';
import { isUuid, today } from '@/lib/server/util';

export const metadata = { title: 'Student' };

export default async function StudentPage({ params }: { params: { id: string } }) {
  await requireAdmin();
  const s = isUuid(params.id) ? await getStudent(params.id) : null;
  if (!s) notFound();
  const [enrollments, payments, batches] = await Promise.all([studentEnrollments(s.id), studentPayments(s.id), listBatches()]);
  const joinable = batches.filter((b) => b.status !== 'cancelled' && !enrollments.some((e) => e.batch_id === b.id));
  return (
    <>
      <Head title={s.name} sub={s.erased_at ? 'Personal data erased' : [s.phone, s.email].filter(Boolean).join(' · ')} back={['/admin/students', 'students']}><Reach phone={s.phone} /></Head>
      <div className="adm-cols">
        <div className="adm-col">
          <section className="card">
            <h2>Training and fees</h2>
            {enrollments.length === 0 && <p>Not in a batch yet.</p>}
            {enrollments.map((e) => {
              const paid = payments.filter((p) => p.enrollment_id === e.id);
              const due = Math.max(0, e.fee - e.paid);
              return (
                <article key={e.id} className="adm-enroll">
                  <div className="card__head" style={{ margin: 0 }}>
                    <div><Link href={`/admin/batches/${e.batch_id}`} style={{ fontWeight: 700, color: 'var(--ink)' }}>{e.course}</Link><div className="small">{e.reg_no} · {e.batch_type}{e.start_date ? ` · Starts ${formatDate(e.start_date)}` : ''}</div></div>
                    <Badge status={e.status} />
                  </div>
                  {e.note && <p className="adm-note">{e.note}</p>}
                  {e.photo_id && (
                    <div className="adm-actions">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img className="adm-photo" src={`/admin/files/${e.photo_id}`} alt="Newer photo sent with this request" />
                      <ActionButton action={useRequestPhoto.bind(null, e.id)} tone="plain" small>Use this newer photo</ActionButton>
                    </div>
                  )}
                  <ActionForm action={updateEnrollment.bind(null, e.id)}>
                    <label className="field">Status<select className="input" name="status" defaultValue={e.status}><Options from={enrollmentStatuses} /></select></label>
                    <label className="field">Fee (₹)<input className="input" name="fee" inputMode="decimal" defaultValue={e.fee} /></label>
                    <label className="field">Grade<input className="input" name="grade" maxLength={10} defaultValue={e.grade} placeholder="For example A2" /></label>
                    <label className="field">Conduct<select className="input" name="conduct" defaultValue={e.conduct}><Options from={conducts} /></select></label>
                    <Submit small>Save</Submit>
                  </ActionForm>
                  <div>
                    <strong>Paid {formatFee(e.paid)} of {formatFee(e.fee)}</strong>{due > 0 && <span style={{ color: 'var(--orange-text)', fontWeight: 600 }}> · {formatFee(due)} due</span>}
                    {paid.length > 0 && (
                      <ul className="adm-list" style={{ marginTop: 10 }}>
                        {paid.map((p) => <li key={p.id}><span>{formatFee(p.amount)} · {p.method}{p.reference && ` · ${p.reference}`}<br /><span className="small">{formatDate(p.paid_on)}</span></span><ActionButton action={deletePayment.bind(null, p.id)} tone="danger" small confirm={`Remove this payment of ${formatFee(p.amount)}?`}>Remove</ActionButton></li>)}
                      </ul>
                    )}
                  </div>
                  <details>
                    <summary>Add a payment</summary>
                    <ActionForm action={addPayment.bind(null, e.id)}>
                      <label className="field">Amount (₹)<input className="input" name="amount" inputMode="decimal" defaultValue={due || ''} required /></label>
                      <label className="field">Date<input className="input" name="paid_on" type="date" max={today()} defaultValue={today()} required /></label>
                      <label className="field">Method<select className="input" name="method"><Options from={paymentMethods} /></select></label>
                      <label className="field">Reference<input className="input" name="reference" placeholder="UPI or receipt number" /></label>
                      <Submit small>Add payment</Submit>
                    </ActionForm>
                  </details>
                  {e.cert_id ? <Link className="adm-back" href={`/admin/certificates/${e.cert_id}`}>Certificate {e.cert_no}</Link>
                    : e.status === 'completed' && !s.erased_at && <Link className="btn btn--accent btn--sm" style={{ alignSelf: 'flex-start' }} href={`/admin/batches/${e.batch_id}/certificates?only=${e.id}`}>Make certificate</Link>}
                </article>
              );
            })}
          </section>
          {!s.erased_at && (
            <section className="card">
              <h2>Add to a batch</h2>
              {joinable.length === 0 ? <p>There is no other batch to join. <Link href="/admin/batches/new">Add a batch</Link></p> : (
                <ActionForm action={enrollStudent.bind(null, s.id)}>
                  <label className="field">Batch<select className="input" name="batch_id" required defaultValue=""><option value="" disabled>Choose a batch</option>{joinable.map((b) => <option key={b.id} value={b.id}>{b.title} · {b.type}{b.start_date ? ` · ${formatDate(b.start_date)}` : ''}</option>)}</select></label>
                  <label className="field">Fee (₹)<input className="input" name="fee" inputMode="decimal" placeholder="Batch fee" /><small>Leave empty to use the batch fee</small></label>
                  <Submit small>Add to batch</Submit>
                </ActionForm>
              )}
            </section>
          )}
        </div>
        <div className="adm-col">
          {s.erased_at ? <section className="card"><p>Name, phone, email, photo and leads were removed on {formatDate(s.erased_at.toISOString())}. Payments and issued certificates are kept.</p></section> : (
            <>
              <section className="card stack">
                <h2 style={{ margin: 0 }}>Details</h2>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {s.photo_id ? <img className="adm-photo" src={`/admin/files/${s.photo_id}`} alt={`Photo of ${s.name}`} /> : <div className="adm-photo adm-photo--none">No photo yet</div>}
                <StudentForm student={s} />
              </section>
              <ActionButton action={eraseStudent.bind(null, s.id)} tone="danger" small confirm={'Erase this student’s name, phone, email, photo and leads?\n\nPayments stay for your accounts. Issued certificates stay, so they can still be verified, but the student can no longer download them.\n\nThis cannot be undone.'}>Erase personal data</ActionButton>
            </>
          )}
        </div>
      </div>
    </>
  );
}
