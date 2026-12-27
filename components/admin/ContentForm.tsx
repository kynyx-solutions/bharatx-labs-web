'use client';

import { useEffect, useId, useRef, useState, useTransition } from 'react';
import { savePage, uploadPhoto } from '@/app/admin/actions';
import { blank, isEmpty, missingIn, tokens, type Button, type Field, type Fields, type Photo, type Sections, type SectionValues, type Values } from '@/lib/content/fields';
import { shrink } from './PhotoInput';

type Item = Values<Fields>;
type Set<T = unknown> = (v: T) => void;
type CourseList = [key: string, title: string][];

/** The form of one page. Sections open one by one. Every change stays in this window until it is saved. */
export default function ContentForm({ id, sections, start, base: firstBase, draft: hadDraft, courses }: { id: string; sections: Sections; start: SectionValues<Sections>; base: string; draft: boolean; courses: CourseList }) {
  const [values, setValues] = useState(start);
  const [base, setBase] = useState(firstBase);
  const [draft, setDraft] = useState(hadDraft);
  const [dirty, setDirty] = useState(false);
  const [note, setNote] = useState<{ tone: 'ok' | 'bad'; text: string } | null>(null);
  const [busy, run] = useTransition();
  const leaving = useRef(false);

  useEffect(() => {
    if (!dirty) return;
    const ask = (e: BeforeUnloadEvent) => { if (!leaving.current) e.preventDefault(); };
    // Links inside the admin do not close the page, so the browser would not ask.
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.('a');
      if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey) return;
      if (!window.confirm('Leave this page? Changes you have not saved are lost.')) { e.preventDefault(); e.stopPropagation(); } else leaving.current = true;
    };
    window.addEventListener('beforeunload', ask);
    document.addEventListener('click', click, true);
    return () => { window.removeEventListener('beforeunload', ask); document.removeEventListener('click', click, true); };
  }, [dirty]);

  const change = (section: string, field: string, v: unknown) => {
    setValues((all) => ({ ...all, [section]: { ...all[section], [field]: v } }));
    setDirty(true);
    setNote(null);
  };
  const save = (then: 'save' | 'publish' | 'preview') => run(async () => {
    const sent = values;
    let result;
    try { result = await savePage(id, JSON.stringify(sent), base, then); } catch { result = { error: 'This could not be sent. Check your connection and try again.' }; }
    if (result.error) return setNote({ tone: 'bad', text: result.error });
    setBase(result.base!);
    setDraft(then !== 'publish');
    setDirty(false);
    setNote({ tone: 'ok', text: result.ok! });
    if (result.open) { leaving.current = true; window.location.assign(result.open); }
  });

  return (
    <form className="adm-content" onSubmit={(e) => { e.preventDefault(); save('save'); }}>
      <fieldset disabled={busy} className="adm-content__parts">
        <div className="hint">Empty a field to leave it off the website. Words such as {'{programs}'} or {'{seats}'} fill in by themselves. <Words /></div>
        {Object.entries(sections).map(([key, s], i) => (
          <details key={key} className="card adm-part-card" open={i === 0}>
            <summary>{s.title}{Object.entries(s.fields).some(([k, f]) => f.need && unfilled(f, values[key][k])) && <span className="badge" data-tone="look">Details missing</span>}</summary>
            {s.note && <p className="adm-note">{s.note}</p>}
            <div className="form-grid">
              {Object.entries(s.fields).map(([k, f]) => <Input key={k} f={f} v={values[key][k]} set={(v) => change(key, k, v)} courses={courses} />)}
            </div>
          </details>
        ))}
      </fieldset>
      <div className="adm-savebar">
        <div role={note?.tone === 'bad' ? 'alert' : 'status'} className="adm-savebar__note" data-tone={note?.tone}>{busy ? 'Saving…' : note?.text ?? (dirty ? 'You have changes that are not saved.' : draft ? 'This draft is not published yet.' : 'The website shows this text.')}</div>
        <div className="adm-actions">
          <button type="submit" className="btn btn--plain" disabled={busy}>Save draft</button>
          {id !== 'general' && <button type="button" className="btn btn--plain" disabled={busy} onClick={() => save('preview')}>Preview</button>}
          <button type="button" className="btn btn--ink" disabled={busy} onClick={() => save('publish')}>Publish</button>
        </div>
      </div>
    </form>
  );
}

const unfilled = (f: Field, v: unknown) => (f.kind === 'list' ? !(v as Item[]).some((item) => missingIn(f, item).length === 0) : isEmpty(f, v));

