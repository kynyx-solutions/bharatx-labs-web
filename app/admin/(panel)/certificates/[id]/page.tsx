import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cancelCertificate, correctCertificate } from '../../../actions';
import { ActionForm, Submit } from '@/components/admin/form';
import { Badge, Head, Options } from '@/components/admin/ui';
import Certificate from '@/components/Certificate';
import { centres } from '@/lib/data/centres';
import { formatDate } from '@/lib/format';
import { conducts } from '@/lib/labels';
import { requireAdmin } from '@/lib/server/admin-session';
import { getCertificate, publicView } from '@/lib/server/certs';
import { isUuid } from '@/lib/server/util';

export const metadata = { title: 'Certificate' };

export default async function CertificatePage({ params }: { params: { id: string } }) {
  await requireAdmin();
  const c = isUuid(params.id) ? await getCertificate(params.id) : null;
  if (!c) notFound();
  const issued = c.status === 'issued';
  return (
    <>
      <Head title={c.cert_no} sub={<><Badge status={c.status} /> {c.name}</>} back={['/admin/certificates', 'certificates']}>
        <Link className="btn btn--plain" href={`/admin/students/${c.student_id}`}>Open student</Link>
        <a className="btn btn--plain" href={`/verify?id=${encodeURIComponent(c.cert_no)}`} target="_blank" rel="noopener">Public check</a>
        {issued && <a className="btn btn--ink" href={`/admin/certificates/${c.id}/pdf`} download>Download PDF</a>}
      </Head>
      {!issued && <p className="adm-note" data-tone="bad">Cancelled on {formatDate(c.cancelled_at!.toISOString())}. Reason: {c.cancel_reason}</p>}
      <Certificate data={{ ...publicView(c), photoUrl: `/admin/files/${c.photo_id}` }} />
      {issued && (
        <>
          <section className="card">
            <h2>Correct this certificate</h2>
            <ActionForm action={correctCertificate.bind(null, c.id)}>
              <label className="field">Name<input className="input" name="name" defaultValue={c.name} required /></label>
              <label className="field">Father’s or mother’s name<input className="input" name="guardian_name" defaultValue={c.guardian_name} required /></label>
              <label className="field full">Program<input className="input" name="program" defaultValue={c.program} required /></label>
              <label className="field">Hours<input className="input" name="hours" type="number" min={1} defaultValue={c.hours} required /></label>
              <label className="field">From<input className="input" name="from_date" type="date" defaultValue={c.from_date} required /></label>
              <label className="field">To<input className="input" name="to_date" type="date" defaultValue={c.to_date} required /></label>
              <label className="field">Grade<input className="input" name="grade" maxLength={10} defaultValue={c.grade} required /></label>
              <label className="field">Conduct<select className="input" name="conduct" defaultValue={c.conduct}><Options from={conducts} /></select></label>
              <label className="field">Centre<select className="input" name="centre_id" defaultValue={c.centre_id}><Options from={Object.fromEntries(Object.values(centres).map((x) => [x.id, x.venueText]))} /></select></label>
              <label className="field">NSIC serial number<input className="input" name="serial_no" defaultValue={c.serial_no} required /></label>
              <label className="field">Issue date<input className="input" name="issued_on" type="date" defaultValue={c.issued_on} required /></label>
              <label className="field">Replace photo<input className="input" name="photo" type="file" accept="image/jpeg,image/png" /></label>
              <Submit>Save correction</Submit>
            </ActionForm>
          </section>
          <section className="card">
            <h2>Cancel this certificate</h2>
            <ActionForm action={cancelCertificate.bind(null, c.id)} className="stack">
              <p>The public check will say it is cancelled, and the PDF can no longer be downloaded. You can then issue a new certificate with a new number.</p>
              <label className="field">Reason<input className="input" name="reason" maxLength={500} required /><small>Only you can see this</small></label>
              <Submit tone="danger" confirm={`Cancel certificate ${c.cert_no}? This cannot be undone.`}>Cancel certificate</Submit>
            </ActionForm>
          </section>
        </>
      )}
    </>
  );
}
