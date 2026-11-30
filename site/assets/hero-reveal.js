/* The before/after hero (index.html, figure[data-reveal]): one client's hair split down the middle, the before on
   the left and the after on the right (all in CSS). This script adds only the parallax: as the page scrolls up, the
   frame trails it at 65% of its speed (desktop, where the frame stands beside the words) and the photographs drift
   inside the frame. One rAF per scroll change, nothing at rest or off screen, nothing under reduced motion. */
const fig = document.querySelector('[data-reveal]');

if (fig && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const hero = fig.closest('section') || fig;
  let raf = 0, onScreen = true;
  const set = (k, v) => fig.style.setProperty(k, v);

  function frame() {
    raf = 0;
    const h = fig.getBoundingClientRect().height;
    const scrolled = Math.max(0, -hero.getBoundingClientRect().top);
    const t = Math.min(1, scrolled / innerHeight);
    set('--fy', innerWidth >= 1024 ? `${Math.min(scrolled * 0.35, innerHeight * 0.4).toFixed(1)}px` : '0px');
    set('--py', `${Math.min(scrolled * 0.07, h * 0.055).toFixed(1)}px`);
    set('--ps', (1.03 - 0.03 * t).toFixed(3));
  }
  function schedule() { if (!raf && onScreen) raf = requestAnimationFrame(frame); }

  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; if (onScreen) schedule(); }).observe(hero);
  schedule();
}
