'use client';

import Link from 'next/link';
import { useState } from 'react';
import FilterTabs from './FilterTabs';
import { blogCats, type BlogCat } from '@/lib/data/content';
import { formatDate } from '@/lib/format';
import type { PostCard } from '@/lib/server/posts';

const label = (id: BlogCat) => blogCats.find((b) => b.id === id)?.label;

export function Card({ post: p, lead = false }: { post: PostCard; lead?: boolean }) {
  return (
    <Link href={`/blog/${p.slug}`} className={`card post-card${lead ? ' post-card--lead' : ''}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {p.cover ? <img src={p.cover} alt="" loading="lazy" /> : <span className="post-card__pic" aria-hidden="true">{label(p.category)}</span>}
      <span className="post-card__text">
        <span className="small">{label(p.category)} · {formatDate(p.date)} · {p.minutes} min read</span>
        <span className="h3" style={{ fontSize: lead ? 'clamp(26px, 2.8vw, 36px)' : 21 }}>{p.title}</span>
        <span className="muted" style={{ flexGrow: lead ? 0 : 1 }}>{p.excerpt}</span>
        <span style={{ fontWeight: 600, fontSize: 15, color: 'var(--ink)', textDecoration: 'underline' }}>Read article</span>
      </span>
    </Link>
  );
}

/** All articles, with categories and search. The newest one is shown large until the visitor filters. */
export default function BlogGrid({ posts }: { posts: PostCard[] }) {
  const [cat, setCat] = useState<BlogCat | 'all'>('all');
  const [q, setQ] = useState('');
  const used = blogCats.filter((b) => posts.some((p) => p.category === b.id));
  const words = q.trim().toLowerCase();
  const items = posts.filter((p) => (cat === 'all' || p.category === cat) && (!words || `${p.title} ${p.excerpt}`.toLowerCase().includes(words)));
  const all = cat === 'all' && !words;
  if (posts.length === 0) return <p className="card" style={{ borderStyle: 'dashed' }}>Our first articles are on the way. Join the newsletter below and we’ll send them to you.</p>;
  return (
    <>
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
        <FilterTabs label="Category" value={cat} onChange={setCat} options={[['all', 'All'] as const, ...used.map((b) => [b.id, b.label] as const)]} />
        <input type="search" className="input" aria-label="Search articles" placeholder="Search articles" value={q} onChange={(e) => setQ(e.target.value)} style={{ flex: '0 1 300px' }} />
      </div>
      {all && <Card post={items[0]} lead />}
      <div className="grid grid-300">{(all ? items.slice(1) : items).map((p) => <Card key={p.slug} post={p} />)}</div>
      {items.length === 0 && <p className="card" role="status" style={{ borderStyle: 'dashed' }}>No articles match this. Try another word or category.</p>}
    </>
  );
}
