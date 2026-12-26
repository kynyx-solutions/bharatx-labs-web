import { NextResponse } from 'next/server';
import { checkResult, findByNumber, findByPerson } from '@/lib/server/certs';
import { allow } from '@/lib/server/limits';
import { respond } from '@/lib/server/respond';
import { isEmail, isPhone, normalizePhone, text, UserError } from '@/lib/server/util';

export const dynamic = 'force-dynamic';

/** By certificate number. Used by the QR code. */
export const GET = (req: Request) =>
  respond(req, 'verify', 120, async () => {
    const id = (new URL(req.url).searchParams.get('id') ?? '').trim();
    const cert = /^BXL\/\d{4}\/\d{4,}$/i.test(id) ? await findByNumber(id) : null;
    return NextResponse.json({ certificates: cert ? [checkResult(cert)] : [] });
  });

/** By registered name and mobile number or email. A POST, so these details stay out of web addresses and server logs. */
export const POST = (req: Request) =>
  respond(req, 'verify-person', 30, async () => {
    const body = (await req.json().catch(() => null)) ?? {};
    const name = text(body.name, 120), contact = text(body.contact, 160);
    if (!name) throw new UserError('Enter the registered name.');
    if (!(contact.includes('@') ? isEmail(contact) : isPhone(normalizePhone(contact)))) throw new UserError('Enter a valid 10-digit mobile number or email address.');
    // Stops someone who has a phone number or email from trying one name after another.
    if (!(await allow(`verify:${contact.includes('@') ? contact.toLowerCase() : normalizePhone(contact)}`, 10, 30))) throw new UserError('Too many checks for these details. Try again in 30 minutes, or use the certificate number.');
    return NextResponse.json({ certificates: (await findByPerson(name, contact)).map(checkResult) });
  });
