import Link from 'next/link';
import { changePassword, saveAlertEmail, saveNextNumber, sendTestAlert } from '../../actions';
import { ActionButton, ActionForm, Submit } from '@/components/admin/form';
import { Head } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/server/admin-session';
import { nextNumber } from '@/lib/server/certs';
import { mailReady } from '@/lib/server/mail';
import { alertEmail } from '@/lib/server/settings';
import { today } from '@/lib/server/util';

export const metadata = { title: 'Settings' };

export default async function SettingsPage() {
  await requireAdmin();
  const year = Number(today().slice(0, 4));
  const [to, next] = await Promise.all([alertEmail(), nextNumber(year)]);
  return (
    <>
      <Head title="Settings"><Link href="/admin/settings/history" className="btn btn--plain">Change history</Link></Head>
      <div className="adm-cols">
        <div className="adm-col">
          <section className="card stack">
            <h2 style={{ margin: 0 }}>Email alerts</h2>
            {!mailReady() && <p className="adm-note">Email is not set up on the server yet. Until then, new enquiries appear only in Leads.</p>}
            <ActionForm action={saveAlertEmail} className="stack">
              <label className="field">Send alerts to<input className="input" name="alert_email" type="email" defaultValue={to} /><small>For new enquiries, career applications and seat requests</small></label>
              <Submit>Save</Submit>
            </ActionForm>
            {mailReady() && to && <ActionButton action={sendTestAlert} tone="plain" small>Send a test email</ActionButton>}
          </section>
          <section className="card">
            <h2>Certificate numbers</h2>
            <ActionForm action={saveNextNumber} className="stack">
              <label className="field">Next number for {year}<input className="input" name="next" type="number" min={next} defaultValue={next} required /><small>The next certificate will be BXL/{year}/{String(next).padStart(4, '0')}. Raise it if you issued certificates before using this admin. It cannot go down.</small></label>
              <Submit>Save</Submit>
            </ActionForm>
          </section>
        </div>
        <div className="adm-col">
          <section className="card">
            <h2>Change password</h2>
            <ActionForm action={changePassword} className="stack">
              <label className="field">Current password<input className="input" name="current" type="password" autoComplete="current-password" required /></label>
              <label className="field">New password<input className="input" name="next" type="password" autoComplete="new-password" minLength={12} required /><small>At least 12 characters</small></label>
              <label className="field">New password again<input className="input" name="again" type="password" autoComplete="new-password" minLength={12} required /></label>
              <Submit>Change password</Submit>
            </ActionForm>
          </section>
        </div>
      </div>
    </>
  );
}
