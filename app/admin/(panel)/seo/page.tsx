import Link from 'next/link';
import { saveSiteCodes } from '../../actions';
import { ActionForm, Submit } from '@/components/admin/form';
import { Head, link, param, type Search } from '@/components/admin/ui';
import { sitePages } from '@/lib/data/pages';
import { courseDescription, seoNotes, withSite } from '@/lib/seo';
import { requireAdmin } from '@/lib/server/admin-session';
import { listCourses } from '@/lib/server/courses';
import { listPosts, postState } from '@/lib/server/posts';
import { allPageSeo, savedCodes } from '@/lib/server/seo';
import { site } from '@/lib/site';

export const metadata = { title: 'Google & SEO' };

type Row = { path: string; edit: string; name: string; title: string; description: string; own: boolean };

async function rowsFor(show: string): Promise<Row[]> {
  if (show === 'courses') return (await listCourses()).filter((c) => c.status === 'published' && !c.flagship).map((c) => ({ path: `/academy/${c.slug}`, edit: `/admin/courses/${c.id}`, name: c.title, title: c.seo_title || c.title, description: c.seo_description || courseDescription(c), own: Boolean(c.seo_title || c.seo_description) }));
  if (show === 'posts') return (await listPosts()).filter((p) => postState(p) !== 'draft').map((p) => ({ path: `/blog/${p.slug}`, edit: `/admin/blog/${p.id}`, name: p.title, title: p.seo_title || p.title, description: p.seo_description || p.excerpt, own: Boolean(p.seo_title || p.seo_description) }));
  const saved = new Map((await allPageSeo()).map((s) => [s.path, s]));
  return sitePages.map((p) => { const s = saved.get(p.path); return { path: p.path, edit: link('/admin/seo/edit', { path: p.path }), name: p.name, title: s?.title || p.title, description: s?.description || p.description, own: Boolean(s?.title || s?.description) }; });
}

export default async function SeoPage({ searchParams }: { searchParams: Search }) {
  await requireAdmin();
  const show = param(searchParams, 'show');
  const [list, codes] = await Promise.all([rowsFor(show), savedCodes()]);
  const seen = new Map<string, number>();
  list.forEach((r) => seen.set(r.title, (seen.get(r.title) ?? 0) + 1));
  return (
    <>
      <Head title="Google & SEO" sub="What Google shows for each page. Good titles help people find and choose your page, but nobody can promise a position." />
      <nav className="adm-tabs" aria-label="Page lists">{[['', 'Pages'], ['courses', 'Courses'], ['posts', 'Blog posts']].map(([s, label]) => <Link key={s} href={link('/admin/seo', { show: s })} aria-current={show === s ? 'page' : undefined}>{label}</Link>)}</nav>
      <div className="adm-table">
        {list.length === 0 ? <p className="adm-empty">Nothing is on the website here yet.</p> : (
          <table>
            <thead><tr><th>Page</th><th>On Google</th><th>To check</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {list.map((r) => {
                const notes = [...seoNotes(withSite(r.title), r.description), ...(seen.get(r.title)! > 1 ? ['another page has the same title'] : [])];
                return (
                  <tr key={r.path}>
                    <td><Link href={r.edit}>{r.name}</Link><small>{r.path}</small></td>
                    <td data-label="On Google"><span>{withSite(r.title)}<small>{r.description}</small></span></td>
                    <td data-label="To check"><span>{notes.length ? <small>{notes.map((n) => <span key={n} style={{ display: 'block' }}>{n[0].toUpperCase() + n.slice(1)}</span>)}</small> : <span className="badge" data-tone="go">Good</span>}{r.own && <small>Your own text</small>}</span></td>
                    <td><Link href={r.edit} className="btn btn--plain btn--sm" aria-label={`Edit ${r.name}`}>Edit</Link></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
      <section className="card">
        <h2>Connect Google</h2>
        <ActionForm action={saveSiteCodes}>
          <label className="field">Search Console code<input className="input" name="verification" maxLength={400} defaultValue={codes.verification} /><small>In Search Console choose “HTML tag” and paste what it shows. Then add this sitemap there: {site.url}/sitemap.xml</small></label>
          <label className="field">Analytics ID<input className="input" name="analytics" maxLength={40} placeholder="G-" defaultValue={codes.analytics} /><small>Counts visitors on the website, not in this admin. It sets cookies, so mention it in your privacy policy.</small></label>
          <div className="full"><Submit>Save</Submit></div>
        </ActionForm>
      </section>
    </>
  );
}
