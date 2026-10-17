'use client';

import { useState } from 'react';

const TYPES = [
  { id: 'learn', label: 'Join a course', org: 'College / company (optional)', ph: 'Which program are you interested in? Regular or weekend batch?' },
  { id: 'campus', label: 'Campus partnership', org: 'Institution name', ph: 'Number of students, departments and preferred timeline.' },
  { id: 'team', label: 'Train my team', org: 'Company name', ph: 'Team size, roles and what you want them to learn.' },
  { id: 'solution', label: 'AI solution', org: 'Company name', ph: 'Describe the process or problem you want AI to help with.' },
] as const;

export default function EnquiryForm({ dark = false }: { dark?: boolean }) {
  const [type, setType] = useState<(typeof TYPES)[number]['id']>('learn');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const cur = TYPES.find((t) => t.id === type)!;
  const inputCls = `input ${dark ? 'input--dark' : ''}`;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('sending');
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    try {
      const res = await fetch('/api/enquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, type }) });
      setStatus(res.ok ? 'sent' : 'error');
    } catch {
      setStatus('error');
    }
  }

  if (status === 'sent') {
    return (
      <div className={`card ${dark ? 'card--panel' : ''}`} style={{ padding: 32 }}>
        <h3 className="h3" style={{ fontSize: 28 }}>Thank you. We’ve got your enquiry.</h3>
        <p style={{ marginTop: 10 }}>Our team will call or WhatsApp you within one working day.</p>
        <button type="button" className="btn btn--outline" style={{ marginTop: 16, ...(dark ? { color: 'var(--on-dark)', borderColor: 'var(--on-dark)' } : {}) }} onClick={() => setStatus('idle')}>Send another</button>
      </div>
    );
  }

  return (
    <div className={`card ${dark ? 'card--panel' : ''}`} style={{ padding: 'clamp(22px, 3vw, 36px)', borderRadius: 20 }}>
      <div role="radiogroup" aria-label="Enquiry type" className="tabs" style={{ marginBottom: 24 }}>
        {TYPES.map((t) => (
          <button key={t.id} type="button" role="radio" aria-checked={type === t.id} className="tab" style={dark ? { borderColor: 'var(--on-dark-3)', color: type === t.id ? 'var(--ink)' : 'var(--on-dark)', background: type === t.id ? 'var(--accent)' : 'transparent' } : undefined} onClick={() => setType(t.id)}>
            {t.label}
          </button>
        ))}
      </div>
      <form className="form-grid" onSubmit={onSubmit}>
        <label className="field">Full name<input required name="name" autoComplete="name" className={inputCls} /></label>
        <label className="field">Phone / WhatsApp<input required name="phone" type="tel" autoComplete="tel" className={inputCls} /></label>
        <label className="field">Email<input required name="email" type="email" autoComplete="email" className={inputCls} /></label>
        <label className="field">{cur.org}<input name="org" className={inputCls} /></label>
        <label className="field full">Message<textarea name="message" rows={4} placeholder={cur.ph} className={inputCls} style={{ resize: 'vertical' }} /></label>
        {status === 'error' && <p className="error full" role="alert">Your enquiry couldn’t be sent. Check your connection and try again, or call us.</p>}
        <button type="submit" className="btn btn--accent btn--block full" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send enquiry'}</button>
      </form>
    </div>
  );
}
