'use client';

import { useState } from 'react';
import FilterTabs from './FilterTabs';
import { newsItems, type NewsType } from '@/lib/data/content';

export default function NewsGrid() {
  const [f, setF] = useState<NewsType | 'all'>('all');
  const items = newsItems.filter((n) => f === 'all' || n.type === f);
  return (
    <>
      <FilterTabs label="Filter news" value={f} onChange={setF} options={[['all', 'All'], ['News', 'News'], ['Events', 'Events'], ['Media', 'In the media']] as const} />
      <div className="grid grid-300">
        {items.map((n) => (
          <article key={n.title} className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="placeholder" style={{ aspectRatio: '16 / 9' }}>{n.img}</div>
            <div className="stack" style={{ padding: 20, gap: 8 }}>
              <span className="mono small">{n.type} · [DD MMM YYYY]</span>
              <h3 style={{ margin: 0, fontSize: 19, lineHeight: 1.3 }}>{n.title}</h3>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
