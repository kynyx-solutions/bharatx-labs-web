import Image from 'next/image';
import type { Photo as Value } from '@/lib/content/fields';

/** Fills its box, which needs `position: relative`. Photos added in the admin are already small, so they are sent as they are. */
export default function Photo({ photo, sizes, priority }: { photo: Value; sizes: string; priority?: boolean }) {
  return <Image src={photo.src} alt={photo.alt} fill sizes={sizes} priority={priority} unoptimized={photo.src.startsWith('/media/')} style={{ objectFit: 'cover' }} />;
}

/** Round or square picture of a person. Without a photo, their initials. */
export function Face({ photo, name, size }: { photo: Value; name: string; size?: number }) {
  const initials = name.split(/\s+/).filter((w) => /^\p{L}/u.test(w)).slice(0, 2).map((w) => Array.from(w)[0]).join('').toUpperCase();
  return (
    <div className="face" style={size ? { width: size, borderRadius: '50%', fontSize: size * 0.36 } : undefined}>
      {photo.src ? <Photo photo={{ ...photo, alt: photo.alt || name }} sizes={size ? `${size}px` : '(max-width: 600px) 100vw, 300px'} /> : <span aria-hidden="true">{initials}</span>}
    </div>
  );
}
