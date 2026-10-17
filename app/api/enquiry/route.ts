import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || (typeof body !== 'object')) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  // TODO: save to the database / CRM and notify the team (email to ENQUIRY_INBOX, WhatsApp, Slack).
  console.log('[enquiry]', body);
  return NextResponse.json({ ok: true });
}
