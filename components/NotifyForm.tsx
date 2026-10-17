'use client';

import { useState } from 'react';

export default function NotifyForm() {
  const [done, setDone] = useState(false);
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    await fetch('/api/enquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, type: 'notify-batch' }) }).catch(() => null);
    setDone(true);
  }
  if (done) return <p className="card" role="status">Done. We’ll WhatsApp you when a new batch opens.</p>;
  return (
    <form className="form-grid" onSubmit={onSubmit} style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
      <label className="field">WhatsApp number<input required name="phone" type="tel" className="input" /></label>
      <label className="field">Program<input required name="program" className="input" /></label>
      <button type="submit" className="btn btn--ink btn--block full">Notify me</button>
    </form>
  );
}
