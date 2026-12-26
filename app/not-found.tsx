import Link from 'next/link';
import SiteShell from '@/components/SiteShell';

export default function NotFound() {
  return (
    <SiteShell>
    <section className="section">
      <div className="container" style={{ maxWidth: 720 }}>
        <h1 className="h1" style={{ fontSize: 48 }}>This page doesn’t exist.</h1>
        <p className="lead">The link may be old or mistyped. Try the program catalogue or go back to the homepage.</p>
        <div className="row" style={{ marginTop: 28 }}>
          <Link href="/academy" className="btn btn--accent">Browse programs</Link>
          <Link href="/" className="btn btn--outline">Go to homepage</Link>
        </div>
      </div>
    </section>
    </SiteShell>
  );
}
