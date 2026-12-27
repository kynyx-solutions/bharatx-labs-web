'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import type { DocNode } from '@/lib/post-doc';

/** The editor is large, so it loads only on the page that needs it. */
export const Editor = dynamic(() => import('./RichText'), { ssr: false, loading: () => <div className="adm-editor full"><div className="article adm-editor__text">Opening the editor…</div></div> }) as React.ComponentType<{ name: string; start: DocNode }>;

/** Asks before the page is closed with changes that are not saved. */
export function LeaveGuard() {
  const mark = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const form = mark.current?.closest('form');
    if (!form) return;
    let changed = false;
    const change = () => { changed = true; };
    const ask = (e: BeforeUnloadEvent) => { if (changed) e.preventDefault(); };
    form.addEventListener('input', change);
    window.addEventListener('beforeunload', ask);
    return () => { form.removeEventListener('input', change); window.removeEventListener('beforeunload', ask); };
  }, []);
  return <span ref={mark} hidden />;
}

export function PublishFields({ state, at }: { state: 'draft' | 'scheduled' | 'published'; at: string }) {
  const [when, setWhen] = useState(state === 'draft' ? 'draft' : state === 'scheduled' ? 'date' : 'now');
  return (
    <>
      <label className="field">Show on the website
        <select className="input" name="when" value={when} onChange={(e) => setWhen(e.target.value)}>
          <option value="draft">No, keep it as a draft</option>
          <option value="now">{state === 'published' ? 'Yes, it is visible' : 'Yes, with the next Publish'}</option>
          <option value="date">{state === 'published' ? 'Yes, with another date' : 'From a date and time, once published'}</option>
        </select>
      </label>
      {when === 'date' && <label className="field">Date and time (India)<input className="input" type="datetime-local" name="publish_at" defaultValue={at} required /></label>}
    </>
  );
}
