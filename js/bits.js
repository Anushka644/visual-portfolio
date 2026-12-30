/* Things more than one app uses: a real ribbon, a cone of light, and words that change. */
import { src, I } from './kit.js'; import { ready } from './phone.js';
/* A ribbon that hangs. The picture is cut into slices and each slice follows a piece of rope. */
export class Ribbon {
  constructor(host, { x, y, len, w = 30, h = 874, W = 402, z = 1 }) {
    this.cv = document.createElement('canvas'); Object.assign(this.cv.style, { position: 'absolute', left: 0, top: 0, width: W + 'px', height: h + 'px', pointerEvents: 'none', zIndex: z, filter: 'drop-shadow(0 6px 5px rgba(60,6,10,.26))' }); this.d = Math.min(3, (devicePixelRatio || 1) * 1.2); this.cv.width = W * this.d; this.cv.height = h * this.d; host.append(this.cv); this.g = this.cv.getContext('2d');
    this.w = w; this.x = x; this.y = y; this.N = 20; this.len = new Spring(len, .7, .82); this.P = [...Array(this.N + 1)].map((_, i) => ({ x, y: y + len * i / this.N, ox: x, oy: y + len * i / this.N })); this.t = Math.random() * 9; this.hand = null; this.im = null; ready('b-ribbon').then(i => { this.im = i; this.step(.016); });
  }
  end() { return this.P[this.N]; }
  push(x, y, dx) { for (const p of this.P) { const d = Math.hypot(p.x - x, p.y - y); if (d < 44) p.ox -= dx * .10 * (1 - d / 44); } }
  step(dt) {
    if (!this.im) return; const n = this.N, P = this.P, L = this.len.step(dt) / n; this.t += dt; const h = Math.min(dt, .02) ** 2;
    for (let i = 1; i <= n; i++) { const p = P[i], vx = (p.x - p.ox) * .985, vy = (p.y - p.oy) * .985; p.ox = p.x; p.oy = p.y; p.x += vx + Math.sin(this.t * 1.1 + i * .34) * 26 * h * (calm ? 0 : 1); p.y += vy + 2300 * h; }
    if (this.hand) { const e = P[n]; e.x += (this.hand.x - e.x) * .6; e.y += (this.hand.y - e.y) * .6; }
    for (let k = 0; k < 16; k++) { P[0].x = this.x; P[0].y = this.y; for (let i = 0; i < n; i++) { const a = P[i], b = P[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, q = (d - L) / d * .5; if (i) { a.x += dx * q; a.y += dy * q; b.x -= dx * q; b.y -= dy * q; } else { b.x -= dx * q * 2; b.y -= dy * q * 2; } } }
    this.draw();
  }
  draw() {
    const { g, d, P, N, w, im } = this, A = P.slice(0, N).map((p, i) => Math.atan2(P[i + 1].y - p.y, P[i + 1].x - p.x) - Math.PI / 2), sm = i => (A[Math.max(0, i - 1)] + A[i] * 2 + A[Math.min(N - 1, i + 1)]) / 4, tot = this.len.v, s = I['b-ribbon'].w / w, IH = I['b-ribbon'].h; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cv.width, this.cv.height);
    const cutAt = Math.max(1, N - Math.max(1, Math.round(30 / (tot / N))));
    for (let i = 0; i <= cutAt; i++) { const last = i === cutAt, a = P[i], b = last ? P[N] : P[i + 1], an = last ? Math.atan2(b.y - a.y, b.x - a.x) - Math.PI / 2 : sm(i), n = last ? N - i : 1, l = Math.hypot(b.x - a.x, b.y - a.y), y0 = IH - (tot - tot * i / N) * s, sh = tot / N * s * n, tw = 1 - .1 * (1 - Math.cos(this.t * .9 + i * .42)) - Math.min(.3, Math.abs(an) * .28), c = Math.cos(an), q = Math.sin(an); g.setTransform(c * d, q * d, -q * d, c * d, a.x * d, a.y * d); g.drawImage(im, 0, Math.max(0, y0), I['b-ribbon'].w, Math.max(1, sh + (last ? 0 : 2)), -w / 2 * tw, -.3, w * tw, l + (last ? 0 : .9)); }
  }
}
/* The lamp: darkness with a cone of light cut out of it, painted small and stretched, so it stays soft and quick */
export class Lamp {
  constructor(host, { W = 402, H = 874, x = 201, y = 46, z = 2 }) { const c = this.cv = document.createElement('canvas'); c.width = Math.round(W / 4); c.height = Math.round(H / 4); Object.assign(c.style, { position: 'absolute', left: 0, top: 0, width: W + 'px', height: H + 'px', pointerEvents: 'none', zIndex: z }); host.append(c); Object.assign(this, { g: c.getContext('2d'), W, H, x, y, on: new Spring(1, .8, 1), sw: new Spring(0, 1.3, .22) }); this.last = ''; }
  step(dt) { const l = this.on.step(dt), a = this.sw.step(dt), k = l.toFixed(3) + a.toFixed(3); if (k === this.last) return; this.last = k; this.draw(l, a); }
  draw(l, a) {
    const g = this.g, w = this.cv.width, h = this.cv.height, q = 1 / 4, X = this.x * q, Y = this.y * q; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.clearRect(0, 0, w, h); g.fillStyle = '#0b0806'; g.fillRect(0, 0, w, h);
    const R = (this.H > 500 ? 560 : 330) * q * (.35 + .65 * l), S = (285 * q) * (.42 + .58 * l), top = 51 * q; g.save(); g.globalCompositeOperation = 'destination-out'; g.filter = 'blur(5px)'; g.translate(X, Y); g.rotate(a); const gr = g.createLinearGradient(0, 0, 0, R * 1.28); gr.addColorStop(0, `rgba(0,0,0,${Math.min(1, l * 1.15)})`); gr.addColorStop(.55, `rgba(0,0,0,${Math.min(1, l * 1.1)})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(-top, 0); g.lineTo(top, 0); g.lineTo(S, R); g.quadraticCurveTo(0, R * 1.42, -S, R); g.closePath(); g.fill(); g.restore();
    /* the warm part, strongest by the bulb */
    g.save(); g.globalCompositeOperation = 'source-atop'; g.restore(); g.save(); g.globalCompositeOperation = 'destination-over'; g.filter = 'blur(6px)'; g.translate(X, Y); g.rotate(a); const wm = g.createLinearGradient(0, 0, 0, R); wm.addColorStop(0, `rgba(255,190,84,${.46 * l})`); wm.addColorStop(1, 'rgba(255,170,60,0)'); g.fillStyle = wm; g.beginPath(); g.moveTo(-top, 0); g.lineTo(top, 0); g.lineTo(S, R); g.lineTo(-S, R); g.closePath(); g.fill(); g.restore();
  }
}
/* A page that turns, drawn as strips so it can bend */
export const turnTo = (el, a) => { el.style.transform = `perspective(1100px) rotateY(${a.toFixed(2)}deg)`; };
