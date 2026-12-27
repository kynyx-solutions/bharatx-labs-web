import { draftMode } from 'next/headers';
import { redirect } from 'next/navigation';
import { isPage, pages } from '@/lib/content/pages';
import { requireAdmin } from '@/lib/server/admin-session';

export const dynamic = 'force-dynamic';

/** `?page=home` shows the website with its drafts. `?leave=home` goes back to normal and to the form. */
export async function GET(req: Request) {
  await requireAdmin();
  const q = new URL(req.url).searchParams;
  const page = q.get('page') ?? '';
  if (isPage(page)) { draftMode().enable(); redirect(pages[page].path); }
  draftMode().disable();
  const back = q.get('leave') ?? '';
  redirect(isPage(back) ? `/admin/content/${back}` : back === 'publish' ? '/admin/publish' : '/admin/content');
}
