import Link from 'next/link';
import { notFound } from 'next/navigation';
import { convertLead, deleteLead, updateLead } from '../../../actions';
import { ActionButton, ActionForm, Submit } from '@/components/admin/form';
import { Badge, Facts, Head, Options, Reach } from '@/components/admin/ui';
import { formatWhen } from '@/lib/format';
import { leadStatuses, leadTypes } from '@/lib/labels';
import { requireAdmin } from '@/lib/server/admin-session';
import { getLead, leadNotes, related } from '@/lib/server/leads';
import { isUuid } from '@/lib/server/util';

export const metadata = { title: 'Lead' };

export default async function LeadPage({ params }: { params: { id: string } }) {
  await requireAdmin();
  const lead = isUuid(params.id) ? await getLead(params.id) : null;
  if (!lead) notFound();
  const [notes, { others, students }] = await Promise.all([leadNotes(lead.id), related(lead)]);
  const canConvert = !['newsletter', 'careers'].includes(lead.type);
  return (
    <>
      <Head title={lead.name || lead.phone || lead.email} sub={<><Badge status={lead.status} /> {leadTypes[lead.type]} · {formatWhen(lead.created_at)}</>} back={['/admin/leads', 'leads']}>
        <Reach phone={lead.phone} />
        {lead.student_id ? <Link className="btn btn--ink btn--sm" href={`/admin/students/${lead.student_id}`}>Open student</Link> : canConvert && <ActionButton action={convertLead.bind(null, lead.id)} small>Convert to student</ActionButton>}
      </Head>
      <div className="adm-cols">
        <div className="adm-col">
          <section className="card stack">
            <Facts items={[['Phone', lead.phone], ['Email', lead.email && <a href={`mailto:${lead.email}`}>{lead.email}</a>], ['College or company', lead.org], ['Program', lead.extra.program], ['Applying for', lead.extra.role], ['Can teach', lead.extra.topics],
              ['LinkedIn', /^https?:\/\//i.test(lead.extra.linkedin ?? '') ? <a href={lead.extra.linkedin} target="_blank" rel="noopener noreferrer nofollow">Open profile</a> : lead.extra.linkedin], ['Resume', lead.file_id && <a href={`/admin/files/${lead.file_id}`}>Download PDF</a>],
              ['Email alert', lead.alert_sent === null ? '' : lead.alert_sent ? 'Sent' : 'Not sent']]} />
            {lead.message && <p className="adm-pre">{lead.message}</p>}
          </section>
          <section className="card">
            <h2>Notes</h2>
            {notes.length === 0 ? <p>No notes yet.</p> : <ul className="adm-list">{notes.map((n) => <li key={n.id}><span className="adm-pre">{n.body}</span><span className="small adm-num">{formatWhen(n.created_at)}</span></li>)}</ul>}
          </section>
        </div>
        <div className="adm-col">
          <section className="card">
            <h2>Follow up</h2>
            <ActionForm action={updateLead.bind(null, lead.id)} className="stack">
              <label className="field">Status<select className="input" name="status" defaultValue={lead.status}><Options from={leadStatuses} /></select></label>
              <label className="field">Follow up on<input className="input" type="date" name="follow_up_on" defaultValue={lead.follow_up_on ?? ''} /></label>
              <label className="field">Add a note<textarea className="input" name="note" rows={3} placeholder="What did you talk about?" /></label>
              <Submit>Save</Submit>
            </ActionForm>
          </section>
          {(others.length > 0 || (students.length > 0 && !lead.student_id)) && (
            <section className="card">
              <h2>Same phone or email</h2>
              <ul className="adm-list">
                {!lead.student_id && students.map((s) => <li key={s.id}><Link href={`/admin/students/${s.id}`}>{s.name}</Link><span className="small">Student</span></li>)}
                {others.map((o) => <li key={o.id}><Link href={`/admin/leads/${o.id}`}>{leadTypes[o.type]}</Link><span className="small">{formatWhen(o.created_at)}</span></li>)}
              </ul>
            </section>
          )}
          <ActionButton action={deleteLead.bind(null, lead.id)} tone="danger" small confirm="Delete this lead and its notes? This cannot be undone.">Delete lead</ActionButton>
        </div>
      </div>
    </>
  );
}
