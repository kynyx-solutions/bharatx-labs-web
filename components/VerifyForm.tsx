'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import Certificate from './Certificate';
import Marked from './Marked';
import { CheckCircle, XCircle } from './Icons';
import { formatDate } from '@/lib/format';
import type { CheckResult } from '@/lib/server/certs';
import { centres } from '@/lib/data/centres';

type By = 'number' | 'person';
const UNAVAILABLE = 'Verification is unavailable right now. Try again in a minute.';

/** `write`: "Write to …" with the address for doubts about a certificate. */
export default function VerifyForm({ write }: { write: string }) {
  const params = useSearchParams();
  const [by, setBy] = useState<By>('number');
  const [id, setId] = useState(params.get('id') ?? '');
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [found, setFound] = useState<CheckResult[] | null>(null);

  async function check(request: () => Promise<Response>) {
    setBusy(true); setError(''); setFound(null);
    try {
      const res = await request();
      const data = await res.json();
      if (res.ok) setFound(data.certificates);
      else setError(res.status < 500 ? data.error : UNAVAILABLE);
    } catch {
      setError(UNAVAILABLE);
    } finally {
      setBusy(false);
    }
  }
  const checkNumber = (value: string) => check(() => fetch(`/api/verify?id=${encodeURIComponent(value.trim().toUpperCase())}`));

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (by === 'number') {
      if (!id.trim()) { setError('Enter a certificate number to verify.'); return; }
      checkNumber(id);
    } else {
      if (!name.trim() || !contact.trim()) { setError('Enter the registered name, and the mobile number or email.'); return; }
      check(() => fetch('/api/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, contact }) }));
    }
  }

  // Auto-verify when opened from a QR code (?id=...)
  useEffect(() => {
    const q = params.get('id');
    if (q) checkNumber(q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="stack" style={{ gap: 24 }}>
      <form className="card" style={{ borderRadius: 22, padding: 'clamp(22px, 3vw, 36px)', boxShadow: '0 12px 40px rgba(10,74,36,.1)' }} onSubmit={onSubmit}>
        <div role="radiogroup" aria-label="Verify with" className="tabs" style={{ marginBottom: 20 }}>
          {([['number', 'Certificate number'], ['person', 'Name and mobile or email']] as const).map(([v, label]) => (
            <button key={v} type="button" role="radio" aria-checked={by === v} className="tab tab--sm" onClick={() => { setBy(v); setError(''); setFound(null); }}>{label}</button>
          ))}
        </div>
        {by === 'number' ? (
          <>
            <label className="field">Certificate number<input className="input mono" style={{ fontSize: 17 }} value={id} onChange={(e) => setId(e.target.value)} placeholder="BXL/2026/0001" /></label>
            <p className="small" style={{ margin: '10px 0 0' }}>Format: BXL/YEAR/NUMBER.</p>
          </>
        ) : (
          <div className="form-grid">
            <label className="field">Registered name<input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="As printed on the certificate" maxLength={120} /></label>
            <label className="field">Registered mobile number or email<input className="input" value={contact} onChange={(e) => setContact(e.target.value)} maxLength={160} /></label>
          </div>
        )}
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="btn btn--accent btn--block" style={{ marginTop: 20 }} disabled={busy}>{busy ? 'Checking…' : 'Verify'}</button>
      </form>

      {found?.map((cert) => 'cancelledOn' in cert ? (
        <div key={cert.id} role="alert" className="card row" style={{ border: '2px solid var(--error)', borderRadius: 22, flexWrap: 'nowrap', alignItems: 'flex-start', gap: 14 }}>
          <XCircle color="var(--error)" />
          <div>
            <div style={{ fontWeight: 700, color: '#7f1d1d', fontSize: 18 }}>This certificate has been cancelled</div>
            <p className="muted" style={{ margin: '6px 0 0' }}>Certificate {cert.id} was cancelled on {formatDate(cert.cancelledOn)} and is no longer valid.</p>
          </div>
        </div>
      ) : (
        <div key={cert.id} role="status" className="card" style={{ border: '2px solid var(--success)', borderRadius: 22, padding: 0, overflow: 'hidden' }}>
          <div className="row" style={{ background: '#e6f4ea', padding: '16px 24px', color: '#14532d', fontWeight: 700 }}><CheckCircle color="#14532d" />Valid certificate issued by NSIC and BharatX Labs Foundation</div>
          <dl className="grid grid-200" style={{ margin: 0, padding: 24, gap: 18 }}>
            <div><dt className="small">Name</dt><dd style={{ margin: 0, fontWeight: 600, fontSize: 18 }}>{cert.name}</dd></div>
            <div><dt className="small">Certificate number</dt><dd className="mono" style={{ margin: 0, fontWeight: 600 }}>{cert.id}</dd></div>
            <div className="full"><dt className="small">Program</dt><dd style={{ margin: 0, fontWeight: 600 }}>{cert.program} ({cert.hours} hours)</dd></div>
            <div><dt className="small">Training period</dt><dd style={{ margin: 0, fontWeight: 600 }}>{formatDate(cert.fromDate)} – {formatDate(cert.toDate)}</dd></div>
            <div><dt className="small">Grade</dt><dd style={{ margin: 0, fontWeight: 600 }}>{cert.grade}</dd></div>
            <div><dt className="small">Issuing centre</dt><dd style={{ margin: 0, fontWeight: 600 }}>{centres[cert.centreId]?.venueText}</dd></div>
            <div><dt className="small">NSIC serial no.</dt><dd style={{ margin: 0, fontWeight: 600 }}>{cert.serialNo}</dd></div>
            <div><dt className="small">Issued on</dt><dd style={{ margin: 0, fontWeight: 600 }}>{formatDate(cert.issued)}</dd></div>
          </dl>
          <div style={{ padding: '0 24px 24px' }}><Certificate data={cert} /></div>
        </div>
      ))}

      {found?.length === 0 && (
        <div role="alert" className="card row" style={{ border: '2px solid var(--error)', borderRadius: 22, flexWrap: 'nowrap', alignItems: 'flex-start', gap: 14 }}>
          <XCircle color="var(--error)" />
          <div>
            <div style={{ fontWeight: 700, color: '#7f1d1d', fontSize: 18 }}>{by === 'number' ? 'No certificate found with this number' : 'No certificate found for these details'}</div>
            <p className="muted" style={{ margin: '6px 0 0' }}>{by === 'number' ? 'Check the number for typing errors.' : 'The name and the mobile number or email must both match what was registered with us.'} If you believe this certificate is genuine, <Marked>{write}</Marked> with a copy and we’ll confirm within two working days.</p>
          </div>
        </div>
      )}
    </div>
  );
}
