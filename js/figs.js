/* The figures on the project pages. Each one does the thing it's talking about. */
import { grab, rubber, project, ease } from './phone.js'; import { I, src, f2 } from './kit.js';
const one = (n, q) => $(`[data-k="${q}"]`, n), all = (n, q) => $$(`[data-k="${q}"]`, n);
/* What a figure gets to work with: springs that step themselves, the pointer in the drawing's own units, and a go at showing itself off when it's first seen */
const rig = n => {
  const sp = [], fn = [], at = e => { const r = n.getBoundingClientRect(), q = n.offsetWidth / r.width; return [(e.clientX - r.left) * q, (e.clientY - r.top) * q]; };
  Clock.add(n, (dt, now) => { for (const s of sp) if (s.v !== s.to || s.s) s.step(dt); for (const f of fn) f(dt, now); });
  return {
    at, spring(v, r = .5, d = 1) { const s = new Spring(v, r, d); sp.push(s); return s; }, tick(f) { fn.push(f); },
    seen(f, t = .55) { if (calm) return; const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); f(); } }, { threshold: t }); io.observe(n); },
    hover(f, out, el = n) { if (finger) return; el.addEventListener('pointermove', e => f(...at(e), e)); if (out) el.addEventListener('pointerleave', out); }
  };
};
const blur = (e, b) => { const f = b > .3 ? `blur(${(Math.round(b * 3) / 3).toFixed(2)}px)` : ''; if (e.bl !== f) e.style.filter = e.bl = f; };
const live = (n, id, o) => import('./fabric.js').then(({ Fabric, KIND }) => { if (o.kind) KIND[id] = o.kind; return new Fabric(n, o); }).catch(() => null);
/* Bouba and Kiki say their own names, quietly */
let ac = null; const hum = soft => { try {
  ac = ac || new AudioContext(); ac.resume(); const t = ac.currentTime + .01, g = ac.createGain(), o = ac.createOscillator(); g.connect(ac.destination); o.connect(g); g.gain.setValueAtTime(0, t);
  if (soft) { o.type = 'sine'; o.frequency.setValueAtTime(196, t); o.frequency.exponentialRampToValueAtTime(98, t + .42); g.gain.linearRampToValueAtTime(.16, t + .07); g.gain.exponentialRampToValueAtTime(.001, t + .6); o.start(t); o.stop(t + .62); }
  else { o.type = 'triangle'; o.frequency.setValueAtTime(2350, t); o.frequency.setValueAtTime(3130, t + .055); g.gain.linearRampToValueAtTime(.07, t + .002); g.gain.exponentialRampToValueAtTime(.004, t + .05); g.gain.linearRampToValueAtTime(.06, t + .058); g.gain.exponentialRampToValueAtTime(.001, t + .15); o.start(t); o.stop(t + .16); }
} catch {} };

