'use client';

import { useMemo, useState } from 'react';
import { categories, courses, levels, type CategoryId, type Level } from '@/lib/data/courses';
import CourseCard from './CourseCard';

/** Filterable course grid. `compact` hides the level filter and the "All" tab (used on the homepage). */
export default function Catalogue({ compact = false }: { compact?: boolean }) {
  const [cat, setCat] = useState<CategoryId | 'all'>(compact ? categories[0].id : 'all');
  const [level, setLevel] = useState<Level | 'all'>('all');

  const list = useMemo(
    () => courses.filter((c) => (cat === 'all' || c.cat === cat) && (level === 'all' || c.level === level)),
    [cat, level],
  );

  return (
    <div>
      <div className="stack" style={{ marginBottom: 14 }}>
        <div role="tablist" aria-label="Category" className="tabs">
          {[...(compact ? [] : [{ id: 'all' as const, label: `All ${courses.length} programs` }]), ...categories].map((c) => (
            <button key={c.id} type="button" role="tab" className="tab" aria-selected={cat === c.id} onClick={() => setCat(c.id)}>
              {c.label}
            </button>
          ))}
        </div>
        {!compact && (
          <div className="row" style={{ gap: 8 }}>
            <span className="small" style={{ marginRight: 6 }}>Level:</span>
            {(['all', ...levels] as const).map((l) => (
              <button key={l} type="button" className="tab tab--sm tab--soft" aria-pressed={level === l} onClick={() => setLevel(l)}>
                {l === 'all' ? 'All levels' : l}
              </button>
            ))}
          </div>
        )}
      </div>
      <p className="small" style={{ margin: '0 0 28px' }} aria-live="polite">Showing {list.length} of {courses.length} programs</p>
      <div className="grid grid-300">
        {list.map((c) => <CourseCard key={c.slug} course={c} paper={compact} />)}
      </div>
      {list.length === 0 && (
        <p className="card" style={{ marginTop: 24, borderStyle: 'dashed' }}>No programs match this combination. Try another level or category.</p>
      )}
    </div>
  );
}
