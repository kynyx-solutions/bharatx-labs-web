import type { Course } from './data/courses';
import { site } from './site';

/** Lengths that Google usually shows in full. */
export const TITLE_MAX = 60;
export const DESCRIPTION_MAX = 160;

/** Added to titles that do not name the site themselves. */
export const withSite = (title: string) => (title.includes(site.name) ? title : `${title} | ${site.name}`);
export const cut = (s: string, max: number) => (s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s);

export const courseEnding = (days: number) => `${days}-day certification program at NSIC Technical Services Centre, Okhla, New Delhi.`;
export const courseDescription = (c: Pick<Course, 'blurb' | 'days'>) => `${c.blurb} ${courseEnding(c.days)}`;

/** Remarks for the admin about a title and description as Google gets them. */
export function seoNotes(title: string, description: string) {
  return [
    title.length > TITLE_MAX && 'title is long and may be cut',
    !description ? 'description is missing' : description.length > DESCRIPTION_MAX ? 'description is long and may be cut' : description.length < 70 && 'description is short',
  ].filter((v): v is string => Boolean(v));
}
