'use client';

import { useState } from 'react';
import FilterTabs from './FilterTabs';
import { Face } from './Photo';
import type { Photo } from '@/lib/content/fields';

type StoryType = 'learner' | 'business' | 'institution';
type Story = { name: string; type: StoryType; who: string; quote: string; before: string; after: string; program: string; photo: Photo };
const names: Record<StoryType, string> = { learner: 'Learners', business: 'Businesses', institution: 'Institutions' };

export default function StoriesGrid({ items }: { items: Story[] }) {
  const [f, setF] = useState<StoryType | 'all'>('all');
  const kinds = (Object.keys(names) as StoryType[]).filter((t) => items.some((s) => s.type === t));
  return (
    <>
      {kinds.length > 1 && <FilterTabs label="Story type" value={f} onChange={setF} options={[['all', 'All stories'], ...kinds.map((t) => [t, names[t]] as const)]} />}
      <div className="grid grid-340">
        {items.filter((s) => f === 'all' || s.type === f).map((s, i) => (
          <article key={i} className="card stack" style={{ gap: 16 }}>
            <div className="row" style={{ gap: 14, flexWrap: 'nowrap' }}>
              <Face photo={s.photo} name={s.name} size={56} />
              <div><div style={{ fontWeight: 600 }}>{s.name}</div>{s.who && <div className="small">{s.who}</div>}</div>
            </div>
            {(s.before || s.after) && (
              <div className="grid" style={{ gridTemplateColumns: s.before && s.after ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1fr)', gap: 10 }}>
                {s.before && <div className="card card--paper" style={{ padding: 12, border: 0 }}><div className="small">BEFORE</div><div style={{ fontSize: 15 }}>{s.before}</div></div>}
                {s.after && <div className="card card--tint" style={{ padding: 12 }}><div style={{ fontSize: 12, color: 'var(--orange-text)' }}>AFTER</div><div style={{ fontSize: 15 }}>{s.after}</div></div>}
              </div>
            )}
            <blockquote style={{ margin: 0, color: 'var(--text)' }}>“{s.quote}”</blockquote>
            {s.program && <span className="mono small">{s.program}</span>}
          </article>
        ))}
      </div>
    </>
  );
}
