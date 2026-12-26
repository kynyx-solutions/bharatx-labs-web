import Link from 'next/link';
import { slugify, type Course } from '@/lib/data/courses';

const agent = (
  <div className="build-phone">
    <div className="build-phone__bar"><i />Your shop<small>AI agent</small></div>
    <p>Do you have the blue kurta in size L?</p>
    <p data-me>Yes, 3 left in L. It is ₹899 with free delivery.</p>
    <p>Great, book one for me</p>
    <p data-me>Done. Your order will reach you by Thursday.</p>
  </div>
);

const bars = [38, 52, 47, 66, 74, 96];
const dashboard = (
  <div className="build-dash">
    <div className="build-dash__kpis">
      {[['Sales this month', '₹4.8 lakh'], ['Orders', '312'], ['Repeat buyers', '41%']].map(([l, v]) => <div key={l}><small>{l}</small><b>{v}</b></div>)}
    </div>
    <div className="build-dash__chart">
      {bars.map((h, i) => <span key={h}><i style={{ height: `${h}%` }} /><small>{['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'][i]}</small></span>)}
    </div>
    <p><b>AI insight</b> June is your best month so far. Weekend orders drive most of the growth.</p>
  </div>
);

const diya = (
  <svg viewBox="0 0 200 150" fill="none">
    <circle cx="100" cy="62" r="56" fill="#f87808" opacity=".28" />
    <circle cx="100" cy="62" r="38" fill="#f87808" opacity=".45" />
    <path d="M100 14c20 26 24 40 14 54-6 8-22 8-28 0-10-14-6-28 14-54z" fill="#ffd27a" />
    <path d="M100 40c9 13 10 20 5 27-3 4-8 4-10 0-5-7-4-14 5-27z" fill="#fff" />
    <path d="M28 82c22 9 122 9 144 0-4 34-34 52-72 52S32 116 28 82z" fill="#f87808" />
    <path d="M28 82c22 9 122 9 144 0-22-8-122-8-144 0z" fill="#ffb25e" />
    <g fill="#fff0df"><circle cx="66" cy="107" r="4" /><circle cx="89" cy="113" r="4" /><circle cx="111" cy="113" r="4" /><circle cx="134" cy="107" r="4" /></g>
  </svg>
);
const poster = (
  <div className="build-posters">
    <div className="build-poster build-poster--alt"><b>Gift boxes from ₹499</b>{diya}</div>
    <div className="build-poster">{diya}<b>Diwali sweets, made fresh today</b><small>Order by 5 pm for same-day delivery</small></div>
  </div>
);

const resume = (
  <div className="build-resume">
    <span className="build-resume__score"><b>82</b>ATS score</span>
    <strong>Ananya Sharma</strong>
    <small>Data Analyst · New Delhi</small>
    <h4>Skills</h4>
    <div className="build-resume__tags">{['Excel', 'Power BI', 'SQL', 'Prompting'].map((t) => <i key={t}>{t}</i>)}</div>
    <h4>Projects</h4>
    <p>Built a sales dashboard for a local store and cut weekly reporting from one day to one hour.</p>
    <h4>Certification</h4>
    <p>Power BI with AI Insights, BharatX Labs</p>
  </div>
);

/* [tile style, heading, picture, starting title of the course, which gives its web address] */
const projects = [
  ['agent', 'An AI agent that replies to customers', agent, 'AI Agent Development using No-Code Tools'],
  ['dash', 'A sales dashboard that explains itself', dashboard, 'Power BI with AI Insights'],
  ['poster', 'Posters for a real campaign', poster, 'AI Content Creation & Social Media'],
  ['resume', 'A resume built for ATS checks', resume, 'AI Resume Building & Career Accelerator'],
] as const;

/** Example learner projects with invented sample data. Styles: `.build` in globals.css. */
export default function BuildShowcase({ courses }: { courses: Course[] }) {
  return (
    <div className="build" data-anim="cards">
      {projects.map(([kind, title, art, courseTitle]) => {
        const course = courses.find((c) => c.key === slugify(courseTitle));
        return (
          <article key={kind} className="build__tile" data-kind={kind}>
            <div className="build__text">
              <h3>{title}</h3>
              {course ? <><Link href={`/academy/${course.slug}`}>{course.title}</Link><span>{course.days} days</span></> : <Link href="/academy">See our courses</Link>}
            </div>
            <div className="build__art" aria-hidden="true">{art}</div>
          </article>
        );
      })}
    </div>
  );
}
