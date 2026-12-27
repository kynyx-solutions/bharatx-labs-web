import BlogGrid from '@/components/BlogGrid';
import Marked from '@/components/Marked';
import NewsletterForm from '@/components/NewsletterForm';
import PageHero from '@/components/PageHero';
import { content } from '@/lib/server/content';
import { publicPosts, toCard } from '@/lib/server/posts';
import { pageMetadata } from '@/lib/server/seo';

export const generateMetadata = () => pageMetadata('/blog');

export default async function BlogPage() {
  const [list, c] = await Promise.all([publicPosts(), content('blog')]);
  const posts = list.map(toCard);
  return (
    <>
      <PageHero eyebrow={c.hero.eyebrow} title={c.hero.title} lead={c.hero.text} />
      <section style={{ padding: '56px 0 80px' }}><div className="container"><BlogGrid posts={posts} /></div></section>
      {c.newsletter.title && (
        <section className="section section--tint" style={{ paddingBlock: 72 }}>
          <div className="container split split--center" style={{ justifyContent: 'space-between' }}>
            <div style={{ maxWidth: 640 }}><h2 className="h2" style={{ fontSize: 'clamp(26px, 3vw, 38px)' }}>{c.newsletter.title}</h2>{c.newsletter.text && <p style={{ margin: '10px 0 0', color: 'var(--text-2)' }}><Marked>{c.newsletter.text}</Marked></p>}</div>
            <NewsletterForm />
          </div>
        </section>
      )}
    </>
  );
}
