import type { ReactNode } from 'react';
import type { Course } from '@/lib/data/courses';

/*
 * One line illustration per program, drawn on a 64 × 64 grid. `.f` shapes are filled white.
 * Keys are course slugs; a program without its own drawing gets the spark.
 */
const spark = <path className="f" d="M32 10l5 17 17 5-17 5-5 17-5-17-17-5 17-5z" />;

const art: Record<string, ReactNode> = {
  'ai-literacy-and-digital-productivity': <><rect className="f" x="12" y="14" width="40" height="28" rx="3" /><path d="M6 49h52M32 20l2.4 5.6L40 28l-5.6 2.4L32 36l-2.4-5.6L24 28l5.6-2.4z" /></>,
  'chatgpt-and-generative-ai-for-beginners': <><path className="f" d="M14 12h36a5 5 0 0 1 5 5v22a5 5 0 0 1-5 5H30L18 54V44h-4a5 5 0 0 1-5-5V17a5 5 0 0 1 5-5z" /><path d="M21 28h.1M32 28h.1M43 28h.1" strokeWidth="5" /></>,
  'prompt-engineering-masterclass': <><rect className="f" x="7" y="14" width="50" height="36" rx="5" /><path d="M16 25l8 7-8 7M30 39h16" /></>,
  'ai-tools-for-office-productivity': <><path className="f" d="M12 8h22l10 10v32H12z" /><path d="M34 8v10h10M19 26h16M19 33h10" /><rect className="f" x="32" y="34" width="24" height="22" rx="2" /><path d="M32 42h24M40 34v22" /></>,
  'future-skills-program-ai-iot-blockchain-and-robotics': <><path d="M21 22l8 16M43 22l-8 16M24 17h16" /><rect className="f" x="8" y="9" width="16" height="16" rx="3" /><rect className="f" x="40" y="9" width="16" height="16" rx="3" /><rect className="f" x="24" y="38" width="16" height="16" rx="3" /></>,
  'generative-ai-application-development-no-code': <><rect className="f" x="7" y="11" width="50" height="42" rx="4" /><path d="M7 21h50M13 16h.1M19 16h.1" /><rect x="14" y="28" width="15" height="18" rx="2" /><path d="M36 29h14M36 37h14M36 45h8" /></>,
  'ai-agent-development-using-no-code-tools': <><path d="M32 8v8M7 30v9M57 30v9" /><rect className="f" x="13" y="16" width="38" height="32" rx="9" /><path d="M24 28v4M40 28v4M25 40h14M24 48v7M40 48v7" /></>,
  'business-automation-using-ai': <><path d="M22 18h20a9 9 0 0 1 0 14H22a9 9 0 0 0 0 14h20" /><circle className="f" cx="16" cy="18" r="7" /><rect className="f" x="26" y="25" width="14" height="14" rx="3" /><circle className="f" cx="48" cy="46" r="7" /></>,
  'python-for-ai-beginners': <><rect className="f" x="7" y="11" width="50" height="42" rx="4" /><path d="M23 24l-8 8 8 8M41 24l8 8-8 8M35 21l-6 22" /></>,
  'data-analytics-using-excel-and-ai': <><rect className="f" x="8" y="10" width="48" height="44" rx="3" /><path d="M8 21h48M8 32h48M8 43h48M24 10v44M40 10v44" /></>,
  'power-bi-with-ai-insights': <><path d="M8 54h48" /><rect className="f" x="12" y="36" width="9" height="18" /><rect className="f" x="27" y="28" width="9" height="26" /><rect className="f" x="42" y="20" width="9" height="34" /><path d="M11 26l14-9 9 3L50 8M42 8h8v8" /></>,
  'ai-engineering-with-large-language-models-llms': <><path className="f" d="M32 34l24 11-24 11L8 45z" /><path className="f" d="M32 21l24 11-24 11L8 32z" /><path className="f" d="M32 8l24 11-24 11L8 19z" /></>,
  'agentic-ai-and-autonomous-systems': <><ellipse cx="32" cy="32" rx="25" ry="11" transform="rotate(35 32 32)" /><ellipse cx="32" cy="32" rx="25" ry="11" transform="rotate(-35 32 32)" /><circle className="f" cx="32" cy="32" r="7" /><circle className="f" cx="51" cy="46" r="4" /><circle className="f" cx="13" cy="46" r="4" /></>,
  'retrieval-augmented-generation-rag-and-vector-databases': <><path className="f" d="M9 15v30c0 4 8 7 18 7s18-3 18-7V15" /><ellipse className="f" cx="27" cy="15" rx="18" ry="7" /><path d="M9 30c0 4 8 7 18 7" /><circle className="f" cx="43" cy="39" r="10" /><path d="M50 46l8 8" /></>,
  'mlops-and-ai-model-deployment': <><path className="f" d="M18 46a11 11 0 0 1-1-22 16 16 0 0 1 31 1 10.5 10.5 0 0 1-1 21z" /><path d="M32 56V32M24 39l8-8 8 8" /></>,
  'ai-for-msmes-and-small-businesses': <><path className="f" d="M12 28h40v26H12z" /><path className="f" d="M12 10h40l6 14a6.5 6.5 0 0 1-13 0 6.5 6.5 0 0 1-13 0 6.5 6.5 0 0 1-13 0 6.5 6.5 0 0 1-13 0z" /><path d="M19 38h11v16M38 38h8v8h-8z" /></>,
  'ai-powered-digital-marketing': <><path className="f" d="M10 25h12l24-13v38L22 39H10z" /><path d="M22 25v14M17 39l4 14h7l-4-13M53 24l5-3M54 31h5M53 38l5 3" /></>,
  'ai-content-creation-and-social-media': <><rect className="f" x="8" y="10" width="40" height="34" rx="4" /><path d="M8 37l11-11 9 9 6-5 14 12" /><circle cx="37" cy="20" r="3.5" /><circle className="f" cx="47" cy="45" r="11" /><path d="M44 40l7 5-7 5z" /></>,
  'ai-for-finance-and-accounting': <><circle className="f" cx="32" cy="32" r="23" /><path d="M23 21h18M23 28h18M23 21h6a7 7 0 0 1 0 14h-6l13 11" /></>,
  'ai-entrepreneurship-bootcamp': <><path className="f" d="M24 44c0-6-8-9-8-19a16 16 0 0 1 32 0c0 10-8 13-8 19z" /><path d="M25 50h14M28 56h8M32 44V31M27 27l5 4 5-4" /></>,
  'entrepreneurship-startup-and-innovation-management': <><path className="f" d="M4 54l19-27 9 12 8-11 20 26z" /><path d="M40 28V8" /><path className="f" d="M40 8h15l-4 5 4 5H40z" /></>,
  'ai-resume-building-and-career-accelerator': <><rect className="f" x="13" y="7" width="38" height="50" rx="4" /><circle cx="25" cy="20" r="4.5" /><path d="M18 32a7 7 0 0 1 14 0M38 18h6M38 25h6M20 41h24M20 49h15" /></>,
  'job-readiness-program-with-ai-communication-and-interview-preparation': <><path className="f" d="M11 9h27a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4H22l-9 8v-8h-2a4 4 0 0 1-4-4V13a4 4 0 0 1 4-4z" /><path className="f" d="M30 27h23a4 4 0 0 1 4 4v13a4 4 0 0 1-4 4h-1v8l-9-8H30a4 4 0 0 1-4-4V31a4 4 0 0 1 4-4z" /><path d="M34 38l5 5 9-9" /></>,
  'executive-program-on-ai-leadership-and-digital-transformation': <><circle className="f" cx="32" cy="32" r="24" /><path d="M43 21l-7 15-15 7 7-15zM32 8v4M32 52v4M8 32h4M52 32h4" /></>,
  'ai-for-teachers-and-educators': <><rect className="f" x="7" y="10" width="50" height="33" rx="3" /><path d="M20 55l5-12M44 55l-5-12M16 34l8-14 8 14M19 29h10M39 21h10M39 29h10" /></>,
  'ai-in-education-and-edtech': <><path className="f" d="M16 28v16c0 4 7 8 16 8s16-4 16-8V28" /><path className="f" d="M32 11l28 13-28 13L4 24z" /><path d="M54 27v16" /></>,
  'ai-in-healthcare-and-life-sciences': <><path className="f" d="M32 54S8 41 8 25a12.5 12.5 0 0 1 24-5 12.5 12.5 0 0 1 24 5c0 16-24 29-24 29z" /><path d="M9 32h13l4-8 7 15 4-7h18" /></>,
  'ai-for-agriculture-and-smart-farming': <><path className="f" d="M32 32C32 19 22 13 9 13c0 13 9 20 23 19z" /><path className="f" d="M32 38c0-10 8-16 22-16 0 12-9 17-22 16z" /><path d="M32 54V30M10 54h44" /></>,
  'ai-for-manufacturing-and-industry-4-0': <><path className="f" d="M8 54V28l14 9v-9l14 9v-9l6 4V10h9v44z" /><path d="M5 54h54M16 45h5M27 45h5M38 45h5" /></>,
  'ai-for-government-and-smart-governance': <><path className="f" d="M32 8l25 14H7z" /><path className="f" d="M12 22h40v26H12z" /><path d="M20 28v14M32 28v14M44 28v14M7 54h50M10 48h44" /></>,
};

export default function CourseArt({ course }: { course: Course }) {
  return (
    <div className="course-art" data-cat={course.cat} aria-hidden="true">
      <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">{art[course.slug] ?? spark}</svg>
    </div>
  );
}
