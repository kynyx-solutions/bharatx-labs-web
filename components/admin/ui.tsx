import Link from 'next/link';
import { batchStatuses, courseStatuses, enrollmentStatuses, leadStatuses } from '@/lib/labels';

const words: Record<string, string> = { ...leadStatuses, ...courseStatuses, ...batchStatuses, ...enrollmentStatuses, published: 'Visible', issued: 'Issued', scheduled: 'Scheduled' };
const tones: Record<string, string> = {
  scheduled: 'go', new: 'look', pending: 'look', full: 'look', interested: 'go', confirmed: 'go', enrolled: 'solid', completed: 'solid', open: 'solid', published: 'solid', issued: 'solid', spam: 'bad', cancelled: 'bad', not_passed: 'bad',
};
export const Badge = ({ status }: { status: string }) => <span className="badge" data-tone={tones[status]}>{words[status] ?? status}</span>;

/** Beside a status: this row has changes for the next Publish. */
export const Waiting = ({ on }: { on: boolean }) => (on ? <small className="adm-wait">Waiting for Publish</small> : null);

export function Head({ title, sub, back, children }: { title: string; sub?: React.ReactNode; back?: [string, string]; children?: React.ReactNode }) {
  return (
    <header className="adm-head">
      <div>
        {back && <Link href={back[0]} className="adm-back">Back to {back[1]}</Link>}
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      {children && <div className="adm-actions">{children}</div>}
    </header>
  );
}

export function Facts({ items }: { items: [string, React.ReactNode][] }) {
  return <dl className="adm-facts">{items.filter(([, v]) => v !== '' && v !== null && v !== undefined).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
}

export function Options({ from }: { from: Record<string, string> | readonly string[] }) {
  return <>{(Array.isArray(from) ? from.map((v) => [v, v]) : Object.entries(from)).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</>;
}

export function Pages({ page, total, size, href }: { page: number; total: number; size: number; href: (page: number) => string }) {
  const last = Math.max(1, Math.ceil(total / size));
  if (last === 1) return null;
  return (
    <nav className="adm-pages" aria-label="Pages">
      {page > 1 ? <Link className="btn btn--plain btn--sm" href={href(page - 1)}>Newer</Link> : <span />}
      <span className="small">Page {page} of {last}</span>
      {page < last ? <Link className="btn btn--plain btn--sm" href={href(page + 1)}>Older</Link> : <span />}
    </nav>
  );
}

/** wa.me and tel links. 10-digit numbers are Indian. */
const intl = (phone: string) => (phone.length === 10 ? `91${phone}` : phone);
export const whatsapp = (phone: string) => `https://wa.me/${intl(phone)}`;
export function Reach({ phone }: { phone: string }) {
  if (!phone) return null;
  return (
    <>
      <a className="btn btn--accent btn--sm" href={whatsapp(phone)} target="_blank" rel="noopener noreferrer">WhatsApp</a>
      <a className="btn btn--plain btn--sm" href={`tel:+${intl(phone)}`}>Call</a>
    </>
  );
}

export type Search = Record<string, string | string[] | undefined>;
export const param = (s: Search, k: string) => { const v = s[k]; return (Array.isArray(v) ? v[0] : v) ?? ''; };
export const pageOf = (s: Search) => Math.min(100000, Math.max(1, Math.floor(Number(param(s, 'page'))) || 1));
export const link = (path: string, values: Record<string, string | number | undefined>) => {
  const q = new URLSearchParams(Object.entries(values).filter(([, v]) => v).map(([k, v]) => [k, String(v)])).toString();
  return q ? `${path}?${q}` : path;
};
