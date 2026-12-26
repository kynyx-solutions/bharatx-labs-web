// Content for FAQs, news, stories and careers, and the blog's categories. Blog posts are in the database.
// TODO: move to the CMS (Sanity / Strapi) so the BharatX Labs team can edit it.

export const homeFaqs = [
  { q: 'Is BharatX Labs connected with the Ministry of MSME and NSIC?', a: 'Yes. BharatX Labs is the official AI partner for the Ministry of MSME and NSIC, and our classroom programs run at the NSIC Technical Services Centre, Okhla Phase III, New Delhi.' },
  { q: 'What is the flagship program?', a: 'The Professional Certificate Program in Artificial Intelligence, Generative AI & Business Automation: 40 hours of theory and practicals, with 50 learners per batch.' },
  { q: 'What are the batch timings?', a: 'Batches run from 10 AM to 12 PM. You can choose a regular (weekday) batch or a weekend batch.' },
  { q: 'How do I earn the certificate?', a: 'Attend the sessions, complete the practicals, submit your project and pass the final test. The certificate is issued once both are cleared.' },
  { q: 'Who can join the certification courses?', a: 'Students, job seekers, working professionals, teachers and MSME owners. Foundation programs need no coding background; advanced programs list their prerequisites.' },
  { q: 'Can colleges and companies get custom programs?', a: 'Yes. We design batch-wise programs for institutions and role-wise programs for companies, with progress reports and completion data.' },
  { q: 'What is the refund policy?', a: '[Add the refund window and conditions here once finalised.]' },
];

export const programFaqs = [
  { q: 'Do I need a technical or coding background?', a: 'No. The program is designed for beginners. Basic computer and smartphone use is enough to start.' },
  { q: 'Should I bring my own laptop?', a: 'Lab systems are available at the centre. You are welcome to bring your own laptop if you prefer to keep your work on it.' },
  { q: 'What if I miss a session?', a: '[Add the make-up session or attendance policy here.]' },
  { q: 'How is the certificate awarded?', a: 'After completing the sessions, you submit a project and take a final test. The certificate is issued once both are cleared.' },
  { q: 'Is there a payment plan or concession?', a: '[Add instalment, student or MSME concession details here.]' },
];

export type BlogCat = 'basics' | 'msme' | 'career' | 'tech';
export const blogCats: { id: BlogCat; label: string }[] = [
  { id: 'basics', label: 'AI basics' },
  { id: 'msme', label: 'AI for MSMEs' },
  { id: 'career', label: 'Careers' },
  { id: 'tech', label: 'Tech skills' },
];
export type NewsType = 'News' | 'Events' | 'Media';
export const newsItems: { type: NewsType; title: string; img: string }[] = [
  { type: 'News', title: 'Batch 1 of the Professional Certificate Program begins at NSIC TSC, Okhla', img: '[Photo: Batch 1 classroom]' },
  { type: 'Events', title: '[Workshop: AI for MSMEs — 2-day bootcamp for local business owners]', img: '[Photo: workshop session]' },
  { type: 'News', title: '[Free AI Resume subscription launched for all Academy learners]', img: '[Graphic: AI Resume]' },
  { type: 'Events', title: '[Certificate distribution ceremony, Batch 1]', img: '[Photo: certificate ceremony]' },
  { type: 'Media', title: '[Newspaper / portal coverage headline]', img: '[Clipping or outlet logo]' },
  { type: 'Events', title: '[Faculty development program at partner college]', img: '[Photo: FDP]' },
];
export const galleryPhotos = ['[Classroom session]', '[Lab practicals]', '[Faculty with learners]', '[Capstone presentations]', '[Certificate ceremony]', '[NSIC TSC campus]', '[MSME workshop]', '[Team photo]'];

export type StoryType = 'learner' | 'business' | 'institution';
export const stories: { t: StoryType; name: string; who: string; before: string; after: string; quote: string; program: string }[] = [
  { t: 'learner', name: '[Learner name]', who: '[Final-year student, city]', before: '[No AI skills, no interviews]', after: '[Placed as ___ at ___]', quote: '[What the program and AI Resume changed for them.]', program: 'Professional Certificate Program' },
  { t: 'learner', name: '[Learner name]', who: '[Working professional]', before: '[Hours on manual reports]', after: '[Automated weekly MIS]', quote: '[How they use AI at work now.]', program: 'Business Automation using AI' },
  { t: 'business', name: '[Owner name]', who: '[MSME owner, sector]', before: '[Marketing done manually]', after: '[X more leads per month]', quote: '[What AI changed in their business.]', program: 'AI for MSMEs & Small Businesses' },
  { t: 'business', name: '[Client name]', who: '[Company, industry]', before: '[Problem before AI solution]', after: '[Result after deployment]', quote: '[Client quote on the AI solution.]', program: 'AI Solutions engagement' },
  { t: 'institution', name: '[Principal / TPO name]', who: '[College name]', before: '[Students not AI-ready]', after: '[X students certified]', quote: '[Institution quote on the partnership.]', program: 'Campus partnership' },
  { t: 'learner', name: '[Learner name]', who: '[Job seeker / career switcher]', before: '[Career break]', after: '[Freelancing with AI]', quote: '[What they built and earn now.]', program: 'AI Content Creation & Social Media' },
];

export const roles = [
  { title: 'AI Trainer — Generative AI & Prompt Engineering', meta: 'New Delhi (NSIC TSC, Okhla), weekday or weekend batches', type: 'Per batch' },
  { title: 'Trainer — Python, Data Analytics & Power BI', meta: 'New Delhi, 2+ years teaching or industry experience', type: 'Per batch' },
  { title: 'Trainer — No-Code Automation & AI Agents', meta: 'New Delhi, hands-on with n8n, Make or similar', type: 'Part-time' },
  { title: 'Academic Coordinator', meta: 'New Delhi, batch operations, attendance and assessments', type: 'Full-time' },
  { title: 'Admissions Counsellor', meta: 'New Delhi or remote, learner enquiries and enrollments', type: 'Full-time' },
  { title: 'AI Solutions Engineer', meta: 'Remote or New Delhi, chatbots, automations and RAG systems', type: 'Full-time' },
];
