'use client';

import { useState } from 'react';
import FilterTabs from './FilterTabs';
import { stories, type StoryType } from '@/lib/data/content';

export default function StoriesGrid() {
  const [f, setF] = useState<StoryType | 'all'>('all');
  const items = stories.filter((s) => f === 'all' || s.t === f);
  return (
    <>
      <FilterTabs label="Story type" value={f} onChange={setF} options={[['all', 'All stories'], ['learner', 'Learners'], ['business', 'Businesses'], ['institution', 'Institutions']] as const} />
      <div className="grid grid-340">
        {items.map((s, i) => (
          <article key={i} className="card stack" style={{ gap: 16 }}>
            <div className="row" style={{ gap: 14 }}>
              <div className="placeholder" style={{ width: 56, height: 56, borderRadius: '50%', padding: 0 }} aria-hidden="true" />
              <div><div style={{ fontWeight: 600 }}>{s.name}</div><div className="small">{s.who}</div></div>
            </div>
            <div className="grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
              <div className="card card--paper" style={{ padding: 12, border: 0 }}><div className="small">BEFORE</div><div style={{ fontSize: 15 }}>{s.before}</div></div>
              <div className="card card--tint" style={{ padding: 12 }}><div style={{ fontSize: 12, color: 'var(--orange-text)' }}>AFTER</div><div style={{ fontSize: 15 }}>{s.after}</div></div>
            </div>
            <blockquote style={{ margin: 0, color: 'var(--text)' }}>“{s.quote}”</blockquote>
            <span className="mono small">{s.program}</span>
          </article>
        ))}
      </div>
    </>
  );
}
