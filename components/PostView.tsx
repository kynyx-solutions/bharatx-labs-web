import Link from 'next/link';
import { Card } from './BlogGrid';
import CtaBand from './CtaBand';
import JsonLd, { trailJsonLd } from './JsonLd';
import PostBody from './PostBody';
import { blogCats } from '@/lib/data/content';
import { formatDate } from '@/lib/format';
import { toCard, type PostCard, type PostRow } from '@/lib/server/posts';
import { site } from '@/lib/site';

/** “Name, CC BY 2.0, cropped”: the name links to the photo's page and the licence to its terms, as these licences ask. */
function Credit({ text, source }: { text: string; source: string }) {
  const [, before, licence, kind, version, after] = /^(.*?)(CC (BY(?:-SA)?) (\d\.\d)|CC0)(.*)$/.exec(text) ?? [null, text];
  const terms = kind ? `https://creativecommons.org/licenses/${kind.toLowerCase()}/${version}/` : 'https://creativecommons.org/publicdomain/zero/1.0/';
  const name = before.replace(/,\s*$/, '');
  const link = (href: string, label: string) => <a href={href} target="_blank" rel="noopener nofollow" style={{ color: 'inherit' }}>{label}</a>;
  return <figcaption className="small" style={{ marginTop: 10, color: 'var(--text-2)' }}>Photo: {source ? link(source, name) : name}{licence && <>, {link(terms, licence)}{after}</>}</figcaption>;
}

/** The public page of one article. The admin's preview uses it too. */
export default function PostView({ post, more }: { post: PostRow; more: PostCard[] }) {
  const card = toCard(post);
  const path = `/blog/${post.slug}`;
  const org = { '@type': 'Organization', name: site.name, url: site.url };
  return (
    <>
      <JsonLd data={{
        '@context': 'https://schema.org', '@type': 'BlogPosting', headline: post.title, description: post.excerpt, url: `${site.url}${path}`, mainEntityOfPage: `${site.url}${path}`,
        datePublished: post.publish_at?.toISOString(), dateModified: post.updated_at.toISOString(), author: post.author ? { '@type': 'Person', name: post.author } : org,
        publisher: { ...org, logo: { '@type': 'ImageObject', url: `${site.url}${site.logo ?? '/icon.png'}` } }, ...(card.cover && { image: `${site.url}${card.cover}` }),
      }} />
      <JsonLd data={trailJsonLd([['Blog', '/blog'], [post.title, path]])} />
      <article>
        <header className="hero" style={{ paddingBlock: '48px 56px' }}>
          <div className="container" style={{ maxWidth: 880 }}>
            <p className="small" style={{ margin: '0 0 24px' }}><Link href="/blog" style={{ color: 'var(--text-2)' }}>Blog</Link> / {blogCats.find((c) => c.id === post.category)?.label}</p>
            <h1 className="h1" style={{ fontSize: 'clamp(34px, 5vw, 58px)' }}>{post.title}</h1>
            {post.excerpt && <p className="lead">{post.excerpt}</p>}
            <p className="small" style={{ margin: '24px 0 0', color: 'var(--text-2)' }}>{[post.author && `By ${post.author}`, formatDate(card.date), `${card.minutes} min read`].filter(Boolean).join(' · ')}</p>
          </div>
        </header>
        <div className="container" style={{ maxWidth: 880, paddingBlock: '48px 80px' }}>
          {card.cover && (
            <figure style={{ margin: '0 0 40px' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={card.cover} alt={post.cover_alt} style={{ display: 'block', width: '100%', borderRadius: 20 }} />
              {post.cover_credit && <Credit text={post.cover_credit} source={post.cover_source} />}
            </figure>
          )}
          <PostBody doc={post.body} />
        </div>
      </article>
      {more.length > 0 && (
        <section className="section section--white" style={{ paddingBlock: 72 }}>
          <div className="container"><h2 className="h2" style={{ fontSize: 34, marginBottom: 24 }}>More to read</h2><div className="grid grid-300">{more.map((p) => <Card key={p.slug} post={p} />)}</div></div>
        </section>
      )}
      <CtaBand band={{ title: 'Learn it in a classroom.', text: 'Certification courses in AI and digital skills with NSIC Technical Services Centre, Okhla, New Delhi.', first: { href: '/academy', label: 'See our courses' }, second: { href: '/batches', label: 'Upcoming batches' } }} />
    </>
  );
}
