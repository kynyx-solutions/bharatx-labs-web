/** The kinds of fields a page's content is made of. The admin's form and the checks before saving both follow them. */
import { safeHref } from '@/lib/post-doc';

export type Button = { label: string; href: string };
export type Photo = { src: string; alt: string };
type Kind = 'text' | 'long' | 'lines' | 'number' | 'date' | 'email' | 'phone' | 'link' | 'choice' | 'button' | 'photo' | 'courses' | 'list';
type More = {
  hint?: string;
  max?: number;
  /** Shown to the admin as missing while it is empty */
  need?: boolean;
  /** The page cannot be published without it */
  required?: boolean;
  /** **bold** and [links](/address) work in it */
  mark?: boolean;
  /** Links: only to a YouTube video */
  video?: boolean;
};
export type Field<T = unknown> = More & {
  kind: Kind; label: string; start: T; options?: Record<string, string>;
  /** Lists: the fields of one item, what one item is called, and which of its fields must be filled before visitors see it */
  fields?: Fields; item?: string; must?: string[];
  /** Lists: the design has a place for each item, so none can be added, removed or moved */
  fixed?: boolean;
};
export type Fields = Record<string, Field<any>>;
export type Values<F extends Fields> = { [K in keyof F]: F[K] extends Field<infer T> ? T : never };
export type Section = { title: string; note?: string; fields: Fields };
export type Sections = Record<string, Section>;
export type SectionValues<S extends Sections> = { [K in keyof S]: Values<S[K]['fields']> };

export const text = (label: string, start = '', more: More = {}): Field<string> => ({ kind: 'text', label, start, max: 200, ...more });
export const long = (label: string, start = '', more: More = {}): Field<string> => ({ kind: 'long', label, start, max: 2000, ...more });
export const lines = (label: string, start: string[] = [], more: More = {}): Field<string[]> => ({ kind: 'lines', label, start, max: 30, ...more });
export const number = (label: string, start: number, more: More = {}): Field<number> => ({ kind: 'number', label, start, max: 1000, ...more });
export const date = (label: string, more: More = {}): Field<string> => ({ kind: 'date', label, start: '', ...more });
export const email = (label: string, more: More = {}): Field<string> => ({ kind: 'email', label, start: '', ...more });
export const phone = (label: string, more: More = {}): Field<string> => ({ kind: 'phone', label, start: '', ...more });
export const web = (label: string, more: More = {}): Field<string> => ({ kind: 'link', label, start: '', ...more });
export const button = (label: string, words = '', href = ''): Field<Button> => ({ kind: 'button', label, start: { label: words, href } });
export const photo = (label: string, src = '', alt = '', more: More = {}): Field<Photo> => ({ kind: 'photo', label, start: { src, alt }, ...more });
export const choice = <T extends string>(label: string, options: Record<T, string>): Field<T> => ({ kind: 'choice', label, start: Object.keys(options)[0] as T, options });
/** Courses by their key, which stays the same when a course gets a new title or address. `max`: how many. */
export const courses = (label: string, start: string[] = [], max = 1): Field<string[]> => ({ kind: 'courses', label, start, max });

type ListMore = { need?: boolean; hint?: string; must?: string[]; fixed?: boolean; max?: number };
export const list = <F extends Fields>(label: string, item: string, fields: F, start: Partial<Values<F>>[] = [], more: ListMore = {}): Field<Values<F>[]> => ({
  kind: 'list', label, item, fields, start: start.map((s) => ({ ...blank(fields), ...s })), max: 60, must: [Object.keys(fields)[0]], ...more,
});

export const blank = <F extends Fields>(fields: F) => Object.fromEntries(Object.entries(fields).map(([k, f]) => [k, f.start])) as Values<F>;
export const startValues = <S extends Sections>(sections: S) => Object.fromEntries(Object.entries(sections).map(([k, s]) => [k, blank(s.fields)])) as SectionValues<S>;

/** Nothing was filled in. A choice always has a value, so it does not count. */
export function isEmpty(f: Field, v: unknown): boolean {
  switch (f.kind) {
    case 'choice': return true;
    case 'button': return !(v as Button).label && !(v as Button).href;
    case 'photo': return !(v as Photo).src;
    case 'list': return (v as Values<Fields>[]).every((item) => isEmptyItem(f.fields!, item));
    case 'lines': case 'courses': return (v as string[]).length === 0;
    default: return v === '';
  }
}
export const isEmptyItem = (fields: Fields, item: Values<Fields>) => Object.entries(fields).every(([k, f]) => isEmpty(f, item[k]));
/** An item is on the website once these fields are filled. */
export const missingIn = (f: Field, item: Values<Fields>) => (f.must ?? []).filter((k) => isEmpty(f.fields![k], item[k])).map((k) => f.fields![k].label);

/** Words that change by themselves. */
export const tokens: Record<string, string> = {
  programs: 'number of courses', seats: 'seats per batch', time: 'class time', venue: 'address of the training centre', partner: 'official AI partner line',
  modules: 'number of curriculum modules', hours: 'curriculum hours',
  email: 'main email', support: 'learner support email', verify: 'certificate checks email', careers: 'careers email', media: 'media email',
};

