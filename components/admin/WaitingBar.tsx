'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

/** On every admin page while saved changes are not on the website. */
export default function WaitingBar({ count }: { count: number }) {
  const path = usePathname();
  if (!count || path === '/admin/publish') return null;
  return <div className="adm-waiting" role="status"><span><b>{count} {count === 1 ? 'change' : 'changes'}</b> saved, not on the website yet</span><Link href="/admin/publish" className="btn btn--ink btn--sm">Review and publish</Link></div>;
}
