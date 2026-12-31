// One red thread runs down the page, knots up at the challenge, untangles, and ends at Contact me.
import { still, phone, unit, sample, path, centre, anchors, drawing } from './scroll.js';
const NS = 'http://www.w3.org/2000/svg', INK = [['#ff2a2a', 9, .22], ['#d80f1c', 4.4, 1], ['#ffc9c4', 1.1, 1]];
export default function () {
  const main = document.querySelector('main'), knot = document.querySelector('#knot');
  let svg, parts, tangle = 1, U = 1;
  const knotPoints = g => {
    const M = phone(), W = knot.offsetWidth / U, H = knot.offsetHeight / U, R = M ? 62 : 125, k = knot.getBoundingClientRect(), m = main.getBoundingClientRect();
    const a = centre(knot.querySelector('.i1')), b = centre(knot.querySelector('.i2'));
    const T = [...Array(49)].map((_, i) => {
      const t = i / 48, n = Math.PI * (1 + 8 * t), q = R * (.62 + .38 * Math.sin(9 * t + 1));
      return [W / 2 + (t - .5) * R * 1.5 + q * Math.cos(n), H / 2 + (t - .5) * R * .7 + q * .85 * Math.sin(n + .5 * Math.sin(7 * t))];
    }).slice(M ? 9 : 6).map(p => [k.left - m.left + p[0] * U, k.top - m.top + p[1] * U]);
    return [a, ...T.map((p, i) => {
      const t = (i + 1) / (T.length + 1), x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI * 2) * 60 * U;
      return [x + (p[0] - x) * g, y + (p[1] - y) * g];
    }), b];
  };
  const calm = () => { // 1 = knotted, 0 = untangled
    if (still()) return 1;
    const r = knot.getBoundingClientRect(), p = (r.top + r.height / 2) / innerHeight;
    return Math.min(1, Math.max(0, (p - .12) / .33));
  };
  const lay = (part, P) => { part.len = 0; const d = path(P); part.p.forEach(e => e.setAttribute('d', d)); part.len = part.p[0].getTotalLength(); };
  const show = (part, f) => part.p.forEach(e => { e.style.display = f > 0 ? '' : 'none'; e.setAttribute('stroke-dasharray', f >= 1 ? 'none' : `${part.len * f} ${part.len + 9}`); });
  let done = 0;
  const reveal = n => { done = n; for (const q of parts) show(q, Math.min(1, Math.max(0, (n - q.from) / (q.to - q.from)))); };
  const stop = drawing({
    build() {
      const M = phone(), W = main.clientWidth; U = unit();
      const B = M ? [[18, 64], [150, 164], [18, 272], [52, 378]] : [[60, 120], [860, 130], [110, 340], [660, 560]];
      B.forEach((p, i) => { const e = document.querySelector('#b' + (i + 1)); e.style.left = p[0] / (M ? 390 : 1440) * 100 + '%'; e.style.top = p[1] * U + 'px'; });
      svg?.remove(); svg = document.createElementNS(NS, 'svg'); svg.id = 'thread'; svg.setAttribute('aria-hidden', 'true');
      svg.style.width = W + 'px'; svg.style.height = main.offsetHeight + 'px';
      const pts = s => anchors(s).map(centre), first = [...pts('#s1'), ...pts('#s2'), centre(knot.querySelector('.i1'))], mid = knotPoints(1);
      const last = [mid.at(-1), ...['#s3', '#s4', '#s5', '#s6'].flatMap(pts), ...[1, 2, 3, 4].map(i => centre(document.querySelector('#b' + i))), ...pts('#s7'), ...pts('#s8'), centre(document.querySelector('#btn'))];
      parts = [first, mid, last].map(P => {
        const g = document.createElementNS(NS, 'g');
        const p = INK.map(([c, w, o]) => { const e = document.createElementNS(NS, 'path'); e.setAttribute('stroke', c); e.setAttribute('stroke-width', w * U); e.setAttribute('opacity', o); g.append(e); return e; });
        svg.append(g); return { P, p };
      });
      main.append(svg);
      let S = [], low = -1e9;
      for (const q of parts) { lay(q, q.P); q.from = S.length; S = S.concat(sample(q.P, 4 * U)); q.to = S.length; }
      for (const o of S) o.m = low = Math.max(low, o.y);
      tangle = 1; reveal(0);
      return S;
    },
    draw: (a, b) => reveal(b),
    frame() {
      const want = calm(), d = want - tangle;
      if (Math.abs(d) < .002) return false;
      tangle += d * .16; if (Math.abs(want - tangle) < .003) tangle = want;
      lay(parts[1], knotPoints(tangle * tangle * (3 - 2 * tangle))); reveal(done);
      return tangle !== want;
    }
  });
  return () => { stop(); svg?.remove(); };
}
