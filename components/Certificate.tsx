'use client';

import { QRCodeSVG } from 'qrcode.react';
import type { PublicCertificate } from '@/lib/certificates';
import { centres, conductLabels, nsic } from '@/lib/data/centres';
import { formatDmy } from '@/lib/format';
import { site } from '@/lib/site';

export type CertificateData = Partial<PublicCertificate>;

const placeholder: PublicCertificate = {
  id: 'BXL/2026/[XXXX]',
  serialNo: '[S. No.]',
  name: 'NAME OF THE PARTICIPANT',
  guardianName: '[Father / Mother name]',
  photoUrl: '/certificates/sample-photo.jpg',
  program: 'Professional Certificate Program in Artificial Intelligence, Generative AI & Business Automation',
  hours: 40,
  fromDate: '[DD/MM/YYYY]',
  toDate: '[DD/MM/YYYY]',
  grade: '[A2]',
  conduct: 'Good',
  centreId: 'okhla',
  issued: '[DD/MM/YYYY]',
};

/**
 * Certificate in the NSIC co-issued bilingual format (Hindi / English).
 * Pass `data` for a real learner; anything missing falls back to placeholders.
 */
export default function Certificate({ data }: { data?: CertificateData }) {
  const c = { ...placeholder, ...data };
  const centre = centres[c.centreId] ?? centres.okhla;
  const verifyUrl = `${site.url}/verify?id=${encodeURIComponent(c.id)}`;
  const conductEn = c.conduct;
  const conductHi = conductLabels[c.conduct] ?? c.conduct;

  return (
    <div className="cert" role="img" aria-label={`Certificate for ${c.name}, ${c.program}`}>
      <div className="cert__paper">
        <div className="cert__frame">
          <span className="cert__corner cert__corner--tl" /><span className="cert__corner cert__corner--tr" />
          <span className="cert__corner cert__corner--bl" /><span className="cert__corner cert__corner--br" />
          <div className="cert__inner">
            <div className="cert__head">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logos/nsic.png" alt="NSIC" style={{ width: '9cqw', height: 'auto', justifySelf: 'center' }} />
              <div className="cert__org">
                <div className="cert__org-hi">{nsic.nameHi}</div>
                <div className="cert__org-en">{nsic.nameEn}</div>
                <div className="cert__org-small">{nsic.enterprise}</div>
                <div className="cert__org-small">{nsic.ministry}</div>
                <div className="cert__org-small">{centre.address}</div>
                <div className="cert__unit-hi">{centre.unitHi}</div>
                <div className="cert__unit-en">{centre.unitEn}</div>
              </div>
              <div className="cert__brand">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={site.logo ?? '/logos/bharatx-labs.png'} alt={site.legalName} style={{ width: '16cqw', height: 'auto' }} />
              </div>
            </div>

            <div className="cert__meta">
              <div className="cert__meta-left">
                <span>क्रमांक / S. No.</span><span className="cert__field">{c.serialNo}</span>
                <span>दिनांक / Date :</span><span className="cert__field">{formatDmy(c.issued)}</span>
              </div>
              <div className="cert__pill">प्रमाण पत्र / CERTIFICATE</div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="cert__photo" src={c.photoUrl} alt={`Photo of ${c.name}`} />
            </div>

            <div className="cert__body">
              <div className="cert__line"><span>प्रमाणित किया जाता है कि / This is to certify that श्री / सुश्री / Mr. / Ms.</span><span className="cert__field cert__field--grow">{c.name.toUpperCase()}</span></div>
              <div className="cert__line"><span>सुपुत्र / सुपुत्री / son / daughter of श्री / Mr.</span><span className="cert__field cert__field--grow">{c.guardianName}</span></div>
              <div className="cert__line"><span>ने सफलतापूर्वक / has successfully completed training in the course of</span></div>
              <div className="cert__line"><span className="cert__field cert__field--course">{c.program}, {c.hours} Hrs.</span></div>
              <div className="cert__line">
                <span>पाठ्यक्रम में दिनांक / from</span><span className="cert__field" style={{ minWidth: '15cqw' }}>{formatDmy(c.fromDate)}</span>
                <span>से / to</span><span className="cert__field" style={{ minWidth: '15cqw' }}>{formatDmy(c.toDate)}</span>
                <span>तक प्रशिक्षण पूरा किया तथा</span>
              </div>
              <div className="cert__line"><span>नियोजन के दौरान / and secured</span><span className="cert__field" style={{ minWidth: '7cqw' }}>{c.grade}</span><span>ग्रेड प्राप्त किया । / grade during performance evaluation.</span></div>
              <div className="cert__line"><span>उपरोक्त समयावधि के दौरान प्रशिक्षार्थी का व्यवहार</span><span className="cert__field" style={{ minWidth: '7cqw', fontFamily: 'inherit' }}>{conductHi}</span><span>पाया गया ।</span></div>
              <div className="cert__line"><span>During the above period, the trainee’s conduct was found</span><span className="cert__field" style={{ minWidth: '15cqw' }}>{conductEn}</span><span>.</span></div>
            </div>

            <div>
              <div className="cert__foot">
                <div className="cert__sign"><hr /><span>प्राधिकृत हस्ताक्षर</span><br /><span>Authorized Signatory</span><b>{site.legalName}</b></div>
                {centre.seal ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="cert__seal" src={centre.seal} alt="NSIC centre seal" />
                ) : (
                  <div className="cert__seal cert__seal--empty" aria-hidden="true">Centre seal</div>
                )}
                <div className="cert__sign"><hr /><span>केन्द्र प्रमुख</span><br /><span>Head of Centre</span><b>{centre.headLabel}</b><span>(NSIC, Ministry of MSME, Govt. of India)</span></div>
              </div>
              <div className="cert__verify">
                <QRCodeSVG value={verifyUrl} level="M" />
                <span>Certificate ID {c.id}<br />Verify at bharatxlabs.com/verify</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
