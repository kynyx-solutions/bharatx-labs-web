// Mock certificate store. Replace with database queries (see README → Backend).
import type { CentreId } from './data/centres';

export type CertificateRecord = {
  id: string; // verification ID, e.g. BXL/2026/0001 (printed with the QR code)
  serialNo: string; // NSIC serial number printed as "क्रमांक / S. No."
  name: string;
  guardianName: string; // "son / daughter of"
  photoUrl: string; // passport photo; path under /public or an absolute storage URL
  mobile: string;
  email: string;
  regNo: string;
  program: string;
  hours: number;
  fromDate: string; // ISO
  toDate: string; // ISO
  grade: string;
  conduct: 'Excellent' | 'Very Good' | 'Good' | 'Satisfactory';
  centreId: CentreId;
  issued: string; // ISO
};

const sample: CertificateRecord[] = [
  {
    id: 'BXL/2026/0001',
    serialNo: '5806',
    name: 'Sample Learner',
    guardianName: 'Sample Parent',
    photoUrl: '/certificates/sample-photo.jpg',
    mobile: '9876543210',
    email: 'learner@example.com',
    regNo: 'BXL-ENR-10001',
    program: 'Professional Certificate Program in Artificial Intelligence, Generative AI & Business Automation',
    hours: 40,
    fromDate: '2026-08-17',
    toDate: '2026-09-25',
    grade: 'A2',
    conduct: 'Good',
    centreId: 'okhla',
    issued: '2026-09-30',
  },
  {
    id: 'BXL/2026/0002',
    serialNo: '5807',
    name: 'Sample Learner',
    guardianName: 'Sample Parent',
    photoUrl: '/certificates/sample-photo.jpg',
    mobile: '9876543210',
    email: 'learner@example.com',
    regNo: 'BXL-ENR-10001',
    program: 'Prompt Engineering Masterclass',
    hours: 10,
    fromDate: '2026-10-05',
    toDate: '2026-10-09',
    grade: 'A1',
    conduct: 'Very Good',
    centreId: 'bodhgaya',
    issued: '2026-10-12',
  },
];

export async function findCertificateById(id: string) {
  // TODO: SELECT * FROM certificates WHERE id = $1
  return sample.find((c) => c.id.toUpperCase() === id.trim().toUpperCase()) ?? null;
}

export type LookupType = 'mobile' | 'email' | 'reg';

export async function findCertificatesForLearner(name: string, type: LookupType, value: string) {
  // TODO: query by normalised name + identifier
  const v = value.trim().toLowerCase();
  const n = name.trim().toLowerCase();
  return sample.filter((c) => {
    const nameOk = c.name.toLowerCase() === n;
    const idOk =
      type === 'mobile' ? c.mobile === v.replace(/\D/g, '').slice(-10) : type === 'email' ? c.email.toLowerCase() === v : c.regNo.toLowerCase() === v;
    return nameOk && idOk;
  });
}

/** Fields that may be shown publicly (never mobile, email or reg. no.). */
export const publicView = (c: CertificateRecord) => ({
  id: c.id,
  serialNo: c.serialNo,
  name: c.name,
  guardianName: c.guardianName,
  photoUrl: c.photoUrl,
  program: c.program,
  hours: c.hours,
  fromDate: c.fromDate,
  toDate: c.toDate,
  grade: c.grade,
  conduct: c.conduct,
  centreId: c.centreId,
  issued: c.issued,
});
export type PublicCertificate = ReturnType<typeof publicView>;
