import Image from 'next/image';
import { site } from '@/lib/site';

/**
 * BharatX Labs brand mark.
 * variant "mark": logo symbol in a white chip + wordmark (for the dark header).
 * variant "full": the complete logo (for light backgrounds).
 */
export default function BrandMark({ size = 40, tone = 'light', variant = 'mark' }: { size?: number; tone?: 'light' | 'dark'; variant?: 'mark' | 'full' }) {
  if (variant === 'full' && site.logo) {
    return <Image src={site.logo} alt={site.legalName} width={1000} height={665} style={{ height: size, width: 'auto' }} />;
  }
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.28 }}>
      <span style={{ background: '#fff', borderRadius: size * 0.22, height: size, padding: `0 ${size * 0.14}px`, display: 'inline-flex', alignItems: 'center' }}>
        {site.logoMark ? (
          <Image src={site.logoMark} alt="" width={400} height={268} style={{ height: size * 0.82, width: 'auto' }} priority />
        ) : (
          <b style={{ fontFamily: 'var(--f-display)', color: 'var(--ink)', fontSize: size * 0.46 }}>BX</b>
        )}
      </span>
      <span style={{ fontFamily: 'var(--f-display)', fontWeight: 700, fontSize: size * 0.5, color: tone === 'light' ? 'var(--on-dark)' : 'var(--ink)', lineHeight: 1 }}>
        {site.name}
      </span>
    </span>
  );
}