const FIG = {
  /* Perf: the photo turns into one ink */
  wipe(n, R) {
    const W = +n.dataset.w, s0 = +n.dataset.at, X = (n.offsetWidth - W) / 2, ph = one(n, 'photo'), ed = one(n, 'edge'), kb = one(n, 'knob'), pl = one(n, 'place'), s = R.spring(s0, .42, 1); let from = 0, key = null;
    n.style.cursor = 'ew-resize';
    grab(n, n, { axis: 'x', slop: 3, start() { from = s.v; }, move(dx) { s.r = .14; s.to = clamp(from + dx, 0, W); }, tap(x) { s.r = .7; s.to = clamp(x - X, 0, W); } });
    kb.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); s.r = .4; s.to = clamp(s.to + d * 80, 0, W); } });
    R.seen(() => { s.set(W * .97); s.r = 1.5; s.to = s0; }, .4);
    R.tick(() => { const v = s.v; if (v === key) return; key = v; ph.style.width = f2(v) + 'px'; ed.style.transform = `translateX(${f2(v - s0)}px)`; kb.style.transform = `translateX(${f2(v - s0)}px)`; pl.style.right = f2(W + 78 - v) + 'px'; pl.style.opacity = f2(clamp((v - 200) / 60)); });
  },
  /* Perf: any day of the month, by moving across it */
  count(n, R) {
    const t = one(n, 'n'), d = R.spring(28, .9, 1); let last = 28;
    R.hover(x => { d.r = .22; d.to = clamp(1 + Math.round((x - 40) / 618 * 30), 1, 31); }, () => { d.r = .9; d.to = 28; }); n.addEventListener('click', () => { if (finger) { d.r = .4; d.to = d.to % 31 + 1; } });
    R.seen(() => { d.set(1); d.r = 1.7; d.to = 28; }); R.tick(() => { const v = Math.round(d.v); if (v !== last) t.textContent = last = v; });
  },
  /* Perf: a stamp you can pick up */
  held(n, R) {
    const x = R.spring(0, .55, .8), y = R.spring(0, .55, .8), rx = R.spring(0, .4, 1), ry = R.spring(0, .4, 1), rz = R.spring(0, .5, .8), z = R.spring(0, .35, 1); let a = [0, 0], up = false; n.style.cursor = 'grab';
    const p = n.parentElement; grab(p, n, { axis: finger ? 'x' : 'both', slop: 2, start() { a = [x.v, y.v]; up = true; z.to = 1; n.style.cursor = 'grabbing'; }, move(dx, dy) { rz.to = clamp((a[0] + dx - x.v) * .5, -14, 14); x.set(a[0] + dx); y.set(a[1] + dy); }, end({ vx, vy }) { up = false; z.to = 0; rz.to = 0; x.s = vx; y.s = vy; x.to = y.to = 0; n.style.cursor = 'grab'; } });
    if (!finger) { n.addEventListener('pointermove', e => { const [px, py] = R.at(e); ry.to = clamp((px - 185) / 185, -1, 1) * 11; rx.to = -clamp((py - 232) / 232, -1, 1) * 9; if (!up) z.to = .45; }); n.addEventListener('pointerleave', () => { rx.to = ry.to = 0; if (!up) z.to = 0; }); }
    R.tick(() => { if (up) rz.to *= .9; n.style.transform = `perspective(1300px) translate3d(${f2(x.v)}px,${f2(y.v - z.v * 12)}px,0) rotateX(${f2(rx.v)}deg) rotateY(${f2(ry.v)}deg) rotate(${f2(rz.v)}deg) scale(${(1 + z.v * .035).toFixed(4)})`; });
  },
  /* Fuzz: whichever strip you're on opens up, and the open one can be stroked */
  strips(n) {
    const S = $$('.strip', n), F = []; let on = 0, big = innerWidth > 760, t = 0;
    const wake = i => { if (!big || calm || F[i]) return; F[i] = { step() {} }; live(one(S[i], 'mat'), '', { host: S[i], r: 64 }).then(f => { F[i] = f && !f.dead ? f : { step() {} }; if (f && f.stroke && !finger) f.stroke(120, 520, 520, 380, .9, { r: 70 }); }); };
    const open = i => { if (i === on) return; on = i; t = performance.now(); S.forEach((s, j) => { s.classList.toggle('on', j === i); s.setAttribute('aria-pressed', j === i); }); wake(i); };
    S.forEach((s, i) => { s.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') open(i); }); s.addEventListener('focus', () => { if (s.matches(':focus-visible')) open(i); }); s.addEventListener('click', () => open(i)); });
    soon(n, () => { wake(0); if (big && !finger) S.forEach((_, i) => setTimeout(() => wake(i), 900 + i * 260)); }, '10%');
    Clock.add(n, (dt, now) => { F.forEach((f, i) => { if (f && (i === on || performance.now() - t < 1000)) f.step(dt, now); }); });
  },
  /* Fuzz: how round the letters are */
  round(n, R) {
    const W = all(n, 'word'), N = all(n, 'num'), L = $$('input', n), S = L.map(i => R.spring(+i.value, .2, 1)), was = []; let intro = false;
    L.forEach((i, j) => i.addEventListener('input', () => { intro = false; S[j].r = .2; S[j].to = +i.value; }));
    R.seen(() => { intro = true; S.forEach((s, j) => { const v = s.to; s.set(50); s.r = .9 + j * .12; s.to = v; }); }, .4);
    R.tick(() => S.forEach((s, j) => { const v = s.v; if (v === was[j]) return; was[j] = v; const i = L[j]; if (intro) i.value = v; i.style.setProperty('--p', f2((13 + v / 100 * 420) / 446 * 100) + '%'); W[j].style.fontVariationSettings = `'ROND' ${f2(v)},'wdth' ${i.dataset.wd}`; const t = String(Math.round(v)); if (N[j].textContent !== t) N[j].textContent = t; }));
  },
  bouba(n, R) {
    const it = one(n, 'it'), q = R.spring(0, .55, .3), h = R.spring(0, .5, 1); let f = null; it.dataset.m = `g-bouba|0|0|${parseFloat(it.style.width)}|${parseFloat(it.style.height)}`; it.style.cursor = 'pointer'; if (!calm) soon(n, () => live(it, 'g-bouba', { kind: 'fur', r: 44, host: it }).then(v => f = v), '10%');
    it.addEventListener('pointerdown', () => { q.to = 1; hum(true); }); addEventListener('pointerup', () => q.to = 0); if (!finger) { n.addEventListener('pointerenter', () => h.to = 1); n.addEventListener('pointerleave', () => h.to = 0); }
    R.tick((dt, now) => { if (f) f.step(dt, now); const b = calm ? 0 : Math.sin(now * 1.5) * .012 * (1 + h.v), s = q.v; it.style.transform = `scale(${(1 + s * .1 + b).toFixed(4)},${(1 - s * .15 - b + h.v * .02).toFixed(4)})`; });
  },
  kiki(n, R) {
    const it = one(n, 'it'), r = R.spring(0, .13, .6), s = R.spring(0, .1, .5); let f = null, lx = null; it.style.transformOrigin = '50% 50%'; it.dataset.m = `g-kiki|0|0|${parseFloat(it.style.width)}|${parseFloat(it.style.height)}`; it.style.cursor = 'pointer'; if (!calm) soon(n, () => live(it, 'g-kiki', { kind: 'foil', r: 40, host: it }).then(v => f = v), '10%');
    it.addEventListener('pointerdown', () => { s.to = 1; r.to += 45; hum(false); }); addEventListener('pointerup', () => s.to = 0); R.hover(x => { const q = Math.round((x - 349) / 58) * 9; if (q !== lx) { r.to += q > (lx || 0) ? 9 : -9; lx = q; } });
    R.tick((dt, now) => { if (f) f.step(dt, now); it.style.transform = `rotate(${f2(r.v)}deg) scale(${(1 + s.v * .12).toFixed(4)})`; });
  },
  /* Spine: sheets of clear plastic, which make new colours wherever they cross */
  sheets(n, R) {
    let top = 1; all(n, 'sheet').forEach((s, i) => {
      const x = R.spring(0, .7, 1), y = R.spring(0, .7, 1), z = R.spring(0, .3, 1), L = s.offsetLeft, T = s.offsetTop, [lo, hi] = innerWidth < 760 ? [256, 1156] : [0, 1412], gap = all(n, 'sheet')[1].offsetLeft - all(n, 'sheet')[0].offsetLeft; let a = [0, 0];
      grab(n, s, { axis: finger ? 'x' : 'both', slop: 2, start() { a = [x.v, y.v]; x.set(x.v); y.set(y.v); z.to = 1; s.style.zIndex = ++top; }, move(dx, dy) { x.set(a[0] + dx); y.set(a[1] + dy); }, end({ vx, vy, moved }) { z.to = 0; if (!moved) return; x.s = vx; y.s = vy; x.to = clamp(x.v + project(vx, .992), lo - L, hi - L - 420); y.to = clamp(y.v + project(vy, .992), -T, 590 - T - 420); } });
      if (!finger) { s.addEventListener('pointerenter', () => { if (!z.to) z.to = .5; }); s.addEventListener('pointerleave', () => { if (z.to < 1) z.to = 0; }); }
      R.seen(() => { x.set((1.5 - i) * gap); x.r = 1.3; x.to = 0; setTimeout(() => x.r = .7, 1500); }, .4);
      R.tick(() => { s.style.transform = `translate(${f2(x.v)}px,${f2(y.v - z.v * 8)}px) scale(${(1 + z.v * .018).toFixed(4)})`; });
    });
  },
  /* Spine: the same letters, drawn for a cover or for a caption */
  opsz(n, R) {
    const a = one(n, 'fine'), b = one(n, 'tough'), u = R.spring(0, .5, 1); let key = null; const v = t => f2(Math.exp(mix(Math.log(1200), Math.log(6), clamp(t))));
    R.hover(x => u.to = ease(clamp((x - 60) / 816)), () => u.to = 0); n.addEventListener('click', () => { if (finger) u.to = u.to ? 0 : 1; }); R.seen(() => { u.set(1); u.r = 1.6; u.to = 0; setTimeout(() => u.r = .5, 1800); });
    R.tick(() => { if (u.v === key) return; key = u.v; a.style.fontVariationSettings = `'opsz' ${v(u.v)}`; b.style.fontVariationSettings = `'opsz' ${v(1 - u.v)}`; });
  },
  /* Spine: reading wears a crease into the cover, right where you were */
  wear(n, R) {
    const P = 1412, px = p => p / 222 * P, H = 480, m = one(n, 'macro'), fill = one(n, 'fill'), pc = one(n, 'pc'), pcw = one(n, 'pcw'), day = all(n, 'day'), p = R.spring(96, .4, 1), s = P / I['b-macro'].w, bh = f2(I['b-macro'].h * s); let y = 240, from = 0, key = null; m.style.overflow = 'hidden'; m.style.cursor = 'ew-resize';
    /* every crease starts out covered with a smooth piece of the same photograph */
    const C = [146, 306, 485, 663].map((c, i) => { const w = 74, x = c * s - w / 2, sx = 700 + i * 150, one_ = q => { const e = document.createElement('div'); e.style.cssText = `position:absolute;left:${f2(x)}px;width:${w}px;background:url(${src('b-macro')}) ${f2(-sx)}px 0/${f2(P)}px ${bh}px;`; const side = 'linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent)', end = `linear-gradient(${q ? 0 : 180}deg,#000 calc(100% - 46px),transparent)`; e.style.webkitMask = e.style.mask = `${side},${end}`; e.style.webkitMaskComposite = 'source-in'; e.style.maskComposite = 'intersect'; m.append(e); return e; }; return { a: one_(0), b: one_(1), at: [21, 44, 70, 96][i], o: R.spring(1, .55, 1), y: 240 }; });
    grab(n, n, { axis: 'x', slop: 3, start(x, yy) { from = p.v; y = clamp(yy - 92, 20, H - 20); }, move(dx, dy, x, yy) { p.r = .12; y = clamp(yy - 92, 20, H - 20); p.to = rubber(from + dx / P * 222, 0, 96.4, 40); }, end({ moved }) { if (moved) { p.r = .4; p.to = clamp(p.to, 0, 96); } }, tap(x) { p.r = .8; p.to = clamp(x / P * 222, 0, 96); } });
    R.seen(() => { p.set(0); p.r = 2.6; p.to = 96; setTimeout(() => { if (p.r === 2.6) p.r = .4; }, 3200); }, .45);
    R.tick((dt, now) => { const v = p.v; for (const c of C) { const on = v >= c.at - .5 ? 1 : 0; if (on !== c.o.to) { c.o.to = on; if (on) c.y = y; } const t = c.o.v; if (t === c.t) continue; c.t = t; const Y = c.y; c.a.style.top = 0; c.a.style.height = f2((Y + 46) * (1 - t)) + 'px'; const q = Math.max(0, Y - 46) + (H - Math.max(0, Y - 46)) * t; c.b.style.top = f2(q) + 'px'; c.b.style.height = f2(H - q) + 'px'; c.a.style.backgroundPositionY = '-30px'; c.b.style.backgroundPositionY = f2(-30 - q) + 'px'; }
      if (v === key) return; key = v; fill.style.width = f2(Math.max(12, px(v))) + 'px'; pcw.style.right = f2(P - Math.max(92, px(v))) + 'px'; pc.textContent = Math.round(clamp(v, 0, 222) / 222 * 100); day.forEach((d, i) => d.style.opacity = v >= [21, 44, 70, 96][i >> 1] - .5 ? 1 : .22); });
    day.forEach(d => d.style.transition = 'opacity .5s'); if (calm) C.forEach(c => c.o.set(1));
  },
  /* Seen: pull the picture into focus, and somebody else goes out of it */
  lens(n, R) {
    const far = one(n, 'far'), near = one(n, 'near'), ring = one(n, 'ring'), M = all(n, 'm'), hit = one(n, 'hit'), a = R.spring(0, .6, 1), cx = hit.offsetLeft + hit.offsetWidth / 2, cy = hit.offsetTop + hit.offsetHeight / 2; let g = 0, v0 = 0, turned = 0, key = null, on = 0; const ang = (x, y) => Math.atan2(y - cy, x - cx) * 180 / Math.PI;
    grab(n, hit, { axis: finger ? 'x' : 'both', slop: 3, start(x, y) { g = ang(x, y); v0 = a.v; turned = 0; }, move(dx, dy, x, y) { let d = ang(x, y) - g; g = ang(x, y); if (d > 180) d -= 360; if (d < -180) d += 360; turned += d; a.set(rubber(v0 - turned / 24, 0, 5, .5)); }, end({ moved }) { if (moved) { a.r = .5; a.to = clamp(Math.round(a.v), 0, 5); } }, tap(x, y) { a.r = .9; const q = Math.round(a.to + (ang(x, y) + 90) / 24); a.to = q >= 0 && q <= 5 && Math.hypot(x - cx, y - cy) > 250 ? q : a.to >= 5 ? 0 : a.to + 1; } });
    hit.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); a.to = clamp(a.to + d, 0, 5); } });
    R.seen(() => { a.set(3.4); a.r = 2; a.to = 0; }, .4);
    R.tick(() => { const v = a.v; if (v === key) return; key = v; ring.style.transform = `rotate(${f2(-v * 24)}deg)`; blur(near, Math.max(0, v) * 3.5); blur(far, Math.max(0, 24 - Math.max(0, v) * 5)); const i = clamp(Math.round(v), 0, 5); if (i !== on || v === 0) { on = i; M.forEach((m, j) => m.style.color = j === i ? '#FFE04B' : '#fff'); } });
  },
  /* Seen: only one thing's in focus at a time */
  dots(n, R) {
    const D = all(n, 'dot').map(e => { const w = parseFloat(e.style.width); return { e, x: parseFloat(e.style.left) + w / 2, w, b: R.spring(0, .45, 1), s: R.spring(1, .45, .8) }; });
    R.hover(x => { let q = D[0]; for (const d of D) if (Math.abs(x - d.x) - d.w / 2 < Math.abs(x - q.x) - q.w / 2) q = d; for (const d of D) { d.b.to = d === q ? 0 : clamp(Math.abs(d.x - q.x) / 48, 3, 17); d.s.to = d === q ? 1.05 : .97; } }, () => { for (const d of D) { d.b.to = 0; d.s.to = 1; } });
    R.seen(() => D.forEach((d, i) => { d.b.set(22); d.s.set(.8); d.b.r = d.s.r = .8 + i * .14; d.b.to = 0; d.s.to = 1; setTimeout(() => { d.b.r = d.s.r = .45; }, 1700); }));
    R.tick(() => { for (const d of D) { blur(d.e, d.b.v); d.e.style.transform = `scale(${d.s.v.toFixed(4)})`; } });
  },
  names(n) {
    const N = $$('.nm', n), rest = () => N.forEach(e => e.style.filter = +e.dataset.b ? `blur(${e.dataset.b}px)` : 'blur(0px)');
    N.forEach((e, i) => { const on = () => N.forEach((q, j) => q.style.filter = `blur(${j === i ? 0 : Math.max(+q.dataset.b, Math.abs(i - j) * 4.5)}px)`); e.addEventListener('pointerenter', on); e.addEventListener('focus', on); e.addEventListener('pointerleave', rest); e.addEventListener('blur', rest); });
  },
  far(n, R) {
    const Q = [0, 1, 2, 3, 4, 5].map(i => [one(n, 'p' + i), one(n, 'h' + i)]), B = [0, 1.5, 4, 8, 14, 24], O = [0, .03, .09, .18, .3, .46], f = R.spring(0, .5, 1); let key = null; const g = (L, d) => { const i = Math.min(4, Math.floor(d)); return mix(L[i], L[i + 1], clamp(d - i)); };
    R.hover(x => f.to = clamp((x - 111) / 238, 0, 5), () => f.to = 0); R.seen(() => { f.set(5); f.r = 1.8; f.to = 0; setTimeout(() => f.r = .5, 2000); });
    R.tick(() => { if (f.v === key) return; key = f.v; Q.forEach(([p, h], i) => { const d = Math.abs(i - f.v); blur(p, g(B, d)); h.style.opacity = f2(g(O, d)); }); });
  },
  /* Posy: a garden round the phone. Stems lean out of the way of your hand, and the sky follows the paper */
  garden(n, R) {
    const st = all(n, 'stem').map((e, i) => ({ e, a: +/rotate\((-?[\d.]+)/.exec(e.style.transform)[1], x: e.offsetLeft + e.offsetWidth / 2, h: e.offsetHeight, s: R.spring(0, 1.7 - e.offsetHeight / 1600, .34), q: i * 1.7 })), sk = all(n, 'sky'), stg = n.closest('.stage'), tip = $('.tipline', stg.parentElement), ph = $('.posyphone', stg), px = R.spring(0, 1.4, 1); let l = null;
    if (!finger) { stg.addEventListener('pointermove', e => { const [x, y] = R.at(e); px.to = x / 706 - 1; if (l) for (const s of st) { const d = Math.abs(s.x - x); if (y > 860 - s.h && d < 210) s.s.s += clamp(x - l[0], -40, 40) * .34 * (1 - d / 210); } l = [x, y]; }); stg.addEventListener('pointerleave', () => { l = null; px.to = 0; }); }
    R.seen(() => st.forEach((s, i) => s.s.s = 16 + i % 3 * 5), .2);
    const NEXT = { start: 'Pull the poppy out of its photo.', added: 'Now press the ribbon, or move any flower first.', moved: 'Now press the ribbon, or tap a flower to hear about it.', removed: "It's gone, but undo brings it back.", wrapped: 'Tap the little card, or tap the paper to change its sky.', sky: 'Now tap the little card.', see: 'Tap the little card.', read: 'Try another line, or tap the card to put it back.', open: 'Add another, or wrap it again.', people: "Turn the hill to see who's next.", turn: "Turn the hill to see who's next." }, HERS = { Meera: "That's the birthday sorted.", Rohan: "That's Tuesday sorted.", Kabir: "That's the housewarming sorted.", Ajji: "That's Friday sorted." }; swap(tip, NEXT.start);
    ph.addEventListener('posy', ({ detail: d }) => { const i = ['day', 'dusk', 'dawn', 'night'].indexOf(d.sky); if (i >= 0) sk.forEach((e, j) => e.style.opacity = j === i ? 1 : 0); swap(tip, d.what === 'set' ? HERS[d.who] : d.what === 'start' && d.who !== 'Meera' ? 'Pull a flower out of a photo.' : NEXT[d.what] || NEXT.start); });
    R.tick((dt, now) => { for (const s of st) s.e.style.transform = `rotate(${f2(s.a + clamp(s.s.v, -16, 16) + (calm ? 0 : Math.sin(now * .55 + s.q) * .8))}deg)`; const t = `translateX(${f2(-px.v * 14)}px)`; for (const e of sk) e.style.transform = t; });
  },
  /* Posy: four people, four skies */
  skies(n, R) {
    const P = all(n, 'pane').map((e, i) => ({ e, b: one(e, 'bunch'), k: one(e, 'sky'), r: R.spring(0, 1.1, .3), u: R.spring(0, .6, .85), x: R.spring(0, 1.2, 1) }));
    P.forEach(p => { let l = null; if (finger) return p.e.addEventListener('click', () => p.r.s = 60); p.e.addEventListener('pointerenter', () => p.u.to = 1); p.e.addEventListener('pointermove', e => { const [x] = R.at(e); if (l !== null) p.r.s += clamp(x - l, -30, 30) * .5; l = x; p.x.to = (x - p.e.offsetLeft) / 170 - 1; }); p.e.addEventListener('pointerleave', () => { l = null; p.u.to = 0; p.x.to = 0; }); });
    R.seen(() => P.forEach((p, i) => { p.u.set(-9); p.u.r = .8 + i * .16; p.u.to = 0; setTimeout(() => p.u.r = .6, 1700); }));
    R.tick(() => { for (const p of P) { p.b.style.transform = `translateY(${f2(-p.u.v * 16)}px) rotate(${f2(p.r.v)}deg) scale(${(1 + Math.max(0, p.u.v) * .03).toFixed(4)})`; p.k.style.transform = `translateX(${f2(-p.x.v * 22)}px)`; } });
  },
  /* Posy: things people said, on real paper */
  lines(n) {
    const L = [['You said poppies<br>look like tissue<br>paper.', 'The flower show, 26 January'], ['You said the whole<br>room smelled<br>of it.', "Ajji's window, 30 November"], ['You minded that<br>it was taller<br>than you.', 'Coonoor, 2 October'], ['You nearly bought<br>this orchid.<br>Twice.', 'The nursery, 18 August']], t = one(n, 'line'), w = one(n, 'when'); let k = 0; swap(t, L[0][0]); const go = () => { k = (k + 1) % L.length; swap(t, L[k][0]); w.style.opacity = 0; setTimeout(() => { w.textContent = L[k][1]; w.style.opacity = 1; }, calm ? 0 : 320); }; w.style.transition = 'opacity .32s'; n.addEventListener('click', go); n.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  },
  /* Posy: one piece of silk, before and after you press it */
  silk(n, R) {
    const cv = $('canvas', n), t = R.spring(0, .75, 1); let go = false, a = null, b = null, l = null; soon(n, async () => { const { Silk } = await import('./silk.js'); a = Silk(cv, { src: src('y-sash'), text: 'Wrap it up', size: .285, line: d => .408 - .0092 * d - .1435 * d * d + .8172 * d ** 3 }); if (!a) return; b = Silk(a.G, { src: src('y-bow'), gx: 48, gy: 26 }); await Promise.all([a.ready, b.ready]); go = true; }, '30%');
    const press = () => { t.to = t.to ? 0 : 1; n.setAttribute('aria-label', t.to ? 'Untie the ribbon' : 'Tie the ribbon'); if (go) { a.push(706, 260, 9); b.push(706, 300, 7); } };
    n.addEventListener('click', press); n.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(); } }); n.addEventListener('pointermove', e => { const p = R.at(e); if (go && l) { const v = Math.min(60, Math.hypot(p[0] - l[0], p[1] - l[1])); a.push(p[0], p[1], v * .11); b.push(p[0], p[1], v * .07); } l = p; }); n.addEventListener('pointerleave', () => l = null);
    R.tick((dt, now) => { if (!go) return; const v = t.v, d = Math.min(2, (devicePixelRatio || 1) * n.getBoundingClientRect().width / n.offsetWidth), aw = mix(900, 250, v), bw = mix(150, 560, clamp((v - .18) / .82)); a.S.box = [706 - aw / 2, 290 - aw * .13, aw]; b.S.box = [706 - bw / 2, 300 - bw * .275, bw]; a.S.A.set(clamp(1 - (v - .42) / .34)); b.S.A.set(clamp((v - .36) / .34)); a.step(dt, now); b.step(dt, now); a.paint(1412, 600, d, now); b.paint(1412, 600, d, now + 3, false); });
  },
  /* Posy: a flower comes out, and what's left behind goes soft */
  lift(n, R) {
    const C = all(n, 'card').map(e => ({ e, up: one(e, 'up'), was: one(e, 'was'), u: R.spring(0, .7, .82), x: R.spring(0, .5, .8), y: R.spring(0, .5, .8), k: null })); let hot = false;
    C.forEach(c => { if (finger) return c.e.addEventListener('click', () => c.u.to = c.u.to ? 0 : 1); c.e.addEventListener('pointerenter', () => { if (!hot) { hot = true; C.forEach(q => q.u.to = 0); } c.u.to = 1; }); c.e.addEventListener('pointermove', e => { const [x, y] = R.at(e); c.x.to = (x - c.e.offsetLeft - 126) * .12; c.y.to = (y - 46 - 168) * .1; }); c.e.addEventListener('pointerleave', () => { c.u.to = c.x.to = c.y.to = 0; }); });
    R.seen(() => C.forEach((c, i) => setTimeout(() => { if (hot) return; c.u.to = 1; if (i) setTimeout(() => { if (!hot) c.u.to = 0; }, 1200); }, 200 + (4 - i) * 380)), .5); if (calm) C[0].u.set(1);
    R.tick(() => { for (const c of C) { const v = c.u.v, k = v + c.x.v * 7 + c.y.v * 13; if (k === c.k) continue; c.k = k; c.up.style.transform = `translate(${f2(c.x.v * v)}px,${f2(c.y.v * v - v * 16)}px) rotate(${f2(v * 3 + c.x.v * .2 * v)}deg) scale(${(1 + v * .26).toFixed(4)})`; c.up.style.filter = v > .02 ? `drop-shadow(0 ${f2(v * 26)}px ${f2(v * 18)}px rgba(20,24,20,${f2(v * .42)}))` : ''; c.was.style.filter = v > .02 ? `blur(${f2(Math.max(0, v) * 7)}px) saturate(${f2(1 - v * .3)})` : ''; c.e.style.zIndex = v > .3 ? 2 : 1; } });
  }
};
$$('[data-fig]').forEach(n => { const f = FIG[n.dataset.fig]; if (f) f(n, rig(n)); });
