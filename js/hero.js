/* The painted sky and the flowers, in one picture that bends. The sky's a view of Cuba, the flowers are by Henri Fantin-Latour.
   The stems lean with the wind your pointer makes, petals nearer the top move further, and a few come loose. */
const VS = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
const FS = `#version 300 es
precision highp float;out vec4 O;
uniform sampler2D sky,far,near,front;uniform vec2 res,sS,sF,sN,sC;uniform vec4 pF,pN,pC;uniform vec3 skyAt;uniform vec2 ptr;uniform float t,wind,shift,rise,touch;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 creep(vec2 uv){float k=1.-smoothstep(.70,.9,uv.y);vec2 f=(vec2(n(uv*4.+3.),n(uv*4.+9.))-.5)*vec2(.5,.25)+vec2(.6,.02);f*=.03*k;float a=fract(t*.035),b=fract(a+.5);return mix(texture(sky,uv-f*(a-.5)).rgb,texture(sky,uv-f*(b-.5)).rgb,abs(a*2.-1.));}
vec3 grade(vec3 c){c=pow(c,vec3(.80))*vec3(1.035,1.03,1.10);float l=dot(c,vec3(.3,.6,.1));return clamp(mix(vec3(l),c,1.10),0.,1.);}
/* p = left, top, width (in px), base: how far down the picture it's rooted. Things above the root lean, and more the higher they are */
vec2 lean(vec2 px,vec4 p,vec2 s,float amt,float seed){float H=p.z*s.y/s.x;vec2 q=(px-p.xy)/vec2(p.z,H);float up=clamp((p.w-q.y)/p.w,0.,1.);up*=up;
 float w=wind*amt+sin(t*.55+seed)*.010+(n(q*2.3+vec2(t*.16,seed))-.5)*.030;vec2 d=vec2(w*up,abs(w)*up*.25);
 vec2 c=px-ptr;float near=exp(-dot(c,c)/26000.)*touch;d+=normalize(c+.01)*near*.012*(.4+up);
 d+=(vec2(n(q*7.+vec2(t*.22,seed)),n(q*7.+vec2(seed+4.,t*.2)))-.5)*.007*(.35+up);return q-d;}
vec4 pick(sampler2D s,vec2 q,float lod){if(q.x<-.2||q.x>1.2||q.y<-.2||q.y>1.2)return vec4(0.);vec2 e=smoothstep(vec2(-.004),vec2(.004),q)*smoothstep(vec2(1.004),vec2(.996),q);return textureLod(s,clamp(q,0.,1.),lod)*e.x*e.y;}
void main(){vec2 px=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);vec2 u=px/res;float pa=res.x/res.y,ia=sS.x/sS.y;vec2 k=(pa>ia?vec2(1.,ia/pa):vec2(pa/ia,1.))*skyAt.z;
 vec2 uv=(1.-k)*skyAt.xy+(u-vec2(shift*.004,0.))*k;vec3 c=grade(creep(uv));
 /* the words stand on the blue side, so the picture goes a touch lighter behind them */
 vec4 f=pF,m=pN,g=pC;f.xy+=vec2(shift*res.x*.006,rise*18.);m.xy+=vec2(shift*res.x*.013,rise*34.);g.xy+=vec2(shift*res.x*.026,rise*70.);
 vec2 qf=lean(px,f,sF,.9,1.7),qm=lean(px,m,sN,.42,4.1),qg=lean(px,g,sC,.30,7.7);
 float px2=res.y/900.;float sh=0.;
 sh=pick(far,qf-vec2(-.012,.03),5.2).a*.16;c*=1.-sh;
 vec4 a=pick(far,qf,0.);c=mix(c,a.rgb/max(a.a,.001),a.a);
 sh=pick(near,qm-vec2(-.01,-.035),5.0).a*.42*smoothstep(1.,.2,qm.y);c=mix(c,c*vec3(.50,.50,.62),sh*mix(.25,1.,a.a));
 vec4 b=pick(near,qm,0.);c=mix(c,b.rgb/max(b.a,.001),b.a);
 vec4 d=pick(front,qg,3.4);c=mix(c,d.rgb/max(d.a,.001),d.a);
 O=vec4(c,1.);}`;
