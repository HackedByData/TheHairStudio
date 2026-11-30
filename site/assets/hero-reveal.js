/* The reveal hero (index.html, figure[data-reveal]): the after photograph fills the frame and the before shows
   through a soft round spotlight. A mouse over the frame moves the spotlight (and opens it a little wider), so the
   visitor can look at the hair as it was anywhere they point; scrolling closes the spotlight over the first 75% of a
   screen, ending on the after alone. The frame trails the page at 65% of its speed and the photographs drift inside
   it (parallax). One rAF per change, nothing runs at rest or off screen. Under reduced motion it does nothing: the
   CSS shows a still split, before left and after right. */
const fig = document.querySelector('[data-reveal]');
const still = matchMedia('(prefers-reduced-motion: reduce)');

if (fig && !still.matches) {
  const hero = fig.closest('section') || fig;
  const home = { x: 0.5, y: 0.42 };
  let target = { ...home }, cur = { ...home }, hover = false, raf = 0, onScreen = true;
  const set = (k, v) => fig.style.setProperty(k, v);

  function frame() {
    raf = 0;
    const box = fig.getBoundingClientRect();
    const scrolled = Math.max(0, -hero.getBoundingClientRect().top);
    const t = Math.min(1, scrolled / (innerHeight * 0.75));
    const p = t * t * (3 - 2 * t);
    const r0 = box.width * (hover ? 0.3 : 0.24);
    cur.x += (target.x - cur.x) * 0.16;
    cur.y += (target.y - cur.y) * 0.16;
    set('--x', `${(cur.x * 100).toFixed(2)}%`);
    set('--y', `${(cur.y * 100).toFixed(2)}%`);
    set('--r', `${(r0 * (1 - p)).toFixed(1)}px`);
    set('--p', p.toFixed(3));
    // the frame trails the page (desktop, where it stands beside the words); the photographs drift inside it
    set('--fy', innerWidth >= 1024 ? `${Math.min(scrolled * 0.35, innerHeight * 0.4).toFixed(1)}px` : '0px');
    set('--py', `${Math.min(scrolled * 0.07, box.height * 0.055).toFixed(1)}px`);
    set('--ps', (1.03 - 0.03 * p).toFixed(3));
    // keep easing until the spotlight has caught up with the pointer
    if (Math.abs(target.x - cur.x) > 0.001 || Math.abs(target.y - cur.y) > 0.001) schedule();
  }
  function schedule() { if (!raf && onScreen) raf = requestAnimationFrame(frame); }

  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  fig.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const b = fig.getBoundingClientRect();
    hover = true;
    target = { x: (e.clientX - b.left) / b.width, y: (e.clientY - b.top) / b.height };
    schedule();
  });
  fig.addEventListener('pointerleave', () => { hover = false; target = { ...home }; schedule(); });
  new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; if (onScreen) schedule(); }).observe(hero);
  // the hint only where the spotlight really follows a mouse
  const note = document.querySelector('[data-reveal-note]');
  if (note && matchMedia('(hover: hover) and (pointer: fine)').matches) note.textContent += ' Move over the photo to see the before.';
  schedule();
}
