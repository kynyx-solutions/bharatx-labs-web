import Link from 'next/link';
import { deletePost, setPostStatus } from '../../actions';
import { ActionButton } from '@/components/admin/form';
import { Badge, Head, link, param, Waiting, type Search } from '@/components/admin/ui';
import { blogCats } from '@/lib/data/content';
import { formatWhen } from '@/lib/format';
import { docIsEmpty } from '@/lib/post-doc';
import { requireAdmin } from '@/lib/server/admin-session';
import { listPosts, postState } from '@/lib/server/posts';
import { waitingIds } from '@/lib/server/publish';

export const metadata = { title: 'Blog' };

export default async function BlogAdmin({ searchParams }: { searchParams: Search }) {
  await requireAdmin();
  const f = { q: param(searchParams, 'q').slice(0, 100), show: param(searchParams, 'show') };
  const [posts, waits] = await Promise.all([listPosts(), waitingIds('posts')]);
  const all = posts.map((p) => ({ ...p, state: postState(p) }));
  const list = all.filter((p) => (!f.show || p.state === f.show) && (!f.q || `${p.title} ${p.excerpt}`.toLowerCase().includes(f.q.toLowerCase())));
  return (
    <>
      <Head title="Blog" sub={`${all.filter((p) => p.state === 'published').length} visible posts`}><Link href="/admin/blog/new" className="btn btn--ink">Write a post</Link></Head>
      <nav className="adm-tabs" aria-label="Post lists">{[['', 'All'], ['published', 'Visible'], ['scheduled', 'Scheduled'], ['draft', 'Drafts']].map(([s, label]) => <Link key={s} href={link('/admin/blog', { ...f, show: s })} aria-current={f.show === s ? 'page' : undefined}>{label}</Link>)}</nav>
      <form className="adm-filters" key={JSON.stringify(f)}>
        <input className="input" type="search" name="q" aria-label="Search" placeholder="Title or summary" defaultValue={f.q} />
        {f.show && <input type="hidden" name="show" value={f.show} />}
        <button className="btn btn--plain">Show</button>
      </form>
      <div className="adm-table">
        {list.length === 0 ? <p className="adm-empty">No posts here.</p> : (
          <table>
            <thead><tr><th>Post</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.id}>
                  <td><div className={p.cover_id ? 'adm-thumb' : undefined}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {p.cover_id && <img src={`/media/${p.cover_id}`} alt="" loading="lazy" />}<Link href={`/admin/blog/${p.id}`}>{p.title}</Link><small>{blogCats.find((c) => c.id === p.category)?.label}{docIsEmpty(p.body) && ' · Not written yet'}</small></div>
                  </td>
                  <td data-label="Status"><span><Badge status={p.state} /><Waiting on={waits.has(p.id)} /></span></td>
                  <td data-label="Date" className="adm-num">{p.state === 'draft' ? '–' : formatWhen(p.publish_at!)}</td>
                  <td>
                    <div className="adm-row">
                      <Link href={`/admin/blog/${p.id}`} className="btn btn--plain btn--sm" aria-label={`Edit ${p.title}`}>Edit</Link>
                      {(p.state !== 'draft' || !docIsEmpty(p.body)) && <ActionButton key={p.state} action={setPostStatus.bind(null, p.id, p.state === 'draft' ? 'published' : 'draft')} tone="plain" small>{p.state === 'draft' ? 'Show on website' : p.state === 'scheduled' ? 'Cancel schedule' : 'Hide'}</ActionButton>}
                      <ActionButton action={deletePost.bind(null, p.id, true)} tone="danger" small confirm={`Delete “${p.title}”? This cannot be undone.`}>Delete</ActionButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
