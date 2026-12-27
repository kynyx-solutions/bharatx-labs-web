import Link from 'next/link';
import { Head } from '@/components/admin/ui';
import { formatWhen } from '@/lib/format';
import { requireAdmin } from '@/lib/server/admin-session';
import { listPages } from '@/lib/server/content';

export const metadata = { title: 'Website pages' };

export default async function ContentPage() {
  await requireAdmin();
  const list = await listPages();
  return (
    <>
      <Head title="Website pages" sub="Change the texts, photos and buttons of each page. Nothing changes for visitors until you publish." />
      <div className="adm-table">
        <table>
          <thead><tr><th>Page</th><th>Status</th><th>Still missing</th><th><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id}>
                <td><Link href={`/admin/content/${p.id}`}>{p.name}</Link><small>{p.id === 'general' ? 'Every page' : p.path}</small></td>
                <td data-label="Status"><span>{p.draft ? <span className="badge" data-tone="look">Draft not published</span> : p.published ? <span className="badge" data-tone="solid">Published</span> : <span className="badge">Starting text</span>}{p.published && <small>{formatWhen(p.published)}</small>}</span></td>
                <td data-label="Missing"><span>{p.missing.length ? <small>{p.missing.join(', ')}</small> : <span className="badge" data-tone="go">Complete</span>}</span></td>
                <td><Link href={`/admin/content/${p.id}`} className="btn btn--plain btn--sm" aria-label={`Edit ${p.name}`}>Edit</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hint">Missing details are not shown on the website. The certificate, the NSIC and Ministry of MSME partner lines and the design are fixed.</p>
    </>
  );
}
