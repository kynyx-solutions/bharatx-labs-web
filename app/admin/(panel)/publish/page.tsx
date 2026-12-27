import Link from 'next/link';
import { publishSite } from '../../actions';
import { ActionButton } from '@/components/admin/form';
import { Head } from '@/components/admin/ui';
import { formatWhen } from '@/lib/format';
import { requireAdmin } from '@/lib/server/admin-session';
import { lastPublished, waiting } from '@/lib/server/publish';

export const metadata = { title: 'Publish' };

export default async function PublishPage() {
  await requireAdmin();
  const [list, last] = await Promise.all([waiting(), lastPublished()]);
  const stuck = list.filter((c) => c.problem).length;
  return (
    <>
      <Head title="Publish" sub={last ? `Last published ${formatWhen(last)}` : 'Your saved changes go on the website together, when you press the button.'}>
        {list.length > 0 && <a href="/admin/preview/website?page=home" className="btn btn--plain">Preview the website</a>}
      </Head>
      <section className="card stack">
        {list.length === 0 ? <p style={{ margin: 0 }}>Nothing is waiting. The website shows everything you have saved.</p> : (
          <>
            <h2 style={{ margin: 0 }}>{list.length} {list.length === 1 ? 'change' : 'changes'} not on the website yet</h2>
            <ul className="adm-list">
              {list.map((c) => (
                <li key={`${c.kind}${c.id}`}>
                  <span><Link href={c.href}>{c.name}</Link><small className="adm-list__more">{c.group}{c.parts.length > 0 && `: ${c.parts.join(', ')}`}</small>{c.problem && <small className="error">{c.problem}</small>}</span>
                  <span className="badge" data-tone={c.problem ? 'bad' : c.what === 'Comes off' ? 'look' : 'go'}>{c.problem ? 'To fix' : c.what}</span>
                </li>
              ))}
            </ul>
            {stuck > 0 && <p className="adm-note" data-tone="bad">Fix what is marked “To fix” first. Everything goes live together, so nothing is published until then.</p>}
          </>
        )}
        <ActionButton action={publishSite} tone="accent" disabled={!list.length || stuck > 0} busy="Publishing…" confirm={`Put ${list.length === 1 ? 'this change' : `these ${list.length} changes`} on the website now?`}>Publish everything</ActionButton>
      </section>
      <p className="hint">Leads, students, payments, seat counts and certificates are records, not website content, so they always work at once.</p>
    </>
  );
}
