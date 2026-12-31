// The notes settle onto the page one by one.
import { still } from './scroll.js';
export default function () {
  if (still()) return;
  const notes = [...document.querySelectorAll('.note')];
  notes.forEach(n => n.classList.add('lift'));
  let next = 0;
  const io = new IntersectionObserver(es => {
    const now = performance.now();
    for (const e of es) if (e.isIntersecting) {
      next = Math.max(next + 130, now + 60);
      setTimeout(() => e.target.classList.remove('lift'), next - now);
      io.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -12% 0px', threshold: .12 });
  notes.forEach(n => io.observe(n));
  return () => io.disconnect();
}
