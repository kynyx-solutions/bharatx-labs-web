import type { Photo as Value } from '@/lib/content/fields';
import Certificate from './Certificate';
import Photo from './Photo';

/** Hero visual: teaching photo on the logo colours with a sample certificate in front. Styles: `.hero-visual` in globals.css. */
export default function HeroVisual({ photo }: { photo: Value }) {
  return (
    <div className="hero-visual">
      <div className="hero-visual__photo">
        {photo.src && <Photo photo={photo} priority sizes="(max-width: 960px) 100vw, 620px" />}
      </div>
      <div className="hero-visual__cert" aria-hidden="true"><Certificate /></div>
    </div>
  );
}
