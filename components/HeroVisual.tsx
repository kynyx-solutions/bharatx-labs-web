import Image from 'next/image';

const steps = [
  ['Enquiry', '“200 units by Friday?”'],
  ['AI agent', 'Checks stock and price'],
  ['Reply sent', '“Yes, ready. Send a quote?”'],
];

/**
 * Hero visual: teaching photo with a small AI workflow on top. Styles: `.hero-visual` in globals.css.
 * The photo is an illustration, not the real classroom. When a real photo replaces
 * public/images/hero-classroom.jpg, update `alt` too.
 */
export default function HeroVisual() {
  return (
    <figure className="hero-visual">
      <div className="hero-visual__photo">
        <Image src="/images/hero-classroom.jpg" alt="Illustration of a trainer helping a learner at a laptop during an AI class" fill priority sizes="(max-width: 960px) 100vw, 560px" />
      </div>
      <ol className="hero-visual__flow" aria-label="Example AI workflow">
        {steps.map(([h, p]) => <li key={h}><strong>{h}</strong><span>{p}</span></li>)}
      </ol>
    </figure>
  );
}
