import type { Metadata } from 'next';
import PageHero from '@/components/PageHero';
import StoriesGrid from '@/components/StoriesGrid';
import CtaBand from '@/components/CtaBand';
import { Play } from '@/components/Icons';

export const metadata: Metadata = { title: 'Success Stories', description: 'Learners, businesses and institutions on what changed after working with BharatX Labs.' };

export default function StoriesPage() {
  return (
    <>
      <PageHero eyebrow="Success stories" title="Real people. Real projects. Real results." lead="Learners, businesses and institutions on what changed after working with BharatX Labs." />
      <section style={{ padding: '64px 0 24px' }}>
        <div className="container">
          <div className="card split split--center" style={{ borderRadius: 22, padding: 'clamp(22px, 3vw, 36px)', gap: 28 }}>
            <div className="grow card card--dark stack" style={{ aspectRatio: '16 / 9', alignItems: 'center', justifyContent: 'center', flexBasis: 440 }}><Play size={48} color="#f5f3ee" />[Featured video testimonial]</div>
            <div className="side stack">
              <span className="mono small">FEATURED STORY</span>
              <blockquote style={{ margin: 0, fontFamily: 'var(--f-display)', fontSize: 'clamp(22px, 2.4vw, 30px)', lineHeight: 1.25, fontWeight: 700 }}>“[Headline quote from the learner about what they achieved.]”</blockquote>
              <p className="muted" style={{ margin: 0 }}>[Name], [Role / city] · Professional Certificate Program, Batch [N]</p>
            </div>
          </div>
        </div>
      </section>
      <section style={{ padding: '40px 0 80px' }}><div className="container"><StoriesGrid /></div></section>
      <CtaBand title="Completed a program? Share your story." text="Tell us what you built and what changed. Featured learners get a spotlight on our website and social media." primary={{ href: '/contact', label: 'Share my story' }} secondary={{ href: '/batches', label: 'Start your own' }} />
    </>
  );
}
