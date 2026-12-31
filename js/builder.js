// The beam builds left to right, the four steps drop in, and the garden slider.
import { still } from './scroll.js';
export default function () {
  const steps = document.querySelector('.steps'), beam = steps.querySelector('.bar'), cards = [...steps.querySelectorAll('.four > div')];
  const range = document.querySelector('#garden'), box = range.closest('.slide');
  const slide = () => { box.style.setProperty('--at', range.value + '%'); range.setAttribute('aria-valuetext', range.value > 60 ? 'Mostly before' : range.value < 40 ? 'Mostly after' : 'Half before, half after'); };
  range.addEventListener('input', slide); slide();
  if (still()) return;
  steps.classList.add('build');
  let most = 0, cur = 0, raf = 0;
  const tick = () => {
    raf = 0;
    const r = beam.getBoundingClientRect(), p = (innerHeight * .92 - r.top) / (innerHeight * .5);
    const end = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    most = Math.max(most, Math.min(1, Math.max(0, end ? 1 : p)));
    cur += (most - cur) * .14; if (most - cur < .002) cur = most;
    beam.style.clipPath = cur >= 1 ? '' : `inset(-10% ${100 - cur * 100}% -10% 0)`;
    cards.forEach((c, i) => c.classList.toggle('in-place', cur >= (i + .72) / 4));
    if (cur < most) ask();
  };
  const ask = () => { raf ||= requestAnimationFrame(tick); };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); ask();
  return () => { removeEventListener('scroll', ask); removeEventListener('resize', ask); cancelAnimationFrame(raf); };
}
