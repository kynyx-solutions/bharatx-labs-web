'use client';

import { useState } from 'react';
import FilterTabs from './FilterTabs';
import Marked, { LinkButton } from './Marked';
import Photo from './Photo';
import type { Photo as Picture } from '@/lib/content/fields';
import { formatDate } from '@/lib/format';

type NewsType = 'News' | 'Events' | 'Media';
type Item = { title: string; type: NewsType; date: string; text: string; photo: Picture; link: string };
const names: Record<NewsType, string> = { News: 'News', Events: 'Events', Media: 'In the media' };

export default function NewsGrid({ items }: { items: Item[] }) {
  const [f, setF] = useState<NewsType | 'all'>('all');
  const kinds = (Object.keys(names) as NewsType[]).filter((t) => items.some((n) => n.type === t));
  return (
    <>
      {kinds.length > 1 && <FilterTabs label="Filter news" value={f} onChange={setF} options={[['all', 'All'], ...kinds.map((t) => [t, names[t]] as const)]} />}
      <div className="grid grid-300">
        {items.filter((n) => f === 'all' || n.type === f).map((n, i) => (
          <article key={i} className="card" style={{ padding: 0, overflow: 'hidden' }}>
            {n.photo.src && <div className="photo" style={{ aspectRatio: '16 / 9', borderRadius: 0 }}><Photo photo={n.photo} sizes="(max-width: 700px) 100vw, 400px" /></div>}
            <div className="stack" style={{ padding: 20, gap: 8, alignItems: 'flex-start' }}>
              <span className="mono small">{[names[n.type], n.date && formatDate(n.date)].filter(Boolean).join(' · ')}</span>
              <h3 style={{ margin: 0, fontSize: 19, lineHeight: 1.3 }}>{n.title}</h3>
              {n.text && <p style={{ whiteSpace: 'pre-line' }}><Marked>{n.text}</Marked></p>}
              <LinkButton to={{ label: n.link && 'Read more', href: n.link }} />
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
