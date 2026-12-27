import { flagship } from './courses';
import { pages, policyPages } from '../content/pages';
import { site } from '../site';

export type SitePage = { path: string; name: string; title: string; description: string; priority: number };

/** Pages with fixed addresses, and what Google shows for them until the admin writes something else. */
export const sitePages: SitePage[] = [
  { path: '/', name: 'Home', title: `${site.name} — AI Certification Courses with NSIC`, description: 'Certification courses in AI, automation, data and digital skills with NSIC Technical Services Centre, Okhla, New Delhi. We also build AI for businesses.', priority: 1 },
  { path: '/academy', name: 'Courses', title: 'BharatX Academy — AI Certification Programs', description: 'Certification programs in AI, technology and digital literacy at NSIC Technical Services Centre, Okhla, New Delhi. Regular and weekend batches.', priority: 0.9 },
  { path: `/academy/${flagship.slug}`, name: 'Professional Certificate', title: 'Professional Certificate in AI & Automation', description: '40-hour classroom program at NSIC Technical Services Centre, Okhla. From AI basics to automating real business work, with a project and certificate.', priority: 0.9 },
  { path: '/batches', name: 'Upcoming batches', title: 'Upcoming Batches', description: `Upcoming AI certification batches at ${site.venue}. Regular and weekend batches.`, priority: 0.7 },
  { path: '/partner', name: 'Partner with us', title: 'Partner with us', description: 'AI skilling for colleges, companies, government departments and MSME clusters.', priority: 0.7 },
  { path: '/solutions', name: 'AI Solutions', title: 'AI Solutions', description: 'AI strategy, intelligent automation, enterprise AI systems and workforce transformation for Indian businesses.', priority: 0.7 },
  { path: '/about', name: 'About', title: 'About', description: 'BharatX Labs builds practical AI systems for organisations and trains learners to use them.', priority: 0.7 },
  { path: '/contact', name: 'Contact', title: 'Contact', description: 'Talk to BharatX Labs about courses, campus partnerships, team training or AI solutions.', priority: 0.7 },
  { path: '/blog', name: 'Blog', title: 'Blog', description: 'Practical AI guides for learners, professionals and MSME owners, written by BharatX Labs trainers.', priority: 0.7 },
  { path: '/news', name: 'News & gallery', title: 'News & Gallery', description: 'News, events, photos and videos from BharatX Labs and the Academy at NSIC TSC, Okhla.', priority: 0.5 },
  { path: '/stories', name: 'Success stories', title: 'Success Stories', description: 'Learners, businesses and institutions on what changed after working with BharatX Labs.', priority: 0.5 },
  { path: '/careers', name: 'Careers', title: 'Careers & Join as Trainer', description: 'Teach AI with BharatX Labs or join our team. Trainer, coordinator, counsellor and engineering roles.', priority: 0.5 },
  { path: '/verify', name: 'Verify a certificate', title: 'Verify a Certificate', description: 'Verify a BharatX Labs certificate by its number, the learner’s registered details or QR code.', priority: 0.5 },
  { path: '/my-certificate', name: 'Download your certificate', title: 'Download Your Certificate', description: 'Download your BharatX Labs certificate and add it to your LinkedIn profile.', priority: 0.5 },
  ...policyPages.map((id) => pages[id]).map((p) => ({ path: p.path, name: p.name, title: p.name, description: `${p.name} of ${site.name}: what applies when you use our website and join our programs.`, priority: 0.2 })),
];
