import Link from 'next/link';
import type { CSSProperties } from 'react';
import type { Button } from '@/lib/content/fields';
import { safeHref } from '@/lib/post-doc';

const outside = (href: string) => /^https?:/i.test(href);
const newTab = { target: '_blank', rel: 'noopener' } as const;

/** Text from the admin, with **bold** and [links](/address). `hl`: bold words also get the highlight colour. */
export default function Marked({ children, hl }: { children: string; hl?: boolean }) {
  return (
    <>
      {children.split(/(\*\*.+?\*\*|\[[^\]]+\]\([^)\s]+\))/g).map((part, i) => {
        if (i % 2 === 0) return part;
        if (part.startsWith('**')) return hl ? <strong key={i} className="hl">{part.slice(2, -2)}</strong> : <strong key={i}>{part.slice(2, -2)}</strong>;
        const [, label, to] = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part)!;
        const href = safeHref(to);
        if (!href) return label;
        return href.startsWith('/') ? <Link key={i} href={href}>{label}</Link> : <a key={i} href={href} {...(outside(href) && newTab)}>{label}</a>;
      })}
    </>
  );
}

/** An empty line starts a new paragraph. */
export function Paragraphs({ children, style }: { children: string; style?: CSSProperties }) {
  return <>{children.split(/\n\s*\n/).filter(Boolean).map((p, i) => <p key={i} style={{ whiteSpace: 'pre-line', ...style }}><Marked>{p}</Marked></p>)}</>;
}

/** A button from the admin. Without a text it is not shown. */
export function LinkButton({ to, tone = 'outline' }: { to: Button; tone?: 'accent' | 'outline' | 'ink' }) {
  const href = safeHref(to.href);
  if (!to.label || !href) return null;
  const className = `btn btn--${tone}`;
  return href.startsWith('/') ? <Link href={href} className={className}>{to.label}</Link> : <a href={href} className={className} {...(outside(href) && newTab)}>{to.label}</a>;
}
