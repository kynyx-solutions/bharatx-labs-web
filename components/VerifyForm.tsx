'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import Certificate from './Certificate';
import { CheckCircle, XCircle } from './Icons';
import { formatDate } from '@/lib/format';
import type { PublicCertificate } from '@/lib/certificates';
import { site } from '@/lib/site';
import { centres } from '@/lib/data/centres';

export default function VerifyForm() {
  const params = useSearchParams();
  const [id, setId] = useState(params.get('id') ?? '');
  const [state, setState] = useState<'idle' | 'loading' | 'empty' | 'valid' | 'invalid' | 'error'>('idle');
  const [cert, setCert] = useState<PublicCertificate | null>(null);

  async function verify(value = id) {
    const v = value.trim().toUpperCase();
    if (!v) { setState('empty'); return; }
    setState('loading');
    try {
      const res = await fetch(`/api/verify?id=${encodeURIComponent(v)}`);
      if (res.status === 404) { setState('invalid'); setCert(null); return; }
      if (!res.ok) throw new Error();
      setCert(await res.json());
      setState('valid');
    } catch {
      setState('error');
    }
  }

  // Auto-verify when opened from a QR code (?id=...)
  useEffect(() => {
    const q = params.get('id');
    if (q) verify(q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="stack" style={{ gap: 24 }}>
      <form className="card" style={{ borderRadius: 22, padding: 'clamp(22px, 3vw, 36px)', boxShadow: '0 12px 40px rgba(14,17,22,.08)' }} onSubmit={(e) => { e.preventDefault(); verify(); }}>
        <label htmlFor="cert-id" style={{ display: 'block', fontWeight: 600, marginBottom: 8 }}>Certificate number</label>
        <div className="row">
          <input id="cert-id" className="input mono" style={{ flex: '1 1 280px', fontSize: 17 }} value={id} onChange={(e) => setId(e.target.value)} placeholder="BXL/2026/0001" />
          <button type="submit" className="btn btn--accent" style={{ borderRadius: 12 }} disabled={state === 'loading'}>{state === 'loading' ? 'Checking…' : 'Verify'}</button>
        </div>
        <p className="small" style={{ margin: '10px 0 0' }}>Format: BXL/YEAR/NUMBER.</p>
        {state === 'empty' && <p className="error" role="alert">Enter a certificate number to verify.</p>}
        {state === 'error' && <p className="error" role="alert">Verification is unavailable right now. Try again in a minute.</p>}
      </form>

      {state === 'valid' && cert && (
        <div role="status" className="card" style={{ border: '2px solid var(--success)', borderRadius: 22, padding: 0, overflow: 'hidden' }}>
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
          <div style={{ padding: '0 24px 24px' }}>
            <Certificate data={cert} />
          </div>
        </div>
      )}

      {state === 'invalid' && (
        <div role="alert" className="card row" style={{ border: '2px solid var(--error)', borderRadius: 22, alignItems: 'flex-start', gap: 14 }}>
          <XCircle color="var(--error)" />
          <div>
            <div style={{ fontWeight: 700, color: '#7f1d1d', fontSize: 18 }}>No certificate found with this number</div>
            <p className="muted" style={{ margin: '6px 0 0' }}>Check the number for typing errors. If you believe this certificate is genuine, write to {site.contact.verificationEmail} with a copy and we’ll confirm within two working days.</p>
          </div>
        </div>
      )}
    </div>
  );
}
