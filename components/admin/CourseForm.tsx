import { saveCourse } from '@/app/admin/actions';
import { categories, levels } from '@/lib/data/courses';
import { courseEnding } from '@/lib/seo';
import type { CourseRow } from '@/lib/server/courses';
import { ActionForm, Submit } from './form';
import PhotoInput from './PhotoInput';
import SeoFields from './SeoFields';
import RowsEditor from './RowsEditor';
import { Options } from './ui';

export default function CourseForm({ course: c }: { course?: CourseRow }) {
  const d = c?.details;
  const fee = <label className="field">Usual fee (₹)<input className="input" name="fee" inputMode="decimal" defaultValue={c?.fee ?? ''} /><small>New batches start with this. Without a fee, the website says “Ask for the fee”.</small></label>;
  if (c?.flagship) return <ActionForm action={saveCourse.bind(null, c.id)}>{fee}<p className="hint full">This program has its own designed page, so only its fee and batches change here.</p><Submit>Save</Submit></ActionForm>;
  return (
    <ActionForm action={saveCourse.bind(null, c?.id ?? null)}>
      <h2 className="adm-part">Basics</h2>
      <label className="field full">Title<input className="input" name="title" maxLength={160} defaultValue={c?.title} required /></label>
      <label className="field full">Short description<input className="input" name="blurb" maxLength={300} defaultValue={c?.blurb} required /><small>Shown on the course card</small></label>
      <label className="field">Category<select className="input" name="cat" defaultValue={c?.cat}><Options from={Object.fromEntries(categories.map((x) => [x.id, x.label]))} /></select></label>
      <label className="field">Level<select className="input" name="level" defaultValue={c?.level}><Options from={levels} /></select></label>
      <label className="field">Days<input className="input" name="days" type="number" min={1} max={365} defaultValue={c?.days} required /></label>
      <label className="field">Total class hours<input className="input" name="hours" type="number" min={1} max={2000} defaultValue={c?.hours} required /><small>Printed on the certificate</small></label>
      {fee}
      <h2 className="adm-part">Photo</h2>
      <PhotoInput current={c?.photo_id ? `/media/${c.photo_id}` : null} hint="JPG or PNG, wider than tall. Without a photo, the card keeps its drawn picture." />
      <h2 className="adm-part">Course page</h2>
      <label className="field full">Summary<textarea className="input" name="summary" rows={3} defaultValue={d?.summary} /><small>Top of the course page. Parts you leave empty are not shown.</small></label>
      <label className="field full">Who it’s for<textarea className="input" name="audience" rows={2} defaultValue={d?.audience} /></label>
      <label className="field full">Prerequisites<textarea className="input" name="prereq" rows={2} defaultValue={d?.prereq} /></label>
      <label className="field">What learners will be able to do<textarea className="input" name="outcomes" rows={7} defaultValue={d?.outcomes.join('\n')} /><small>One on each line</small></label>
      <label className="field">Tools<textarea className="input" name="tools" rows={7} defaultValue={d?.tools.join('\n')} /><small>One on each line</small></label>
      <h2 className="adm-part">Day-by-day plan</h2>
      <RowsEditor name="plan" start={d?.plan ?? []} title="Session title" detail="What is covered" add="Add a session" />
      <h2 className="adm-part">Questions and answers</h2>
      <RowsEditor name="faqs" start={(d?.faqs ?? []).map((f) => ({ title: f.q, detail: f.a }))} title="Question" detail="Answer" add="Add a question" />
      <h2 className="adm-part">Google and web address</h2>
      <SeoFields folder="academy" slug={c?.slug ?? ''} title={c?.seo_title} description={c?.seo_description} from={{ title: 'title', description: 'blurb', ending: courseEnding(c?.days ?? 2) }} wasPublic={Boolean(c?.published_at)} />
      <Submit>{c ? 'Save course' : 'Save as draft'}</Submit>
    </ActionForm>
  );
}
