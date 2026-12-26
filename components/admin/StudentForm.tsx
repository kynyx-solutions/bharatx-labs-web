import { saveStudent } from '@/app/admin/actions';
import { profiles } from '@/lib/labels';
import type { Student } from '@/lib/server/students';
import { ActionForm, Submit } from './form';
import { Options } from './ui';

export default function StudentForm({ student: s }: { student?: Student }) {
  return (
    <ActionForm action={saveStudent.bind(null, s?.id ?? null)}>
      <label className="field">Full name<input className="input" name="name" defaultValue={s?.name} required /><small>Printed on the certificate</small></label>
      <label className="field">Father’s or mother’s name<input className="input" name="guardian_name" defaultValue={s?.guardian_name} /><small>Printed on the certificate</small></label>
      <label className="field">Phone<input className="input" name="phone" type="tel" defaultValue={s?.phone} /></label>
      <label className="field">Email<input className="input" name="email" type="email" defaultValue={s?.email} /><small>The certificate download code goes here</small></label>
      <label className="field">Profile<select className="input" name="profile" defaultValue={s?.profile ?? ''}><option value="">Not set</option>{s?.profile && !(profiles as readonly string[]).includes(s.profile) && <option>{s.profile}</option>}<Options from={profiles} /></select></label>
      <label className="field">College or company<input className="input" name="org" defaultValue={s?.org} /></label>
      <label className="field">GSTIN<input className="input" name="gstin" defaultValue={s?.gstin} /></label>
      <label className="field">{s?.photo_id ? 'Replace photo' : 'Photo'}<input className="input" name="photo" type="file" accept="image/jpeg,image/png" /><small>JPG or PNG, under 2 MB</small></label>
      <label className="field full">Notes<textarea className="input" name="notes" rows={3} defaultValue={s?.notes} /></label>
      <Submit>{s ? 'Save details' : 'Add student'}</Submit>
    </ActionForm>
  );
}
