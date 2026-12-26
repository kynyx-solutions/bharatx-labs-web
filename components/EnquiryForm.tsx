'use client';

import { useState } from 'react';
import { postForm } from '@/lib/post-form';
import SpamTrap from './SpamTrap';

const TYPES = [
  { id: 'learn', label: 'Join a course', org: 'College / company (optional)', ph: 'Which program are you interested in? Regular or weekend batch?' },
  { id: 'campus', label: 'Campus partnership', org: 'Institution name', ph: 'Number of students, departments and preferred timeline.' },
  { id: 'team', label: 'Train my team', org: 'Company name', ph: 'Team size, roles and what you want them to learn.' },
  { id: 'solution', label: 'AI solution', org: 'Company name', ph: 'Describe the process or problem you want AI to help with.' },
] as const;

export default function EnquiryForm() {
  const [type, setType] = useState<(typeof TYPES)[number]['id']>('learn');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');
  const cur = TYPES.find((t) => t.id === type)!;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('sending');
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    const problem = await postForm('/api/enquiry', { ...data, type });
    setError(problem);
    setStatus(problem ? 'idle' : 'sent');
  }

  if (status === 'sent') {
    return (
      <div className="card" style={{ padding: 32 }}>
        <h3 className="h3" style={{ fontSize: 28 }}>Thank you. We’ve got your enquiry.</h3>
        <p style={{ marginTop: 10 }}>Our team will call or WhatsApp you within one working day.</p>
        <button type="button" className="btn btn--outline" style={{ marginTop: 16 }} onClick={() => setStatus('idle')}>Send another</button>
      </div>
    );
  }

  return (
    <div className="card" style={{ padding: 'clamp(22px, 3vw, 36px)', borderRadius: 20 }}>
      <div role="radiogroup" aria-label="Enquiry type" className="tabs" style={{ marginBottom: 24 }}>
        {TYPES.map((t) => (
          <button key={t.id} type="button" role="radio" aria-checked={type === t.id} className="tab" onClick={() => setType(t.id)}>
            {t.label}
          </button>
        ))}
      </div>
      <form className="form-grid" style={{ position: 'relative' }} onSubmit={onSubmit}>
        <label className="field">Full name<input required name="name" autoComplete="name" className="input" /></label>
        <label className="field">Phone / WhatsApp<input required name="phone" type="tel" autoComplete="tel" className="input" /></label>
        <label className="field">Email<input required name="email" type="email" autoComplete="email" className="input" /></label>
        <label className="field">{cur.org}<input name="org" className="input" /></label>
        <label className="field full">Message<textarea name="message" rows={4} placeholder={cur.ph} className="input" style={{ resize: 'vertical' }} /></label>
        <SpamTrap />
        {error && <p className="error full" role="alert">{error}</p>}
        <button type="submit" className="btn btn--accent btn--block full" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send enquiry'}</button>
      </form>
    </div>
  );
}
