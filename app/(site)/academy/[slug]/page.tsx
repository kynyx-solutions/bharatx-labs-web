import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import CourseView from '@/components/CourseView';
import { courseDescription } from '@/lib/seo';
import { publicCourse, publicCourses } from '@/lib/server/courses';
import { buildMetadata } from '@/lib/server/seo';
import { movedTo } from '@/lib/server/slugs';

type Props = { params: { slug: string } };

export async function generateStaticParams() {
  return (await publicCourses()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await publicCourse(params.slug);
  if (!c) return {};
  return buildMetadata({ path: `/academy/${c.slug}`, title: c.seo_title || c.title, description: c.seo_description || courseDescription(c), image: c.photo });
}

export default async function CoursePage({ params }: Props) {
  const course = await publicCourse(params.slug);
  if (!course) {
    const moved = await movedTo('course', params.slug);
    if (moved) permanentRedirect(`/academy/${moved.slug}`);
    notFound();
  }
  const related = (await publicCourses()).filter((c) => c.cat === course.cat && c.slug !== course.slug).slice(0, 3);
  return <CourseView course={course} related={related} />;
}
