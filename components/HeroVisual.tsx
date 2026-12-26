import Image from 'next/image';
import Certificate from './Certificate';

/**
 * Hero visual: teaching photo on the logo colours with a sample certificate in front. Styles: `.hero-visual` in globals.css.
 * The photo is an illustration, not the real classroom. When a real photo replaces
 * public/images/hero-classroom.jpg, update `alt` too.
 */
export default function HeroVisual() {
  return (
    <div className="hero-visual">
      <div className="hero-visual__photo">
        <Image src="/images/hero-classroom.jpg" alt="Illustration of a trainer helping a learner at a laptop during an AI class" fill priority sizes="(max-width: 960px) 100vw, 620px" />
      </div>
      <div className="hero-visual__cert" aria-hidden="true"><Certificate /></div>
    </div>
  );
}
