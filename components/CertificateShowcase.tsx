import Certificate, { type CertificateData } from './Certificate';
import { site } from '@/lib/site';

export default function CertificateShowcase({ heading = 'A certificate that proves what you can do.', points, cert }: { heading?: string; points?: string[]; cert?: CertificateData }) {
  const list = points ?? [
    'Jointly issued with NSIC, Ministry of MSME, Govt. of India',
    'Bilingual (Hindi / English) with your photograph',
    'Program, hours, dates, grade and conduct',
    'QR code so employers can verify it instantly',
    'Ready to share on LinkedIn and your resume',
  ];
  return (
    <div className="split split--center">
      <div className="side">
        <p className="eyebrow">Your certificate</p>
        <h2 className="h2">{heading}</h2>
        <p className="muted" style={{ margin: '18px 0 20px', fontSize: 17 }}>
          Issued jointly by NSIC and {site.legalName}, <strong>{site.partnerLine}</strong>, once you clear the project submission and final test.
        </p>
        <ul className="rule-list">{list.map((p) => <li key={p}>{p}</li>)}</ul>
      </div>
      <div className="grow"><Certificate data={cert} /></div>
    </div>
  );
}
