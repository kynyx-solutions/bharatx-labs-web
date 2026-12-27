'use client';

import { usePathname } from 'next/navigation';

/** Above the website while the admin looks at drafts. Plain links, because opening them switches the preview off. */
export default function PreviewBar({ pages }: { pages: { id: string; path: string }[] }) {
  const path = usePathname();
  const page = pages.find((p) => p.path === path);
  return (
    <div className="preview-bar" role="status">
      <strong>Preview of your saved changes</strong>
      <span>Visitors do not see them until you publish.</span>
      <a href={`/admin/preview/website?leave=${page?.id ?? 'publish'}`}>{page ? 'Back to editing' : 'Leave the preview'}</a>
    </div>
  );
}
