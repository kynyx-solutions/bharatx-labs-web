import { saveBatch } from '@/app/admin/actions';
import { centres } from '@/lib/data/centres';
import { batchStatuses, batchTypes } from '@/lib/labels';
import type { BatchRow } from '@/lib/server/batches';
import { readContent } from '@/lib/server/content';
import { ActionForm, Submit } from './form';
import { Options } from './ui';

export default async function BatchForm({ batch: b, courses, course }: { batch?: BatchRow; courses: { id: string; title: string }[]; course?: string }) {
  const { classes } = await readContent('general');
  return (
    <ActionForm action={saveBatch.bind(null, b?.id ?? null)}>
      <label className="field full">Course<select className="input" name="course_id" required defaultValue={b?.course_id ?? course ?? ''}><option value="" disabled>Choose a course</option>{b && !courses.some((c) => c.id === b.course_id) && <option value={b.course_id}>{b.title}</option>}{courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></label>
      <label className="field">Batch type<select className="input" name="type" defaultValue={b?.type}><Options from={batchTypes} /></select></label>
      <label className="field">Start date<input className="input" type="date" name="start_date" defaultValue={b?.start_date ?? ''} /></label>
      <label className="field">End date<input className="input" type="date" name="end_date" defaultValue={b?.end_date ?? ''} /></label>
      <label className="field">Class time<input className="input" name="class_time" defaultValue={b?.class_time ?? classes.time} /></label>
      <label className="field">Centre<select className="input" name="centre_id" defaultValue={b?.centre_id}><Options from={Object.fromEntries(Object.values(centres).map((c) => [c.id, c.venueText]))} /></select></label>
      <label className="field">Fee (₹)<input className="input" name="fee" inputMode="decimal" defaultValue={b?.fee ?? ''} /><small>Leave empty to use the course’s fee</small></label>
      <label className="field">Seats<input className="input" name="seats" type="number" min={1} max={1000} defaultValue={b?.seats ?? classes.seats} required /></label>
      <label className="field">Status<select className="input" name="status" defaultValue={b?.status ?? 'draft'}><Options from={batchStatuses} /></select><small>Open puts it on the website with the next Publish</small></label>
      <Submit>{b ? 'Save batch' : 'Add batch'}</Submit>
    </ActionForm>
  );
}
