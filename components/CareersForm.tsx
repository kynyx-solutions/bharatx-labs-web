'use client';

import { useState } from 'react';
import { postForm } from '@/lib/post-form';
import SpamTrap from './SpamTrap';

export default function CareersForm() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('sending');
    // Sent as multipart so the resume PDF is included.
    const problem = await postForm('/api/careers', new FormData(e.currentTarget));
    setError(problem);
    setStatus(problem ? 'idle' : 'sent');
  }
  if (status === 'sent') return <div className="card" style={{ padding: 32 }} role="status"><h3 className="h3">Application received.</h3><p style={{ marginTop: 8 }}>Our academic team will contact you within a week.</p></div>;
  return (
    <form className="card form-grid" style={{ position: 'relative', borderRadius: 22, padding: 'clamp(22px, 3vw, 36px)' }} onSubmit={onSubmit}>
      <label className="field">Full name<input required name="name" className="input" /></label>
      <label className="field">Phone / WhatsApp<input required name="phone" type="tel" className="input" /></label>
      <label className="field">Email<input required name="email" type="email" className="input" /></label>
      <label className="field">Applying for<select name="role" className="input"><option>Trainer (per batch)</option><option>Guest expert session</option><option>Full-time role</option><option>Internship</option></select></label>
      <label className="field">Topics you can teach<input name="topics" placeholder="e.g. Python, Power BI, GenAI" className="input" /></label>
      <label className="field">LinkedIn profile<input name="linkedin" type="url" className="input" /></label>
      <label className="field full">Upload resume (PDF)<input name="resume" type="file" accept="application/pdf" className="input" style={{ borderStyle: 'dashed' }} /></label>
      <SpamTrap />
      {error && <p className="error full" role="alert">{error}</p>}
      <button type="submit" className="btn btn--accent btn--block full" disabled={status === 'sending'}>{status === 'sending' ? 'Submitting…' : 'Submit application'}</button>
    </form>
  );
}
