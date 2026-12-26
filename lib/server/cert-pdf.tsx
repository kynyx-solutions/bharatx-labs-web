import { renderToBuffer } from '@react-pdf/renderer';
import QRCode from 'qrcode';
import CertificatePdf from '@/lib/pdf/CertificatePdf';
import { site } from '@/lib/site';
import { toRecord, type CertRow } from './certs';
import { getFile } from './files';

/** The certificate as an A4-landscape PDF download. */
export async function certificatePdf(cert: CertRow) {
  const [photo, qrDataUrl] = await Promise.all([
    getFile(cert.photo_id),
    QRCode.toDataURL(`${site.url}/verify?id=${encodeURIComponent(cert.cert_no)}`, { errorCorrectionLevel: 'M', margin: 0, width: 300, color: { dark: '#0E1116', light: '#FFFFFF' } }),
  ]);
  const pdf = await renderToBuffer(<CertificatePdf cert={toRecord(cert)} photo={{ data: photo!.data, format: photo!.mime === 'image/png' ? 'png' : 'jpg' }} qrDataUrl={qrDataUrl} />);
  return new Response(new Uint8Array(pdf), {
    headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="BharatX-Labs-Certificate-${cert.cert_no.replace(/\//g, '-')}.pdf"`, 'Cache-Control': 'private, no-store' },
  });
}
