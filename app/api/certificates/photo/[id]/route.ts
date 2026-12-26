import { one } from '@/lib/db';
import { isUuid } from '@/lib/server/util';

export const dynamic = 'force-dynamic';

/** Photo printed on an issued certificate. The address is random, and other photos are never served here. */
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const file = isUuid(params.id)
    ? await one<{ mime: string; data: Buffer }>(`select mime, data from files f where id = $1 and mime like 'image/%' and exists (select 1 from certificates where photo_id = f.id and status = 'issued')`, [params.id])
    : null;
  if (!file) return new Response('Not found', { status: 404 });
  return new Response(new Uint8Array(file.data), { headers: { 'Content-Type': file.mime, 'Cache-Control': 'private, max-age=300', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex' } });
}
