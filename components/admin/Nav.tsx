'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Nav({ items }: { items: { href: string; label: string; count?: number }[] }) {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="adm-nav">
      {items.map((i) => (
        <Link key={i.href} href={i.href} aria-current={(i.href === '/admin' ? path === i.href : path.startsWith(i.href)) ? 'page' : undefined}>
          {i.label}{i.count ? <b title={`${i.count} waiting`}>{i.count}</b> : null}
        </Link>
      ))}
    </nav>
  );
}
