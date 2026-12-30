/* Shared pieces: one clock, springs, dragging, phones. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, finger = matchMedia('(hover: none)').matches;

/* A picture or a typeface that the connection drops doesn't take its part of the page with it. Pictures are asked for again. */
{
  const again = e => { const im = e.target; if (im.tagName !== 'IMG' || (im.tries = (im.tries || 0) + 1) > 5) return; e.stopImmediatePropagation(); setTimeout(() => { im.src = im.src; }, 250 * 2 ** im.tries); }, Img = window.Image, type = document.fonts.load.bind(document.fonts);
  addEventListener('error', again, true); window.Image = function () { const im = new Img(); im.addEventListener('error', again); return im; }; document.fonts.load = (...a) => type(...a).catch(() => []);
}

/* One animation frame for the whole page. A task only runs while its element is on screen. */
const Clock = (() => {
  const tasks = new Set(); let last = 0;
  const io = new IntersectionObserver(es => es.forEach(e => { for (const t of tasks) if (t.el === e.target) t.on = e.isIntersecting; }), { rootMargin: '80px' });
  /* if one part ever trips, the others carry on without it */
  const loop = now => { requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; if (!document.hidden) for (const t of tasks) if (t.on) try { t.fn(dt, now / 1000); } catch (e) { if (!t.bad) { t.bad = true; setTimeout(() => { throw e; }); } } };
  requestAnimationFrame(loop);
  return { add(el, fn) { const t = { el, fn, on: false }; tasks.add(t); io.observe(el); return t; } };
})();

/* How far the pointer has gone since it was last seen. Not every phone will say, so it's worked out here. */
const travel = () => { let x = 0, y = 0, t = -1e9; return e => { const d = e.timeStamp - t < 160 ? [e.clientX - x, e.clientY - y] : [0, 0]; x = e.clientX; y = e.clientY; t = e.timeStamp; return d; }; };
/* Runs fn when el changes size, for as long as el is on the page. */
const watch = (el, fn) => { const ro = new ResizeObserver(() => { if (!el.isConnected) ro.disconnect(); else if (el.clientWidth) fn(); }); ro.observe(el); };
/* Starts something just before it comes into view. */
const LATER = new Set(), soon = (el, fn, near = '90%') => { const run = () => { if (LATER.delete(run)) { io.disconnect(); fn(); } }, io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) run(); }, { rootMargin: `${near} 0px` }); LATER.add(run); io.observe(el); };
/* The Tab key can only reach things that are already there, so the first Tab starts everything, one after another. */
const startAll = () => [...LATER].forEach((run, i) => setTimeout(run, i * 140)); let tabbed = false; addEventListener('keydown', e => { if (e.key === 'Tab' && !tabbed) { tabbed = true; startAll(); } });
/* The same for a live picture. A small phone only keeps a few of those going at once and drops the oldest, so one that's been dropped
   goes back to how it was and is built again the next time you come near it. size runs straight away, so nothing on the page moves. */
const live = (el, build, near = '90%', size = null) => {
  const first = el.cloneNode(true); let now = el;
  const go = () => { let ok = true; if (size) size(now); soon(now, () => { const lost = () => { if (!ok) return; ok = false; const next = first.cloneNode(true); now.replaceWith(next); now = next; go(); }; build(now); for (const c of $$('canvas', now)) c.addEventListener('webglcontextlost', lost); }, near); }; go();
};

/* Damping 1 settles without a bounce. Response is roughly how long it takes, in seconds. */
class Spring {
  constructor(v = 0, response = .5, damping = 1) { this.v = this.to = v; this.s = 0; this.r = response; this.d = damping; }
  step(dt) {
    if (calm) { this.v = this.to; this.s = 0; return this.v; }
    const w = 2 * Math.PI / this.r, n = Math.ceil(dt / .008), h = dt / n;
    for (let i = 0; i < n; i++) { this.s += (-w * w * (this.v - this.to) - 2 * this.d * w * this.s) * h; this.v += this.s * h; }
    if (Math.abs(this.v - this.to) < 1e-4 && Math.abs(this.s) < 1e-3) { this.v = this.to; this.s = 0; }
    return this.v;
  }
  set(v) { this.v = this.to = v; this.s = 0; }
}

