import { savePost } from '@/app/admin/actions';
import { blogCats } from '@/lib/data/content';
import { postState, type PostRow } from '@/lib/server/posts';
import { ActionForm, Submit } from './form';
import PhotoInput from './PhotoInput';
import { Editor, LeaveGuard, PublishFields } from './PostFields';
import SeoFields from './SeoFields';
import { Options } from './ui';

/** As the date field wants it: 2026-12-27T18:30, in India. */
const local = (d: Date | null) => (d ? d.toLocaleString('sv-SE', { timeZone: 'Asia/Kolkata' }).slice(0, 16).replace(' ', 'T') : '');

export default function PostForm({ post: p }: { post?: PostRow }) {
  return (
    <ActionForm action={savePost.bind(null, p?.id ?? null)}>
      <h2 className="adm-part">Article</h2>
      <label className="field full">Title<input className="input" name="title" maxLength={200} defaultValue={p?.title} required /></label>
      <label className="field full">Short summary<textarea className="input" name="excerpt" rows={2} maxLength={400} defaultValue={p?.excerpt} /><small>Shown on the blog page and at the top of the article</small></label>
      <Editor name="body" start={p?.body ?? { type: 'doc', content: [] }} />
      <label className="field">Category<select className="input" name="category" defaultValue={p?.category}><Options from={Object.fromEntries(blogCats.map((c) => [c.id, c.label]))} /></select></label>
      <label className="field">Written by<input className="input" name="author" maxLength={120} defaultValue={p?.author} /><small>Leave it empty to show no name</small></label>
      <h2 className="adm-part">Cover photo</h2>
      <PhotoInput current={p?.cover_id ? `/media/${p.cover_id}` : null} hint="JPG or PNG, wider than tall. Also shown when the article is shared on WhatsApp or social media." />
      <label className="field full">What the photo shows<input className="input" name="cover_alt" maxLength={300} defaultValue={p?.cover_alt} /><small>Read out to visitors who cannot see it, and used by Google</small></label>
      <label className="field">Photo credit<input className="input" name="cover_credit" maxLength={200} defaultValue={p?.cover_credit} /><small>For a photo from the internet: photographer and licence, for example “A. Kumar, CC BY 2.0”. Leave it empty for your own photos.</small></label>
      <label className="field">Link to the photo’s page<input className="input" type="url" name="cover_source" maxLength={500} defaultValue={p?.cover_source} placeholder="https://" /></label>
      <h2 className="adm-part">Google and web address</h2>
      <SeoFields folder="blog" slug={p?.slug ?? ''} title={p?.seo_title} description={p?.seo_description} from={{ title: 'title', description: 'excerpt' }} wasPublic={p?.was_public} />
      <h2 className="adm-part">On the website</h2>
      <PublishFields state={p ? postState(p) : 'draft'} at={local(p?.publish_at ?? null)} />
      <div className="full"><Submit>Save</Submit><LeaveGuard /></div>
    </ActionForm>
  );
}
