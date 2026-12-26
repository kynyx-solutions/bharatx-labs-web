import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { CERT_COOKIE, readCertSession } from '@/lib/session';
import { certificatePdf } from '@/lib/server/cert-pdf';
import { findByNumber } from '@/lib/server/certs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** GET /api/certificates/pdf?id=BXL/2026/0001. The learner first unlocks it with a code on /my-certificate (signed cookie). */
export async function GET(req: Request) {
  const id = (new URL(req.url).searchParams.get('id') ?? '').trim().toUpperCase();
  if (!readCertSession(cookies().get(CERT_COOKIE)?.value).includes(id)) {
    return NextResponse.json({ error: 'Enter your code on /my-certificate to download this certificate.' }, { status: 401 });
  }
  const cert = await findByNumber(id);
  if (!cert || cert.status !== 'issued') return NextResponse.json({ error: 'Certificate not found.' }, { status: 404 });
  return certificatePdf(cert);
}
