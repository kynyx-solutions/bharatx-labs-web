import type { Metadata } from 'next';
import Link from 'next/link';
import PageHero from '@/components/PageHero';
import NewsGrid from '@/components/NewsGrid';
import { Play } from '@/components/Icons';
import { galleryPhotos } from '@/lib/data/content';
import { site } from '@/lib/site';

export const metadata: Metadata = { title: 'News & Gallery', description: 'News, events, photos and videos from BharatX Labs and the Academy at NSIC TSC, Okhla.' };

export default function NewsPage() {
  return (
    <>
      <PageHero eyebrow="News & gallery" title="Inside the classrooms, events and milestones." />
      <section style={{ padding: '64px 0 32px' }}>
        <div className="container">
          <article className="card split" style={{ padding: 0, overflow: 'hidden', gap: 32, borderRadius: 22 }}>
            <div className="placeholder grow" style={{ minHeight: 320, flexBasis: 480 }}>[Photo: MoU / partnership announcement with NSIC]</div>
            <div className="side stack" style={{ padding: 32, justifyContent: 'center', flexBasis: 420 }}>
              <span className="mono small">FEATURED · [DD MMM YYYY]</span>
              <h2 className="h2" style={{ fontSize: 'clamp(26px, 2.8vw, 36px)' }}>BharatX Labs becomes {site.partnerLine}</h2>
              <p className="muted" style={{ margin: 0 }}>[Two-line summary: what the partnership covers, who it reaches and when programs start.]</p>
            </div>
          </article>
        </div>
      </section>
      <section style={{ padding: '32px 0 72px' }}><div className="container"><NewsGrid /></div></section>
      <section className="section section--white" style={{ paddingBlock: 80 }}>
        <div className="container">
          <h2 className="h2" style={{ marginBottom: 24 }}>Photo gallery</h2>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
            {galleryPhotos.map((p) => (
              <figure key={p} className="placeholder" style={{ margin: 0, aspectRatio: '4 / 3', borderRadius: 14, alignItems: 'flex-end', justifyContent: 'flex-start' }}>
                <figcaption style={{ fontSize: 13, background: '#fff', borderRadius: 8, padding: '4px 10px' }}>{p}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
      <section className="section" style={{ paddingBlock: 80 }}>
        <div className="container">
          <h2 className="h2" style={{ marginBottom: 24 }}>Videos</h2>
          <div className="grid grid-340">
            {['[YouTube: Batch 1 highlights at NSIC TSC]', '[YouTube: Learner testimonials]'].map((v) => (
              <div key={v} className="card card--dark stack" style={{ aspectRatio: '16 / 9', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}><Play color="#f5f3ee" />{v}</div>
            ))}
          </div>
        </div>
      </section>
      <section className="section section--dark" style={{ paddingBlock: 72 }}>
        <div className="container split split--center" style={{ justifyContent: 'space-between' }}>
          <div><h2 className="h2" style={{ fontSize: 'clamp(26px, 3vw, 38px)' }}>Media enquiries</h2><p style={{ margin: '8px 0 0', color: 'var(--on-dark-2)' }}>Press kit, logos and interviews: {site.contact.mediaEmail}</p></div>
          <Link href="/contact" className="btn btn--accent">Contact our team</Link>
        </div>
      </section>
    </>
  );
}
