'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import type { PublicBatch } from '@/lib/data/batches';
import { formatDate, formatFee } from '@/lib/format';
import { formFailed } from '@/lib/post-form';
import { CheckCircle } from './Icons';
import NotifyForm from './NotifyForm';
import SpamTrap from './SpamTrap';

const STEPS = ['Program & batch', 'Your details', 'Review', 'Seat requested'];

const line = (b: PublicBatch) => `${b.type} batch · Starts ${formatDate(b.startDate)} · ${b.duration}${b.classTime ? ` · ${b.classTime}` : ''}`;

/** Seat request for an open batch. No payment is taken here: the team calls to confirm the seat and the fee. */
export default function EnrollFlow({ batches, titles }: { batches: PublicBatch[]; titles: Record<string, string> }) {
  const params = useSearchParams();
  const wanted = params.get('course');
  const initial = params.get('batch') ? batches.findIndex((b) => b.id === params.get('batch')) : wanted ? batches.findIndex((b) => b.slug === wanted) : -1;
  // Asked for one course or batch that has no open seats
  const missing = initial === -1 && (params.get('batch') || (wanted && titles[wanted])) ? (wanted && titles[wanted]) || 'the batch you picked' : '';
  const [step, setStep] = useState(1);
  const [batchIdx, setBatchIdx] = useState(initial);
  const [details, setDetails] = useState<Record<string, string>>({});
  const [photo, setPhoto] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [enrollmentId, setEnrollmentId] = useState('');
  const sel: PublicBatch | undefined = batches[batchIdx];

  function onDetails(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (!fd.get('consent')) { setError('Please accept the terms to continue.'); return; }
    const file = fd.get('photo');
    if (!(file instanceof File) || file.size === 0) {
      if (!photo) { setError('Add a passport-size photo. It is printed on your certificate.'); return; }
    } else {
      if (!['image/jpeg', 'image/png'].includes(file.type)) { setError('Upload the photo as a JPG or PNG file.'); return; }
      if (file.size > 2 * 1024 * 1024) { setError('The photo must be under 2 MB.'); return; }
      setPhoto(file);
    }
    fd.delete('photo');
    setDetails(Object.fromEntries(fd.entries()) as Record<string, string>);
    setError('');
    setStep(3);
  }

  async function request() {
    if (!sel) return;
    setSending(true);
    setError('');
    try {
      const body = new FormData();
      Object.entries({ ...details, batchId: sel.id }).forEach(([k, v]) => body.append(k, v));
      if (photo) body.append('photo', photo);
      const res = await fetch('/api/enroll', { method: 'POST', body });
      const data = await res.json();
      if (!res.ok) { setError(res.status < 500 ? data.error : formFailed()); return; }
      setEnrollmentId(data.enrollmentId);
      setStep(4);
    } catch {
      setError(formFailed());
    } finally {
      setSending(false);
    }
  }

  if (batches.length === 0) {
    return (
      <div className="card" style={{ borderRadius: 22, padding: 'clamp(22px, 3vw, 36px)' }}>
        <h2 className="h3" style={{ fontSize: 26 }}>No batch is open right now.</h2>
        <p style={{ margin: '8px 0 20px' }}>Leave your WhatsApp number and we’ll message you as soon as dates are out.</p>
        <NotifyForm program={(wanted && titles[wanted]) || undefined} />
      </div>
    );
  }

  return (
    <>
      <ol className="steps" aria-label="Progress">
        {STEPS.map((l, i) => (
          <li key={l} data-state={i + 1 < step ? 'done' : i + 1 === step ? 'current' : 'todo'} aria-current={i + 1 === step ? 'step' : undefined}>
            <b>{l}</b>
          </li>
        ))}
      </ol>
      <div className="split" style={{ gap: 28, alignItems: 'flex-start' }}>
        <div className="grow card" style={{ borderRadius: 22, padding: 'clamp(22px, 3vw, 36px)' }}>
          {step === 1 && (
            <>
              <h2 className="h3" style={{ fontSize: 26, marginBottom: 18 }}>Choose your program and batch</h2>
              {missing && (
                <div className="card card--warm" style={{ marginBottom: 20 }}>
                  <p style={{ color: 'var(--text)', marginBottom: 14 }}>There are no open seats for <strong>{missing}</strong> yet. We can message you when they open, or you can pick another batch below.</p>
                  {wanted && titles[wanted] && <NotifyForm program={titles[wanted]} />}
                </div>
              )}
              <div role="radiogroup" aria-label="Batch" className="stack" style={{ gap: 12 }}>
                {batches.map((b, i) => (
                  <button key={b.id} type="button" role="radio" aria-checked={i === batchIdx} onClick={() => setBatchIdx(i)}
                    style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, padding: '16px 18px', borderRadius: 14, cursor: 'pointer', textAlign: 'left', color: 'var(--ink)', border: i === batchIdx ? '2px solid var(--ink)' : '1px solid var(--line-2)', background: i === batchIdx ? 'var(--paper)' : 'var(--white)' }}>
                    <span><span style={{ display: 'block', fontWeight: 600 }}>{b.title}</span><span className="small">{line(b)} · {b.seatsLeft} {b.seatsLeft === 1 ? 'seat' : 'seats'} left</span></span>
                    <b style={{ whiteSpace: 'nowrap' }}>{formatFee(b.fee)}</b>
                  </button>
                ))}
              </div>
              <p className="small" style={{ marginTop: 16 }}>Looking for another program? <Link href="/batches">See all upcoming batches</Link>.</p>
              <button type="button" className="btn btn--accent btn--block" style={{ marginTop: 24 }} disabled={!sel} onClick={() => setStep(2)}>Continue</button>
            </>
          )}

          {step === 2 && (
            <>
              <h2 className="h3" style={{ fontSize: 26, marginBottom: 18 }}>Your details</h2>
              <form className="form-grid" style={{ position: 'relative' }} onSubmit={onDetails}>
                <SpamTrap />
                <label className="field">Full name (as on certificate)<input required name="name" autoComplete="name" className="input" defaultValue={details.name} /></label>
                <label className="field">WhatsApp number<input required name="phone" type="tel" pattern="[0-9+ ]{10,14}" autoComplete="tel" className="input" defaultValue={details.phone} /></label>
                <label className="field">Email<input required name="email" type="email" autoComplete="email" className="input" defaultValue={details.email} /></label>
                <label className="field">Father’s / mother’s name (printed on certificate)<input required name="guardianName" className="input" defaultValue={details.guardianName} /></label>
                <label className="field">I am a<select name="profile" className="input" defaultValue={details.profile}><option>Student</option><option>Working professional</option><option>MSME owner</option><option>Teacher / educator</option><option>Job seeker</option></select></label>
                <label className="field">College / organisation (optional)<input name="org" className="input" defaultValue={details.org} /></label>
                <label className="field">GSTIN for invoice (optional)<input name="gstin" className="input" defaultValue={details.gstin} /></label>
                <label className="field full">Passport-size photo (printed on your certificate)
                  <input name="photo" type="file" accept="image/jpeg,image/png" className="input" style={{ borderStyle: 'dashed' }} />
                  <span className="small">{photo ? `Selected: ${photo.name}` : 'JPG or PNG, plain background, face clearly visible, under 2 MB.'}</span>
                </label>
                <label className="full row" style={{ gap: 10, alignItems: 'flex-start', fontSize: 14, color: 'var(--text-2)' }}>
                  <input type="checkbox" name="consent" style={{ width: 20, height: 20, margin: 0 }} />
                  <span>I agree to the <Link href="/policies/terms">Terms of Use</Link>, <Link href="/policies/privacy">Privacy Policy</Link> and <Link href="/policies/refund">Refund Policy</Link>, and to receive batch updates on WhatsApp.</span>
                </label>
                {error && <p className="error full" role="alert">{error}</p>}
                <div className="full row">
                  <button type="button" className="btn btn--outline" onClick={() => setStep(1)}>Back</button>
                  <button type="submit" className="btn btn--accent" style={{ flexGrow: 1 }}>Review my request</button>
                </div>
              </form>
            </>
          )}

          {step === 3 && sel && (
            <>
              <h2 className="h3" style={{ fontSize: 26, marginBottom: 18 }}>Check your request</h2>
              <div className="card card--paper stack" style={{ gap: 4 }}>
                <b>{sel.title}</b><span className="small">{line(sel)}</span>
                <span className="small">For {details.name} (s/o, d/o {details.guardianName}) · {details.phone} · {details.email}</span>
              </div>
              <p style={{ margin: '18px 0 0' }}>You don’t pay anything now. Our team will call you to confirm your seat and the fee.</p>
              {error && <p className="error" role="alert">{error}</p>}
              <div className="row" style={{ marginTop: 24 }}>
                <button type="button" className="btn btn--outline" onClick={() => setStep(error ? 1 : 2)}>Back</button>
                <button type="button" className="btn btn--accent" style={{ flexGrow: 1 }} onClick={request} disabled={sending}>{sending ? 'Sending…' : 'Reserve my seat'}</button>
              </div>
            </>
          )}

          {step === 4 && sel && (
            <div className="stack" role="status" style={{ alignItems: 'flex-start' }}>
              <CheckCircle size={52} color="var(--success)" />
              <h2 className="h3" style={{ fontSize: 30 }}>We’ve got your seat request.</h2>
              <p className="muted" style={{ margin: 0 }}>Registration number <b className="mono">{enrollmentId}</b> · {sel.title}</p>
              <ul className="muted" style={{ margin: '8px 0 0', paddingLeft: 20, display: 'grid', gap: 8 }}>
                <li>Our team will call or WhatsApp you to confirm your seat and the fee.</li>
                <li>Keep your registration number. You can use it later to find your certificate.</li>
                <li>Your <strong>free AI Resume subscription</strong> comes with your confirmed seat.</li>
                <li>On the first day, bring a photo ID, notebook and phone. Lab systems are provided.</li>
              </ul>
              <Link href="/" className="btn btn--outline" style={{ marginTop: 8 }}>Back to home</Link>
            </div>
          )}
        </div>

        {sel && (
        <aside className="side card card--tint stack" style={{ borderRadius: 22, gap: 12, flexBasis: 300 }}>
          <span className="eyebrow" style={{ margin: 0, color: 'var(--orange-text)', fontSize: 12 }}>Your batch</span>
          <b>{sel.title}</b>
          <span className="small" style={{ color: 'var(--text-2)' }}>{line(sel)}</span>
          <span className="small" style={{ color: 'var(--text-2)' }}>{sel.venue}</span>
          <div className="row" style={{ justifyContent: 'space-between', borderTop: '1px solid var(--line-2)', paddingTop: 12 }}><span style={{ color: 'var(--text-2)' }}>AI Resume subscription</span><span style={{ color: 'var(--orange-text)', fontWeight: 600 }}>FREE</span></div>
          <div className="row" style={{ justifyContent: 'space-between', borderTop: '1px solid var(--line-2)', paddingTop: 12, fontWeight: 700, fontSize: 18 }}><span>Program fee</span><span>{formatFee(sel.fee)}</span></div>
        </aside>
        )}
      </div>
    </>
  );
}
