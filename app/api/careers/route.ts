import { createLeadFromForm } from '@/lib/server/leads';
import { respond } from '@/lib/server/respond';
import { UserError } from '@/lib/server/util';

/** Career applications with an optional resume. Saved as leads in the admin. */
export const POST = (req: Request) =>
  respond(req, 'form', 80, async () => {
    const form = await req.formData().catch(() => null);
    if (!form) throw new UserError('This form could not be read. Reload the page and try again.');
    await createLeadFromForm({ ...Object.fromEntries(form.entries()), type: 'careers' }, form.get('resume'));
  });
