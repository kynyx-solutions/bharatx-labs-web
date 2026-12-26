import { getPublicPhoto } from '@/lib/server/files';
import { isUuid } from '@/lib/server/util';

export const dynamic = 'force-dynamic';

/** Course photos, for everyone. A changed photo gets a new address, so browsers may keep this one. */
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const file = isUuid(params.id) ? await getPublicPhoto(params.id) : null;
  if (!file) return new Response('Not found', { status: 404 });
  return new Response(new Uint8Array(file.data), {
    headers: { 'Content-Type': file.mime, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'public, max-age=31536000, immutable' },
  });
}
