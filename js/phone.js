/* A phone that works. It keeps one status bar and one island for the whole app, and the screens move underneath them. */
import { f2, box, barHTML, homeHTML } from './kit.js';
/* From core.js: $, $$, clamp, mix, calm, finger, Clock, Spring */
export const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
export const out = t => 1 - Math.pow(1 - clamp(t), 3);
export const el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
/* Past the edge it still follows, but less and less */
export const rubber = (v, lo, hi, d = 160) => v < lo ? lo - (1 - 1 / ((lo - v) * .55 / d + 1)) * d : v > hi ? hi + (1 - 1 / ((v - hi) * .55 / d + 1)) * d : v;
export const project = (v, k = .994) => v / 1000 * k / (1 - k);
const HOMEISL = { x: 138, y: 11, w: 126, h: 37, r: 18.5 };
/* No picture is shown before it can be drawn whole */
const seen = new Map();
export const ready = n => { if (!seen.has(n)) { const i = new Image(); i.src = `img/p/${n}.webp`; seen.set(n, i.decode().catch(() => {}).then(() => i)); } return seen.get(n); };

/* Dragging, measured in the phone's own points whatever size it's shown at */
export function grab(root, node, { start, move, end, tap, slop = 5, axis = 'both' }) {
  let p = null; node.style.touchAction = axis === 'x' ? 'pan-y' : 'none'; node.classList.add('grab');
  const at = e => { const r = root.getBoundingClientRect(), k = (root.offsetWidth || 402) / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; };
  const down = e => { if (e.button || p) return; const q = at(e); p = { id: e.pointerId, x: q[0], y: q[1], on: false, h: [[...q, performance.now()]] }; if (start && start(q[0], q[1], e) === false) { p = null; return; } };
  const mv = e => { if (!p || e.pointerId !== p.id) return; const q = at(e), dx = q[0] - p.x, dy = q[1] - p.y; if (!p.on) { if ((axis === 'x' ? Math.abs(dx) : Math.hypot(dx, dy)) < slop) return; p.on = true; try { node.setPointerCapture(p.id); } catch {} node.classList.add('held'); } p.h.push([...q, performance.now()]); if (p.h.length > 6) p.h.shift(); move && move(dx, dy, q[0], q[1], e); };
  const up = e => { if (!p || e.pointerId !== p.id) return; const c = p; p = null; node.classList.remove('held'); const a = c.h[0], b = c.h[c.h.length - 1], t = Math.max(.016, (b[2] - a[2]) / 1000), old = performance.now() - b[2] > 90; if (c.on) { const stop = ev => { ev.stopPropagation(); ev.preventDefault(); }; node.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => node.removeEventListener('click', stop, { capture: true }), 0); } if (!c.on && tap && e.type === 'pointerup') tap(c.x, c.y, e); end && end({ moved: c.on, vx: old ? 0 : (b[0] - a[0]) / t, vy: old ? 0 : (b[1] - a[1]) / t, x: b[0], y: b[1], dx: b[0] - c.x, dy: b[1] - c.y }); };
  node.addEventListener('pointerdown', down); addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  return () => { node.removeEventListener('pointerdown', down); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
}

