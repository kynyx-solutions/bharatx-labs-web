import type { Metadata } from 'next';
import { Suspense } from 'react';
import EnrollFlow from '@/components/EnrollFlow';
import { publicBatches } from '@/lib/server/batches';
import { content } from '@/lib/server/content';
import Marked from '@/components/Marked';
import { flagshipCourse, publicCourses } from '@/lib/server/courses';

export const metadata: Metadata = { title: 'Enroll', robots: { index: false } };

export default async function EnrollPage() {
  const [batches, courses, program, { hero }] = await Promise.all([publicBatches(), publicCourses(), flagshipCourse(), content('enroll')]);
  const titles = Object.fromEntries([...courses, ...(program ? [program] : [])].map((c) => [c.slug, c.title]));
  return (
    <section className="section" style={{ paddingTop: 48 }}>
      <div className="container" style={{ maxWidth: 1120 }}>
        <h1 className="h1" style={{ fontSize: 'clamp(34px, 4vw, 52px)' }}>{hero.title}</h1>
        <p className="muted" style={{ margin: '8px 0 32px', fontSize: 17 }}><Marked>{hero.text}</Marked></p>
        <Suspense fallback={null}><EnrollFlow batches={batches.filter((b) => b.seatsLeft > 0)} titles={titles} /></Suspense>
      </div>
    </section>
  );
}
