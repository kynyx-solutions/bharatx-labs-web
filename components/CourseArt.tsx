import type { Course } from '@/lib/data/courses';

type Pair = [string, string];
type Scene =
  | { kind: 'chat'; ask: string; reply: string }
  | { kind: 'doc'; title: string; items: string[] }
  | { kind: 'facts'; title: string; rows: Pair[] }
  | { kind: 'flow'; steps: string[] }
  | { kind: 'code'; lines: string[]; out: string }
  | { kind: 'table'; head: string[]; rows: string[][] }
  | { kind: 'chart'; title: string; value: string; bars: number[] }
  | { kind: 'levels'; title: string; rows: [string, number][] }
  | { kind: 'poster'; title: string; note: string }
  | { kind: 'app'; title: string; field: string; button: string };

/* A small example of what each program produces, with invented sample data. Keys are the courses' `key`. */
const scenes: Record<string, Scene> = {
  'ai-literacy-and-digital-productivity': { kind: 'doc', title: 'Done with AI today', items: ['Inbox sorted', 'Notes summarised', 'Slides drafted'] },
  'chatgpt-and-generative-ai-for-beginners': { kind: 'chat', ask: 'Explain GST in simple words', reply: 'GST is one tax on most goods and services.' },
  'prompt-engineering-masterclass': { kind: 'facts', title: 'My prompt', rows: [['Role', 'Sales manager'], ['Task', 'Write a follow-up'], ['Format', '3 short points']] },
  'ai-tools-for-office-productivity': { kind: 'doc', title: 'Meeting summary', items: ['Budget approved', 'Ravi sends the quote', 'Next call on Monday'] },
  'future-skills-program-ai-iot-blockchain-and-robotics': { kind: 'facts', title: 'Smart room sensor', rows: [['Temperature', '27°C'], ['Humidity', '54%'], ['Fan', 'On']] },
  'generative-ai-application-development-no-code': { kind: 'app', title: 'Recipe helper', field: 'Rice, tomato, paneer', button: 'Suggest a dish' },
  'ai-agent-development-using-no-code-tools': { kind: 'flow', steps: ['New enquiry', 'Check stock', 'Send reply'] },
  'business-automation-using-ai': { kind: 'flow', steps: ['Invoice in', 'Entry made', 'Reminder sent'] },
  'python-for-ai-beginners': { kind: 'code', lines: ['marks = [72, 85, 91]', 'avg = sum(marks) / 3', 'print(round(avg))'], out: '83' },
  'data-analytics-using-excel-and-ai': { kind: 'table', head: ['Month', 'Sales', 'Growth'], rows: [['Apr', '42,000', '–'], ['May', '48,300', '+15%'], ['Jun', '55,545', '+15%']] },
  'power-bi-with-ai-insights': { kind: 'chart', title: 'Sales this month', value: '₹4.8 lakh', bars: [38, 52, 47, 66, 74, 96] },
  'ai-engineering-with-large-language-models-llms': { kind: 'code', lines: ['reply = llm.ask(question)', 'check(reply, sources)', 'send(reply)'], out: 'Reply checked and sent' },
  'agentic-ai-and-autonomous-systems': { kind: 'flow', steps: ['Make a plan', 'Use tools', 'Ask approval'] },
  'retrieval-augmented-generation-rag-and-vector-databases': { kind: 'chat', ask: 'What is our return policy?', reply: '7 days, with the bill. Source: policy, page 3' },
  'mlops-and-ai-model-deployment': { kind: 'facts', title: 'Model health', rows: [['Status', 'Live'], ['Accuracy', '94%'], ['Response', '0.4 sec']] },
  'ai-for-msmes-and-small-businesses': { kind: 'chat', ask: 'Is the shop open on Sunday?', reply: 'Yes, from 10 am to 8 pm.' },
  'ai-powered-digital-marketing': { kind: 'chart', title: 'Leads this week', value: '186', bars: [30, 44, 40, 62, 80, 92] },
  'ai-content-creation-and-social-media': { kind: 'poster', title: 'Diwali sweets, made fresh today', note: 'Order by 5 pm' },
  'ai-for-finance-and-accounting': { kind: 'table', head: ['Bill', 'Amount', 'Status'], rows: [['Rent', '25,000', 'Matched'], ['Power', '6,200', 'Matched'], ['Courier', '1,450', 'Check']] },
  'ai-entrepreneurship-bootcamp': { kind: 'doc', title: 'Test my idea', items: ['Talk to 10 customers', 'Make a sample page', 'Take first orders'] },
  'entrepreneurship-startup-and-innovation-management': { kind: 'facts', title: 'Pitch summary', rows: [['Problem', 'Late deliveries'], ['Customer', 'Local shops'], ['Funding', '₹10 lakh']] },
  'ai-resume-building-and-career-accelerator': { kind: 'levels', title: 'ATS score: 82', rows: [['Skills', 88], ['Keywords', 74], ['Format', 94]] },
  'job-readiness-program-with-ai-communication-and-interview-preparation': { kind: 'chat', ask: 'Tell me about yourself.', reply: 'I am a B.Com graduate who enjoys working with data.' },
  'executive-program-on-ai-leadership-and-digital-transformation': { kind: 'levels', title: '90-day AI roadmap', rows: [['Choose use case', 100], ['Run a pilot', 60], ['Train teams', 30]] },
  'ai-for-teachers-and-educators': { kind: 'doc', title: 'Class 8 lesson plan', items: ['How plants make food', 'Leaf activity', '10-question quiz'] },
  'ai-in-education-and-edtech': { kind: 'levels', title: 'Class progress', rows: [['Maths', 84], ['Science', 72], ['English', 91]] },
  'ai-in-healthcare-and-life-sciences': { kind: 'facts', title: 'Appointment', rows: [['Visit', 'Check-up'], ['Time', '11:30 am'], ['Reminder', 'Sent']] },
  'ai-for-agriculture-and-smart-farming': { kind: 'facts', title: 'Crop advice', rows: [['Soil', 'Dry'], ['Rain', 'Not till Friday'], ['Advice', 'Water today']] },
  'ai-for-manufacturing-and-industry-4-0': { kind: 'levels', title: 'Parts passed', rows: [['Line A', 98], ['Line B', 91], ['Line C', 76]] },
  'ai-for-government-and-smart-governance': { kind: 'facts', title: 'Street light complaint', rows: [['Ward', '12'], ['Sent to', 'Electrical team'], ['Status', 'In progress']] },
};

