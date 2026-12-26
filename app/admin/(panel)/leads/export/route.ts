import { formatWhen } from '@/lib/format';
import { leadStatuses, leadTypes } from '@/lib/labels';
import { requireAdmin } from '@/lib/server/admin-session';
import { csvResponse } from '@/lib/server/csv';
import { allLeads } from '@/lib/server/leads';
import { today } from '@/lib/server/util';

export async function GET(req: Request) {
  await requireAdmin();
  const p = new URL(req.url).searchParams;
  const list = await allLeads({ q: p.get('q') ?? '', status: p.get('status') ?? '', type: p.get('type') ?? '', since: p.get('since') ?? '', due: Boolean(p.get('due')) });
  return csvResponse(`leads-${today()}.csv`, ['Received', 'Type', 'Name', 'Phone', 'Email', 'College or company', 'Program', 'Message', 'Status', 'Follow up'],
    list.map((l) => [formatWhen(l.created_at), leadTypes[l.type], l.name, l.phone, l.email, l.org, l.extra.program, l.message, leadStatuses[l.status], l.follow_up_on]));
}
