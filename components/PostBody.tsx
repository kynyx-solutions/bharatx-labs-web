import { Fragment } from 'react';
import type { DocNode } from '@/lib/post-doc';

function show(n: DocNode, key: number): React.ReactNode {
  const inside = n.content?.map(show);
  switch (n.type) {
    case 'text':
      return <Fragment key={key}>{(n.marks ?? []).reduce<React.ReactNode>((t, m) => (m.type === 'bold' ? <strong>{t}</strong> : m.type === 'italic' ? <em>{t}</em> : <a href={m.attrs.href} rel={/^https?:/i.test(m.attrs.href) ? 'noopener' : undefined}>{t}</a>), n.text)}</Fragment>;
    case 'hardBreak': return <br key={key} />;
    case 'horizontalRule': return <hr key={key} />;
    // eslint-disable-next-line @next/next/no-img-element
    case 'image': return <img key={key} src={n.attrs!.src} alt={n.attrs!.alt ?? ''} loading="lazy" />;
    case 'heading': return n.attrs?.level === 3 ? <h3 key={key}>{inside}</h3> : <h2 key={key}>{inside}</h2>;
    case 'bulletList': return <ul key={key}>{inside}</ul>;
    case 'orderedList': return <ol key={key}>{inside}</ol>;
    case 'listItem': return <li key={key}>{inside}</li>;
    case 'blockquote': return <blockquote key={key}>{inside}</blockquote>;
    case 'codeBlock': return <pre key={key} tabIndex={0}><code>{inside}</code></pre>;
    case 'paragraph': return n.content?.length ? <p key={key}>{inside}</p> : null;
    default: return null;
  }
}

/** The text of a blog post. */
export default function PostBody({ doc }: { doc: DocNode }) {
  return <div className="article">{doc.content?.map(show)}</div>;
}
