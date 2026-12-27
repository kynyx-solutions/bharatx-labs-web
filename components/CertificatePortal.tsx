'use client';

import { useState } from 'react';
import { LinkButton } from './Marked';
import Certificate from './Certificate';
import { Download, LinkedIn } from './Icons';
import { formatDate } from '@/lib/format';
import type { PublicCertificate } from '@/lib/certificates';
import type { Button } from '@/lib/content/fields';
import { site } from '@/lib/site';

type IdType = 'mobile' | 'email' | 'reg';
const TYPES: { id: IdType; label: string; ph: string }[] = [
  { id: 'mobile', label: 'Mobile number', ph: '10-digit registered mobile number' },
  { id: 'email', label: 'Email ID', ph: 'Registered email address' },
  { id: 'reg', label: 'Registration no.', ph: 'e.g. BXL-ENR-12345' },
];

function linkedInAddUrl(c: PublicCertificate) {
  const issued = new Date(c.issued);
  const verifyUrl = `${site.url}/verify?id=${encodeURIComponent(c.id)}`;
  const p = new URLSearchParams({
    startTask: 'CERTIFICATION_NAME',
    name: c.program,
    issueYear: String(issued.getFullYear()),
    issueMonth: String(issued.getMonth() + 1),
    certUrl: verifyUrl,
    certId: c.id,
  });
  if (site.linkedinOrgId) p.set('organizationId', site.linkedinOrgId);
  else p.set('organizationName', site.name);
  return `https://www.linkedin.com/profile/add?${p.toString()}`;
}

