import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { renderToBuffer } from '@react-pdf/renderer';
import QRCode from 'qrcode';
import { findCertificateById } from '@/lib/certificates';
import CertificatePdf from '@/lib/pdf/CertificatePdf';
import { CERT_COOKIE, readCertSession } from '@/lib/session';
import { site } from '@/lib/site';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * GET /api/certificates/pdf?id=BXL/2026/0001
 * Returns the certificate as an A4-landscape PDF.
 * In production the learner must first unlock it with OTP on /my-certificate (signed cookie).
 * In development the check is skipped so you can open the URL directly.
 */
export async function GET(req: Request) {
  const id = (new URL(req.url).searchParams.get('id') ?? '').trim().toUpperCase();
  const cert = await findCertificateById(id);
  if (!cert) return NextResponse.json({ error: 'Certificate not found.' }, { status: 404 });

  const requireSession = process.env.NODE_ENV === 'production' || process.env.CERT_PDF_REQUIRE_SESSION === 'true';
  if (requireSession) {
    const unlocked = readCertSession(cookies().get(CERT_COOKIE)?.value);
    if (!unlocked.includes(cert.id)) {
      return NextResponse.json({ error: 'Verify with the OTP on /my-certificate to download this certificate.' }, { status: 401 });
    }
  }

  const verifyUrl = `${site.url}/verify?id=${encodeURIComponent(cert.id)}`;
  const qrDataUrl = await QRCode.toDataURL(verifyUrl, { errorCorrectionLevel: 'M', margin: 0, width: 300, color: { dark: '#0E1116', light: '#FFFFFF' } });

  // TODO: cache the generated PDF in storage (S3/R2) keyed by certificate ID and re-use it.
  const pdf = await renderToBuffer(<CertificatePdf cert={cert} qrDataUrl={qrDataUrl} />);

  const filename = `BharatX-Labs-Certificate-${cert.id.replace(/\//g, '-')}.pdf`;
  return new NextResponse(pdf, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'private, no-store',
    },
  });
}
