import { enrollmentStatuses } from '@/lib/labels';
import { formatWhen } from '@/lib/format';
import { requireAdmin } from '@/lib/server/admin-session';
import { csvResponse } from '@/lib/server/csv';
import { listStudents } from '@/lib/server/students';
import { today } from '@/lib/server/util';

export async function GET(req: Request) {
  await requireAdmin();
  const p = new URL(req.url).searchParams;
  const { list } = await listStudents({ q: p.get('q') ?? '', show: p.get('show') ?? '' }, 'all');
  return csvResponse(`students-${today()}.csv`, ['Added', 'Name', 'Parent’s name', 'Phone', 'Email', 'Profile', 'College or company', 'GSTIN', 'Courses', 'Latest status', 'Fee', 'Paid', 'Due'],
    list.map((s) => [formatWhen(s.created_at), s.name, s.guardian_name, s.phone, s.email, s.profile, s.org, s.gstin, s.courses, s.statuses ? enrollmentStatuses[s.statuses[0]] : '', s.fee, s.paid, Math.max(0, s.fee - s.paid)]));
}
