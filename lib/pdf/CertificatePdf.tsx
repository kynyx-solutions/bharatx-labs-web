import path from 'node:path';
import { Document, Font, Image, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { CertificateRecord } from '@/lib/certificates';
import { centres, conductLabels, nsic } from '@/lib/data/centres';
import { formatDmy } from '@/lib/format';
import { site } from '@/lib/site';

/*
 * A4-landscape certificate PDF in the NSIC co-issued bilingual format (matches components/Certificate.tsx).
 * Hind (OFL licence, lib/pdf/fonts) covers both Devanagari and Latin.
 */
const fontDir = path.join(process.cwd(), 'lib', 'pdf', 'fonts');
Font.register({
  family: 'Hind',
  fonts: [
    { src: path.join(fontDir, 'Hind-Regular.ttf'), fontWeight: 400 },
    { src: path.join(fontDir, 'Hind-SemiBold.ttf'), fontWeight: 600 },
    { src: path.join(fontDir, 'Hind-Bold.ttf'), fontWeight: 700 },
  ],
});
Font.registerHyphenationCallback((word) => [word]); // never hyphenate names or Hindi words

const NAVY = '#1F2A5C';
const INK = '#1B2433';
const BLUE = '#3A9BE0';
const pub = (p: string) => path.join(process.cwd(), 'public', p.replace(/^\//, ''));

const s = StyleSheet.create({
  page: { backgroundColor: '#FFFFFF', fontFamily: 'Hind', color: INK, fontSize: 10.5 },
  frame: { position: 'absolute', top: 12, left: 12, right: 12, bottom: 12, borderWidth: 4.5, borderColor: BLUE },
  corner: { position: 'absolute', width: 13, height: 13, backgroundColor: '#FFFFFF', borderWidth: 2.5, borderColor: BLUE },
  inner: { position: 'absolute', top: 20, left: 20, right: 20, bottom: 20, borderWidth: 1, borderColor: '#7CC0EE', paddingTop: 12, paddingBottom: 8, paddingHorizontal: 26, flexDirection: 'column', justifyContent: 'space-between' },
  head: { flexDirection: 'row', alignItems: 'center' },
  org: { flexGrow: 1, flexShrink: 1, alignItems: 'center', paddingHorizontal: 4 },
  orgHi: { fontWeight: 700, fontSize: 24, color: NAVY, lineHeight: 1.15 },
  orgEn: { fontWeight: 700, fontSize: 12.6, color: NAVY, lineHeight: 1.2 },
  small: { fontSize: 9, lineHeight: 1.3 },
  unitHi: { fontWeight: 700, fontSize: 15, color: NAVY, marginTop: 2, lineHeight: 1.15 },
  unitEn: { fontWeight: 700, fontSize: 12.5, color: NAVY, lineHeight: 1.2 },
  brand: { flexDirection: 'row', alignItems: 'center' },
  vline: { width: 1, height: 80, backgroundColor: INK, marginRight: 10 },
  meta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 },
  metaLeft: { width: 200 },
  metaRow: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 3 },
  pill: { borderWidth: 1.2, borderColor: '#3A6FD8', borderRadius: 3, paddingVertical: 1, paddingHorizontal: 14, fontWeight: 700, fontSize: 17, color: NAVY },
  photo: { width: 80, height: 80, borderRadius: 40, objectFit: 'cover', borderWidth: 2, borderColor: '#E8EEF6' },
  body: { marginTop: 2 },
  line: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 4 },
  field: { borderBottomWidth: 0.8, borderBottomColor: INK, fontWeight: 700, textAlign: 'center', paddingTop: 0, paddingHorizontal: 4, marginHorizontal: 5 },
  foot: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  sign: { width: 230, alignItems: 'center', fontSize: 10, paddingTop: 38 }, // blank space for the handwritten signature
  signLine: { width: '100%', height: 0.8, backgroundColor: INK, marginBottom: 3 },
  seal: { width: 80, height: 80, marginTop: 4 },
  sealEmpty: { width: 80, height: 80, marginTop: 4, borderRadius: 40, borderWidth: 1.2, borderColor: '#3A6FD8', borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  verify: { flexDirection: 'row', alignItems: 'center', marginTop: 1 },
  qr: { width: 26, height: 26, marginRight: 6 },
  verifyText: { fontSize: 6.5, color: '#4A505C', lineHeight: 1.3 },
});

function Field({ children, width, grow, align }: { children: React.ReactNode; width?: number; grow?: boolean; align?: 'left' | 'center' }) {
  return <Text style={[s.field, width ? { minWidth: width } : {}, grow ? { flexGrow: 1, textAlign: align ?? 'left', paddingLeft: align === 'center' ? 4 : 22 } : {}]}>{children}</Text>;
}

export default function CertificatePdf({ cert, qrDataUrl }: { cert: CertificateRecord; qrDataUrl: string }) {
  const centre = centres[cert.centreId] ?? centres.okhla;
  const photo = /^https?:\/\//.test(cert.photoUrl) ? cert.photoUrl : pub(cert.photoUrl);
  return (
    <Document title={`${cert.program} — ${cert.name}`} author={site.legalName} subject={`Certificate ${cert.id}`} creator={site.legalName} producer={site.legalName}>
      <Page size="A4" orientation="landscape" style={s.page}>
        <View style={s.frame} fixed />
        <View style={[s.corner, { top: 7, left: 7 }]} /><View style={[s.corner, { top: 7, right: 7 }]} />
        <View style={[s.corner, { bottom: 7, left: 7 }]} /><View style={[s.corner, { bottom: 7, right: 7 }]} />

        <View style={s.inner}>
          <View style={s.head}>
            {/* eslint-disable-next-line jsx-a11y/alt-text */}
            <Image src={pub('/logos/pdf/nsic.png')} style={{ width: 62, height: 91 }} />
            <View style={s.org}>
              <Text style={s.orgHi}>{nsic.nameHi}</Text>
              <Text style={s.orgEn}>{nsic.nameEn}</Text>
              <Text style={s.small}>{nsic.enterprise}</Text>
              <Text style={s.small}>{nsic.ministry}</Text>
              <Text style={s.small}>{centre.address}</Text>
              <Text style={s.unitHi}>{centre.unitHi}</Text>
              <Text style={s.unitEn}>{centre.unitEn}</Text>
            </View>
            <View style={s.brand}>
              <View style={s.vline} />
              {/* eslint-disable-next-line jsx-a11y/alt-text */}
              <Image src={pub('/logos/pdf/bharatx-labs.png')} style={{ width: 120, height: 80 }} />
            </View>
          </View>

          <View style={s.meta}>
            <View style={s.metaLeft}>
              <View style={s.metaRow}><Text>क्रमांक / S. No.</Text><Field width={90}>{cert.serialNo}</Field></View>
              <View style={s.metaRow}><Text>दिनांक / Date :</Text><Field width={90}>{formatDmy(cert.issued)}</Field></View>
            </View>
            <Text style={s.pill}>प्रमाण पत्र / CERTIFICATE</Text>
            <View style={{ width: 200, alignItems: 'flex-end' }}>
              {/* eslint-disable-next-line jsx-a11y/alt-text */}
              <Image src={photo} style={s.photo} />
            </View>
          </View>

          <View style={s.body}>
            <View style={s.line}><Text>प्रमाणित किया जाता है कि / This is to certify that श्री / सुश्री / Mr. / Ms.</Text><Field grow>{cert.name.toUpperCase()}</Field></View>
            <View style={s.line}><Text>सुपुत्र / सुपुत्री / son / daughter of श्री / Mr.</Text><Field grow>{cert.guardianName}</Field></View>
            <View style={s.line}><Text>ने सफलतापूर्वक / has successfully completed training in the course of</Text></View>
            <View style={s.line}><Field grow align="center">{`${cert.program}, ${cert.hours} Hrs.`}</Field></View>
            <View style={s.line}>
              <Text>पाठ्यक्रम में दिनांक / from</Text><Field width={110}>{formatDmy(cert.fromDate)}</Field>
              <Text>से / to</Text><Field width={110}>{formatDmy(cert.toDate)}</Field>
              <Text>तक प्रशिक्षण पूरा किया तथा</Text>
            </View>
            <View style={s.line}><Text>नियोजन के दौरान / and secured</Text><Field width={60}>{cert.grade}</Field><Text>ग्रेड प्राप्त किया । / grade during performance evaluation.</Text></View>
            <View style={s.line}><Text>उपरोक्त समयावधि के दौरान प्रशिक्षार्थी का व्यवहार</Text><Field width={60}>{conductLabels[cert.conduct] ?? cert.conduct}</Field><Text>पाया गया ।</Text></View>
            <View style={[s.line, { marginBottom: 0 }]}><Text>During the above period, the trainee’s conduct was found</Text><Field width={110}>{cert.conduct}</Field><Text>.</Text></View>
          </View>

          <View>
            <View style={s.foot}>
              <View style={s.sign}>
                {/* TODO: add the authorised signatory's scanned signature (PNG) above the line */}
                <View style={s.signLine} />
                <Text>प्राधिकृत हस्ताक्षर</Text>
                <Text>Authorized Signatory</Text>
                <Text style={{ fontWeight: 700 }}>{site.legalName}</Text>
              </View>
              {centre.seal ? (
                // eslint-disable-next-line jsx-a11y/alt-text
                <Image src={pub(centre.seal)} style={s.seal} />
              ) : (
                <View style={s.sealEmpty}><Text style={{ fontSize: 8, color: '#3A6FD8' }}>Centre seal</Text></View>
              )}
              <View style={s.sign}>
                <View style={s.signLine} />
                <Text>केन्द्र प्रमुख</Text>
                <Text>Head of Centre</Text>
                <Text style={{ fontWeight: 700 }}>{centre.headLabel}</Text>
                <Text>(NSIC, Ministry of MSME, Govt. of India)</Text>
              </View>
            </View>
            <View style={s.verify}>
              {/* eslint-disable-next-line jsx-a11y/alt-text */}
              <Image src={qrDataUrl} style={s.qr} />
              <Text style={s.verifyText}>Certificate ID {cert.id}{'\n'}Verify at bharatxlabs.com/verify</Text>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
}
