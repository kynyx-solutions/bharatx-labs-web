import Link from 'next/link';
import { categoryShort, type Course } from '@/lib/data/courses';
import { formatFee } from '@/lib/format';
import CourseArt from './CourseArt';

export default function CourseCard({ course }: { course: Course }) {
  return (
    <article className="card course-card">
      <CourseArt course={course} />
      <div className="course-card__top">
        <span className="course-card__cat">{categoryShort(course.cat)}</span>
        <span className="chip chip--ink">{course.level}</span>
      </div>
      <h3 className="h3" style={{ fontSize: 21 }}>{course.title}</h3>
      <p className="course-card__blurb">{course.blurb}</p>
      <p className="course-card__facts"><strong>{course.days} days</strong> · Regular / Weekend · Certificate</p>
      <span className="chip chip--perk" style={{ alignSelf: 'flex-start' }}>+ Free AI Resume</span>
      <div className="course-card__foot">
        <span style={{ fontWeight: 600 }}>{course.fee === null ? 'Ask for the fee' : formatFee(course.fee)}</span>
        <Link href={`/academy/${course.slug}`} className="btn btn--accent btn--sm">View program</Link>
      </div>
    </article>
  );
}
