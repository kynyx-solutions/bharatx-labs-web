import { NextResponse } from 'next/server';
import { batches } from '@/lib/data/batches';

/**
 * Creates an enrollment and a Razorpay order. Receives multipart form data (includes the learner photo).
 * TODO (production):
 *  1. Validate input; upload the photo to storage (S3/R2) and keep its URL for the certificate.
 *  2. Save a pending enrollment in the database.
 *  3. Create a Razorpay order (amount in paise) with RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET.
 *  4. Return { order, enrollmentId }; the client opens Razorpay Checkout.
 *  5. Add /api/enroll/verify to check the payment signature, mark the seat as paid,
 *     send the GST invoice, WhatsApp confirmation and AI Resume activation email.
 *  6. Add a Razorpay webhook as a fallback for payment.captured.
 */
export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  const get = (k: string) => String(form.get(k) ?? '').trim();

  const batch = batches.find((b) => b.id === get('batchId'));
  if (!batch) return NextResponse.json({ error: 'Choose a valid batch.' }, { status: 400 });
  if (!get('name') || !get('guardianName') || !get('phone') || !get('email')) {
    return NextResponse.json({ error: 'Name, parent’s name, phone and email are required.' }, { status: 400 });
  }
  const photo = form.get('photo');
  if (!(photo instanceof File) || photo.size === 0) return NextResponse.json({ error: 'Add a passport-size photo.' }, { status: 400 });
  if (!['image/jpeg', 'image/png'].includes(photo.type)) return NextResponse.json({ error: 'Photo must be JPG or PNG.' }, { status: 400 });
  if (photo.size > 2 * 1024 * 1024) return NextResponse.json({ error: 'Photo must be under 2 MB.' }, { status: 413 });

  const enrollmentId = `BXL-ENR-${Math.floor(10000 + Math.random() * 89999)}`;
  return NextResponse.json({ enrollmentId, order: null, demo: true });
}
