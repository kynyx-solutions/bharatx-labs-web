'use client';

import { useState } from 'react';

export default function CareersForm() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('sending');
    // Sent as multipart so the resume PDF is included.
    const res = await fetch('/api/careers', { method: 'POST', body: new FormData(e.currentTarget) }).catch(() => null);
    setStatus(res?.ok ? 'sent' : 'error');
  }
  if (status === 'sent') return <div className="card" style={{ padding: 32 }} role="status"><h3 className="h3">Application received.</h3><p style={{ marginTop: 8 }}>Our academic team will contact you within a week.</p></div>;
  return (
    <form className="card form-grid" style={{ borderRadius: 22, padding: 'clamp(22px, 3vw, 36px)' }} onSubmit={onSubmit}>
      <label className="field">Full name<input required name="name" className="input" /></label>
      <label className="field">Phone / WhatsApp<input required name="phone" type="tel" className="input" /></label>
      <label className="field">Email<input required name="email" type="email" className="input" /></label>
      <label className="field">Applying for<select name="role" className="input"><option>Trainer (per batch)</option><option>Guest expert session</option><option>Full-time role</option><option>Internship</option></select></label>
      <label className="field">Topics you can teach<input name="topics" placeholder="e.g. Python, Power BI, GenAI" className="input" /></label>
      <label className="field">LinkedIn profile<input name="linkedin" type="url" className="input" /></label>
      <label className="field full">Upload resume (PDF)<input name="resume" type="file" accept="application/pdf" className="input" style={{ borderStyle: 'dashed' }} /></label>
      {status === 'error' && <p className="error full" role="alert">Your application couldn’t be sent. Check your connection and try again.</p>}
      <button type="submit" className="btn btn--accent btn--block full" disabled={status === 'sending'}>{status === 'sending' ? 'Submitting…' : 'Submit application'}</button>
    </form>
  );
}
