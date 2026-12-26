import { notFound } from 'next/navigation';
import { savePageSeo } from '../../../actions';
import { ActionForm, Submit } from '@/components/admin/form';
import PhotoInput from '@/components/admin/PhotoInput';
import SeoFields from '@/components/admin/SeoFields';
import { Head, param, type Search } from '@/components/admin/ui';
import { sitePages } from '@/lib/data/pages';
import { requireAdmin } from '@/lib/server/admin-session';
import { allPageSeo } from '@/lib/server/seo';

export const metadata = { title: 'Page on Google' };

export default async function EditSeo({ searchParams }: { searchParams: Search }) {
  await requireAdmin();
  const page = sitePages.find((p) => p.path === param(searchParams, 'path'));
  if (!page) notFound();
  const s = (await allPageSeo()).find((x) => x.path === page.path);
  return (
    <>
      <Head title={page.name} sub={page.path} back={['/admin/seo', 'Google & SEO']}><a className="btn btn--plain" href={page.path} target="_blank" rel="noopener">View on website</a></Head>
      <section className="card">
        <ActionForm action={savePageSeo.bind(null, page.path)}>
          <SeoFields folder={page.path.slice(1).replace(/\//g, ' › ')} title={s?.title} description={s?.description} fallback={{ title: page.title, description: page.description }} />
          <h2 className="adm-part">Share photo</h2>
          <PhotoInput current={s?.image_id ? `/media/${s.image_id}` : null} hint="Shown when someone shares this page on WhatsApp or social media. Best size: 1200 × 630. Without one, the BharatX Labs picture is used." />
          <Submit>Save</Submit>
        </ActionForm>
      </section>
    </>
  );
}
