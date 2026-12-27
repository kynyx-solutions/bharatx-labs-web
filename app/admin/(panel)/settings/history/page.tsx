import Link from 'next/link';
import { Head, link, pageOf, Pages, type Search } from '@/components/admin/ui';
import { rows } from '@/lib/db';
import { formatWhen } from '@/lib/format';
import { requireAdmin } from '@/lib/server/admin-session';

export const metadata = { title: 'Change history' };
const pages: Record<string, string> = { lead: 'leads', student: 'students', course: 'courses', batch: 'batches', certificate: 'certificates', post: 'blog', page: 'content' };
const show = (v: unknown) => { const s = v === null || v === '' ? 'empty' : typeof v === 'object' ? 'changed' : String(v); return s.length > 80 ? `${s.slice(0, 80)}…` : s; };
const field = (k: string) => k.replace(/_id$/, '').replace(/_/g, ' ');

export default async function HistoryPage({ searchParams }: { searchParams: Search }) {
  await requireAdmin();
  const page = pageOf(searchParams);
  const list = await rows<{ id: number; admin_email: string; action: string; entity: string; entity_id: string; summary: string; changes: Record<string, [unknown, unknown]> | null; created_at: Date; total: number }>(
    `select *, count(*) over () total from audit_log order by id desc limit 100 offset ${(page - 1) * 100}`);
  return (
    <>
      <Head title="Change history" back={['/admin/settings', 'settings']} />
      <div className="adm-table">
        {list.length === 0 ? <p className="adm-empty">Nothing yet.</p> : (
          <table>
            <thead><tr><th>When</th><th>Who</th><th>What</th><th>Changes</th></tr></thead>
            <tbody>
              {list.map((h) => (
                <tr key={h.id}>
                  <td className="adm-num">{formatWhen(h.created_at)}</td>
                  <td data-label="Who"><span>{h.admin_email}</span></td>
                  <td data-label="What"><span>{pages[h.entity] && h.action !== 'delete' ? <Link href={`/admin/${pages[h.entity]}/${h.entity_id}`}>{h.summary}</Link> : h.summary}<small>{h.entity}, {h.action}</small></span></td>
                  <td data-label="Changes"><span>{h.changes ? Object.entries(h.changes).map(([k, [a, b]]) => <small key={k}>{field(k)}: {show(a)} → {show(b)}</small>) : '–'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <Pages page={page} total={list[0]?.total ?? 0} size={100} href={(p) => link('/admin/settings/history', { page: p })} />
    </>
  );
}
