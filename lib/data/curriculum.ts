// Source: Course_Curriculumn (1).xlsx — NSIC Technical Services Centre master curriculum.
// Note: module 17 read "Power BI & Table" in the sheet; corrected to Tableau.
export const modules: [string, number][] = [
  ['Foundation Digital Skills', 12],
  ['AI Fundamentals', 14],
  ['Prompt Engineering', 12],
  ['Generative AI Applications', 15],
  ['AI Productivity Tools', 12],
  ['AI for Business & MSMEs', 10],
  ['No-Code AI Automation', 20],
  ['AI Agents & Business Workflows', 20],
  ['Career Readiness', 10],
  ['Capstone Project', 20],
  ['AI-Powered Digital Marketing & Content Creation', 25],
  ['Data Analytics using Excel, SQL & Power BI', 12],
  ['Python Programming for AI & Data Science', 15],
  ['Cloud Computing using AWS, Azure & Google Cloud', 12],
  ['Full Stack Web Development with AI Tools', 10],
  ['UI/UX Design with AI Tools', 20],
  ['Business Analytics using Power BI & Tableau', 20],
  ['AI for Finance, Accounting & Banking', 10],
  ['Entrepreneurship, Startup & Innovation Management', 20],
  ['Job Readiness Program with AI, Communication & Interview Preparation', 12],
];

export const totalHours = modules.reduce((sum, [, h]) => sum + h, 0);
