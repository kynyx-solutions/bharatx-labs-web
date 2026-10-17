'use client';

import { useState } from 'react';

export default function NewsletterForm() {
  const [done, setDone] = useState(false);
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = new FormData(e.currentTarget).get('email');
    await fetch('/api/enquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, type: 'newsletter' }) }).catch(() => null);
    setDone(true);
  }
  if (done) return <p role="status" style={{ color: 'var(--on-dark)' }}>You’re subscribed. Look out for the first tip this week.</p>;
  return (
    <form onSubmit={onSubmit} className="row" style={{ flex: '0 1 460px', alignItems: 'flex-end' }}>
      <label className="field" style={{ flex: '1 1 240px', color: 'var(--on-dark-2)' }}>Email<input required type="email" name="email" className="input input--dark" /></label>
      <button type="submit" className="btn btn--accent" style={{ borderRadius: 12 }}>Subscribe</button>
    </form>
  );
}
