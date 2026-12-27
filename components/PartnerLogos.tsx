import type { Photo } from '@/lib/content/fields';

/** Partner logos from the admin. They have different shapes, so each fits into the same box. */
export default function PartnerLogos({ items, big }: { items: { name: string; logo: Photo }[]; big?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <>{items.map((p, i) => { const logo = <img key={i} src={p.logo.src} alt={p.name} loading="lazy" className={`partner-logo${big ? ' partner-logo--big' : ''}`} />; return big ? <div key={i} className="card" style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{logo}</div> : logo; })}</>;
}
