// The blog's categories. Posts are in the database, and the texts of the other pages start in lib/content/pages.ts.
export type BlogCat = 'basics' | 'msme' | 'career' | 'tech';
export const blogCats: { id: BlogCat; label: string }[] = [
  { id: 'basics', label: 'AI basics' },
  { id: 'msme', label: 'AI for MSMEs' },
  { id: 'career', label: 'Careers' },
  { id: 'tech', label: 'Tech skills' },
];
