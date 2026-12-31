// Main Page: change persona with the buttons, the arrow keys or a swipe.
import { still, phone } from './scroll.js';
const K = ['builder', 'connector', 'storyteller', 'explorer'], BG = ['#FFD97D', '#A9DEF9', '#C3B1F7', '#FFB5A7'];
/* Where each character stands, in design units. cx: middle of the scene, at: the character in it. */
const WIDE = [
  { S: .543, cx: 745, dx: 75, back: 1085, at: [209, 24] }, { S: .547, cx: 890, dx: -14, back: 885, left: 140, right: 1300, at: [336, 27] },
  { S: .532, cx: 890, dx: 114, back: 445, at: [336, 27] }, { S: .498, cx: 900, dx: 72, back: 415, right: 1290, at: [356, 26] }];
let kept = 0;
export default function ({ back } = {}) {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], main = $('main'), who = $$('.who'), off = new AbortController(), on = { signal: off.signal };
  let n = back ? kept : 0;
  const place = () => {
    const M = phone(), p = WIDE[n], S = M ? (n ? .215 : .245) : p.S, X = M ? (n ? 5 : 12) - p.cx * S : p.dx - p.cx * S, base = M ? 260 : 600;
    const put = (i, x, y, w, c) => { const e = who[i]; e.style.setProperty('--x', x); e.style.setProperty('--y', y); e.style.setProperty('--k', w / base); e.className = 'who ' + c; };
    const ghost = (i, x, h, b, c) => { const w = h * 1088 / 1456; put(i % 4, x - (M ? 195 : 720) - w / 2, (M ? 844 : 900) - b - h, w, c); };
    put(n, X + p.at[0] * S, (M ? 266 : 114) + p.at[1] * S, 1088 * S, 'front');
    if (M) { ghost(n + 3, 48, 90, 376, ''); ghost(n + 1, 344, 90, 376, ''); ghost(n + 2, 290, 74, 392, 'far'); }
    else { ghost(n + 3, p.left || 190, 250, 300, ''); ghost(n + 1, p.right || 1250, 250, 300, ''); ghost(n + 2, p.back, 190, 325, 'far'); }
    $$('.props').forEach(e => { const i = +e.dataset.p, q = WIDE[i], Z = M ? (i ? .215 : .245) : q.S; e.style.setProperty('--S', Z); e.style.setProperty('--px', M ? (i ? 5 : 12) - q.cx * Z : q.dx - q.cx * Z); });
  };
  const show = (to, dir = 1) => {
    n = kept = (to + 4) % 4; main.style.setProperty('--side', dir); place();
    $$('[data-p]').forEach(e => { const mine = +e.dataset.p === n; e.classList.toggle('on', mine); });
    document.body.style.setProperty('--bg', BG[n]); $('meta[name=theme-color]').content = BG[n];
    if (n === 1) float();
  };
  $('#prev').addEventListener('click', () => show(n - 1, -1), on); $('#next').addEventListener('click', () => show(n + 1), on);
  document.addEventListener('keydown', e => { if (e.altKey || e.metaKey || e.ctrlKey || !$('#work-menu').hidden) return; if (e.key === 'ArrowRight') show(n + 1); if (e.key === 'ArrowLeft') show(n - 1, -1); }, on);
  let down = null;
  main.addEventListener('pointerdown', e => { down = e.isPrimary ? [e.clientX, e.clientY] : null; }, on);
  addEventListener('pointerup', e => { if (!down) return; const x = e.clientX - down[0], y = e.clientY - down[1]; down = null; if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.4) show(n + (x < 0 ? 1 : -1), x < 0 ? 1 : -1); }, on);
  main.addEventListener('dragstart', e => e.preventDefault(), on);
  addEventListener('resize', () => { main.style.setProperty('--t', '0s'); place(); requestAnimationFrame(() => requestAnimationFrame(() => main.style.removeProperty('--t'))); }, on);

  /* props lean slightly towards the mouse */
  let goal = [0, 0], at = [0, 0], lean = 0;
  const follow = () => { lean = 0; at = at.map((v, i) => v + (goal[i] - v) * .08); main.style.setProperty('--mx', at[0].toFixed(3)); main.style.setProperty('--my', at[1].toFixed(3)); if (Math.abs(goal[0] - at[0]) + Math.abs(goal[1] - at[1]) > .004) lean = requestAnimationFrame(follow); };
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || still()) return; goal = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; lean ||= requestAnimationFrame(follow); }, on);

  /* islands float, and the thread stretches between them */
  const isles = $$('.isle'), lines = $$('.th g'); let raf = 0;
  const pull = (g, d) => g.querySelectorAll('path').forEach(p => p.setAttribute('d', d));
  const float = () => { if (!raf && !still()) raf = requestAnimationFrame(wave); };
  const wave = t => {
    raf = 0; if (n !== 1 || off.signal.aborted) return;
    const [a, b, c] = [[2600, 0], [3100, 2], [2300, 4]].map(([ms, o], i) => [Math.sin(t / ms * 1.7 + o) * 9, Math.sin(t / ms * 2 + o) * 26]);
    isles.forEach((e, i) => { const v = [a, b, c][i]; e.style.transform = `translate(${v[0] / 18}cqw, ${v[1] / 18}cqw)`; });
    pull(lines[0], `M${393 + a[0]} ${702 + a[1]}Q500 ${635 + a[1] * .4} 640 590`);
    pull(lines[1], `M1280 352Q1350 ${375 - b[1] * .4} ${1410 + b[0]} ${451 + b[1]}`);
    pull(lines[2], `M${1636 + b[0]} ${548 + b[1]}Q${1660 + (b[1] - c[1]) * .7} 640 ${1608 + c[0]} ${732 + c[1]}`);
    float();
  };
  document.body.style.setProperty('--bg', BG[n]);
  main.style.setProperty('--t', '0s'); show(n); main.offsetWidth; requestAnimationFrame(() => main.style.removeProperty('--t'));
  return () => { off.abort(); cancelAnimationFrame(raf); cancelAnimationFrame(lean); };
}
