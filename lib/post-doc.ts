/**
 * The text of a blog post, in the format of the editor (components/admin/RichText.tsx).
 * Only the parts listed here are kept. PostBody.tsx turns them into the page, so a post can never contain code.
 */
export type Mark = { type: 'bold' } | { type: 'italic' } | { type: 'link'; attrs: { href: string } };
export type DocNode = { type: string; text?: string; marks?: Mark[]; attrs?: { level?: number; src?: string; alt?: string }; content?: DocNode[] };

const BLOCKS = ['paragraph', 'bulletList', 'orderedList', 'listItem', 'blockquote', 'codeBlock'];
const MEDIA = /^\/media\/[0-9a-f-]{36}$/;
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\u0000/g, '').slice(0, max) : '');

/** Web, email and phone links, and addresses on this site. */
export function safeHref(v: unknown) {
  const href = str(v, 2000).trim();
  return /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(href) ? href : null;
}

function cleanMarks(raw: unknown): Mark[] {
  return (Array.isArray(raw) ? raw : []).flatMap((m): Mark[] => {
    if (m?.type === 'bold' || m?.type === 'italic') return [{ type: m.type }];
    const href = m?.type === 'link' ? safeHref(m.attrs?.href) : null;
    return href ? [{ type: 'link', attrs: { href } }] : [];
  });
}

function cleanNode(raw: unknown, depth: number): DocNode[] {
  const n = raw as { type?: unknown; text?: unknown; marks?: unknown; attrs?: Record<string, unknown>; content?: unknown } | null;
  if (!n || typeof n !== 'object' || depth > 12) return [];
  if (n.type === 'text') {
    const text = str(n.text, 20000);
    const marks = cleanMarks(n.marks);
    return text ? [{ type: 'text', text, ...(marks.length && { marks }) }] : [];
  }
  if (n.type === 'hardBreak' || n.type === 'horizontalRule') return [{ type: n.type }];
  if (n.type === 'image') return MEDIA.test(str(n.attrs?.src, 100)) ? [{ type: 'image', attrs: { src: str(n.attrs!.src, 100), alt: str(n.attrs!.alt, 300) } }] : [];
  const content = (Array.isArray(n.content) ? n.content : []).flatMap((c) => cleanNode(c, depth + 1));
  if (n.type === 'heading') return [{ type: 'heading', attrs: { level: n.attrs?.level === 3 ? 3 : 2 }, content }];
  if (typeof n.type === 'string' && BLOCKS.includes(n.type)) return [{ type: n.type, content }];
  return content; // an unknown part loses its form but keeps its words
}

export const cleanDoc = (raw: unknown): DocNode => ({ type: 'doc', content: ((raw as DocNode | null)?.content ?? []).flatMap((c) => cleanNode(c, 0)) });

export const docText = (n: DocNode): string => (n.text ?? (n.content ?? []).map(docText).join(n.type === 'paragraph' || n.type === 'heading' ? '' : ' '));
export const docIsEmpty = (n: DocNode): boolean => n.type !== 'image' && !n.text?.trim() && (n.content ?? []).every(docIsEmpty);
export const readingMinutes = (n: DocNode) => Math.max(1, Math.round(docText(n).split(/\s+/).filter(Boolean).length / 200));
