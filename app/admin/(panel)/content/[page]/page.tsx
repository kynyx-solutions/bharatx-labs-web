import Link from 'next/link';
import { notFound } from 'next/navigation';
import { discardDraft, restorePage } from '../../../actions';
import ContentForm from '@/components/admin/ContentForm';
import { ActionButton } from '@/components/admin/form';
import { Head, link } from '@/components/admin/ui';
import type { Sections } from '@/lib/content/fields';
import { isPage, pages } from '@/lib/content/pages';
import { formatWhen } from '@/lib/format';
import { requireAdmin } from '@/lib/server/admin-session';
import { editPage } from '@/lib/server/content';
import { listCourses } from '@/lib/server/courses';
import { sitePages } from '@/lib/data/pages';

export function generateMetadata({ params }: { params: { page: string } }) {
  return { title: isPage(params.page) ? pages[params.page].name : 'Website pages' };
}

const WARN = 'This replaces the saved changes of this page that you have not published. Continue?';

export default async function EditPage({ params }: { params: { page: string } }) {
  await requireAdmin();
  const id = params.page;
  if (!isPage(id)) notFound();
  const [page, courses] = await Promise.all([editPage(id), listCourses()]);
  const { name, path } = pages[id];
  const sections: Sections = pages[id].sections;
  return (
    <>
      <Head title={name} sub={page.published ? `Published ${formatWhen(page.published)}` : 'Shows its starting text'} back={['/admin/content', 'website pages']}>
        {id !== 'general' && <a href={path} target="_blank" rel="noopener" className="btn btn--plain">View on website</a>}
        {id !== 'general' && sitePages.some((p) => p.path === path) && <Link href={link('/admin/seo/edit', { path })} className="btn btn--plain">Google texts</Link>}
      </Head>
      <ContentForm id={id} sections={sections} start={page.values} base={page.base} draft={page.draft} courses={courses.filter((c) => !c.flagship && c.status === 'published').map((c) => [c.key, c.title])} />
      <section className="card">
        <h2>Earlier versions</h2>
        <p className="hint" style={{ marginBottom: 12 }}>“Use this version” puts it in the form. The website changes when you publish.</p>
        <ul className="adm-list">
          {page.draft && <li><span>Saved changes, not on the website yet</span><ActionButton action={discardDraft.bind(null, id)} tone="danger" small confirm="Drop these changes and go back to what visitors see now?">Drop these changes</ActionButton></li>}
          {page.versions.map((v, i) => (
            <li key={v.id}>
              <span>{formatWhen(v.created_at)}{i === 0 && <> <span className="badge" data-tone="solid">On the website</span></>}<small style={{ display: 'block', color: 'var(--text-3)' }}>{v.admin_email}</small></span>
              {(i > 0 || page.draft) && <ActionButton action={restorePage.bind(null, id, v.id)} tone="plain" small confirm={WARN}>Use this version</ActionButton>}
            </li>
          ))}
          <li><span>Starting text{!page.published && <> <span className="badge" data-tone="solid">On the website</span></>}</span>{(page.published || page.draft) && <ActionButton action={restorePage.bind(null, id, 'start')} tone="plain" small confirm={WARN}>Use this version</ActionButton>}</li>
        </ul>
      </section>
    </>
  );
}
