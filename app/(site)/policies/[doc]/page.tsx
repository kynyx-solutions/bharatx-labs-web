import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Marked, { Paragraphs } from '@/components/Marked';
import { pages, policyPages } from '@/lib/content/pages';
import { formatDate } from '@/lib/format';
import { content, writeTo } from '@/lib/server/content';
import { pageMetadata } from '@/lib/server/seo';

type Props = { params: { doc: string } };

export function generateStaticParams() {
  return policyPages.map((doc) => ({ doc }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const id = policyPages.find((x) => x === params.doc);
  return id ? pageMetadata(`/policies/${id}`) : {};
}

const labels = { privacy: 'Privacy Policy', terms: 'Terms of Use', refund: 'Refund & Cancellation' };

export default async function PolicyPage({ params }: Props) {
  const id = policyPages.find((x) => x === params.doc);
  if (!id) notFound();
  const [{ doc }, write] = await Promise.all([content(id), writeTo('email')]);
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
            {policyPages.map((p) => (
              <Link key={p} href={`/policies/${p}`} aria-current={p === id ? 'page' : undefined} className="tab" style={{ borderRadius: 12, textDecoration: 'none', ...(p === id ? { background: 'var(--ink)', color: 'var(--on-dark)' } : { background: 'var(--white)', borderColor: 'var(--line)' }) }}>
                {labels[p]}
              </Link>
            ))}
            <p className="small" style={{ marginTop: 16 }}>Questions about these policies? Write to <Marked>{write}</Marked>.</p>
          </nav>
          <article className="grow card" style={{ borderRadius: 22, padding: 'clamp(24px, 3.5vw, 48px)' }}>
            <h2 className="h2" style={{ fontSize: 'clamp(28px, 3vw, 38px)' }}>{pages[id].name}</h2>
            {doc.updated && <p className="small" style={{ margin: '8px 0 0' }}>Last updated: {formatDate(doc.updated)}</p>}
            <p style={{ margin: '28px 0', fontSize: 17, color: 'var(--text)' }}><Marked>{doc.intro}</Marked></p>
            {doc.parts.map((x, i) => (
              <section key={i} style={{ padding: '20px 0', borderTop: '1px solid var(--line)' }}>
                <h3 style={{ margin: '0 0 8px', fontSize: 19 }}>{x.title}</h3>
                <Paragraphs>{x.text}</Paragraphs>
              </section>
            ))}
          </article>
        </div>
      </section>
    </>
  );
}
