'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { slugify, type Course } from '@/lib/data/courses';
import CourseArt from './CourseArt';

/* Courses are found by web address, made from these starting titles. Archived ones are left out. */
const learners = [
  {
    id: 'student', who: 'Student or job seeker', goal: 'Build skills that help you get hired.',
    icon: <><path d="M10 18v11c0 4 6 7 14 7s14-3 14-7V18" /><path d="M24 7l21 10-21 10L3 17zM41 19v13" /></>,
    titles: ['Python for AI Beginners', 'Data Analytics using Excel & AI', 'AI Resume Building & Career Accelerator'],
  },
  {
    id: 'professional', who: 'Working professional', goal: 'Finish work faster and grow in your role.',
    icon: <><rect x="5" y="15" width="38" height="26" rx="4" /><path d="M17 15v-4a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v4M5 26h38M24 23v6" /></>,
    titles: ['Prompt Engineering Masterclass', 'AI Tools for Office Productivity', 'Power BI with AI Insights'],
  },
  {
    id: 'owner', who: 'Business owner', goal: 'Use AI to market, sell and serve customers.',
    icon: <><path d="M9 23v18h30V23M20 41V30h8v11" /><path d="M9 7h30l5 11a5 5 0 0 1-10 0 5 5 0 0 1-10 0 5 5 0 0 1-10 0 5 5 0 0 1-10 0z" /></>,
    titles: ['AI for MSMEs & Small Businesses', 'Business Automation using AI', 'AI Powered Digital Marketing'],
  },
  {
    id: 'teacher', who: 'Teacher or trainer', goal: 'Plan, teach and assess with AI.',
    icon: <><rect x="5" y="7" width="38" height="25" rx="3" /><path d="M16 41l3-9M32 41l-3-9M13 24l6-9 6 9M30 16h6M30 23h6" /></>,
    titles: ['AI for Teachers & Educators', 'AI in Education & EdTech', 'ChatGPT & Generative AI for Beginners'],
  },
];

/**
 * Course picker by kind of learner. Once on screen it shows each learner in turn, one round only, and stops as soon
 * as the visitor points at it, focuses it or picks a tab. The timer is the CSS animation on `.picker__timer`, so it
 * never runs with reduced motion. Styles: `.picker` in globals.css.
 */
export default function LearnerPaths({ courses }: { courses: Course[] }) {
  const paths = learners
    .map((p) => ({ ...p, courses: p.titles.flatMap((t) => courses.find((c) => c.key === slugify(t)) ?? []) }))
    .filter((p) => p.courses.length > 0);
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setAuto(true);
      io.disconnect();
    }, { threshold: 0.4 });
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);

  const stop = () => setAuto(false);

  function next() {
    if (active === paths.length - 1) stop();
    setActive((active + 1) % paths.length);
  }

  function onKeyDown(e: KeyboardEvent) {
    const move = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!move) return;
    e.preventDefault();
    const to = (active + move + paths.length) % paths.length;
    stop();
    setActive(to);
    document.getElementById(`picker-tab-${paths[to].id}`)?.focus();
  }

  return (
    <div ref={root} className="picker" data-anim="picker" onPointerEnter={stop} onPointerDown={stop} onFocus={stop}>
      <div role="tablist" aria-label="I am a" className="picker__tabs" onKeyDown={onKeyDown}>
        {paths.map((p, i) => (
          <button key={p.id} id={`picker-tab-${p.id}`} type="button" role="tab" className="picker__tab" data-tone={p.id} aria-selected={i === active} aria-controls={`picker-panel-${p.id}`} tabIndex={i === active ? 0 : -1} onClick={() => { stop(); setActive(i); }}>
            <svg aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">{p.icon}</svg>
            {p.who}
            {auto && i === active && <i className="picker__timer" onAnimationEnd={next} />}
          </button>
        ))}
      </div>
      <div className="picker__stage">
        {paths.map((p, i) => (
          <div key={p.id} id={`picker-panel-${p.id}`} role="tabpanel" aria-labelledby={`picker-tab-${p.id}`} className="picker__panel" data-tone={p.id} data-on={i === active}>
            <div className="picker__intro">
              <h3>{p.goal}</h3>
              <p>{p.courses.length === 1 ? 'Start with this course.' : `Start with one of these ${p.courses.length} courses, or take them all in ${p.courses.reduce((sum, c) => sum + c.days, 0)} class days.`}</p>
            </div>
            <ul className="picker__cards">
              {p.courses.map((c) => (
                <li key={c.slug}>
                  <Link href={`/academy/${c.slug}`} className="pick-card">
                    <CourseArt course={c} />
                    <strong>{c.title}</strong>
                    <span>{c.days} days<svg aria-hidden="true" width="22" height="14" viewBox="0 0 22 14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 7h19M14 1l6 6-6 6" /></svg></span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
