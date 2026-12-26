// Shapes shared by the certificate pages. The records themselves are in the database (lib/server/certs.ts).
import type { CentreId } from './data/centres';

export type CertificateRecord = {
  id: string; // verification ID, e.g. BXL/2026/0001 (printed with the QR code)
  serialNo: string; // NSIC serial number printed as "क्रमांक / S. No."
  name: string;
  guardianName: string; // "son / daughter of"
  photoUrl: string;
  photoId: string;
  program: string;
  hours: number;
  fromDate: string; // ISO
  toDate: string; // ISO
  grade: string;
  conduct: 'Excellent' | 'Very Good' | 'Good' | 'Satisfactory';
  centreId: CentreId;
  issued: string; // ISO
};
export type PublicCertificate = Omit<CertificateRecord, 'photoId'>;
export type LookupType = 'mobile' | 'email' | 'reg';
