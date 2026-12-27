import type { Content } from '@/lib/server/content';

export const telHref = (phone: string) => { const d = phone.replace(/\D/g, ''); return `tel:+${d.length === 10 ? `91${d}` : d.length === 11 && d.startsWith('0') ? `91${d.slice(1)}` : d}`; };

/** Phone, email and address, as far as they are known. */
export default function ContactLines({ contact: c }: { contact: Content<'general'>['contact'] }) {
  if (!c.phone && !c.email && !c.office) return null;
  return (
    <div className="stack" style={{ marginTop: 32, gap: 10 }}>
      {c.email && <a href={`mailto:${c.email}`}>{c.email}</a>}
      {c.phone && <a href={telHref(c.phone)}>{c.phone}</a>}
      {c.office && <span style={{ whiteSpace: 'pre-line' }}>{c.office}</span>}
    </div>
  );
}
