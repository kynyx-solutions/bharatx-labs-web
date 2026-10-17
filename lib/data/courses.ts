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
  plan: { day: string; title: string; detail: string }[];
};

export type Course = {
  slug: string;
  title: string;
  cat: CategoryId;
  days: number;
  level: Level;
  blurb: string;
  details?: CourseDetails;
};

/** Hours per day for classroom batches (10 AM – 12 PM). Confirm with the academic team. */
export const HOURS_PER_DAY = 2;

export const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

type Raw = [CategoryId, string, number, Level, string, CourseDetails?];

const promptEngineering: CourseDetails = {
  summary:
    'Learn to write prompts that give accurate, reliable and reusable results, and build a personal prompt toolkit for study, work and business.',
  audience:
    'Students, working professionals, MSME owners, teachers and anyone who uses AI tools and wants better results from them.',
  prereq: 'None. Basic computer use and a Gmail account. Lab systems are provided.',
  tools: ['ChatGPT', 'Gemini', 'Claude', 'Perplexity', 'NotebookLM'],
  outcomes: [
    'Explain how AI chat tools read and respond to prompts',
    'Structure prompts with role, context, task and format',
    'Use examples and step-by-step reasoning for accuracy',
    'Get tables, templates and structured output on demand',
    'Apply prompts to email, reports, research and marketing',
    'Build and reuse your own prompt library',
  ],
  plan: [
    { day: '01', title: 'How AI reads your prompt', detail: 'How large language models work, their limits, and the anatomy of a good prompt.' },
    { day: '02', title: 'Core prompting techniques', detail: 'Roles, context, constraints, few-shot examples and step-by-step instructions.' },
    { day: '03', title: 'Structured output', detail: 'Tables, checklists, templates and formats you can paste straight into your work.' },
    { day: '04', title: 'Prompts for real work', detail: 'Emails, reports, research with sources, data summaries and marketing content.' },
    { day: '05', title: 'Capstone and assessment', detail: 'Build your prompt toolkit for a real use case, submit the project and take the test.' },
  ],
};

// Source: Lesson_Plan (1).xlsx — 30 programs with durations in days.
const raw: Raw[] = [
  ['found', 'AI Literacy & Digital Productivity', 2, 'Beginner', 'Understand AI and use everyday digital tools with confidence.'],
  ['found', 'ChatGPT & Generative AI for Beginners', 3, 'Beginner', 'Your first hands-on steps with ChatGPT and other GenAI tools.'],
  ['found', 'Prompt Engineering Masterclass', 5, 'Beginner', 'Write prompts that give accurate, reliable and reusable results.', promptEngineering],
  ['found', 'AI Tools for Office Productivity', 5, 'Beginner', 'Use AI in documents, sheets, email and presentations to save hours.'],
  ['found', 'Future Skills Program (AI, IoT, Blockchain & Robotics)', 2, 'Beginner', 'A practical introduction to the technologies shaping the next decade.'],
  ['build', 'Generative AI Application Development (No-Code)', 15, 'Intermediate', 'Build working GenAI apps without writing code.'],
  ['build', 'AI Agent Development using No-Code Tools', 15, 'Intermediate', 'Design agents that research, respond and complete tasks on their own.'],
  ['build', 'Business Automation using AI', 7, 'Intermediate', 'Automate repetitive work across sales, HR, accounts and support.'],
  ['eng', 'Python for AI Beginners', 15, 'Beginner', 'Python from zero, through to data handling and simple AI models.'],
  ['eng', 'Data Analytics using Excel & AI', 7, 'Beginner', 'Clean, analyse and present data faster with Excel and AI.'],
  ['eng', 'Power BI with AI Insights', 7, 'Intermediate', 'Build interactive dashboards and AI-assisted business insights.'],
  ['eng', 'AI Engineering with Large Language Models (LLMs)', 2, 'Advanced', 'How LLMs work and how to build reliable applications on them.'],
  ['eng', 'Agentic AI & Autonomous Systems', 3, 'Advanced', 'Multi-step agents that plan, use tools and act with oversight.'],
  ['eng', 'Retrieval Augmented Generation (RAG) & Vector Databases', 5, 'Advanced', 'Ground AI answers in your own documents and data.'],
  ['eng', 'MLOps & AI Model Deployment', 5, 'Advanced', 'Take models from notebook to production and keep them healthy.'],
  ['biz', 'AI for MSMEs & Small Businesses', 3, 'Beginner', 'Practical AI for marketing, customers and operations in small firms.'],
  ['biz', 'AI Powered Digital Marketing', 7, 'Intermediate', 'Plan, create and optimise campaigns with AI across channels.'],
  ['biz', 'AI Content Creation & Social Media', 5, 'Beginner', 'Create posts, images and short videos with AI, consistently.'],
  ['biz', 'AI for Finance & Accounting', 5, 'Intermediate', 'Use AI for bookkeeping, reconciliation, reporting and analysis.'],
  ['biz', 'AI Entrepreneurship Bootcamp', 2, 'Beginner', 'Turn an AI idea into a business you can test quickly.'],
  ['biz', 'Entrepreneurship, Startup & Innovation Management', 5, 'Intermediate', 'From idea validation to funding, schemes and growth.'],
  ['biz', 'AI Resume Building & Career Accelerator', 2, 'Beginner', 'An AI-assisted resume, LinkedIn profile and job search plan.'],
  ['biz', 'Job Readiness Program with AI, Communication & Interview Preparation', 3, 'Beginner', 'Communication, mock interviews and AI-powered job preparation.'],
  ['biz', 'Executive Program on AI Leadership & Digital Transformation', 7, 'Leaders', 'Lead AI adoption and digital transformation in your organisation.'],
  ['sector', 'AI for Teachers & Educators', 3, 'Beginner', 'Plan lessons, create material and assess faster with AI.'],
  ['sector', 'AI in Education & EdTech', 5, 'Intermediate', 'How AI is reshaping learning, institutions and EdTech products.'],
  ['sector', 'AI in Healthcare & Life Sciences', 3, 'Intermediate', 'AI use cases in diagnostics, hospital operations and research.'],
  ['sector', 'AI for Agriculture & Smart Farming', 7, 'Beginner', 'Crop advisory, weather, soil and market insights with AI.'],
  ['sector', 'AI for Manufacturing & Industry 4.0', 2, 'Intermediate', 'Quality checks, predictive maintenance and smart factories.'],
  ['sector', 'AI for Government & Smart Governance', 7, 'Intermediate', 'AI for citizen services, records and data-driven decisions.'],
];

export const courses: Course[] = raw.map(([cat, title, days, level, blurb, details]) => ({
  slug: slugify(title),
  title,
  cat,
  days,
  level,
  blurb,
  details,
}));

export const getCourse = (slug: string) => courses.find((c) => c.slug === slug);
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
