import { requireAdmin } from '@/lib/server/admin-session';
import { certificatePdf } from '@/lib/server/cert-pdf';
import { getCertificate } from '@/lib/server/certs';
import { isUuid } from '@/lib/server/util';

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  await requireAdmin();
  const cert = isUuid(params.id) ? await getCertificate(params.id) : null;
  if (!cert || cert.status !== 'issued') return new Response('Not found', { status: 404 });
  return certificatePdf(cert);
}