/* Pointer drag with velocity at release. */
function drag(el, { start, move, end, slop = 4, cursor = true }) {
  let p = null;
  el.addEventListener('pointerdown', e => {
    if (e.button || ((n) => n && n !== el && el.contains(n))(e.target.closest('[data-nodrag]'))) return;
    p = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), h: [], live: false, e };
    if (start && start(e) === false) { p = null; return; }
    p.h.push([e.clientX, e.clientY, performance.now()]);
  });
  addEventListener('pointermove', e => {
    if (!p || e.pointerId !== p.id) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    if (!p.live) { if (Math.hypot(dx, dy) < slop) return; p.live = true; try { el.setPointerCapture(p.id); } catch {} if (cursor) el.classList.add('dragging'); }
    p.h.push([e.clientX, e.clientY, performance.now()]); if (p.h.length > 6) p.h.shift();
    move && move(dx, dy, e);
  });
  const up = e => {
    if (!p || e.pointerId !== p.id) return; const q = p; p = null; el.classList.remove('dragging');
    const a = q.h[0], b = q.h[q.h.length - 1], t = Math.max(.016, (b[2] - a[2]) / 1000), stale = performance.now() - b[2] > 90;
    end && end({ moved: q.live, vx: stale ? 0 : (b[0] - a[0]) / t, vy: stale ? 0 : (b[1] - a[1]) / t, dx: e.clientX - q.x, dy: e.clientY - q.y, e });
  };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
}

/* New words come into focus, old ones go out of it. */
function swap(el, html) {
  if (!el || el.dataset.now === html) return; el.dataset.now = html;
  const old = $$('.sw', el); old.forEach(o => { o.classList.add('gone'); o.setAttribute('aria-hidden', 'true'); setTimeout(() => o.remove(), calm ? 0 : 620); });
  if (!old.length) el.textContent = '';
  const n = document.createElement('span'); n.className = 'sw ' + (old.length && !calm ? 'fresh' : ''); n.innerHTML = html; el.append(n);
  n.getBoundingClientRect(); n.classList.remove('fresh');
}

/* Phones. Every app is laid out at 402 by 874 points and scaled down as one piece. */
const ICON = {
  sys: '<svg viewBox="0 0 78 14" aria-hidden="true"><g fill="currentColor"><rect x="0" y="8.4" width="3.2" height="4.6" rx="1"/><rect x="5" y="6" width="3.2" height="7" rx="1"/><rect x="10" y="3.3" width="3.2" height="9.7" rx="1"/><rect x="15" y=".6" width="3.2" height="12.4" rx="1"/><path d="M33.6 3.2c2.4 0 4.6.9 6.3 2.5.1.1.3.1.4 0l1.2-1.2c.2-.2.2-.4 0-.5A11.5 11.5 0 0 0 33.600 .8c-2.900 0-5.700 1.100-7.900 3.200-.1.1-.1.4 0 .5l1.300 1.200c.1.1.300.1.400 0a9.100 9.100 0 0 1 6.200-2.500Zm0 4c1.300 0 2.500.5 3.500 1.400.1.1.300.1.400 0l1.200-1.300c.2-.1.2-.4 0-.5a7.500 7.500 0 0 0-10.200 0c-.2.1-.2.4 0 .5l1.200 1.300c.1.1.300.1.400 0a5.200 5.200 0 0 1 3.500-1.400Zm2.400 2.700c.1.1.1.3 0 .4l-2.200 2.300c-.1.1-.3.1-.4 0l-2.200-2.300a.3.3 0 0 1 0-.4 3.700 3.700 0 0 1 4.800 0Z"/><rect x="51.200" y="2.700" width="19" height="8.600" rx="2.300"/><path d="M75.300 4.900v4.200a2.300 2.300 0 0 0 0-4.200Z" opacity=".5"/></g><rect x="49.500" y="1" width="22.400" height="12" rx="3.800" fill="none" stroke="currentColor" opacity=".4"/></svg>',
  undo: '<svg viewBox="0 0 24 24"><path d="M8.500 5.200 4.700 9l3.800 3.800M5.200 9h8.600a5 5 0 0 1 0 10H10.500"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M14.500 5.500 8 12l6.500 6.500"/></svg>', share: '<svg viewBox="0 0 24 24"><path d="M12 14.500V4m0 0L8.200 7.800M12 4l3.800 3.800M6 11.500v6.200A1.800 1.800 0 0 0 7.800 19.500h8.400a1.800 1.800 0 0 0 1.800-1.800v-6.200"/></svg>',
  grid: '<svg viewBox="0 0 24 24"><rect x="4.500" y="4.500" width="6" height="6" rx="1.800"/><rect x="13.500" y="4.500" width="6" height="6" rx="1.800"/><rect x="4.500" y="13.500" width="6" height="6" rx="1.800"/><rect x="13.500" y="13.500" width="6" height="6" rx="1.800"/></svg>',
  play: '<svg viewBox="0 0 24 24" class="solid"><path d="M8 5.700v12.600c0 .9 1 1.400 1.700.9l9.200-6.300c.6-.4.6-1.300 0-1.700L9.700 4.800C9 4.300 8 4.800 8 5.700Z"/></svg>', pause: '<svg viewBox="0 0 24 24" class="solid"><rect x="6.500" y="5" width="3.900" height="14" rx="1.500"/><rect x="13.600" y="5" width="3.900" height="14" rx="1.500"/></svg>',
  next: '<svg viewBox="0 0 24 24" class="solid"><path d="M4 7v10c0 .8.900 1.300 1.600.8L12 13.200V17c0 .8.900 1.300 1.600.8l7-5a1 1 0 0 0 0-1.600l-7-5C12.900 5.700 12 6.200 12 7v3.800L5.600 6.200C4.900 5.700 4 6.200 4 7Z"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="m6.500 6.500 11 11m0-11-11 11"/></svg>', plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>', search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="m15.500 15.500 4 4"/></svg>',
  people: '<svg viewBox="0 0 24 24"><rect x="4.5" y="4.5" width="6.4" height="6.4" rx="2"/><rect x="13.1" y="4.500" width="6.400" height="6.400" rx="2"/><rect x="4.500" y="13.100" width="6.400" height="6.400" rx="2"/><rect x="13.100" y="13.100" width="6.400" height="6.400" rx="2"/></svg>',
  loose: '<svg viewBox="0 0 24 24"><rect x="3.600" y="5" width="8" height="8" rx="2.200" transform="rotate(-12 7.600 9)"/><rect x="12" y="10.500" width="8" height="8" rx="2.200" transform="rotate(10 16 14.500)"/></svg>',
  day: '<svg viewBox="0 0 24 24"><rect x="4.500" y="5.500" width="15" height="14" rx="3.600"/><path d="M8.500 3.500v3.500m7-3.500v3.500M4.800 10.500h14.400"/></svg>',
  phone: '<svg viewBox="0 0 24 24" class="solid"><path d="M7.200 3.900c.7-.5 1.600-.3 2.100.4l1.500 2.300c.4.600.3 1.500-.2 2l-1 1c-.3.300-.4.800-.2 1.200.9 1.900 2.400 3.400 4.300 4.300.4.200.9.100 1.200-.2l1-1c.500-.5 1.400-.6 2-.2l2.300 1.500c.7.500.9 1.400.4 2.100-.9 1.500-2.500 2.700-4.300 2.400C10.500 18.700 5.300 13.500 4.300 7.700c-.3-1.600 1.300-2.900 2.900-3.800Z"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="m5.500 12.500 4.200 4.200 8.800-9.400"/></svg>',
  up: '<svg viewBox="0 0 24 24"><path d="M12 19V5.500m0 0-5.500 5.500M12 5.500l5.500 5.500"/></svg>',
  sleeve: '<svg viewBox="0 0 24 24"><path d="M7 9.500V6a1.500 1.500 0 0 1 1.500-1.500h7A1.500 1.500 0 0 1 17 6v3.500M4.500 11.500a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2v-6Z"/></svg>'
};
let K = 1;
function dress(phone) {
  const s = $('.screen', phone);
  s.insertAdjacentHTML('beforeend', `<div class="bar" aria-hidden="true"><b>9:41</b><i></i>${ICON.sys}</div><span class="home-bar" aria-hidden="true"></span>`);
  phone.insertAdjacentHTML('beforeend', '<div class="frame" aria-hidden="true"><i></i><i></i><i></i><i></i></div>');
}
const sizePhones = () => { K = clamp(innerWidth < 700 ? Math.min((innerWidth - 84) / 402, (innerHeight - 150) / 874) : (innerHeight - 220) / 874, .56, .74); document.documentElement.style.setProperty('--k', K.toFixed(4)); };
sizePhones(); addEventListener('resize', sizePhones);