function picture(s: Scene) {
  switch (s.kind) {
    case 'chat':
      return <div className="mini mini--chat"><p>{s.ask}</p><p>{s.reply}</p></div>;
    case 'doc':
      return <div className="mini"><b>{s.title}</b><ul>{s.items.map((i) => <li key={i}>{i}</li>)}</ul></div>;
    case 'facts':
      return <div className="mini"><b>{s.title}</b>{s.rows.map(([l, v]) => <div key={l} className="mini__row"><span>{l}</span><strong>{v}</strong></div>)}</div>;
    case 'flow':
      return <div className="mini mini--flow">{s.steps.map((t) => <span key={t}>{t}</span>)}</div>;
    case 'code':
      return <div className="mini mini--code">{s.lines.map((l) => <code key={l}>{l}</code>)}<code>{s.out}</code></div>;
    case 'table':
      return <div className="mini mini--table">{[s.head, ...s.rows].flat().map((c, i) => <span key={i}>{c}</span>)}</div>;
    case 'chart':
      return <div className="mini mini--chart"><span>{s.title}</span><b>{s.value}</b><div>{s.bars.map((h) => <i key={h} style={{ height: `${h}%` }} />)}</div></div>;
    case 'levels':
      return <div className="mini"><b>{s.title}</b>{s.rows.map(([l, w]) => <div key={l} className="mini__level">{l}<i><u style={{ width: `${w}%` }} /></i></div>)}</div>;
    case 'poster':
      return <div className="mini mini--poster"><b>{s.title}</b><span>{s.note}</span></div>;
    case 'app':
      return <div className="mini"><b>{s.title}</b><span className="mini__field">{s.field}</span><span className="mini__button">{s.button}</span></div>;
  }
}

/** Picture at the top of a course card. Decorative. Styles: `.course-art` and `.mini` in globals.css. */
export default function CourseArt({ course }: { course: Course }) {
  // eslint-disable-next-line @next/next/no-img-element
  if (course.photo) return <div className="course-art" data-kind="photo"><img src={course.photo} alt="" loading="lazy" /></div>;
  const scene = scenes[course.key] ?? { kind: 'doc', title: course.title, items: ['Learn', 'Practise', 'Submit a project'] };
  return <div className="course-art" data-kind={scene.kind} aria-hidden="true">{picture(scene)}</div>;
}