/* What one screen gets to work with. Everything it starts is stopped when it leaves. */
class Ctx {
  constructor(phone, id, layer, data) { Object.assign(this, { p: phone, id, el: layer, data: data || {}, st: phone.st, acts: {}, fns: [], sp: [], off: [], gone: false }); }
  $(k) { return this.el.querySelector(`[data-k="${k}"]`); }
  $$(k) { return [...this.el.querySelectorAll(`[data-k="${k}"]`)]; }
  a(k) { return this.el.querySelector(`[data-a="${k}"]`); }
  on(k, fn) { this.acts[k] = fn; }
  tick(fn) { this.fns.push(fn); }
  spring(v, r, d) { const s = new Spring(v, r, d); this.sp.push(s); return s; }
  after(ms, fn) { const t = setTimeout(() => this.gone || fn(), calm ? Math.min(ms, 60) : ms); this.off.push(() => clearTimeout(t)); return t; }
  wait(ms) { return new Promise(ok => this.after(ms, ok)); }
  grab(node, o) { this.off.push(grab(this.p.el, node, { ...o, start: (...a) => { this.p.touch(); return o.start ? o.start(...a) : undefined; } })); }
  /* where the pointer is, for things that only look at it */
  hover(node, fn, leave) { if (finger) return; node.addEventListener('pointermove', e => { const r = this.p.el.getBoundingClientRect(), k = 402 / r.width; fn((e.clientX - r.left) * k, (e.clientY - r.top) * k); }); if (leave) node.addEventListener('pointerleave', leave); }
  go(id, how, data) { this.p.go(id, how, data); }
  isle(spec, html) { this.p.isle(spec, html); }
  leave() { this.gone = true; this.off.forEach(f => f()); this.off = []; this.fns = []; this.sp = []; }
}

