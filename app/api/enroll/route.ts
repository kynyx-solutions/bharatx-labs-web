import { NextResponse } from 'next/server';
import { respond } from '@/lib/server/respond';
import { requestSeat } from '@/lib/server/students';
import { UserError } from '@/lib/server/util';

/** Seat request with the learner's photo. No payment is taken: the team confirms the seat in the admin. */
export const POST = (req: Request) =>
  respond(req, 'form', 80, async () => {
    const form = await req.formData().catch(() => null);
    if (!form) throw new UserError('This form could not be read. Reload the page and try again.');
    return NextResponse.json({ enrollmentId: await requestSeat(form) });
  });
