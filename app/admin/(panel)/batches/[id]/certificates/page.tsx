import { notFound } from 'next/navigation';
import { issueCertificates } from '../../../../actions';
import { ActionForm, Submit } from '@/components/admin/form';
import { Head, param, type Search } from '@/components/admin/ui';
import Certificate from '@/components/Certificate';
import type { CertificateRecord } from '@/lib/certificates';
import { requireAdmin } from '@/lib/server/admin-session';
import { draftCertificates, nextNumber } from '@/lib/server/certs';
import { isDate, isUuid, today, UserError } from '@/lib/server/util';

export const metadata = { title: 'Make certificates' };

/** Preview first (plain form, nothing saved), then issue exactly what was previewed. */
export default async function IssuePage({ params, searchParams }: { params: { id: string }; searchParams: Search }) {
  await requireAdmin();
  if (!isUuid(params.id)) notFound();
  const only = isUuid(param(searchParams, 'only')) ? param(searchParams, 'only') : null;
  const serial = param(searchParams, 'serial').trim().slice(0, 30);
  const issuedOn = isDate(param(searchParams, 'issued_on')) ? param(searchParams, 'issued_on') : today();
  let error = '';
  const read = (first: string) => draftCertificates(params.id, only, first);
  const data = await read(serial).catch((e) => { if (!(e instanceof UserError)) throw e; error = e.message; return read('').catch(() => null); });
  if (!data) notFound();
  const { batch, course, drafts } = data;
  const next = await nextNumber(Number(issuedOn.slice(0, 4)));
  const ready = Boolean(serial) && !error;
  const blocked = drafts.filter((d) => d.problem);
  return (
    <>
      <Head title={drafts.length === 1 ? 'Make a certificate' : 'Make certificates'} sub={`${batch.title} · ${drafts.length} ${drafts.length === 1 ? 'student' : 'students'}`} back={[`/admin/batches/${batch.id}`, 'batch']} />
      {drafts.length === 0 ? <section className="card"><p>Nobody here is waiting for a certificate. Students appear after you set them to Completed.</p></section> : (
        <>
          <section className="card">
            <form className="form-grid">
              {only && <input type="hidden" name="only" value={only} />}
              <label className="field">{drafts.length > 1 ? 'First NSIC serial number' : 'NSIC serial number'}<input className="input" name="serial" defaultValue={serial} required />{drafts.length > 1 && <small>The rest follow in order, by name</small>}</label>
              <label className="field">Issue date<input className="input" type="date" name="issued_on" max={today()} defaultValue={issuedOn} required /></label>
              <button className="btn btn--ink" style={{ alignSelf: 'center', justifySelf: 'start' }}>Preview</button>
            </form>
            {error && <p className="adm-note" data-tone="bad" role="alert" style={{ marginTop: 14 }}>{error}</p>}
          </section>
          {blocked.length > 0 && (
            <section className="card"><h2>Fix these first</h2><ul className="adm-list">{blocked.map((d) => <li key={d.enrollment.id}><a href={`/admin/students/${d.enrollment.student_id}`}>{d.enrollment.student}</a><span>{d.problem}</span></li>)}</ul></section>
          )}
          {ready && blocked.length === 0 && (
            <>
              {drafts.map((d, i) => (
                <Certificate key={d.enrollment.id} data={{
                  id: `BXL/${issuedOn.slice(0, 4)}/${String(next + i).padStart(4, '0')}`, serialNo: d.serial, name: d.enrollment.student, guardianName: d.enrollment.guardian_name, photoUrl: `/admin/files/${d.enrollment.student_photo}`, program: course.title, hours: course.hours,
                  fromDate: batch.start_date!, toDate: batch.end_date!, grade: d.enrollment.grade, conduct: d.enrollment.conduct as CertificateRecord['conduct'], centreId: batch.centre_id, issued: issuedOn,
                }} />
              ))}
              <section className="card">
                <ActionForm key={serial + issuedOn} action={issueCertificates.bind(null, batch.id, only)} className="stack">
                  <input type="hidden" name="serial" value={serial} /><input type="hidden" name="issued_on" value={issuedOn} /><input type="hidden" name="people" value={drafts.map((d) => d.enrollment.id).join(',')} />
                  <p>Check names, photos and dates above. Certificate numbers are never used twice, even after a cancellation.</p>
                  <Submit tone="accent">{drafts.length === 1 ? 'Issue certificate' : `Issue ${drafts.length} certificates`}</Submit>
                </ActionForm>
              </section>
            </>
          )}
        </>
      )}
    </>
  );
}