export class Phone {
  constructor(node, app, start, o = {}) {
    this.el = node; this.app = app; this.start = start; this.o = o; this.first = true; this.used = false; this.near = false;
    node.innerHTML = `<div class="stack"></div><div class="over"></div><div class="sys" aria-hidden="true"><div class="sb"></div><div class="isl"><div class="isl-in"></div></div><div class="hb"></div></div>`;
    [this.stack, this.over, this.sys] = node.children; [this.sb, this.isl, this.hb] = this.sys.children; this.islIn = this.isl.firstElementChild;
    this.i = Object.fromEntries(Object.entries(HOMEISL).map(([k, v]) => [k, new Spring(v, .5, .86)]));
    this.sb.innerHTML = barHTML('currentColor'); this.hb.innerHTML = homeHTML('currentColor');
    node.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || !node.contains(b)) return; this.touch(); const f = this.cur && this.cur.acts[b.dataset.a]; if (f) f(b, e); });
    node.addEventListener('pointerdown', () => this.touch(), true);
    this.reset(true);
    Clock.add(node, (dt, now) => this.tick(dt, now));
    let t = 0; new IntersectionObserver(es => { const e = es[es.length - 1], r = e.intersectionRatio; if (r >= .55 && !this.near) { this.near = true; clearTimeout(t); this.play(); } if (r === 0) { this.near = false; clearTimeout(t); t = setTimeout(() => { if (!this.near && (this.used || this.cur.id !== this.start)) this.reset(); }, 2500); } }, { threshold: [0, .55, .8] }).observe(node);
  }
  touch() { this.used = true; this.demo = null; }
  reset(first) {
    if (this.cur) this.cur.leave(); if (this.old) this.old.leave(); this.old = null; this.mv = null; this.used = false; this.played = false; this.demo = null; this.over.innerHTML = ''; this.stack.innerHTML = '';
    this.st = this.app.state ? this.app.state() : {}; this.isle(null, '', true); this.cur = this.build(this.start, { start: true }); this.stack.append(this.cur.el); this.paint(this.cur.f, true); this.live(this.cur);
  }
  build(id, data) {
    const s = this.app.screens[id]; if (!s) throw Error('no screen ' + id); const f = s.draw(this.st, data || {}), layer = document.createElement('div'); layer.className = 's'; layer.dataset.id = id; layer.style.cssText = f.st; layer.innerHTML = f.html;
    const c = new Ctx(this, id, layer, data); c.f = f; c.def = s; return c;
  }
  live(c) { if (c.def.live) c.def.live(c); if (this.near && !this.played && c.data.start) this.play(); }
  /* the first time a phone comes into view it shows what it does, until somebody takes over */
  play() { if (this.played || this.used || !this.cur || !this.cur.data.start) return; this.played = true; const d = this.cur.def.demo; if (!d || calm) return; const me = {}, c = this.cur; this.demo = me; const ok = () => this.demo === me && !c.gone; d(c, { ok, wait: ms => new Promise(r => setTimeout(() => { if (ok()) r(); }, ms)) }); }
  paint(f, now) { this.sys.style.transition = now ? 'none' : ''; this.sb.style.color = f.bar || '#fff'; this.sb.style.opacity = f.bar ? 1 : 0; this.sb.firstElementChild.firstElementChild.style.opacity = f.time.trim() ? 1 : 0; this.hb.style.color = f.home || '#fff'; this.hb.style.opacity = f.home ? 1 : 0; }
  /* The island. Pass where it should be and what's inside, or nothing to send it home. */
  isle(spec, html = '', now) {
    const q = { ...HOMEISL, ...(spec || {}) }; for (const k in this.i) { if (now) this.i[k].set(q[k]); else this.i[k].to = q[k]; }
    if (html !== this.islHTML) { this.islHTML = html; for (const o of $$('.in', this.islIn)) { o.classList.add('bye'); setTimeout(() => o.remove(), now || calm ? 0 : 260); } if (html) { const n = document.createElement('div'); n.className = 'in' + (now ? '' : ' hi'); n.innerHTML = html; this.islIn.append(n); n.getBoundingClientRect(); n.classList.remove('hi'); } }
    if (now) this.drawIsle();
  }
  drawIsle() { const i = this.i, s = this.isl.style; s.transform = `translate(${f2(i.x.v)}px,${f2(i.y.v)}px)`; s.width = f2(i.w.v) + 'px'; s.height = f2(i.h.v) + 'px'; s.borderRadius = f2(Math.min(i.r.v, i.h.v / 2 + 40)) + 'px'; const b = this.sb.firstElementChild; if (b) b.style.opacity = f2(clamp((206 - i.w.v) / 40)); }
  /* Moving on. how: push, pop, up, down, fade, zoom, none, or a function of (new, old, progress). */
  go(id, how = 'fade', data) {
    if (this.mv) this.finish(); this.isle(); const old = this.cur, c = this.build(id, data); this.cur = c; this.old = old;
    if (how === 'pop' || how === 'down') this.stack.prepend(c.el); else this.stack.append(c.el);
    this.mv = { c, old, how, s: new Spring(0, how === 'fade' || how === 'none' ? .34 : .56, 1) }; this.mv.s.to = 1; if (how === 'none' || calm) this.mv.s.set(1);
    this.live(c); this.paint(c.f); this.move(this.mv.s.v); if (how === 'none' || calm) this.finish();
    if (this.o.moved) this.o.moved(id, this);
  }
  move(p) {
    const { c, old, how } = this.mv, n = c.el.style, o = old.el.style, q = clamp(p);
    if (typeof how === 'function') return how(c, old, p);
    if (how === 'push') { n.transform = `translateX(${f2((1 - q) * 402)}px)`; n.boxShadow = `-30px 0 60px rgba(0,0,0,${f2(.16 * (1 - q))})`; o.transform = `translateX(${f2(-q * 110)}px)`; o.filter = `brightness(${f2(1 - q * .14)})`; }
    else if (how === 'pop') { o.transform = `translateX(${f2(q * 402)}px)`; n.transform = `translateX(${f2(-(1 - q) * 110)}px)`; n.filter = `brightness(${f2(.86 + q * .14)})`; }
    else if (how === 'up') { n.transform = `translateY(${f2((1 - q) * 874)}px)`; n.borderRadius = f2((1 - q) * 44) + 'px'; o.transform = `scale(${f2(1 - q * .06)})`; }
    else if (how === 'down') { o.transform = `translateY(${f2(q * 874)}px)`; o.borderRadius = f2(q * 44) + 'px'; n.transform = `scale(${f2(.94 + q * .06)})`; }
    else if (how === 'zoom') { n.opacity = f2(clamp(q * 1.6)); n.transform = `scale(${f2(.93 + q * .07)})`; o.transform = `scale(${f2(1 + q * .05)})`; }
    else n.opacity = f2(q);
  }
  finish() { const m = this.mv; if (!m) return; m.s.set(1); this.move(1); this.mv = null; m.old.leave(); m.old.el.remove(); this.old = null; for (const k of ['transform', 'opacity', 'boxShadow', 'filter', 'borderRadius', 'clipPath']) if (typeof m.how !== 'function' || k === 'clipPath' || k === 'opacity') m.c.el.style[k] = ''; if (m.c.def.landed) m.c.def.landed(m.c); }
  tick(dt, now) {
    if (this.mv) { this.move(this.mv.s.step(dt)); if (this.mv.s.v === 1 || Math.abs(this.mv.s.v - 1) < .0012 && Math.abs(this.mv.s.s) < .02) this.finish(); }
    for (const c of [this.old, this.cur]) if (c && !c.gone) { for (const s of c.sp) if (s.v !== s.to || s.s) s.step(dt); for (const f of [...c.fns]) f(dt, now); }
    let mv = false; for (const k in this.i) { const s = this.i[k]; if (s.v !== s.to || s.s) { s.step(dt); mv = true; } } if (mv) this.drawIsle();
  }
}

