'use client';

import { useState } from 'react';
import SpamTrap from './SpamTrap';
import { postForm } from '@/lib/post-form';

export default function NotifyForm({ program }: { program?: string }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('sending');
    const problem = await postForm('/api/enquiry', { ...Object.fromEntries(new FormData(e.currentTarget).entries()), type: 'notify' });
    setError(problem);
    setStatus(problem ? 'idle' : 'sent');
  }
  if (status === 'sent') return <p className="card" role="status">Done. We’ll WhatsApp you when a new batch opens.</p>;
  return (
    <form className="form-grid" onSubmit={onSubmit} style={{ position: 'relative', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
      <label className="field">WhatsApp number<input required name="phone" type="tel" autoComplete="tel" className="input" /></label>
      <label className="field">Program<input required name="program" className="input" defaultValue={program} /></label>
      <SpamTrap />
      {error && <p className="error full" role="alert">{error}</p>}
      <button type="submit" className="btn btn--ink btn--block full" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Notify me'}</button>
    </form>
  );
}
