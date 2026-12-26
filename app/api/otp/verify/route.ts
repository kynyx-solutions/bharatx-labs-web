import { NextResponse } from 'next/server';
import { checkOtp, otpKey } from '@/lib/otp';
import { CERT_COOKIE, createCertSession } from '@/lib/session';
import { findForLearner, publicView } from '@/lib/server/certs';
import { respond } from '@/lib/server/respond';
import { text, UserError } from '@/lib/server/util';

export const POST = (req: Request) =>
  respond(req, 'otp-check', 100, async () => {
    const body = (await req.json().catch(() => null)) ?? {};
    const name = text(body.name, 120), value = text(body.value, 160), type = body.type;
    if (!name || !value || !['mobile', 'email', 'reg'].includes(type)) throw new UserError('Missing details.');

    const result = await checkOtp(otpKey(name, type, value), text(body.otp, 6));
    if (result === 'expired') throw new UserError('That code is incorrect or has expired. Check it, or request a new one.');
    if (result === 'locked') throw new UserError('Too many attempts. Request a new code.');
    if (result === 'wrong') throw new UserError('That code is incorrect or has expired. Check it, or request a new one.');

    const certs = await findForLearner(name, type, value);
    const res = NextResponse.json({ certificates: certs.map(publicView) });
    // Unlock PDF downloads for these certificates for 30 minutes.
    const session = createCertSession(certs.map((c) => c.cert_no));
    res.cookies.set(CERT_COOKIE, session.value, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/api/certificates', maxAge: session.maxAge });
    return res;
  });
