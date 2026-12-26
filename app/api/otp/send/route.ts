import { NextResponse } from 'next/server';
import { issueOtp, otpKey } from '@/lib/otp';
import { site } from '@/lib/site';
import { findForLearner } from '@/lib/server/certs';
import { allow } from '@/lib/server/limits';
import { mailReady, sendMail } from '@/lib/server/mail';
import { respond } from '@/lib/server/respond';
import { text, UserError } from '@/lib/server/util';

export const POST = (req: Request) =>
  respond(req, 'otp', 60, async () => {
    const body = (await req.json().catch(() => null)) ?? {};
    const name = text(body.name, 120), value = text(body.value, 160), type = body.type;
    if (!name || !value || !['mobile', 'email', 'reg'].includes(type)) throw new UserError('Enter your name and identifier.');
    const dev = process.env.NODE_ENV !== 'production';
    if (!mailReady() && !dev) return NextResponse.json({ error: 'Codes can’t be sent right now. Please contact us for your certificate.' }, { status: 400 });
    const key = otpKey(name, type, value);
    if (!(await allow(`otp:${key}`, 5, 10))) throw new UserError('Too many codes requested. Try again in a few minutes.');

    // The answer is the same whether or not a record exists, so the form can't be used to find out who studied with us.
    const [match] = await findForLearner(name, type, value);
    if (match) {
      const code = await issueOtp(key);
      if (dev && !mailReady()) console.log(`[otp] code for a certificate lookup: ${code}`);
      // Not awaited: a slower answer would reveal that a record exists.
      else void sendMail(match.email, `${code} is your ${site.name} code`, `Your code to open your certificate is ${code}. It works for 10 minutes.\n\nIf you didn't ask for it, ignore this email.`);
    }
    return NextResponse.json({ ok: true });
  });
