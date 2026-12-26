'use client';

import { useState } from 'react';

type Item = { id: string; title: string; note: string };

/** Sends the course ids in their new order as JSON in the field `ids`. */
export default function CourseOrder({ items }: { items: Item[] }) {
  const [list, setList] = useState(items);
  const [dragged, setDragged] = useState<string | null>(null);
  const move = (id: string, to: number) => setList((now) => {
    const rest = now.filter((c) => c.id !== id);
    return [...rest.slice(0, to), now.find((c) => c.id === id)!, ...rest.slice(to)];
  });
  return (
    <div>
      <input type="hidden" name="ids" value={JSON.stringify(list.map((c) => c.id))} />
      <ol className="adm-order">
        {list.map((c, i) => (
          <li
            key={c.id} draggable data-dragging={dragged === c.id}
            onDragStart={(e) => { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', c.title); setDragged(c.id); }}
            onDragEnter={() => { if (dragged && dragged !== c.id) move(dragged, i); }}
            onDragOver={(e) => e.preventDefault()} onDrop={(e) => e.preventDefault()} onDragEnd={() => setDragged(null)}
          >
            <span>{c.title}<small>{c.note}</small></span>
            <div className="adm-actions" style={{ gap: 6 }}>
              <button type="button" className="btn btn--plain btn--sm" disabled={i === 0} aria-label={`Move ${c.title} to the top`} onClick={() => move(c.id, 0)}>Top</button>
              <button type="button" className="btn btn--plain btn--sm" disabled={i === 0} aria-label={`Move ${c.title} up`} onClick={() => move(c.id, i - 1)}>Up</button>
              <button type="button" className="btn btn--plain btn--sm" disabled={i === list.length - 1} aria-label={`Move ${c.title} down`} onClick={() => move(c.id, i + 1)}>Down</button>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
