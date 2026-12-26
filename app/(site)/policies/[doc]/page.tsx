import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { policies, type PolicyId } from '@/lib/data/policies';
import { pageMetadata } from '@/lib/server/seo';
import { site } from '@/lib/site';

type Props = { params: { doc: string } };

export function generateStaticParams() {
  return policies.map((p) => ({ doc: p.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = policies.find((x) => x.id === params.doc);
  return p ? pageMetadata(`/policies/${p.id}`) : {};
}

export default function PolicyPage({ params }: Props) {
  const doc = policies.find((p) => p.id === (params.doc as PolicyId));
  if (!doc) notFound();
  return (
    <>
      <section className="hero" style={{ padding: '56px 0 64px' }}>
        <div className="container" style={{ maxWidth: 1120 }}>
          <p className="eyebrow">Legal</p>
          <h1 className="h1" style={{ fontSize: 'clamp(36px, 4.6vw, 58px)' }}>Policies, in plain language</h1>
          <p className="lead" style={{ fontSize: 18 }}>How we handle your data, the terms of using our site and programs, and how refunds work.</p>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 48 }}>
        <div className="container split" style={{ maxWidth: 1120, gap: 40, alignItems: 'flex-start' }}>
          <nav aria-label="Policies" className="side stack" style={{ flexBasis: 240, gap: 8 }}>
            {policies.map((p) => (
              <Link key={p.id} href={`/policies/${p.id}`} aria-current={p.id === doc.id ? 'page' : undefined} className="tab" style={{ borderRadius: 12, textDecoration: 'none', ...(p.id === doc.id ? { background: 'var(--ink)', color: 'var(--on-dark)' } : { background: 'var(--white)', borderColor: 'var(--line)' }) }}>
                {p.label}
              </Link>
            ))}
            <p className="small" style={{ marginTop: 16 }}>Questions about these policies? Write to {site.contact.email}.</p>
          </nav>
          <article className="grow card" style={{ borderRadius: 22, padding: 'clamp(24px, 3.5vw, 48px)' }}>
            <h2 className="h2" style={{ fontSize: 'clamp(28px, 3vw, 38px)' }}>{doc.title}</h2>
            <p className="small" style={{ margin: '8px 0 28px' }}>Last updated: [DD Month YYYY]</p>
            <p style={{ margin: '0 0 28px', fontSize: 17, color: 'var(--text)' }}>{doc.intro}</p>
            {doc.sections.map(([h, p]) => (
              <section key={h} style={{ padding: '20px 0', borderTop: '1px solid var(--line)' }}>
                <h3 style={{ margin: '0 0 8px', fontSize: 19 }}>{h}</h3>
                <p>{p}</p>
              </section>
            ))}
          </article>
        </div>
      </section>
    </>
  );
}
