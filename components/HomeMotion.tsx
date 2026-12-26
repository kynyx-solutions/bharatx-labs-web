'use client';

import { useEffect } from 'react';

/** Starts the scroll animations (homepage and /solutions) on `[data-anim]` blocks. Styles: "Scroll motion" in globals.css. */
export default function HomeMotion() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const frames = new Set<number>();
    const countUp = (el: HTMLElement) => {
      const end = Number(el.textContent);
      if (!Number.isFinite(end)) return;
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(Math.max((now - start) / 1200, 0), 1);
        el.textContent = String(Math.round(end * (1 - (1 - t) ** 3)));
        if (t < 1) frames.add(requestAnimationFrame(tick));
      };
      frames.add(requestAnimationFrame(tick));
    };

    const io = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        const el = target as HTMLElement;
        io.unobserve(el);
        el.dataset.motion = 'in';
        if (el.dataset.anim === 'count') countUp(el);
      }
    }, { rootMargin: '0px 0px -12% 0px' });

    // Blocks already on screen (or above it) stay as they are, so nothing flashes.
    document.querySelectorAll<HTMLElement>('[data-anim]').forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.dataset.motion = 'wait';
      io.observe(el);
    });

    return () => {
      io.disconnect();
      frames.forEach(cancelAnimationFrame);
    };
  }, []);

  return null;
}
