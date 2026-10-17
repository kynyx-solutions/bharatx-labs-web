import { NextResponse } from 'next/server';
import { findCertificatesForLearner, publicView, type LookupType } from '@/lib/certificates';
import { checkOtp, otpKey } from '@/lib/otp';
import { CERT_COOKIE, createCertSession } from '@/lib/session';

export async function POST(req: Request) {
  const { name, type, value, otp } = (await req.json().catch(() => ({}))) as { name?: string; type?: LookupType; value?: string; otp?: string };
  if (!name || !type || !value || !otp) return NextResponse.json({ error: 'Missing details.' }, { status: 400 });

  const result = checkOtp(otpKey(type, value), otp);
  if (result === 'expired') return NextResponse.json({ error: 'This code has expired. Request a new one.' }, { status: 400 });
  if (result === 'locked') return NextResponse.json({ error: 'Too many attempts. Request a new code.' }, { status: 429 });
  if (result === 'wrong') return NextResponse.json({ error: 'That code is incorrect. Check it and try again.' }, { status: 400 });

  const certs = await findCertificatesForLearner(name, type, value);
  const res = NextResponse.json({ certificates: certs.map(publicView) });

  // Unlock PDF downloads for these certificates for 30 minutes.
  const session = createCertSession(certs.map((c) => c.id));
  res.cookies.set(CERT_COOKIE, session.value, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/api/certificates', maxAge: session.maxAge });
  return res;
}
