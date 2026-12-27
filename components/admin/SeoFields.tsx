'use client';

import { useEffect, useRef, useState } from 'react';
import { cut, DESCRIPTION_MAX, seoNotes, TITLE_MAX, withSite } from '@/lib/seo';
import { site } from '@/lib/site';

type Props = {
  /** First part of the address, such as "blog" */
  folder: string;
  /** Leave out for pages whose address is fixed */
  slug?: string;
  title?: string;
  description?: string;
  /** What Google gets while the fields are empty: fixed words, or names of other fields in the same form */
  fallback?: { title: string; description: string };
  from?: { title: string; description: string; ending?: string };
  wasPublic?: boolean;
};

const host = site.url.replace(/^https?:\/\//, '');

/** Sends `seo_title`, `seo_description` and `slug`, and shows how the page may look on Google. */
export default function SeoFields({ folder, slug, title: savedTitle = '', description: savedDescription = '', fallback, from, wasPublic }: Props) {
  const [title, setTitle] = useState(savedTitle);
  const [description, setDescription] = useState(savedDescription);
  const [address, setAddress] = useState(slug ?? '');
  const [auto, setAuto] = useState(fallback ?? { title: '', description: '' });
  const box = useRef<HTMLDivElement>(null);
  const [titleField, descriptionField, ending] = [from?.title, from?.description, from?.ending ?? ''];

  useEffect(() => {
    const form = box.current?.closest('form');
    if (!form || !titleField || !descriptionField) return;
    const read = () => {
      const value = (name: string) => (form.elements.namedItem(name) as HTMLInputElement | null)?.value.trim() ?? '';
      setAuto({ title: value(titleField), description: `${value(descriptionField)} ${ending}`.trim() });
    };
    read();
    form.addEventListener('input', read);
    return () => form.removeEventListener('input', read);
  }, [titleField, descriptionField, ending]);

  const shownTitle = withSite(title.trim() || auto.title || 'Title');
  const shownDescription = description.trim() || auto.description;
  const notes = seoNotes(shownTitle, shownDescription);
  return (
    <div ref={box} className="stack full" style={{ gap: 16 }}>
      {slug !== undefined && (
        <label className="field">Web address
          <span className="adm-address"><span>{host}/{folder}/</span><input className="input" name="slug" maxLength={120} value={address} placeholder="made from the title" onChange={(e) => setAddress(e.target.value)} /></span>
          <small>{wasPublic ? 'If you change it, the old address forwards to the new one.' : 'It follows the title until you show it on the website, unless you type your own.'}</small>
        </label>
      )}
      <label className="field">Title on Google<input className="input" name="seo_title" maxLength={200} value={title} placeholder={auto.title} onChange={(e) => setTitle(e.target.value)} /><small>Leave it empty to use the normal title. Up to about {TITLE_MAX} characters, now {shownTitle.length}.</small></label>
      <label className="field">Description on Google<textarea className="input" name="seo_description" rows={3} maxLength={400} value={description} placeholder={auto.description} onChange={(e) => setDescription(e.target.value)} /><small>Leave it empty to use the normal one. Up to about {DESCRIPTION_MAX} characters, now {shownDescription.length}.</small></label>
      <div className="adm-google" role="group" aria-label="Google preview">
        <small>How it may look on Google</small>
        <span>{[host, folder, address].filter(Boolean).join(' › ')}</span>
        <strong>{cut(shownTitle, TITLE_MAX)}</strong>
        <p>{cut(shownDescription, DESCRIPTION_MAX) || 'No description yet.'}</p>
      </div>
      {notes.length > 0 && <p className="hint">Check: {notes.join(', ')}.</p>}
    </div>
  );
}
