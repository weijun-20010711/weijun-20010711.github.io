// Shared helpers for things that draw themselves as the page scrolls.
export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const phone = () => matchMedia('(max-width: 899px)').matches;
export const unit = () => parseFloat(getComputedStyle(document.documentElement).fontSize) / 20;

/* Smooth curve through points, returned as evenly spaced samples.
   Each sample: x, y, a (angle), i + f (which point it follows, and how far past it). */
export function sample(P, step) {
  const raw = [];
  for (let i = 0; i < P.length - 1; i++) {
    const b = P[i], q = P[i + 1], a = P[i - 1] || b, c = P[i + 2] || q, k = 5.4;
    const x1 = b[0] + (q[0] - a[0]) / k, y1 = b[1] + (q[1] - a[1]) / k;
    const x2 = q[0] - (c[0] - b[0]) / k, y2 = q[1] - (c[1] - b[1]) / k;
    const n = Math.max(8, Math.ceil(Math.hypot(q[0] - b[0], q[1] - b[1]) / 4));
    for (let j = i ? 1 : 0; j <= n; j++) {
      const t = j / n, u = 1 - t;
      raw.push([u*u*u*b[0] + 3*u*u*t*x1 + 3*u*t*t*x2 + t*t*t*q[0], u*u*u*b[1] + 3*u*u*t*y1 + 3*u*t*t*y2 + t*t*t*q[1], i, t]);
    }
  }
  const out = []; let left = 0;
  for (let i = 1; i < raw.length; i++) {
    const p = raw[i - 1], q = raw[i], d = Math.hypot(q[0] - p[0], q[1] - p[1]), a = Math.atan2(q[1] - p[1], q[0] - p[0]);
    let s = left;
    for (; s < d; s += step) { const t = s / d; out.push({ x: p[0] + (q[0] - p[0]) * t, y: p[1] + (q[1] - p[1]) * t, a, i: q[2], f: p[2] === q[2] ? p[3] + (q[3] - p[3]) * t : q[3] * t }); }
    left = s - d;
  }
  // lowest point reached so far, used to match drawing to scrolling
  let m = -1e9; for (const o of out) o.m = m = Math.max(m, o.y);
  return out;
}

export const path = P => P.slice(1).reduce((d, q, i) => {
  const a = P[i - 1] || P[i], b = P[i], c = P[i + 2] || q, k = 5.4;
  return d + `C${b[0] + (q[0] - a[0]) / k} ${b[1] + (q[1] - a[1]) / k} ${q[0] - (c[0] - b[0]) / k} ${q[1] - (c[1] - b[1]) / k} ${q[0]} ${q[1]}`;
}, `M${P[0][0]} ${P[0][1]}`);

/* Centre of an element, measured from the top left of <main> */
export function centre(e) {
  const r = e.getBoundingClientRect(), m = document.querySelector('main').getBoundingClientRect();
  return [r.left + r.width / 2 - m.left, r.top + r.height / 2 - m.top];
}
export const anchors = sel => [...document.querySelectorAll(sel + '>.k')].filter(e => e.offsetParent && e.classList.contains('m') === phone());

/* How many samples should be drawn at the current scroll position */
export function reach(S) {
  const main = document.querySelector('main'), top = -main.getBoundingClientRect().top;
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) return S.length;
  const y = top + innerHeight * .8; let lo = 0, hi = S.length;
  while (lo < hi) { const k = (lo + hi) >> 1; if (S[k].m <= y) lo = k + 1; else hi = k; }
  return lo;
}

/* Runs build() now and again whenever the width changes; draw(from, to) adds the next stretch. */
export function drawing({ build, draw, frame }) {
  let S = [], cur = 0, raf = 0, w = 0, h = 0, dead = false, timer;
  const tick = () => {
    raf = 0; if (dead || !S.length) return;
    const goal = still() ? S.length : reach(S);
    let busy = false;
    if (goal > cur) {
      const next = still() ? goal : Math.min(goal, Math.ceil(cur + Math.max(18, (goal - cur) * .11)));
      draw(cur, next, S); cur = next; busy = cur < goal;
    }
    if (frame && frame(S)) busy = true;
    if (busy) ask();
  };
  const ask = () => { raf ||= requestAnimationFrame(tick); };
  const make = keep => { S = build(); w = innerWidth; h = document.querySelector('main').offsetHeight; cur = 0; if (keep && S.length) { cur = reach(S); draw(0, cur, S); } ask(); };
  const size = () => { clearTimeout(timer); timer = setTimeout(() => { if (!dead && (innerWidth !== w || Math.abs(document.querySelector('main').offsetHeight - h) > 2)) make(true); }, 160); };
  document.fonts.ready.then(() => { if (!dead) make(scrollY > innerHeight * 1.5); });
  addEventListener('scroll', ask, { passive: true });
  const ro = new ResizeObserver(size); ro.observe(document.querySelector('main'));
  return () => { dead = true; removeEventListener('scroll', ask); ro.disconnect(); cancelAnimationFrame(raf); };
}
