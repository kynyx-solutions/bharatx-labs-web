'use client';

import { useState } from 'react';

type Row = { key: number; title: string; detail: string };

/** List of a title and a text in each row, such as sessions or questions. Sent with the form as JSON in the field `name`. */
export default function RowsEditor({ name, start, title, detail, add }: { name: string; start: { title: string; detail: string }[]; title: string; detail: string; add: string }) {
  const [rows, setRows] = useState<Row[]>(() => start.map((p, i) => ({ ...p, key: i })));
  const set = (i: number, change: Partial<Row>) => setRows(rows.map((r, j) => (j === i ? { ...r, ...change } : r)));
  const up = (i: number) => { const next = [...rows]; [next[i - 1], next[i]] = [next[i], next[i - 1]]; setRows(next); };
  return (
    <div className="full">
      <input type="hidden" name={name} value={JSON.stringify(rows.map((r) => ({ title: r.title, detail: r.detail })))} />
      {rows.map((r, i) => (
        <div key={r.key} className="adm-plan">
          <input className="input" aria-label={title} placeholder={title} value={r.title} onChange={(e) => set(i, { title: e.target.value })} />
          <textarea className="input" rows={2} aria-label={detail} placeholder={detail} value={r.detail} onChange={(e) => set(i, { detail: e.target.value })} />
          <div className="adm-actions">
            <button type="button" className="btn btn--plain btn--sm" disabled={i === 0} onClick={() => up(i)}>Move up</button>
            <button type="button" className="btn btn--danger btn--sm" onClick={() => setRows(rows.filter((x) => x !== r))}>Remove</button>
          </div>
        </div>
      ))}
      <button type="button" className="btn btn--plain btn--sm" style={{ marginTop: 12 }} onClick={() => setRows([...rows, { key: Date.now(), title: '', detail: '' }])}>{add}</button>
    </div>
  );
}
