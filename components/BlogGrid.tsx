'use client';

import { useState } from 'react';
import FilterTabs from './FilterTabs';
import { blogCats, posts, type BlogCat } from '@/lib/data/content';

export default function BlogGrid() {
  const [c, setC] = useState<BlogCat | 'all'>('all');
  const items = posts.filter((p) => c === 'all' || p.c === c);
  const tag = (id: BlogCat) => blogCats.find((b) => b.id === id)?.tag;
  return (
    <>
      <FilterTabs label="Category" value={c} onChange={setC} options={[['all', 'All'] as const, ...blogCats.map((b) => [b.id, b.label] as const)]} />
      <div className="grid grid-300">
        {items.map((p) => (
          <article key={p.title} className="card stack" style={{ gap: 10 }}>
            <span className="mono small">{tag(p.c)} · {p.read} min read</span>
            <h3 className="h3" style={{ fontSize: 21 }}>{p.title}</h3>
            <p style={{ flexGrow: 1 }}>{p.dek}</p>
            {/* TODO: link to /blog/[slug] once posts live in the CMS */}
            <span style={{ fontWeight: 600, fontSize: 15 }}>Read article</span>
          </article>
        ))}
      </div>
    </>
  );
}