export default function CertificatePortal({ resume }: { resume: Button }) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [type, setType] = useState<IdType>('mobile');
  const [value, setValue] = useState('');
  const [otp, setOtp] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [certs, setCerts] = useState<PublicCertificate[]>([]);
  const [copied, setCopied] = useState<string | null>(null);
  const cur = TYPES.find((t) => t.id === type)!;

  async function find(e: React.FormEvent) {
    e.preventDefault();
    const v = value.trim();
    if (!name.trim()) return setErr('Enter your full name as registered.');
    if (!v) return setErr(`Enter your ${cur.label.toLowerCase()}.`);
    if (type === 'mobile' && !/^\d{10}$/.test(v.replace(/\D/g, '').slice(-10))) return setErr('Enter a valid 10-digit mobile number.');
    if (type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) return setErr('Enter a valid email address.');
    setBusy(true); setErr('');
    const res = await fetch('/api/otp/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, type, value: v }) }).catch(() => null);
    setBusy(false);
    const data = res ? await res.json().catch(() => ({})) : {};
    if (!res || !res.ok) return setErr(data.error || 'We couldn’t send the code. Try again in a minute.');
    setOtp('');
    setStep(2);
  }

  async function confirm(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\d{6}$/.test(otp)) return setErr('Enter the 6-digit code we sent you.');
    setBusy(true); setErr('');
    const res = await fetch('/api/otp/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, type, value: value.trim(), otp }) }).catch(() => null);
    setBusy(false);
    const data = res ? await res.json().catch(() => ({})) : {};
    if (!res || !res.ok) return setErr(data.error || 'That code didn’t work. Check it or request a new one.');
    setCerts(data.certificates);
    setStep(3);
  }

  function reset() { setStep(1); setName(''); setValue(''); setOtp(''); setErr(''); setCerts([]); }

  async function copy(id: string) {
    const url = `${site.url}/verify?id=${encodeURIComponent(id)}`;
    try { await navigator.clipboard.writeText(url); } catch { /* ignore */ }
    setCopied(id);
  }

  return (
    <div className="stack" style={{ gap: 24 }}>
      <ol className="steps" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', margin: 0 }} aria-label="Progress">
        {['Your details', 'Verify code', 'Download & share'].map((l, i) => (
          <li key={l} data-state={i + 1 < step ? 'done' : i + 1 === step ? 'current' : 'todo'} aria-current={i + 1 === step ? 'step' : undefined}><b>{l}</b></li>
        ))}
      </ol>

      {step === 1 && (
        <form className="card" style={{ borderRadius: 22, padding: 'clamp(22px, 3vw, 36px)', boxShadow: '0 12px 40px rgba(10,74,36,.1)' }} onSubmit={find}>
          <h2 className="h3" style={{ fontSize: 26, marginBottom: 18 }}>Find your certificate</h2>
          <label className="field">Full name (as registered)<input className="input" value={name} onChange={(e) => { setName(e.target.value); setErr(''); }} autoComplete="name" /></label>
          <p className="small" style={{ margin: '20px 0 8px', color: 'var(--text-2)' }}>Find using</p>
          <div role="radiogroup" aria-label="Find using" className="tabs" style={{ marginBottom: 12 }}>
            {TYPES.map((t) => (
              <button key={t.id} type="button" role="radio" aria-checked={type === t.id} className="tab tab--sm" onClick={() => { setType(t.id); setValue(''); setErr(''); }}>{t.label}</button>
            ))}
          </div>
          <label className="sr-only" htmlFor="lookup">{cur.label}</label>
          <input id="lookup" className="input" value={value} onChange={(e) => { setValue(e.target.value); setErr(''); }} placeholder={cur.ph} inputMode={type === 'mobile' ? 'numeric' : undefined} />
          {err && <p className="error" role="alert">{err}</p>}
          <button type="submit" className="btn btn--accent btn--block" style={{ marginTop: 22 }} disabled={busy}>{busy ? 'Sending code…' : 'Find my certificate'}</button>
          <p className="small" style={{ marginTop: 14 }}>For your privacy, we’ll send a one-time code to the email address you registered with.</p>
        </form>
      )}

      {step === 2 && (
        <form className="card" style={{ borderRadius: 22, padding: 'clamp(22px, 3vw, 36px)' }} onSubmit={confirm}>
          <h2 className="h3" style={{ fontSize: 26 }}>Enter the verification code</h2>
          <p className="muted" style={{ margin: '8px 0 20px' }}>If these details match our records, a 6-digit code is on its way to your <strong>registered email</strong>. It works for 10 minutes. Check the spam folder too.</p>
          <label className="field" style={{ maxWidth: 280 }}>6-digit code
            <input className="input mono" style={{ fontSize: 26, letterSpacing: '0.4em' }} value={otp} onChange={(e) => { setOtp(e.target.value.replace(/\D/g, '').slice(0, 6)); setErr(''); }} inputMode="numeric" autoComplete="one-time-code" maxLength={6} />
          </label>
          {err && <p className="error" role="alert">{err}</p>}
          <div className="row" style={{ marginTop: 22 }}>
            <button type="button" className="btn btn--outline" onClick={() => { setStep(1); setErr(''); }}>Back</button>
            <button type="submit" className="btn btn--accent" style={{ flex: '1 1 200px' }} disabled={busy}>{busy ? 'Checking…' : 'Verify & show certificates'}</button>
          </div>
          <p className="small" style={{ marginTop: 14 }}>Didn’t get it? <button type="button" onClick={() => find({ preventDefault() {} } as React.FormEvent)} style={{ background: 'none', border: 0, padding: 0, color: 'var(--ink)', textDecoration: 'underline', cursor: 'pointer' }}>Resend code</button></p>
        </form>
      )}

      {step === 3 && (
        <>
          <div className="card row" style={{ justifyContent: 'space-between' }}>
            <div><div className="small">Signed in as</div><div style={{ fontWeight: 700, fontSize: 18 }}>{certs[0]?.name ?? name}</div></div>
            <button type="button" className="btn btn--outline btn--sm" onClick={reset}>Not you? Start again</button>
          </div>
          {certs.length === 0 && <p className="card">No certificates are issued for this record yet. Certificates appear here after your project and test results are published.</p>}
          {certs.map((c) => (
            <article key={c.id} className="card stack" style={{ borderRadius: 22, padding: 'clamp(18px, 2.5vw, 28px)', gap: 18 }}>
              <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div><h3 className="h3">{c.program}</h3><div className="small mono" style={{ marginTop: 4 }}>{c.id} · Issued {formatDate(c.issued)}</div></div>
                <span className="chip" style={{ background: '#e6f4ea', color: '#14532d', borderColor: '#e6f4ea', fontWeight: 700 }}>Verified</span>
              </div>
              <Certificate data={c} />
              <div className="grid grid-200" style={{ gap: 10 }}>
                <a href={`/api/certificates/pdf?id=${encodeURIComponent(c.id)}`} className="btn btn--ink btn--block"><Download />Download PDF</a>
                <a href={linkedInAddUrl(c)} target="_blank" rel="noopener" className="btn btn--block" style={{ background: 'var(--linkedin)', color: '#fff' }}><LinkedIn />Add to LinkedIn profile</a>
                <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(`${site.url}/verify?id=${c.id}`)}`} target="_blank" rel="noopener" className="btn btn--block" style={{ border: '1px solid var(--linkedin)', color: 'var(--linkedin)', background: '#fff' }}>Share as a LinkedIn post</a>
                <button type="button" className="btn btn--outline btn--block" onClick={() => copy(c.id)}>{copied === c.id ? 'Link copied' : 'Copy verification link'}</button>
              </div>
            </article>
          ))}
          <div className="card card--tint row" style={{ justifyContent: 'space-between' }}>
            <span>Next step: put your certificate to work with your <strong>free AI Resume subscription</strong>.</span>
            <LinkButton to={{ ...resume, label: resume.href && 'Open AI Resume' }} tone="accent" />
          </div>
        </>
      )}
    </div>
  );
}
