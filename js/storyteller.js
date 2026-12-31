// One brush stroke paints itself down the page and links the six steps.
import { phone, unit, sample, centre, anchors, drawing } from './scroll.js';
export default function () {
  const main = document.querySelector('main'), tex = new Image(); let tiles = [], P, U, R, len, feed, dir, dead = false;
  const TH = 1400, MIN = 1000, MAX = 14300;
  const steps = M => M ? [[95, 370], [255, 440], [130, 525], [270, 610], [120, 695], [230, 810]] : [[140, 570], [360, 710], [610, 570], [870, 715], [1130, 570], [1190, 785]];
  tex.src = 'img/storyteller-tex.webp';
  let stop = () => {};
  tex.decode().then(() => { if (dead) return; stop = drawing({
    build() {
      const M = phone(), W = main.clientWidth, H = main.offsetHeight; U = unit(); feed = 0; dir = 1;
      R = Math.min(devicePixelRatio || 1, M ? 2 : 1.5, 2300 / W);
      steps(M).forEach((p, i) => { const e = document.querySelector('#p' + i); e.style.left = p[0] / (M ? 390 : 1440) * 100 + '%'; e.style.top = p[1] * U + 'px'; });
      tiles.forEach(t => { t.c.width = 0; t.c.remove(); }); tiles = [];
      for (let y = 0; y < H; y += TH) {
        const c = document.createElement('canvas'), h = Math.min(TH, H - y); c.className = 'tile'; c.setAttribute('aria-hidden', 'true');
        c.style.cssText = `top:${y}px;width:${W}px;height:${h}px`; main.append(c); tiles.push({ y, h, c, g: null });
      }
      const mid = e => [...centre(e), (+e.dataset.w || (M ? 42 : 86)) * (e.closest('#s1') ? e.closest('#s1').offsetHeight && parseFloat(getComputedStyle(document.querySelector('.hero .me')).width) / (M ? 320 : 596) : U)];
      P = [];
      for (let n = 1; n < 10; n++) { P.push(...anchors('#s' + n).map(mid)); if (n === 4) P.push(...steps(M).map((_, i) => mid(document.querySelector('#p' + i)))); }
      const S = sample(P, U); len = S.length; return S;
    },
    draw(a, b, S) {
      const E = tex.width - 1;
      for (let s = a; s < b; s++) {
        const o = S[s], f = o.f * o.f * (3 - 2 * o.f), w0 = (P[o.i][2] * (1 - f) + P[o.i + 1][2] * f), n = w0 / U;
        let w = w0 * (1 + .09 * Math.sin(s / 83) + .06 * Math.sin(s / 37 + 1)); const q = n * .5;
        if (s < q) w *= Math.sqrt(1 - (1 - s / q) ** 2);
        const left = (len - s) * 300 / n, tail = left < 1100 ? E - left : null, sx = feed;
        feed += dir * 300 / n; if (feed > MAX) dir = -1; if (dir < 0 && feed < MIN) dir = 1;
        for (const t of tiles) {
          if (o.y + w < t.y || o.y - w > t.y + t.h) continue;
          if (!t.g) { t.c.width = Math.round(main.clientWidth * R); t.c.height = Math.round(t.h * R); t.g = t.c.getContext('2d'); }
          const g = t.g, cos = Math.cos(o.a) * R, sin = Math.sin(o.a) * R;
          g.setTransform(cos, sin, -sin, cos, o.x * R, (o.y - t.y) * R);
          const lay = x => g.drawImage(tex, Math.max(0, Math.min(E - 2, x)), 0, 2, 300, -U, -w / 2, U * 5, w);
          if (tail === null || left > 940) lay(sx);
          if (tail !== null) { g.globalAlpha = Math.min(1, (1100 - left) / 160); lay(tail); g.globalAlpha = 1; }
        }
      }
    }
  }); });
  return () => { dead = true; stop(); tiles.forEach(t => { t.c.width = 0; }); };
}