/** A problem with what was typed. The message is shown to the admin. */
export class ContentError extends Error {}

const str = (v: unknown) => (typeof v === 'string' ? v.replace(/\u0000/g, '').replace(/\r\n?/g, '\n').trim() : '');
const isPhoto = (src: string, starts: string[]) => /^\/media\/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(src) || starts.includes(src);
const youtube = /^https:\/\/((www|m)\.)?(youtube\.com|youtu\.be)\//;

function limited(v: unknown, f: Field, where: string) {
  const s = f.kind === 'text' ? str(v).replace(/\s*\n\s*/g, ' ') : str(v);
  if (s.length > f.max!) throw new ContentError(`${where}: use at most ${f.max} characters.`);
  for (const [, token] of s.matchAll(/\{(\w+)\}/g)) if (!(token in tokens)) throw new ContentError(`${where}: {${token}} is not a word the website can fill in. Remove the brackets.`);
  return s;
}
function address(v: unknown, where: string) {
  const typed = str(v);
  if (!typed) return '';
  const href = safeHref(typed) ?? safeHref(/^[^\s:/]+\.[^\s:/]+(\/\S*)?$/.test(typed) ? `https://${typed}` : null);
  if (!href || /\s/.test(href)) throw new ContentError(`${where}: this is not a web address. Use /contact for a page of this website, or https://… for another one.`);
  return href;
}

