import Image from 'next/image';
import Link from 'next/link';
import { site } from '@/lib/site';

export default function PartnerBar() {
  return (
    <div className="partner-bar">
      <span className="partner-bar__logos">
        <Image src="/logos/nsic.png" alt="NSIC" width={20} height={30} style={{ height: 30, width: 'auto' }} />
        <Image src="/logos/msme.png" alt="Ministry of MSME" width={59} height={26} style={{ height: 26, width: 'auto' }} />
      </span>
      <strong>{site.partnerLine}</strong>
      <Link href="/batches">View upcoming batches</Link>
    </div>
  );
}
