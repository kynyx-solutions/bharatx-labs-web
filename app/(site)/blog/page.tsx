import BlogGrid from '@/components/BlogGrid';
import NewsletterForm from '@/components/NewsletterForm';
import PageHero from '@/components/PageHero';
import { publicPosts, toCard } from '@/lib/server/posts';
import { pageMetadata } from '@/lib/server/seo';

export const generateMetadata = () => pageMetadata('/blog');

export default async function BlogPage() {
  const posts = (await publicPosts()).map(toCard);
  return (
    <>
      <PageHero eyebrow="Blog" title="Practical AI, explained simply." lead="Guides for learners, professionals and MSME owners, written by our trainers." />
      <section style={{ padding: '56px 0 80px' }}><div className="container"><BlogGrid posts={posts} /></div></section>
      <section className="section section--tint" style={{ paddingBlock: 72 }}>
        <div className="container split split--center" style={{ justifyContent: 'space-between' }}>
          <div style={{ maxWidth: 640 }}><h2 className="h2" style={{ fontSize: 'clamp(26px, 3vw, 38px)' }}>One useful AI tip, every week.</h2><p style={{ margin: '10px 0 0', color: 'var(--text-2)' }}>Join the BharatX Labs newsletter. No spam, unsubscribe anytime.</p></div>
          <NewsletterForm />
        </div>
      </section>
    </>
  );
}
