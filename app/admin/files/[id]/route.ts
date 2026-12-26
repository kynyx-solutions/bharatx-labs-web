import { requireAdmin } from '@/lib/server/admin-session';
import { getFile } from '@/lib/server/files';
import { isUuid } from '@/lib/server/util';

/** Student photos and resumes, for a signed-in admin only. */
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  await requireAdmin();
  const file = isUuid(params.id) ? await getFile(params.id) : null;
  if (!file) return new Response('Not found', { status: 404 });
  const pdf = file.mime === 'application/pdf';
  return new Response(new Uint8Array(file.data), {
    headers: { 'Content-Type': file.mime, 'Content-Disposition': pdf ? `attachment; filename="resume.pdf"; filename*=UTF-8''${encodeURIComponent(file.name || 'resume.pdf').replace(/['()*]/g, '')}` : 'inline', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, no-store' },
  });
}
