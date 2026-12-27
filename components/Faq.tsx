'use client';

import { useState } from 'react';
import Marked from './Marked';

export default function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number>(0);
  return (
    <div className="faq">
      {items.map((f, i) => {
        const isOpen = open === i;
        return (
          <div className="faq__item" key={i}>
            <button type="button" className="faq__q" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? -1 : i)}>
              <span>{f.q}</span>
              <span aria-hidden="true" style={{ fontSize: 24, fontWeight: 400 }}>{isOpen ? '–' : '+'}</span>
            </button>
            {isOpen && <p className="faq__a" style={{ whiteSpace: 'pre-line' }}><Marked>{f.a}</Marked></p>}
          </div>
        );
      })}
    </div>
  );
}