function Words() {
  return (
    <details style={{ display: 'inline-block', verticalAlign: 'top' }}>
      <summary>See all of them</summary>
      <ul className="adm-words">{Object.entries(tokens).map(([k, what]) => <li key={k}><code>{`{${k}}`}</code> {what}</li>)}</ul>
    </details>
  );
}

function Input({ f, v, set, courses }: { f: Field; v: unknown; set: Set; courses: CourseList }) {
  const hint = [f.hint, f.kind === 'lines' && !f.hint && 'One on each line', f.mark && 'For bold words: **words**. For a link: [words](/contact)'].filter(Boolean).join(' · ');
  const small = hint && <small>{hint}</small>;
  const label = <>{f.label}{f.need && unfilled(f, v) && <span className="badge" data-tone="look" style={{ marginLeft: 8 }}>Missing</span>}</>;
  const text = (e: { target: { value: string } }) => set(e.target.value);
  switch (f.kind) {
    case 'long': return <label className="field full"><span>{label}</span><textarea className="input" rows={Math.min(12, Math.max(3, Math.ceil(String(v).length / 90) + String(v).split('\n').length))} maxLength={f.max} value={v as string} onChange={text} />{small}</label>;
    case 'lines': return <Lines f={f} v={v as string[]} set={set} label={label} small={small} />;
    case 'number': return <label className="field"><span>{label}</span><input className="input" type="number" min={1} max={f.max} value={v as number | string} onChange={(e) => set(e.target.value === '' ? '' : Number(e.target.value))} />{small}</label>;
    case 'choice': return <label className="field"><span>{label}</span><select className="input" value={v as string} onChange={text}>{Object.entries(f.options!).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>{small}</label>;
    case 'button': {
      const b = v as Button;
      return (
        <fieldset className="adm-pair full"><legend>{label}</legend>
          <label className="field">Text<input className="input" maxLength={60} value={b.label} onChange={(e) => set({ ...b, label: e.target.value })} /></label>
          <label className="field">Leads to<input className="input" value={b.href} placeholder="/contact" onChange={(e) => set({ ...b, href: e.target.value })} /></label>
        </fieldset>
      );
    }
    case 'photo': return <PhotoField label={label} v={v as Photo} set={set} />;
    case 'courses': return <Courses f={f} v={v as string[]} set={set} courses={courses} />;
    case 'list': return <List f={f} v={v as Item[]} set={set} courses={courses} />;
    default: return <label className={`field${f.kind === 'text' || f.kind === 'link' ? ' full' : ''}`}><span>{label}</span><input className="input" type={({ date: 'date', email: 'email', phone: 'tel' } as Record<string, string>)[f.kind] ?? 'text'} maxLength={f.max} value={v as string} onChange={text} />{small}</label>;
  }
}

/** Keeps what is typed as it is, because an empty last line would otherwise vanish while typing. */
function Lines({ f, v, set, label, small }: { f: Field; v: string[]; set: Set; label: React.ReactNode; small: React.ReactNode }) {
  const [typed, setTyped] = useState(v.join('\n'));
  return <label className="field full"><span>{label}</span><textarea className="input" rows={Math.min(12, Math.max(3, typed.split('\n').length + 1))} value={typed} onChange={(e) => { setTyped(e.target.value); set(e.target.value.split('\n').filter((l) => l.trim()).slice(0, f.max! + 1)); }} />{small}</label>;
}

function Courses({ f, v, set, courses }: { f: Field; v: string[]; set: Set; courses: CourseList }) {
  const slots = Array.from({ length: f.max! }, (_, i) => v[i] ?? '');
  return (
    <fieldset className="adm-pair full"><legend>{f.label}</legend>
      {slots.map((key, i) => (
        <select key={i} className="input" aria-label={f.max! > 1 ? `Course ${i + 1}` : f.label} value={key} onChange={(e) => set(slots.map((s, j) => (j === i ? e.target.value : s)).filter(Boolean))}>
          <option value="">No course</option>
          {key && !courses.some(([k]) => k === key) && <option value={key}>A course that is not published</option>}
          {courses.map(([k, t]) => <option key={k} value={k}>{t}</option>)}
        </select>
      ))}
    </fieldset>
  );
}

function PhotoField({ label, v, set }: { label: React.ReactNode; v: Photo; set: Set }) {
  const [state, setState] = useState('');
  const latest = useRef(v);
  latest.current = v;
  async function choose(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    setState('Uploading…');
    try {
      const form = new FormData();
      form.set('photo', await shrink(file).catch(() => { throw new Error('This photo could not be opened. Use a JPG or PNG file.'); }));
      const result = await uploadPhoto(form);
      if (!result.url) throw new Error(result.error ?? 'The photo could not be uploaded. Try again.');
      set({ alt: latest.current.src ? '' : latest.current.alt, src: result.url });
      setState('');
    } catch (err) {
      setState(err instanceof Error && err.message ? err.message : 'The photo could not be uploaded. Try again.');
    }
    input.value = '';
  }
  return (
    <fieldset className="adm-pair adm-pair--photo full"><legend>{label}</legend>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {v.src ? <img src={v.src} alt="Chosen photo" /> : <span className="adm-pair__none">No photo</span>}
      <div className="stack" style={{ gap: 10 }}>
        <label className="field">{v.src ? 'Replace it' : 'Add a photo'}<input className="input" type="file" accept="image/jpeg,image/png" onChange={choose} /></label>
        {state && <p className={state === 'Uploading…' ? 'hint' : 'error'} role="status" style={{ margin: 0 }}>{state}</p>}
        {v.src && <label className="field">What the photo shows<input className="input" maxLength={200} value={v.alt} onChange={(e) => set({ ...v, alt: e.target.value })} /><small>For people who cannot see it, and for Google</small></label>}
        {v.src && <button type="button" className="btn btn--plain btn--sm" onClick={() => set({ src: '', alt: '' })}>Remove the photo</button>}
      </div>
    </fieldset>
  );
}

function List({ f, v, set, courses }: { f: Field; v: Item[]; set: Set; courses: CourseList }) {
  const uid = useId();
  const next = useRef(v.length);
  const [ids, setIds] = useState(() => v.map((_, i) => i));
  const [open, setOpen] = useState<number | null>(null);
  const root = useRef<HTMLFieldSetElement>(null);
  const move = (i: number, by: number) => {
    const swap = <T,>(a: T[]) => { const b = [...a]; [b[i], b[i + by]] = [b[i + by], b[i]]; return b; };
    set(swap(v)); setIds(swap(ids));
  };
  const add = () => {
    const key = next.current++;
    set([...v, blank(f.fields!)]); setIds([...ids, key]); setOpen(key);
    setTimeout(() => root.current?.querySelector<HTMLElement>(`[id="${uid}${key}"] .input`)?.focus());
  };
  const item = f.item![0].toUpperCase() + f.item!.slice(1);
  return (
    <fieldset ref={root} className="adm-items full">
      <legend>{f.label}{f.need && unfilled(f, v) && <span className="badge" data-tone="look" style={{ marginLeft: 8 }}>Missing</span>}</legend>
      {f.hint && <p className="hint">{f.hint}</p>}
      {v.length === 0 && <p className="hint">Nothing here yet, so this part is not on the website.</p>}
      {v.map((values, i) => {
        const missing = f.fixed ? [] : missingIn(f, values);
        const name = Object.entries(f.fields!).find(([k, x]) => (x.kind === 'text' || x.kind === 'long') && values[k])?.[0];
        const photo = Object.entries(f.fields!).find(([k, x]) => x.kind === 'photo' && (values[k] as Photo).src)?.[0];
        const title = name ? String(values[name]) : `${item} ${i + 1}`;
        const shown = open === ids[i];
        return (
          <div key={ids[i]} id={`${uid}${ids[i]}`} className="adm-item" data-open={shown}>
            <div className="adm-item__head">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {photo && <img src={(values[photo] as Photo).src} alt="" />}
              <button type="button" className="adm-item__name" aria-expanded={shown} onClick={() => setOpen(shown ? null : ids[i])}>{title}{missing.length > 0 && <small>Not on the website yet. Add: {missing.join(', ').toLowerCase()}</small>}</button>
              {!f.fixed && (
                <div className="adm-actions">
                  <button type="button" className="btn btn--plain btn--sm" aria-label={`Move ${title} up`} disabled={i === 0} onClick={() => move(i, -1)}>Up</button>
                  <button type="button" className="btn btn--plain btn--sm" aria-label={`Move ${title} down`} disabled={i === v.length - 1} onClick={() => move(i, 1)}>Down</button>
                  <button type="button" className="btn btn--danger btn--sm" aria-label={`Remove ${title}`} onClick={() => { set(v.filter((_, j) => j !== i)); setIds(ids.filter((_, j) => j !== i)); }}>Remove</button>
                </div>
              )}
            </div>
            {shown && <div className="form-grid">{Object.entries(f.fields!).map(([k, x]) => <Input key={k} f={x} v={values[k]} set={(n) => set(v.map((o, j) => (j === i ? { ...o, [k]: n } : o)))} courses={courses} />)}</div>}
          </div>
        );
      })}
      {!f.fixed && v.length < f.max! && <button type="button" className="btn btn--plain btn--sm" onClick={add}>Add {/^[aeiou]/.test(f.item!) ? 'an' : 'a'} {f.item}</button>}
    </fieldset>
  );
}
