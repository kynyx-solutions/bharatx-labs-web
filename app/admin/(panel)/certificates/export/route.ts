import { centres } from '@/lib/data/centres';
import { requireAdmin } from '@/lib/server/admin-session';
import { listCertificates } from '@/lib/server/certs';
import { csvResponse } from '@/lib/server/csv';
import { today } from '@/lib/server/util';

export async function GET(req: Request) {
  await requireAdmin();
  const list = await listCertificates(new URL(req.url).searchParams.get('q') ?? '', 'all');
  return csvResponse(`certificates-${today()}.csv`, ['Certificate number', 'NSIC serial number', 'Name', 'Parent’s name', 'Program', 'Hours', 'From', 'To', 'Grade', 'Conduct', 'Centre', 'Issued', 'Status', 'Registration number'],
    list.map((c) => [c.cert_no, c.serial_no, c.name, c.guardian_name, c.program, c.hours, c.from_date, c.to_date, c.grade, c.conduct, centres[c.centre_id]?.venueText, c.issued_on, c.status === 'issued' ? 'Issued' : 'Cancelled', c.reg_no]));
}
