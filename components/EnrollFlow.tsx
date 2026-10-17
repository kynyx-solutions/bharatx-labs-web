'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { batches } from '@/lib/data/batches';
import { CheckCircle } from './Icons';
import { site } from '@/lib/site';

const STEPS = ['Program & batch', 'Your details', 'Review & pay', 'Confirmed'];

export default function EnrollFlow() {
  const params = useSearchParams();
  const initial = Math.max(0, batches.findIndex((b) => b.id === params.get('batch') || b.href.endsWith(`/${params.get('course')}`)));
  const [step, setStep] = useState(1);
  const [batchIdx, setBatchIdx] = useState(initial);
  const [details, setDetails] = useState<Record<string, string>>({});
  const [photo, setPhoto] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [paying, setPaying] = useState(false);
  const [enrollmentId, setEnrollmentId] = useState('');
  const sel = batches[batchIdx];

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

  async function pay() {
    setPaying(true);
    setError('');
    try {
      // 1) Create an order on the server  2) open Razorpay Checkout  3) verify the signature on the server.
      const body = new FormData();
      Object.entries({ batchId: sel.id, ...details }).forEach(([k, v]) => body.append(k, v));
      if (photo) body.append('photo', photo);
      const res = await fetch('/api/enroll', { method: 'POST', body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Payment could not start');
      // TODO: open Razorpay Checkout with data.order and call /api/enroll/verify in its handler.
      setEnrollmentId(data.enrollmentId);
      setStep(4);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Payment could not start. Try again.');
    } finally {
      setPaying(false);
    }
  }

  return (
    <>
      <ol className="steps" aria-label="Progress">
        {STEPS.map((l, i) => (
          <li key={l} data-state={i + 1 < step ? 'done' : i + 1 === step ? 'current' : 'todo'} aria-current={i + 1 === step ? 'step' : undefined}>
            <small>STEP 0{i + 1}</small><b>{l}</b>
          </li>
        ))}
      </ol>
      <div className="split" style={{ gap: 28, alignItems: 'flex-start' }}>
        <div className="grow card" style={{ borderRadius: 22, padding: 'clamp(22px, 3vw, 36px)' }}>
          {step === 1 && (
            <>
              <h2 className="h3" style={{ fontSize: 26, marginBottom: 18 }}>Choose your program and batch</h2>
              <div role="radiogroup" aria-label="Batch" className="stack" style={{ gap: 12 }}>
                {batches.map((b, i) => (
                  <button key={b.id} type="button" role="radio" aria-checked={i === batchIdx} onClick={() => setBatchIdx(i)}
                    style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, padding: '16px 18px', borderRadius: 14, cursor: 'pointer', textAlign: 'left', color: 'var(--ink)', border: i === batchIdx ? '2px solid var(--ink)' : '1px solid var(--line-2)', background: i === batchIdx ? 'var(--paper)' : 'var(--white)' }}>
                    <span><span style={{ display: 'block', fontWeight: 600 }}>{b.title}</span><span className="small">{b.type} batch · Starts {b.starts} · {b.duration}</span></span>
                    <b style={{ whiteSpace: 'nowrap' }}>{b.fee}</b>
                  </button>
                ))}
              </div>
              <p className="small" style={{ marginTop: 16 }}>Looking for another program? <Link href="/batches">See all upcoming batches</Link>.</p>
              <button type="button" className="btn btn--accent btn--block" style={{ marginTop: 24 }} onClick={() => setStep(2)}>Continue</button>
            </>
          )}

          {step === 2 && (
            <>
              <h2 className="h3" style={{ fontSize: 26, marginBottom: 18 }}>Your details</h2>
              <form className="form-grid" onSubmit={onDetails}>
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
                  <button type="submit" className="btn btn--accent" style={{ flexGrow: 1 }}>Review &amp; pay</button>
                </div>
              </form>
            </>
          )}

          {step === 3 && (
            <>
              <h2 className="h3" style={{ fontSize: 26, marginBottom: 18 }}>Review and pay</h2>
              <div className="card card--paper stack" style={{ gap: 4 }}>
                <b>{sel.title}</b><span className="small">{sel.type} batch · Starts {sel.starts} · {sel.duration}</span>
                <span className="small">For {details.name} (s/o, d/o {details.guardianName}) · {details.phone} · {details.email}</span>
              </div>
              <p style={{ margin: '18px 0 10px', fontWeight: 600 }}>Pay securely with UPI, card, net banking or EMI</p>
              <p className="small">Payments processed by Razorpay. We never store your card details.</p>
              {error && <p className="error" role="alert">{error}</p>}
              <div className="row" style={{ marginTop: 24 }}>
                <button type="button" className="btn btn--outline" onClick={() => setStep(2)}>Back</button>
                <button type="button" className="btn btn--accent" style={{ flexGrow: 1 }} onClick={pay} disabled={paying}>{paying ? 'Starting payment…' : `Pay ${sel.fee}`}</button>
              </div>
            </>
          )}

          {step === 4 && (
            <div className="stack" style={{ alignItems: 'flex-start' }}>
              <CheckCircle size={52} color="var(--success)" />
              <h2 className="h3" style={{ fontSize: 30 }}>You’re enrolled. See you in class!</h2>
              <p className="muted" style={{ margin: 0 }}>Enrollment ID <b className="mono">{enrollmentId}</b> · {sel.title}</p>
              <ol className="muted" style={{ margin: '8px 0 0', paddingLeft: 20, display: 'grid', gap: 8 }}>
                <li>Receipt and GST invoice sent to your email.</li>
                <li>Batch details and joining instructions sent on WhatsApp.</li>
                <li>Your <strong>free AI Resume subscription</strong> activation link arrives by email.</li>
                <li>On day 1, bring a photo ID, notebook and phone. Lab systems are provided.</li>
              </ol>
              <div className="row" style={{ marginTop: 8 }}>
                <a href={site.aiResumeUrl} className="btn btn--accent" target="_blank" rel="noopener">Activate AI Resume</a>
                <Link href="/" className="btn btn--outline">Back to home</Link>
              </div>
            </div>
          )}
        </div>

        <aside className="side card card--dark stack" style={{ borderRadius: 22, gap: 12, flexBasis: 300 }}>
          <span className="eyebrow" style={{ margin: 0, color: 'var(--accent)', fontSize: 12 }}>Order summary</span>
          <b>{sel.title}</b>
          <span className="small" style={{ color: 'var(--on-dark-2)' }}>{sel.type} batch · Starts {sel.starts} · {sel.duration}</span>
          <div className="row" style={{ justifyContent: 'space-between', borderTop: '1px solid var(--panel-line)', paddingTop: 12 }}><span style={{ color: 'var(--on-dark-2)' }}>Program fee</span><span>{sel.fee}</span></div>
          <div className="row" style={{ justifyContent: 'space-between' }}><span style={{ color: 'var(--on-dark-2)' }}>GST (18%)</span><span>[GST]</span></div>
          <div className="row" style={{ justifyContent: 'space-between' }}><span style={{ color: 'var(--on-dark-2)' }}>AI Resume subscription</span><span style={{ color: 'var(--accent)', fontWeight: 600 }}>FREE</span></div>
          <div className="row" style={{ justifyContent: 'space-between', borderTop: '1px solid var(--panel-line)', paddingTop: 12, fontWeight: 700, fontSize: 18 }}><span>Total</span><span>[TOTAL]</span></div>
          <label className="field" style={{ color: 'var(--on-dark-2)' }}>Coupon / referral code<input name="coupon" className="input input--dark" /></label>
        </aside>
      </div>
    </>
  );
}