function cleanField(f: Field, raw: unknown, where: string, starts: string[]): unknown {
  switch (f.kind) {
    case 'text': case 'long': return limited(raw, f, where);
    case 'lines': {
      const all = (Array.isArray(raw) ? raw : []).map((l) => limited(l, { ...f, kind: 'text', max: 300 }, where)).filter(Boolean);
      if (all.length > f.max!) throw new ContentError(`${where}: use at most ${f.max} lines.`);
      return all;
    }
    case 'number': {
      const n = Number(raw);
      if (!Number.isInteger(n) || n < 1 || n > f.max!) throw new ContentError(`${where}: enter a whole number from 1 to ${f.max}.`);
      return n;
    }
    case 'date': {
      const s = str(raw);
      if (s && (!/^\d{4}-\d{2}-\d{2}$/.test(s) || new Date(`${s}T00:00:00Z`).toJSON()?.slice(0, 10) !== s)) throw new ContentError(`${where}: choose a valid date.`);
      return s;
    }
    case 'email': {
      const s = str(raw);
      if (s && (s.length > 160 || !/^[^@\s,;<>"()[\]]+@[^@\s,;<>"()[\]]+\.[^@\s,;<>"()[\]]+$/.test(s))) throw new ContentError(`${where}: enter a valid email address.`);
      return s;
    }
    case 'phone': {
      const s = str(raw);
      if (s && (!/^[+\d][\d\s()-]*$/.test(s) || !/^\d{10,15}$/.test(s.replace(/\D/g, '')))) throw new ContentError(`${where}: enter one phone number with 10 to 15 digits.`);
      return s;
    }
    case 'link': {
      const s = address(raw, where);
      if (s && f.video && !youtube.test(s)) throw new ContentError(`${where}: paste the link of a YouTube video.`);
      return s;
    }
    case 'choice': return (raw as string) in f.options! ? raw : f.start;
    case 'button': {
      const b = raw as Partial<Button> | null;
      const value = { label: limited(b?.label, { ...f, kind: 'text', max: 60 }, where), href: address(b?.href, where) };
      if (value.label && !value.href) throw new ContentError(`${where}: say where the button leads.`);
      return value;
    }
    case 'photo': {
      const p = raw as Partial<Photo> | null;
      const src = str(p?.src);
      if (src && !isPhoto(src, starts)) throw new ContentError(`${where}: add the photo again.`);
      return { src, alt: src ? limited(p?.alt, { ...f, kind: 'text', max: 200 }, where) : '' };
    }
    case 'courses': return Array.from(new Set((Array.isArray(raw) ? raw : []).map(str).filter((s) => /^[a-z0-9-]{1,120}$/.test(s)))).slice(0, f.max);
    case 'list': {
      const items = Array.isArray(raw) ? raw : [];
      if (items.length > f.max!) throw new ContentError(`${where}: use at most ${f.max} items.`);
      const cleaned = items.map((item, i) => cleanFields(f.fields!, item, `${where}, ${f.item} ${i + 1}`, starts));
      if (f.fixed) return (f.start as unknown[]).map((s, i) => cleaned[i] ?? s);
      return cleaned.filter((item) => !isEmptyItem(f.fields!, item));
    }
  }
}
const cleanFields = (fields: Fields, raw: unknown, where: string, starts: string[]) =>
  Object.fromEntries(Object.entries(fields).map(([k, f]) => [k, cleanField(f, (raw as Record<string, unknown> | null)?.[k], `${where}, ${f.label}`, starts)]));

/** Photos that came with the website. Any other photo must be uploaded. */
const startPhotos = (sections: Sections) => Array.from(new Set(JSON.stringify(startValues(sections)).match(/\/(images|logos)\/[\w./-]+/g) ?? []));

/** Checks what the admin sent and keeps only what the page has a place for. Throws ContentError. */
export function clean<S extends Sections>(sections: S, raw: unknown) {
  const starts = startPhotos(sections);
  return Object.fromEntries(Object.entries(sections).map(([k, s]) => [k, cleanFields(s.fields, (raw as Record<string, unknown> | null)?.[k], s.title, starts)])) as SectionValues<S>;
}

/** Calls `visit` for every field, also inside list items. */
function walk(fields: Fields, values: Values<Fields>, where: string, visit: (f: Field, v: unknown, where: string) => void) {
  for (const [k, f] of Object.entries(fields)) {
    visit(f, values[k], `${where}, ${f.label}`);
    if (f.kind === 'list') (values[k] as Values<Fields>[]).forEach((item, i) => walk(f.fields!, item, `${where}, ${f.item} ${i + 1}`, visit));
  }
}

/** What must be put right before publishing: empty required fields, and [notes to fill in]. '' when ready. */
export function notReady(sections: Sections, values: SectionValues<Sections>) {
  let problem = '';
  for (const [k, s] of Object.entries(sections)) {
    walk(s.fields, values[k], s.title, (f, v, where) => {
      if (problem) return;
      if (f.required && isEmpty(f, v)) problem = `${where}: this cannot be empty.`;
      const words = f.kind === 'list' ? '' : f.kind === 'button' ? (v as Button).label : f.kind === 'photo' ? (v as Photo).alt : Array.isArray(v) ? v.join('\n') : String(v);
      const note = /\[[^\]\n]*\](?!\()/.exec(words);
      if (note) problem = `${where}: “${note[0]}” is still a note. Replace it, or empty the field to leave it off the website.`;
    });
  }
  return problem;
}

/** Names of the details that are still missing. */
export const missing = (sections: Sections, values: SectionValues<Sections>) =>
  Object.entries(sections).flatMap(([k, s]) => Object.entries(s.fields).filter(([id, f]) => f.need && (f.kind === 'list' ? !(values[k][id] as Values<Fields>[]).some((item) => missingIn(f, item).length === 0) : isEmpty(f, values[k][id]))).map(([, f]) => f.label));

/** Saved values with anything the page has gained since then. */
export const merge = <S extends Sections>(sections: S, saved: unknown): SectionValues<S> => {
  const start = startValues(sections);
  if (!saved) return start;
  const from = saved as Record<string, Record<string, unknown> | undefined>;
  return Object.fromEntries(Object.entries(sections).map(([k, s]) => [k, Object.fromEntries(Object.entries(s.fields).map(([id, f]) => {
    const v = from[k]?.[id] ?? start[k][id];
    return [id, f.kind === 'list' ? (v as object[]).map((item) => ({ ...blank(f.fields!), ...item })) : v];
  }))])) as SectionValues<S>;
};

/** What visitors get: unfinished list items left out, and {words} filled in. `marked` is used where links work. */
export function forVisitors<S extends Sections>(sections: S, values: SectionValues<S>, words: Record<string, { plain: string; marked?: string }>) {
  const fill = (s: string, mark?: boolean) => s.replace(/\{(\w+)\}/g, (all, k) => (words[k] ? (mark && words[k].marked) || words[k].plain : all));
  const one = (f: Field, v: unknown): unknown => {
    if (f.kind === 'text' || f.kind === 'long') return fill(v as string, f.mark);
    if (f.kind === 'lines') return (v as string[]).map((l) => fill(l, f.mark));
    if (f.kind === 'button') return { ...(v as Button), label: fill((v as Button).label) };
    if (f.kind === 'list') return (v as Values<Fields>[]).filter((item) => f.fixed || missingIn(f, item).length === 0).map((item) => each(f.fields!, item));
    return v;
  };
  const each = (fields: Fields, item: Values<Fields>) => Object.fromEntries(Object.entries(fields).map(([k, f]) => [k, one(f, item[k])]));
  return Object.fromEntries(Object.entries(sections).map(([k, s]) => [k, each(s.fields, values[k])])) as SectionValues<S>;
}

/** JSON with the keys in order, because the database does not keep the order in which they were saved. */
const sorted = (v: unknown) => JSON.stringify(v, (_, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([m], [n]) => (m < n ? -1 : 1))) : x));

/** Titles of the parts that differ. */
export const changedParts = (sections: Sections, a: SectionValues<Sections>, b: SectionValues<Sections>) => Object.entries(sections).filter(([k]) => sorted(a[k]) !== sorted(b[k])).map(([, s]) => s.title);

/** Text without **bold** and [links](/address), for Google. */
export const plain = (s: string) => s.replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[([^\]]+)\]\([^)\s]+\)/g, '$1');
