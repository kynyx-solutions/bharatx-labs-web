// Courses are kept in the database and managed in the admin. db/courses.json holds the starting list.
export type CategoryId = 'found' | 'build' | 'eng' | 'biz' | 'sector';
export type Level = 'Beginner' | 'Intermediate' | 'Advanced' | 'Leaders';

export const categories: { id: CategoryId; label: string; short: string }[] = [
  { id: 'found', label: 'AI Foundations & Digital Literacy', short: 'Foundations' },
  { id: 'build', label: 'GenAI, Agents & Automation', short: 'GenAI & Automation' },
  { id: 'eng', label: 'AI Engineering & Data', short: 'Engineering & Data' },
  { id: 'biz', label: 'Business, Marketing & Careers', short: 'Business & Careers' },
  { id: 'sector', label: 'Sector Programs', short: 'Sector AI' },
];

export const levels: Level[] = ['Beginner', 'Intermediate', 'Advanced', 'Leaders'];

export type CourseDetails = {
  summary: string;
  audience: string;
  prereq: string;
  tools: string[];
  outcomes: string[];
  /** One entry per day, in order */
  plan: { title: string; detail: string }[];
  faqs?: { q: string; a: string }[];
};

export type Course = {
  /** First address of the course. Stays the same when the address changes, and picks its drawn picture. */
  key: string;
  slug: string;
  title: string;
  cat: CategoryId;
  days: number;
  /** Total class hours, as printed on the certificate */
  hours: number;
  level: Level;
  blurb: string;
  /** Fee of the next open batch, or the course's usual fee */
  fee: number | null;
  /** Start date of the next open batch (YYYY-MM-DD) */
  nextStart: string | null;
  /** Web address of the photo. Without one, the card shows a drawn picture. */
  photo?: string | null;
  details?: CourseDetails;
};

export const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export const categoryLabel = (id: CategoryId) => categories.find((c) => c.id === id)?.label ?? id;
export const categoryShort = (id: CategoryId) => categories.find((c) => c.id === id)?.short ?? id;

export const flagship = {
  slug: 'professional-certificate',
  title: 'Professional Certificate Program in Artificial Intelligence, Generative AI & Business Automation',
  shortTitle: 'Professional Certificate Program in AI, Generative AI & Business Automation',
  hours: 40,
  faculty: 'Pradeep Kumar',
  batchTypes: 'Regular / Weekend',
  topics: [
    ['AI Fundamentals', 'What AI and GenAI are, how they work, and where they help.'],
    ['Prompt Engineering', 'Structured prompts that give accurate, consistent output.'],
    ['Generative AI Applications', 'Text, image, audio and video generation for real tasks.'],
    ['AI Productivity Tools', 'AI in documents, spreadsheets, email and presentations.'],
    ['AI for Business & MSMEs', 'Use cases in sales, marketing, customer service and finance.'],
    ['No-Code AI Automation', 'Build workflows that run repetitive tasks automatically.'],
    ['AI Agents & Business Workflows', 'Agents that research, respond and act across your tools.'],
    ['Capstone Project', 'Solve a real business problem with AI and submit it for review.'],
  ] as [string, string][],
};
