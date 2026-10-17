// NSIC centres that co-issue certificates. Add a centre here for each new location.
// `seal` = transparent PNG of the centre's official seal, supplied by NSIC (leave null until provided).
export type CentreId = 'okhla' | 'bodhgaya';

export type Centre = {
  id: CentreId;
  unitHi: string;
  unitEn: string;
  address: string;
  headLabel: string; // shown under "Head of Centre"
  venueText: string; // used in sentences ("at …")
  seal: string | null;
};

export const centres: Record<CentreId, Centre> = {
  okhla: {
    id: 'okhla',
    unitHi: 'एनएसआईसी तकनीकी सेवा केंद्र',
    unitEn: 'NSIC TECHNICAL SERVICES CENTRE',
    address: 'Okhla Industrial Estate, Phase III, New Delhi - 110020',
    headLabel: 'NTSC, Okhla',
    venueText: 'NSIC Technical Services Centre, Okhla, New Delhi',
    seal: null,
  },
  bodhgaya: {
    id: 'bodhgaya',
    unitHi: 'जीविका व्यवसाय इनक्यूबेटर',
    unitEn: 'LIVELIHOOD BUSINESS INCUBATOR',
    address: 'Magadh University Campus, Bodhgaya - 824234 (Bihar)',
    headLabel: 'NTSC, Bodh Gaya',
    venueText: 'NSIC Livelihood Business Incubator, Bodhgaya',
    seal: null,
  },
};

export const nsic = {
  nameHi: 'राष्ट्रीय लघु उद्योग निगम लिमिटेड',
  nameEn: 'THE NATIONAL SMALL INDUSTRIES CORPORATION LIMITED',
  enterprise: '(भारत सरकार का उपक्रम / A Government of India Enterprise)',
  ministry: 'Ministry of MSME, Government of India',
};

/** Conduct remark in Hindi and English, as printed on the certificate. */
export const conductLabels: Record<string, string> = {
  Excellent: 'उत्कृष्ट',
  'Very Good': 'बहुत अच्छा',
  Good: 'अच्छा',
  Satisfactory: 'संतोषजनक',
};