/* Every phone on a page: <div class="phone" data-at="perf-cut"></div> */
const APPS = { perf: () => import('./apps/perf.js'), fz: () => import('./apps/fuzz.js'), sp: () => import('./apps/spine.js'), sn: () => import('./apps/seen.js'), py: () => import('./apps/posy.js') };
export const appOf = id => APPS[id.split('-')[0]]();
export const mount = (node, o) => soon(node, async () => { const id = node.dataset.at, m = await appOf(id); const sc = $('.screen', node); sc.phone = new Phone(sc, m.default, id, o); node.classList.add('on'); }, '60%');
/* A widget or an island on its own, live, in a frame of its own size */
export const mountBit = node => soon(node, async () => {
  const id = node.dataset.bit, m = await appOf(id), b = m.default.bits[id]; if (!b) throw Error('no bit ' + id); const f = b.draw(); node.innerHTML = `<div class="bit" style="width:${f.w}px;height:${f.h}px;${f.st}">${f.html}</div>`; const box = node.firstElementChild;
  const fit = () => { box.style.transform = `scale(${node.clientWidth / f.w})`; }; fit(); new ResizeObserver(fit).observe(node);
  if (!b.live) return; const c = { el: box, f, acts: {}, fns: [], sp: [], $: k => box.querySelector(`[data-k="${k}"]`), $$: k => [...box.querySelectorAll(`[data-k="${k}"]`)], on(k, fn) { this.acts[k] = fn; }, tick(fn) { this.fns.push(fn); }, spring(v, r, d) { const s = new Spring(v, r, d); this.sp.push(s); return s; }, after: (ms, fn) => setTimeout(fn, calm ? Math.min(60, ms) : ms), wait: ms => new Promise(r => setTimeout(r, calm ? Math.min(60, ms) : ms)), grab: (n, o2) => grab(box, n, o2), near: false, hov: false,
    at: e => { const r = box.getBoundingClientRect(), k = f.w / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; } };
  box.addEventListener('click', e => { const t = e.target.closest('[data-a]'); if (t && c.acts[t.dataset.a]) c.acts[t.dataset.a](t, e); });
  const host = node.closest('.cell') || node; host.addEventListener('pointerenter', () => { c.hov = true; c.enter && c.enter(); }); host.addEventListener('pointerleave', () => { c.hov = false; c.exit && c.exit(); });
  b.live(c); if (c.seen) { const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); if (!calm) c.seen(); } }, { threshold: .6 }); io.observe(node); } Clock.add(node, (dt, now) => { for (const s of c.sp) if (s.v !== s.to || s.s) s.step(dt); for (const g of c.fns) g(dt, now); });
}, '60%');
