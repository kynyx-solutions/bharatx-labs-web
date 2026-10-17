import type { Metadata } from 'next';
import BrandMark from '@/components/BrandMark';
import BlogGrid from '@/components/BlogGrid';
import NewsletterForm from '@/components/NewsletterForm';

export const metadata: Metadata = { title: 'Blog', description: 'Practical AI guides for learners, professionals and MSME owners, written by BharatX Labs trainers.' };

export default function BlogPage() {
  return (
    <>
      <section className="hero" style={{ paddingBottom: 72 }}>
        <div className="container split split--end">
          <div className="grow">
            <p className="eyebrow">Blog</p>
            <h1 className="h1" style={{ fontSize: 'clamp(38px, 5vw, 64px)' }}>Practical AI, explained simply.</h1>
            <p className="lead" style={{ fontSize: 18 }}>Guides for learners, professionals and MSME owners, written by our trainers.</p>
          </div>
          <label className="field side" style={{ color: 'var(--on-dark-2)', flexBasis: 320 }}>Search articles<input type="search" className="input input--dark" /></label>
        </div>
      </section>
      <section style={{ padding: '56px 0 24px' }}>
        <div className="container">
          <article className="card split" style={{ padding: 0, overflow: 'hidden', gap: 0, borderRadius: 22 }}>
            <div className="grow" style={{ minHeight: 300, background: 'var(--ink)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 32, flexBasis: 460 }}>
              <span style={{ background: "#fff", borderRadius: 20, padding: 24, display: "inline-flex" }}><BrandMark size={180} variant="full" /></span>
            </div>
            <div className="side stack" style={{ padding: 32, justifyContent: 'center', flexBasis: 420 }}>
              <span className="mono small">FEATURED · AI FOR MSMEs · 8 MIN READ</span>
              <h2 className="h2" style={{ fontSize: 'clamp(26px, 2.8vw, 36px)' }}>10 AI tools every MSME owner should start using this year</h2>
              <p className="muted" style={{ margin: 0 }}>Free and low-cost tools for marketing, customer replies, accounts and operations, with a simple way to get started on each.</p>
            </div>
          </article>
        </div>
      </section>
      <section style={{ padding: '32px 0 80px' }}><div className="container"><BlogGrid /></div></section>
      <section className="section section--dark" style={{ paddingBlock: 72 }}>
        <div className="container split split--center" style={{ justifyContent: 'space-between' }}>
          <div style={{ maxWidth: 640 }}><h2 className="h2" style={{ fontSize: 'clamp(26px, 3vw, 38px)' }}>One useful AI tip, every week.</h2><p style={{ margin: '10px 0 0', color: 'var(--on-dark-2)' }}>Join the BharatX Labs newsletter. No spam, unsubscribe anytime.</p></div>
          <NewsletterForm />
        </div>
      </section>
    </>
  );
}
