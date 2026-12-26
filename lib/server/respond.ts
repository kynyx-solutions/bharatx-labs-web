import { NextResponse } from 'next/server';
import { allow, clientIp } from './limits';
import { UserError } from './util';

/** Runs a public form handler: known problems become a message for the visitor, everything else a plain 500. */
export async function respond(req: Request, bucket: string, max: number, work: () => Promise<Response | void>) {
  try {
    if (!(await allow(`${bucket}-ip:${clientIp(req.headers)}`, max, 10))) return NextResponse.json({ error: 'Too many attempts from this network. Try again in a few minutes.' }, { status: 429 });
    return (await work()) ?? NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof UserError) return NextResponse.json({ error: e.message }, { status: 400 });
    console.error(`[${bucket}]`, e);
    return NextResponse.json({ error: 'Something went wrong on our side. Try again in a minute.' }, { status: 500 });
  }
}
