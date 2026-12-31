// Glass bar, My Work menu, and the colour fade between pages.
import { still } from './scroll.js';
const $ = s => document.querySelector(s);
const FRAMED = self !== top;               // inside a preview frame the address stays the same
const LIVE_CV = 'https://weijun-20010711.github.io/assets/Hoong_Wei_Jun_Master_CV.pdf';
const wait = ms => new Promise(r => setTimeout(r, still() ? 0 : ms));
const name = url => (new URL(url, location.href).pathname.split('/').pop() || 'index.html').replace(/\.html$/, '') || 'index';
let stop = null, here = document.body.dataset.page === 'main' ? 'index' : document.body.dataset.page, busy = false;

/* ---------- menu ---------- */
const btn = $('.work button'), menu = $('#work-menu');
const open = on => { btn.setAttribute('aria-expanded', on); menu.hidden = !on; };
btn.addEventListener('click', () => open(menu.hidden));
document.addEventListener('click', e => { if (!e.target.closest('.work')) open(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !menu.hidden) { open(false); btn.focus(); }
  if (!menu.hidden && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
    e.preventDefault();
    const L = [...menu.querySelectorAll('a')], i = L.indexOf(document.activeElement);
    L[(i + (e.key === 'ArrowDown' ? 1 : i < 0 ? 0 : -1) + L.length) % L.length].focus();
  }
});
$('.work').addEventListener('focusout', e => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) open(false); });

/* ---------- bar hides on the way down, returns on the way up ---------- */
let last = 0;
addEventListener('scroll', () => {
  const y = scrollY, c = document.documentElement.classList;
  c.toggle('scrolled', y > 60);
  if (Math.abs(y - last) > 6) { c.toggle('away', y > last && y > 160 && menu.hidden); last = y; }
}, { passive: true });
$('.site-bar').addEventListener('focusin', () => document.documentElement.classList.remove('away'));

/* ---------- page behaviour ---------- */
async function start(back) {
  const page = document.body.dataset.page;
  stop?.(); stop = null;
  if (page !== 'contact') stop = (await import(`./${page}.js`)).default({ back }) || null;
  if (FRAMED) document.querySelectorAll('a[download]').forEach(a => { a.href = LIVE_CV; a.target = '_blank'; a.rel = 'noopener'; a.removeAttribute('download'); });
}

/* ---------- moving between pages ---------- */
const veil = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'veil' }));
const store = new Map(); let key = 0;
async function go(to, { back = false, y = 0 } = {}) {
  if (busy) return; busy = true; open(false);
  try {
    veil.style.backgroundColor = getComputedStyle(document.body).getPropertyValue('--bg');
    veil.classList.add('show');
    const [html] = await Promise.all([fetch(to + '.html').then(r => { if (!r.ok) throw r; return r.text(); }), wait(280)]);
    const doc = new DOMParser().parseFromString(html, 'text/html'), bg = doc.body.style.getPropertyValue('--bg');
    const css = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: doc.querySelector('#page-css').getAttribute('href') });
    veil.style.backgroundColor = bg;
    stop?.(); stop = null;
    const old = $('#page-css');
    await Promise.all([new Promise(r => { css.onload = css.onerror = r; old.after(css); }), wait(300)]);
    old.remove(); css.id = 'page-css';
    $('main').replaceWith(document.adoptNode(doc.querySelector('main')));
    document.body.dataset.page = doc.body.dataset.page;
    document.body.style.setProperty('--bg', bg);
    document.title = doc.title;
    $('meta[name=theme-color]').content = bg;
    for (const s of ['.nav [data-nav]', '.menu a']) {
      const from = [...doc.querySelectorAll(s)];
      document.querySelectorAll(s).forEach((e, i) => { for (const a of ['class', 'aria-current']) from[i].hasAttribute(a) ? e.setAttribute(a, from[i].getAttribute(a)) : e.removeAttribute(a); });
    }
    here = to;
    document.documentElement.classList.remove('scrolled', 'away');
    scrollTo({ top: y, behavior: 'instant' }); last = y;
    await start(back);
    $('main').focus({ preventScroll: true });
    requestAnimationFrame(() => veil.classList.remove('show'));
  } catch (e) { console.error(e); location.href = to + '.html'; }
  busy = false;
}
addEventListener('click', e => {
  const a = e.target.closest('a[href]');
  if (!a || a.target || a.hasAttribute('download') || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  if (a.getAttribute('href').startsWith('#') || a.origin !== location.origin || !/\.html$/.test(a.pathname)) return;
  e.preventDefault();
  const to = name(a.href);
  if (to === here) { open(false); return scrollTo({ top: 0, behavior: still() ? 'instant' : 'smooth' }); }
  store.set(key, scrollY); key = Date.now();
  if (FRAMED) location.hash = to; else { history.pushState({ key }, '', a.href); go(to); }
});
if (FRAMED) {
  addEventListener('hashchange', () => { const to = location.hash.slice(1) || 'index'; if (to !== here && to !== 'content') go(to, { back: to === 'index' }); });
} else {
  history.scrollRestoration = 'manual'; history.replaceState({ key }, '');
  addEventListener('popstate', e => { const to = name(location.href); if (!e.state) return; store.set(key, scrollY); key = e.state.key; if (to !== here) go(to, { back: true, y: store.get(key) || 0 }); });
}
if (FRAMED && location.hash.length > 1 && location.hash.slice(1) !== here && /^#(builder|connector|storyteller|explorer|reviews|contact)$/.test(location.hash)) go(location.hash.slice(1));
else start(false);
