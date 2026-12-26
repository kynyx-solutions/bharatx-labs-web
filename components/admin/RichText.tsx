'use client';

import { useRef, useState } from 'react';
import Image from '@tiptap/extension-image';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { uploadPhoto } from '@/app/admin/actions';
import { safeHref, type DocNode } from '@/lib/post-doc';
import { shrink } from './PhotoInput';

/** Pasted photos from other websites are left out: they would not be ours to show, and could disappear. */
const Photo = Image.extend({ parseHTML: () => [{ tag: 'img[src^="/media/"]' }] });

/** Editor for an article. Sends it as JSON in the field `name`. The allowed parts are in lib/post-doc.ts. */
export default function RichText({ name, start }: { name: string; start: DocNode }) {
  const [json, setJson] = useState(() => JSON.stringify(start));
  const [link, setLink] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const field = useRef<HTMLInputElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] }, code: false, strike: false, underline: false, link: { openOnClick: false, defaultProtocol: 'https' } }),
      Photo,
    ],
    content: start,
    editorProps: { attributes: { class: 'article adm-editor__text', role: 'textbox', 'aria-multiline': 'true', 'aria-label': 'Article' } },
    onUpdate: ({ editor: e }) => {
      setJson(JSON.stringify(e.getJSON()));
      field.current?.dispatchEvent(new Event('input', { bubbles: true })); // tells the form that something changed
    },
  });
  if (!editor) return <div className="adm-editor full"><div className="article adm-editor__text">Opening the editor…</div></div>;

  const tool = (label: string, run: () => void, on = false, disabled = false) => (
    <button key={label} type="button" aria-pressed={on} disabled={disabled} onMouseDown={(e) => e.preventDefault()} onClick={run}>{label}</button>
  );
  const chain = () => editor.chain().focus();

  function applyLink() {
    const typed = (link ?? '').trim();
    const href = typed && (safeHref(typed) ?? (/^[^\s:/]+\.[^\s:]+$/.test(typed) ? `https://${typed}` : null));
    if (typed && !href) return setMessage('This is not a web address.');
    if (!href) chain().extendMarkRange('link').unsetLink().run();
    else if (editor!.state.selection.empty && !editor!.isActive('link')) chain().insertContent({ type: 'text', text: typed, marks: [{ type: 'link', attrs: { href } }] }).run();
    else chain().extendMarkRange('link').setLink({ href }).run();
    setLink(null);
    setMessage('');
  }

  async function addPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setMessage('Adding the photo…');
    try {
      const form = new FormData();
      form.set('photo', await shrink(file));
      const result = await uploadPhoto(form);
      if (!result.url) return setMessage(result.error ?? 'The photo could not be added.');
      chain().setImage({ src: result.url, alt: '' }).run();
      setMessage('');
    } catch {
      setMessage('This photo could not be added. Use a JPG or PNG file.');
    }
  }

  return (
    <div className="full">
      <input ref={field} type="hidden" name={name} value={json} />
      <div className="adm-editor">
        <div className="adm-editor__bar" role="toolbar" aria-label="Format">
          {tool('Heading', () => chain().toggleHeading({ level: 2 }).run(), editor.isActive('heading', { level: 2 }))}
          {tool('Small heading', () => chain().toggleHeading({ level: 3 }).run(), editor.isActive('heading', { level: 3 }))}
          {tool('Bold', () => chain().toggleBold().run(), editor.isActive('bold'))}
          {tool('Italic', () => chain().toggleItalic().run(), editor.isActive('italic'))}
          {tool('Link', () => { setMessage(''); setLink(link === null ? editor.getAttributes('link').href ?? '' : null); }, editor.isActive('link'))}
          {tool('List', () => chain().toggleBulletList().run(), editor.isActive('bulletList'))}
          {tool('Numbered list', () => chain().toggleOrderedList().run(), editor.isActive('orderedList'))}
          {tool('Quote', () => chain().toggleBlockquote().run(), editor.isActive('blockquote'))}
          {tool('Code', () => chain().toggleCodeBlock().run(), editor.isActive('codeBlock'))}
          {tool('Photo', () => picker.current?.click())}
          {tool('Undo', () => chain().undo().run(), false, !editor.can().undo())}
          {tool('Redo', () => chain().redo().run(), false, !editor.can().redo())}
          {link !== null && (
            <div className="adm-address" style={{ flexBasis: '100%' }}>
              <input className="input" aria-label="Link address" placeholder="https://… or /academy" autoFocus value={link} onChange={(e) => setLink(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyLink(); } if (e.key === 'Escape') setLink(null); }} />
              <button type="button" onClick={applyLink}>{link.trim() ? 'Add link' : 'Remove link'}</button>
            </div>
          )}
          {editor.isActive('image') && (
            <label className="adm-address" style={{ flexBasis: '100%' }}><span>What the photo shows</span><input className="input" value={editor.getAttributes('image').alt ?? ''} maxLength={300} onChange={(e) => editor.commands.updateAttributes('image', { alt: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault(); }} /></label>
          )}
        </div>
        <EditorContent editor={editor} />
      </div>
      <input ref={picker} type="file" accept="image/jpeg,image/png" hidden aria-label="Photo for the article" onChange={addPhoto} />
      {message && <p className="hint" role="status" style={{ marginTop: 8 }}>{message}</p>}
    </div>
  );
}
