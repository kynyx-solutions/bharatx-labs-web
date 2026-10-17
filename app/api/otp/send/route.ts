import { NextResponse } from 'next/server';
import { findCertificatesForLearner, type LookupType } from '@/lib/certificates';
import { issueOtp, maskTarget, otpKey } from '@/lib/otp';

export async function POST(req: Request) {
  const { name, type, value } = (await req.json().catch(() => ({}))) as { name?: string; type?: LookupType; value?: string };
  if (!name || !type || !value) return NextResponse.json({ error: 'Enter your name and identifier.' }, { status: 400 });

  const matches = await findCertificatesForLearner(name, type, value);
  // Same response whether or not a record exists, so the form can't be used to probe who studied with us.
  if (matches.length > 0) {
    const code = issueOtp(otpKey(type, value));
    // TODO: send `code` via MSG91 to the registered mobile, or by email. For reg. no. lookups, send to the mobile on file.
    if (process.env.NODE_ENV !== 'production') console.log(`[otp] ${type}:${value} → ${code}`);
  }
  return NextResponse.json({ ok: true, maskedTo: maskTarget(type, value) });
}