const load = async s => { const i = new Image(); i.src = s; await i.decode(); return i; };
/* place says where each bunch goes for a given size, in points */
async function paint(cv, host, place, o = {}) {
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) return null;
  const im = await Promise.all(['sky', 'lily', 'rose', 'cream'].map(n => load(`img/hero/${n}.webp`)));
  const pr = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); gl.attachShader(pr, x); } gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = {}, u = (k, ...v) => gl['uniform' + v.length + 'f'](U[k] ??= gl.getUniformLocation(pr, k), ...v), NM = ['sky', 'far', 'near', 'front'], SZ = ['sS', 'sF', 'sN', 'sC'], ord = o.order || [0, 1, 2, 3];
  ord.forEach((q, i) => { const p = im[q]; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, p); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, i ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); gl.uniform1i(gl.getUniformLocation(pr, NM[i]), i); u(SZ[i], p.naturalWidth, p.naturalHeight); });
  const px = new Spring(0, 1.5), py = new Spring(0, 1.5), wind = new Spring(0, 2.6, .42), touch = new Spring(0, .9), go = travel(); let T = 6, cx = -999, cy = -999, last = [0, 0];
  const gust = (dx, dy, x, y) => { wind.s = clamp(wind.s + clamp(dx, -40, 40) * .0042, -.42, .42); if (o.gust) o.gust(dx, dy, x, y); };
  host.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); cx = e.clientX - r.left; cy = e.clientY - r.top; if (e.pointerType !== 'touch') { px.to = cx / r.width * 2 - 1; py.to = cy / r.height * 2 - 1; touch.to = 1; } const [dx, dy] = go(e); if (dx || dy) gust(dx, dy, cx, cy); }, { passive: true });
  host.addEventListener('pointerleave', () => { touch.to = 0; px.to *= .4; });
  const draw = dt => {
    T += dt; const w = cv.clientWidth, H = cv.clientHeight; if (!w) return; const d = Math.min(devicePixelRatio || 1, w > 1500 ? 1.5 : 2), W = Math.round(w * d), Q = Math.round(H * d); if (cv.width !== W || cv.height !== Q) { cv.width = W; cv.height = Q; gl.viewport(0, 0, W, Q); }
    px.step(dt); py.step(dt); wind.step(dt); touch.step(dt); const P = place(w, H), four = q => q.map((v, i) => i < 3 ? v * d : v);
    const up = clamp(-host.getBoundingClientRect().top / innerHeight); u('res', W, Q); u('t', T); u('wind', wind.v); u('shift', -px.v); u('rise', up * d); u('touch', touch.v); u('ptr', cx * d, cy * d); u('skyAt', ...P.sky); u('pF', ...four(P.far)); u('pN', ...four(P.near)); u('pC', ...four(P.front || [-9e4, 0, 10, 1])); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (o.after) o.after(dt, T, wind.v, P, w, H);
  };
  draw(0); host.classList.add('alive'); if (calm) new ResizeObserver(() => draw(0)).observe(cv); else Clock.add(host, draw); return { draw, wind };
}
/* The front page */
const hero = $('.hero'), box = $('.petals', hero);
const small = () => innerWidth <= 760 || innerHeight >= innerWidth; /* anything taller than it is wide has the words on top and the flowers under them */
let words = null; /* where the writing is, so the flowers can stand clear of it */
const spot = (w, h) => {
  const W = words || [90, 200, w * .6, h * .66];
  if (w < 740) { const top = Math.max(W[3] + 6, h * .5), T = h - top, k = T / 470; return { sky: [.80, .03, .74], far: [w * .5 - 190 * k, top, 460 * k, 1.1], near: [w * .5 - 236 * k, h - 284 * k, 520 * k, 1.05] }; }
  if (small()) { const top = Math.max(W[3] + 10, h * .46), k = (h - top) / 470; return { sky: [.72, .03, .5], far: [w - 500 * k, top, 500 * k, 1.1], near: [w - 640 * k, h - 330 * k, 720 * k, 1.05] }; }
  /* the lilies start where the longest line stops, and the roses fill the corner under them */
  const room = w - W[2], k = Math.min(h / 872, w / 1240, room / 540), F = clamp(room / .87, 300, 820 * h / 872); return { sky: [.62, .04, .74], far: [W[2] + 6, h - Math.min(F * .985, h * .74), F, 1.1], near: [w - 690 * k, h - 384 * k, 790 * k, 1.05] };
};
/* Petals cut from the same roses. They only come loose when something stirs the air, and they fly round the words. */
const N = small() ? 7 : 14, petals = []; let due = 0;
const loose = (x, y, vx, vy) => { const p = petals.find(q => !q.on); if (!p) return; Object.assign(p, { on: true, x, y, vx, vy, a: Math.random() * 360, b: Math.random() * 360, c: Math.random() * 360, va: (Math.random() - .5) * 90, vb: 60 + Math.random() * 120, age: 0, z: .2 + Math.random() * .2, s: Math.random() * 9 }); };
if (!calm) for (let i = 0; i < N; i++) { const e = new Image(); e.src = `img/hero/petal-${i % 6}.webp`; e.alt = ''; e.style.opacity = 0; box.append(e); petals.push({ e, on: false }); }
const measure = () => { const r = $('.pic', hero).getBoundingClientRect(), a = $('.txt', hero).getBoundingClientRect(), g = small() ? $('.five', hero).getBoundingClientRect() : a; words = [a.left - r.left - 30, a.top - r.top - 30, a.right - r.left + 24, Math.max(a.bottom, g.bottom) - r.top + 24]; };
new ResizeObserver(measure).observe(hero); document.fonts.ready.then(measure);
const fly = (dt, T, w, P, W, H) => {
  due -= dt; if (due < 0 && Math.abs(w) < .02) { due = 5 + Math.random() * 5; loose(P.near[0] + P.near[2] * (.25 + Math.random() * .5), P.near[1] + 60, -30 - Math.random() * 40, -26); }
  for (const p of petals) if (p.on) {
    p.age += dt; const gx = w * 1500 - 16 + Math.sin(T * .9 + p.s) * 26, gy = 15 + Math.sin(T * 1.3 + p.s * 2) * 24 - Math.abs(w) * 260; p.vx += (gx - p.vx) * dt * .8; p.vy += (gy - p.vy) * dt * .9;
    /* round the words, never over them */
    if (words) { const mx = (words[0] + words[2]) / 2, my = (words[1] + words[3]) / 2, hx = (words[2] - words[0]) / 2 + 40, hy = (words[3] - words[1]) / 2 + 40, ex = (p.x - mx) / hx, ey = (p.y - my) / hy, m = Math.max(Math.abs(ex), Math.abs(ey)); if (m < 1.25) { const f = (1.25 - m) * 900 * dt; if (Math.abs(ex) > Math.abs(ey)) p.vx += Math.sign(ex) * f; else p.vy += Math.sign(ey) * f; } if (m < 1) { if (Math.abs(ex) > Math.abs(ey)) p.x += Math.sign(ex) * 90 * dt; else p.y += Math.sign(ey) * 90 * dt; } }
    p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; p.b += p.vb * dt; const o = Math.min(1, p.age * 2.2) * clamp((11 - p.age) / 2); if (o <= 0 || p.x < -90 || p.x > W + 90 || p.y > H + 90 || p.y < -90) { p.on = false; p.e.style.opacity = 0; continue; }
    p.e.style.opacity = o.toFixed(3); p.e.style.transform = `translate3d(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px,0) rotate(${p.a.toFixed(1)}deg) rotateX(${(Math.sin(p.b * .0174) * 62).toFixed(1)}deg) rotateY(${(Math.cos(p.b * .013) * 54).toFixed(1)}deg) scale(${(p.z * (W < 740 ? .8 : 1)).toFixed(3)})`;
  }
};
let wait = 0; const gust = (dx, dy, x, y) => { const now = performance.now(), sp = Math.hypot(dx, dy); if (sp < 9 || now < wait) return; const P = spot(box.clientWidth, box.clientHeight); if (x < P.near[0] - 40 || y < P.far[1] - 20) return; wait = now + 170; loose(x + (Math.random() - .5) * 70, y + (Math.random() - .5) * 50, clamp(dx * 13, -420, 420), clamp(dy * 9, -260, 120) - 40); };
if (hero) paint($('#sky'), $('.pic', hero).parentElement, spot, { gust, after: calm ? null : fly });
/* The same garden at the bottom of the page. It starts where the words and the buttons stop */
const garden = (w, h) => {
  const a = $('.hey', by), c = $('.credit', by);
  if (innerWidth <= 760) { const top = c.offsetTop + c.offsetHeight + 18, k = w / 370; return { sky: [.2, .1, .62], far: [w * .5 - 150 * k, top, 370 * k, 1.1], near: [w * .5 - 196 * k, h - 238 * k, 430 * k, 1.05] }; }
  const x = a.offsetLeft + a.offsetWidth + 20, room = w - x, k = Math.min(h / 528, room / 660), F = Math.min(room / .9, h * 1.05); return { sky: [.16, .14, .56], far: [Math.max(x + 8, w - 700 * k), h - F * .92, F, 1.1], near: [w - 640 * k, h - 334 * k, 740 * k, 1.05] };
};
const by = $('.hello .pic'); if (by) soon(by, () => paint($('#sky2'), by, garden), '40%');
