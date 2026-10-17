// DRAFT policy text with [placeholders]. Must be reviewed and finalised by BharatX Labs' legal counsel.
export type PolicyId = 'privacy' | 'terms' | 'refund';
export type Policy = { id: PolicyId; label: string; title: string; intro: string; sections: [string, string][] };

export const policies: Policy[] = [
  {
    id: 'privacy',
    label: 'Privacy Policy',
    title: 'Privacy Policy',
    intro: 'BharatX Labs ([LEGAL ENTITY NAME], [REGISTERED ADDRESS]) respects your privacy. This policy explains what personal data we collect, why, and the choices you have, in line with the Digital Personal Data Protection Act, 2023.',
    sections: [
      ['Information we collect', 'Your name, parent’s name, passport-size photograph, phone/WhatsApp number, email, profession or college, and details you share in enquiry and enrollment forms. Payment is handled by our payment partner; we do not store card or bank details. We also keep attendance, assessment and certificate records, and basic website usage data through cookies.'],
      ['How we use it', 'To process enrollments and payments, run classes, issue and verify certificates, send batch updates (with your consent), activate your free AI Resume subscription, respond to enquiries and improve our programs.'],
      ['Who we share it with', 'Only with service providers who help us deliver programs: our payment gateway, the AI Resume platform (for your account), messaging and email providers, and training partners such as NSIC Technical Services Centre where needed for attendance and certification [confirm]. We never sell your data.'],
      ['Certificate verification', 'Anyone who has your certificate number can see your name, photograph, parent’s name, program, training dates, grade and conduct remark on our verification page, exactly as printed on the certificate. This lets employers trust your certificate. Certificates are jointly issued with NSIC, which receives these details for its records.'],
      ['How long we keep it', 'Enrollment and certificate records are kept for [X] years so certificates remain verifiable. Marketing data is deleted when you withdraw consent.'],
      ['Your rights', 'You can ask to access, correct or delete your personal data, withdraw consent for messages, and raise a grievance. Write to our Grievance Officer at the address below; we respond within [X] days.'],
      ['Security', 'We use access controls, encrypted connections and trusted providers to protect your data.'],
      ['Grievance Officer', '[NAME], [DESIGNATION], [EMAIL], [ADDRESS].'],
    ],
  },
  {
    id: 'terms',
    label: 'Terms of Use',
    title: 'Terms of Use',
    intro: 'These terms apply when you use bharatxlabs.com or enroll in any BharatX Labs program. By enrolling, you agree to them.',
    sections: [
      ['Eligibility', 'Programs are open to learners who meet the prerequisites listed on each program page. Learners under 18 need consent from a parent or guardian.'],
      ['Enrollment and seats', 'A seat is confirmed only after full payment. Seats are limited to 50 per batch and allotted first come, first served.'],
      ['Attendance and certification', 'Certificates are issued only after you complete the program, submit the required project and clear the final assessment. Minimum attendance: [X]%.'],
      ['Conduct at the venue', 'Carry your ID card at all times, follow instructions from trainers and venue staff, and use lab systems only for training.'],
      ['Course materials', 'Course content, prompt sheets and recordings are for your personal learning only and may not be resold or shared publicly.'],
      ['Changes to batches', 'We may reschedule a batch or change a trainer for operational reasons. You will be informed in advance and offered the options in our Refund Policy.'],
      ['Limitation of liability', 'Our programs build skills; they do not guarantee a job, income or business outcome.'],
      ['Governing law', 'These terms are governed by the laws of India, and courts at [New Delhi] have jurisdiction.'],
    ],
  },
  {
    id: 'refund',
    label: 'Refund & Cancellation',
    title: 'Refund & Cancellation Policy',
    intro: 'We want every learner to start with confidence. Here is how cancellations, transfers and refunds work.',
    sections: [
      ['Cancellation before the batch starts', 'Cancel [X] or more days before the start date for a [X]% refund. Cancellations within [X] days of the start date get a [X]% refund.'],
      ['After the batch starts', 'Fees are not refundable once classes begin. You may transfer once to a later batch of the same program within [X] months.'],
      ['If we cancel or reschedule', 'If we cancel a batch or change its dates, you can choose a full refund or a free transfer to another batch.'],
      ['How to request', 'Email [REFUNDS EMAIL] with your enrollment ID. We confirm within [2] working days.'],
      ['Refund timeline', 'Approved refunds are credited to the original payment method within [5–7] working days.'],
      ['Institutional and corporate programs', 'Programs bought by colleges or companies follow the terms in their agreement with us.'],
    ],
  },
];
