// The dotted route draws from stop to stop; the photo wall opens photos larger.
import { still, phone, unit, sample, centre, anchors, drawing } from './scroll.js';
const NS = 'http://www.w3.org/2000/svg', $ = s => document.querySelector(s);

// Every photo keeps its own shape: rows and columns are solved so nothing is cropped.
const row = (...r) => ({ r }), col = (...c) => ({ c });
const TALL = 3 / 4, SHAPE = { 1: TALL, 5: TALL, 10: 607 / 1080, 11: 607 / 1080, 12: TALL, 19: TALL };
const shape = q => typeof q === 'number' ? SHAPE[q] || 4 / 3 : q.r ? q.r.reduce((s, x) => s + shape(x), 0) : 1 / q.c.reduce((s, x) => s + 1 / shape(x), 0);
const WIDE = [row(17, 1, col(22, 18)), row(11, 9, col(3, 6)), row(5, col(2, 13), 7, 10), row(col(16, 20), 19, 4), row(21, 12, col(15, 8))];
const NARROW = [17, row(1, col(22, 18)), 7, row(11, 5, 10), 9, row(col(3, 6), 19), 4, row(2, 13), 21, row(12, col(16, 20)), row(15, 8)];
const PINS = ['#FF4B5C', '#FFD23F', '#2EA8E6', '#8B6BF0', '#2FB36A'];
const rnd = i => { const v = Math.sin(i * 127.1 + 11) * 43758.5; return v - Math.floor(v); };

function hang() {
  const M = phone(), U = unit(), board = $('#board'), pad = (M ? 14 : 44) * U, W = board.clientWidth - pad * 2; let n = 0, y = pad + (M ? 6 * U : 0);
  board.querySelectorAll('.pin').forEach(e => e.remove());
  const put = (q, x, y, w, h) => {
    if (typeof q === 'number') {
      n++;
      const g = M ? 1.015 : 1.02, dx = (rnd(n) - .5) * (M ? 6 : 22) * U, dy = (rnd(n + 50) - .5) * (M ? 8 : 26) * U, a = (rnd(n + 90) > .5 ? 1 : -1) * (1 + rnd(n + 20) * (M ? 1.8 : 2.8));
      const css = `left:${x + dx - w * (g - 1) / 2}px;top:${y + dy - h * (g - 1) / 2}px;width:${w * g}px;height:${h * g}px;--r:${a}deg`;
      const photo = board.querySelector(`[data-n="${q}"]`); photo.style.cssText = css + `;z-index:${1 + Math.floor(rnd(n + 7) * 9)}`; board.append(photo);
      const pin = document.createElement('span'); pin.className = 'pin'; pin.style.cssText = css + `;--p:${PINS[n % 5]}`; board.append(pin);
      return;
    }
    let o = 0;
    if (q.r) for (const k of q.r) { const kw = w * shape(k) / shape(q); put(k, x + o, y, kw, h); o += kw; }
    else for (const k of q.c) { const kh = h * shape(q) / shape(k); put(k, x, y + o, w, kh); o += kh; }
  };
  for (const q of M ? NARROW : WIDE) { const h = W / shape(q); put(q, pad, y, W, h); y += h; }
  board.style.height = y + pad + (M ? 20 : 40) * U + 'px';
}

export default function () {
  const main = $('main'), board = $('#board'); let svg, dots;
  const stop = drawing({
    build() {
      const M = phone(), U = unit(), H0 = main.getBoundingClientRect(); hang();
      const NP = M ? [[112, 372], [292, 452], [190, 556]] : [[1140, 170], [950, 340], [1110, 530]];
      NP.forEach((p, i) => { const e = $('#n' + i); e.style.left = p[0] / (M ? 390 : 1440) * 100 + '%'; e.style.top = p[1] * U + 'px'; });
      const off = (s, x, y) => { const e = $(s).getBoundingClientRect(); return [e.left + x * e.width - H0.left, e.top + y * e.height - H0.top]; };
      const pts = s => anchors(s).map(centre);
      const stops = M ? [off('#s3', .97, .03), off('#s3', .97, .2), off('.i1', .8, .3), off('.i1', .4, .45), off('.i1', -.35, .75), off('.i2', .35, 0), off('.i2', .6, .4), off('.i2', 1.3, .62), off('.s2', 1.03, .1), off('.s2', 1.03, .9)] : pts('#s3');
      const a = [...pts('#s1'), ...pts('#s2'), ...stops, ...(M ? [off('#s4', .96, .08), off('#s4', .9, .36)] : [off('#s4', .55, .03)]), ...[0, 1, 2].map(i => centre($('#n' + i))), off('#s4', M ? .94 : .965, M ? .86 : .93), off('#s5', .965, .02), off('#board', .93, .005)];
      const b = [off('#board', M ? .92 : .6, .995), ...pts('#s6'), centre($('#btn'))];
      const step = (M ? 14 : 23) * U, S = [...sample(a, step), ...sample(b, step)]; let low = -1e9; for (const o of S) o.m = low = Math.max(low, o.y);
      const [d0] = [off('#s2', 0, 0)[1]], d1 = off('#s2', 0, 1)[1];
      svg?.remove(); svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'rt'); svg.setAttribute('aria-hidden', 'true'); svg.style.cssText = `width:${main.clientWidth}px;height:${main.offsetHeight}px`;
      dots = S.map(o => { const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', o.x); c.setAttribute('cy', o.y); c.setAttribute('r', (M ? 3 : 5) * U); c.setAttribute('fill', o.y > d0 && o.y < d1 ? '#FFB5A7' : '#8E1B3A'); svg.append(c); return c; });
      main.append(svg); return S;
    },
    draw(a, b) { for (let i = a; i < b; i++) dots[i].classList.add('on'); }
  });

  /* larger photo */
  const box = $('#larger'), big = box.querySelector('img'); let list = [], at = 0, from;
  const show = i => { at = (i + list.length) % list.length; const s = list[at].querySelector('img'); big.src = s.src; big.alt = s.alt; big.width = s.width; big.height = s.height; big.style.setProperty('--ratio', s.getAttribute('width') / s.getAttribute('height')); };
  const click = e => { const b = e.target.closest('.pt'); if (!b) return; list = [...board.querySelectorAll('.pt')]; from = b; show(list.indexOf(b)); box.showModal(); };
  const keys = e => { if (e.key === 'ArrowRight') show(at + 1); if (e.key === 'ArrowLeft') show(at - 1); };
  board.addEventListener('click', click); box.addEventListener('keydown', keys);
  box.addEventListener('click', e => { const s = e.target.closest('[data-step]'); if (s) show(at + +s.dataset.step); else if (e.target !== big) box.close(); });
  box.addEventListener('close', () => from?.focus({ preventScroll: true }));
  return () => { stop(); svg?.remove(); if (box.open) box.close(); };
}
