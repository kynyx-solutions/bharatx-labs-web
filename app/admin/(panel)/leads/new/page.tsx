import { addLead } from '../../../actions';
import { ActionForm, Submit } from '@/components/admin/form';
import { Head } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/server/admin-session';

export const metadata = { title: 'Add a lead' };

export default async function NewLead() {
  await requireAdmin();
  return (
    <>
      <Head title="Add a lead" sub="For someone who called or walked in." back={['/admin/leads', 'leads']} />
      <section className="card">
        <ActionForm action={addLead}>
          <label className="field">Name<input className="input" name="name" required /></label>
          <label className="field">Phone<input className="input" name="phone" type="tel" /></label>
          <label className="field">Email<input className="input" name="email" type="email" /></label>
          <label className="field">College or company<input className="input" name="org" /></label>
          <label className="field">Course they want<input className="input" name="program" /></label>
          <label className="field full">What they said<textarea className="input" name="message" rows={4} /></label>
          <Submit>Add lead</Submit>
        </ActionForm>
      </section>
    </>
  );
}
