import { NextResponse } from 'next/server';
import { findCertificateById, publicView } from '@/lib/certificates';

export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get('id') ?? '';
  if (!/^BXL\/\d{4}\/\d{4,}$/i.test(id.trim())) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const cert = await findCertificateById(id);
  if (!cert) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(publicView(cert));
}
