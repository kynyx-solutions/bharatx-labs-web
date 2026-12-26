import { createLeadFromForm } from '@/lib/server/leads';
import { respond } from '@/lib/server/respond';
import { UserError } from '@/lib/server/util';

/** Enquiries, batch alerts and newsletter sign-ups. Saved as leads in the admin. */
export const POST = (req: Request) =>
  respond(req, 'form', 80, async () => {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object' || body.type === 'careers') throw new UserError('This form could not be read. Reload the page and try again.');
    await createLeadFromForm(body);
  });