/* Drag a scrolling area with a mouse, the way a thumb would. Touch keeps the browser's own scrolling. */
function pan(el, axis = 'y') {
  const k = axis === 'y' ? 'scrollTop' : 'scrollLeft'; let from = 0, raf = 0, moved = false;
  drag(el, { cursor: false, slop: 6,
    start(e) { if (e.pointerType !== 'mouse') return false; cancelAnimationFrame(raf); from = el[k]; moved = false; },
    move(dx, dy) { moved = true; el[k] = from - (axis === 'y' ? dy : dx) / K; },
    end({ moved: m, vx, vy }) { if (!m) return; el.dataset.panned = 1; setTimeout(() => delete el.dataset.panned, 0); let v = -(axis === 'y' ? vy : vx) / K, last = performance.now(); const go = n => { const dt = Math.min(.04, (n - last) / 1000); last = n; el[k] += v * dt; v *= Math.exp(-dt * 3.4); if (Math.abs(v) > 8) raf = requestAnimationFrame(go); }; raf = requestAnimationFrame(go); } });
}
/* One sentence, arriving a word at a time and coming into focus. */
const words = (t, gap = 55, from = 0) => t.split(' ').map((w, i) => `<span class="w" style="animation-delay:${from + i * gap}ms">${w}</span>`).join(' ');
const plain = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/* Keeps the last two words together, so no line ends up with one word on its own. */
const tidy = t => t.replace(/ (\S+)$/, '\u00a0$1');
/* The caption beside each phone follows what you're doing on it. */
const note = (app, title, text) => { const n = $(`#${app} .note`); if (n) swap(n, `<b>${title}</b>${tidy(text)}`); };
