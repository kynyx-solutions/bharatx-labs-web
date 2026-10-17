import Link from 'next/link';
import { site } from '@/lib/site';

const cols = [
  { title: 'Solutions', links: [['/solutions', 'AI strategy'], ['/solutions', 'Automation'], ['/solutions', 'Enterprise AI']] },
  {
    title: 'Academy',
    links: [['/academy', 'All courses'], ['/partner#institutions', 'For institutions'], ['/partner#enterprise', 'Corporate training'], ['/batches', 'Upcoming batches'], ['/my-certificate', 'Download my certificate'], ['/verify', 'Verify a certificate']],
  },
  {
    title: 'Company',
    links: [['/about', 'About'], ['/news', 'News & gallery'], ['/stories', 'Success stories'], ['/blog', 'Blog'], ['/careers', 'Careers'], ['/contact', 'Contact'], ['/policies/privacy', 'Privacy · Terms · Refunds']],
  },
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__grid">
          <div>
            <div className="site-footer__brand">BharatX Labs</div>
            <p style={{ margin: '10px 0 0', fontSize: 14 }}>AI solutions for businesses and certification programs for the people who use them.</p>
            <p style={{ margin: '12px 0 0', fontSize: 14, color: 'var(--on-dark)' }}><strong>{site.partnerLine}</strong></p>
          </div>
          {cols.map((c) => (
            <div key={c.title} className="site-footer__col">
              <span>{c.title}</span>
              {c.links.map(([href, label]) => (
                <Link key={label} href={href}>{label}</Link>
              ))}
            </div>
          ))}
        </div>
        <div className="site-footer__bottom">
          <span>© {new Date().getFullYear()} BharatX Labs. All rights reserved.</span>
          <span>Designed &amp; developed by <a href="https://kynyx.com">Kynyx Solutions</a></span>
        </div>
      </div>
    </footer>
  );
}
