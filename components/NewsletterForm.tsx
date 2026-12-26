'use client';

import { useState } from 'react';
import { postForm } from '@/lib/post-form';
import SpamTrap from './SpamTrap';

export default function NewsletterForm() {
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const problem = await postForm('/api/enquiry', { ...Object.fromEntries(new FormData(e.currentTarget).entries()), type: 'newsletter' });
    setError(problem);
    setDone(!problem);
  }
  if (done) return <p role="status" style={{ color: 'var(--ink)' }}>You’re subscribed. Look out for the first tip this week.</p>;
  return (
    <form onSubmit={onSubmit} className="row" style={{ position: 'relative', flex: '0 1 460px', alignItems: 'flex-end' }}>
      <label className="field" style={{ flex: '1 1 240px', color: 'var(--text-2)' }}>Email<input required type="email" name="email" className="input" /></label>
      <button type="submit" className="btn btn--accent" style={{ borderRadius: 12 }}>Subscribe</button>
      <SpamTrap />
      {error && <p className="error" role="alert" style={{ flexBasis: '100%', margin: 0 }}>{error}</p>}
    </form>
  );
}
