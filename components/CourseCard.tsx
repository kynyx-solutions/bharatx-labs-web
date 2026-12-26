import Link from 'next/link';
import { categoryShort, type Course } from '@/lib/data/courses';
import CourseArt from './CourseArt';

export default function CourseCard({ course, paper = false }: { course: Course; paper?: boolean }) {
  return (
    <article className={`card course-card ${paper ? 'card--paper' : ''}`}>
      <CourseArt course={course} />
      <div className="course-card__top">
        <span className="course-card__cat">{categoryShort(course.cat)}</span>
        <span className="chip chip--ink">{course.level}</span>
      </div>
      <h3 className="h3" style={{ fontSize: 21 }}>{course.title}</h3>
      <p className="course-card__blurb">{course.blurb}</p>
      <div className="row" style={{ gap: 8 }}>
        <span className="chip chip--strong">{course.days} days</span>
        <span className="chip">Regular / Weekend</span>
        <span className="chip">Certificate</span>
        <span className="chip chip--perk">+ Free AI Resume</span>
      </div>
      <div className="course-card__foot">
        <span style={{ fontWeight: 600 }}>[PRICE]</span>
        <Link href={`/academy/${course.slug}`} className="btn btn--accent btn--sm">View program</Link>
      </div>
    </article>
  );
}
