'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { nav } from '@/lib/site';
import BrandMark from './BrandMark';

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="site-header" data-open={open}>
      <div className="container site-header__inner">
        <Link href="/" className="brand" aria-label="BharatX Labs home">
          <BrandMark size={38} />
        </Link>
        <button type="button" className="menu-btn" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen((o) => !o)}>
          {open ? 'Close' : 'Menu'}
        </button>
        <nav id="site-nav" className="nav" aria-label="Main">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} aria-current={pathname.startsWith(n.href) ? 'page' : undefined}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="header-ctas">
          <Link href="/my-certificate" className="btn btn--outline btn--sm">Download certificate</Link>
          <Link href="/enroll" className="btn btn--accent btn--sm">Enroll now</Link>
        </div>
      </div>
    </header>
  );
}
