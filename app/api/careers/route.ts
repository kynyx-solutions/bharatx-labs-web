import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  const resume = form.get('resume');
  if (resume instanceof File && resume.size > 5 * 1024 * 1024) return NextResponse.json({ error: 'Resume must be under 5 MB' }, { status: 413 });
  // TODO: upload the resume to storage (S3 / R2), save the application and email the careers inbox.
  console.log('[careers]', Object.fromEntries([...form.entries()].map(([k, v]) => [k, v instanceof File ? v.name : v])));
  return NextResponse.json({ ok: true });
}
