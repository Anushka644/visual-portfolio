/* Fur, chrome, jelly, velvet, satin, foil and wool. Each one is a single photograph and a few lines that know how it gives way under a finger.
   One hidden WebGL picture does the work for the whole page, and every surface copies its own piece out of it. The still photograph stays underneath, so nothing's lost where WebGL isn't there. */
import { I } from './kit.js'; import { ready } from './phone.js';
const KINDS = ['fur', 'chrome', 'jelly', 'velvet', 'satin', 'foil', 'knit'];
export const KIND = { 'w-fuzz': 'fur', 'w-soft': 'fur', 'w-crunchy': 'foil', 'w-gooey': 'jelly', 'w-liquid': 'chrome', 'w-moody': 'velvet', 'w-slow': 'satin', 'w-warm': 'knit', 'g-fur': 'fur', 'g-jelly': 'jelly', 'i-fur': 'fur', 'i-chrome': 'chrome', 'i-sweet': 'foil', 'i-curtain': 'satin' };
const kindOf = n => KIND[n] || n.slice(2);

const VS = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
const FS = `#version 300 es
precision highp float;precision highp int;
uniform sampler2D tex,fld;uniform vec2 res,grid,org,px;uniform vec4 fit,sw,hand;uniform float t,k,amp,beat;uniform int kind,cut;out vec4 o;
vec4 T(vec2 p){vec2 u=(p-fit.xy)/fit.zw;if(cut==1){vec2 s=step(vec2(0.),u)*step(u,vec2(1.));return texture(tex,u)*s.x*s.y;}return texture(tex,u);}
vec4 Tl(vec2 p,float l){return textureLod(tex,(p-fit.xy)/fit.zw,l);}
vec4 F(vec2 p){return texture(fld,((p-org)/res*(grid-1.)+.5)/grid);}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
vec2 slope(vec2 p){vec2 e=res/grid*1.1;return vec2(F(p+vec2(e.x,0.)).x-F(p-vec2(e.x,0.)).x,F(p+vec2(0.,e.y)).x-F(p-vec2(0.,e.y)).x);}
void main(){vec2 p=vec2(gl_FragCoord.x,px.y-gl_FragCoord.y)/k+org;vec4 c;
if(kind==0){vec2 f=F(p).xy;vec2 w=beat*vec2(sin(p.y*.021+t*1.7+sin(p.x*.013+t*.9)*1.3),.6*cos(p.x*.017-t*1.3))*3.;vec2 q=p-f-w;float pl=0.;
 if(sw.w>0.){float b=exp(-pow((p.y-sw.z)/sw.w,2.)),W=fit.z+fit.x,x=p.x,a=sw.x,n=sw.y;float off=x+n-a,lin=x<a?x*n/max(a,1.):n+(x-a)*(W-n)/max(W-a,1.);float xx=mix(off,lin,smoothstep(30.,150.,abs(x-a)));q.x+=(xx-x)*b;pl=b*smoothstep(a+6.,a-70.,x);}
 c=T(q);float sh=clamp(dot(f,vec2(.011,-.018)),-.24,.26)+w.x*.014;c.rgb*=vec3(1.)+sh*(sh<0.?vec3(.42,1.2,1.05):vec3(1.));c.rgb=mix(c.rgb,c.rgb*vec3(.99,.9,.93),pl*.7);if(sw.w<0.)c.rgb=mix(c.rgb,vec3(.95,.55,.67)*c.a,smoothstep(.42,.24,lum(c.rgb)/max(c.a,.02)));}
else if(kind==1){vec2 n=slope(p);vec2 s=amp*vec2(sin(p.y*.013+t*.5)+.5*sin(p.y*.023-t*.37+p.x*.009),cos(p.x*.014+t*.42)+.5*sin(p.x*.02+t*.31+p.y*.006))*6.;
 vec2 q=p-n*34.-s*(1.+beat*.6);if(cut==1){q=p-n*7.;if(p.y>sw.z)q.y=sw.z+(q.y-sw.z)/(1.+sw.x*(.62+.38*sin(p.x*.085+t*.9)));}
 c=T(q);float g=max(dot(normalize(vec3(-n*2.6,1.)),normalize(vec3(-.35,-.62,.7))),0.);c.rgb+=pow(g,24.)*smoothstep(.02,.3,length(n))*.6*c.a;}
else if(kind==2){vec2 n=slope(p);vec2 d=p-hand.xy;float pr=hand.z*exp(-dot(d,d)/2800.);vec2 s=amp*vec2(sin(p.y*.02+t*1.1),cos(p.x*.018+t*.9))*(1.8+beat*1.6);vec2 q=p-n*(cut==1?12.:22.)-s-d*pr*.36;c=T(q);
 float g=max(dot(normalize(vec3(-n*2.2,1.)),normalize(vec3(-.4,-.6,.7))),0.);c.rgb+=pow(g,22.)*smoothstep(.03,.4,length(n))*vec3(.55,.42,.24)*c.a;
 if(sw.w>0.){vec2 b=p-sw.xz;float l=length(b)/sw.w;if(l<1.04){float z=sqrt(max(1.-l*l,0.));vec3 v=T(sw.xz-b*(1.7-.5*z)).rgb*(.92+.3*z);float e=smoothstep(.66,1.,l),li=dot(b/sw.w,vec2(-.55,-.83));v=mix(v,v*.45,e*(.35-.5*li));v+=e*max(li,0.)*.55*vec3(1.,.9,.7);v+=.95*exp(-dot(b/sw.w-vec2(-.36,-.44),b/sw.w-vec2(-.36,-.44))*52.);v+=.4*exp(-dot(b/sw.w-vec2(.42,.5),b/sw.w-vec2(.42,.5))*34.);c.rgb=mix(v,c.rgb,smoothstep(.985,1.04,l));}else{c.rgb*=1.-.28*exp(-pow((length(b-vec2(5.,9.))-sw.w)/9.,2.));}}}
else if(kind==3){float n=F(p).x;c=T(p);if(sw.w>0.){float y=abs(p.y-sw.z+3.*sin(p.x*.047)+1.6*sin(p.x*.13));float b=smoothstep(sw.w,sw.w*.7,y);n=mix(n,.62+.1*sin(p.x*.19+p.y*.05),b*smoothstep(sw.x+7.,sw.x-7.,p.x));}
 float l=lum(c.rgb);c.rgb=max(c.rgb*(1.+n*1.35)+n*vec3(.012,.088,.046)*(.55+l*2.4)*c.a,0.);}
else if(kind==4){vec2 f=F(p).xy;float a1=p.y*.011+p.x*.007+t*.55,a2=p.x*.013-p.y*.008+t*.43;vec2 w=amp*vec2(sin(a1),sin(a2))*(cut==1?2.2:8.+beat*4.);float s=amp*(cos(a1)*.05+cos(a2)*.04)*(cut==1?.7:1.);
 if(sw.w>0.){float x=(p.x-sw.x+9.*sin(p.y*.013+t*.4))/sw.w,b=exp(-pow((p.y-sw.z)/150.,2.)),e=exp(-x*x)*b;w.x-=x*e*sw.w*1.1;s-=x*e*.62;s+=e*.1;}
 c=T(p-w-f);c.rgb*=1.+s+clamp(dot(f,vec2(.007,-.009)),-.18,.2);}
else if(kind==5){vec2 g=(p+vec2(400.))/13.,ig=floor(g),fg=fract(g);float md=9.;vec2 mc=vec2(0.);for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 b=vec2(float(i),float(j)),h=h2(ig+b),r=b+h-fg;float d=dot(r,r);if(d<md){md=d;mc=ig+b+h;}}
 vec2 cp=mc*13.-400.;vec2 f=F(cp).xy;float fl=0.;if(sw.w>0.)fl=smoothstep(sw.w,sw.w*.6,abs(p.y-sw.z+4.*sin(p.x*.05)))*smoothstep(sw.x+16.,sw.x-16.,p.x+6.*sin(p.y*.2));
 vec2 q=p-f*(1.-fl);c=T(q);vec3 m=Tl(q,4.6).rgb;float s=.5+.5*sin(dot(m,vec3(17.,-14.,12.))+t*.7*amp+hand.x*.013+hand.y*.011+length(f)*.3),lu=lum(c.rgb);c.rgb*=1.+(s-.5)*.26*(1.-fl);c.rgb+=pow(s,5.)*smoothstep(.42,.95,lu)*.34*c.a*(1.-fl);
 if(fl>0.){vec3 h=.5+.5*cos(6.2832*(p.x*.0045+p.y*.006+vec3(0.,.33,.67))+t*.3);vec3 v=mix(Tl(q,5.2).rgb*1.12,h,.24)+.06;c.rgb=mix(c.rgb,v,fl*.92);}}
else{vec2 f=F(p).xy;vec2 m=org+res*.5;vec2 q=m+(p-m)*(1.-.010*beat*sin(t*2.1))-f;c=T(q);c.rgb*=1.+clamp(dot(f,vec2(.005,-.007)),-.14,.16);
 if(sw.w>0.){float z=abs(fract(q.x/24.6+.18)-.5)*2.;float b=smoothstep(sw.w,sw.w-5.,abs(q.y-sw.z+z*8.-4.)),pl=smoothstep(sw.x+2.5,sw.x-2.5,q.x);float l=lum(c.rgb);c.rgb=mix(c.rgb,vec3(1.,.955,.885)*(l*1.42+.16),b*pl*.94);}}
c.rgb=clamp(c.rgb,0.,1.);if(cut==1)c.rgb=min(c.rgb,vec3(c.a));else c.a=1.;o=c;}`;

/* ---------- the shared picture */
const loom = (() => {
  let gl = null, cv = null, U = {}, fld = null, ok = null; const T = new Map();
  const start = () => {
    if (ok !== null) return ok; cv = document.createElement('canvas'); cv.width = cv.height = 16; gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); if (!gl) return ok = false;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    for (const n of ['tex', 'fld', 'res', 'grid', 'org', 'px', 'fit', 'sw', 'hand', 't', 'k', 'amp', 'beat', 'kind', 'cut']) U[n] = gl.getUniformLocation(p, n);
    fld = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, fld); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    gl.uniform1i(U.tex, 0); gl.uniform1i(U.fld, 1); gl.disable(gl.BLEND); cv.addEventListener('webglcontextlost', () => { ok = false; }); return ok = true;
  };
  const tex = n => { let t = T.get(n); if (t) return t; t = { ok: false }; T.set(n, t); ready(n).then(im => { if (!ok) return; const cutout = !n.startsWith('m-'); t.t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t.t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); const w = cutout ? gl.CLAMP_TO_EDGE : gl.MIRRORED_REPEAT; for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, w], [gl.TEXTURE_WRAP_T, w]]) gl.texParameteri(gl.TEXTURE_2D, a, b); t.ok = true; }).catch(() => {}); return t; };
  const paint = (f, now) => {
    const w = f.cv.width, h = f.cv.height, F = f.field; if (cv.width < w || cv.height < h) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, h); } gl.viewport(0, 0, w, h);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, fld); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, F.gx, F.gy, 0, gl.RG, gl.FLOAT, F.d); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, f.tex.t);
    gl.uniform2f(U.res, f.W, f.H); gl.uniform2f(U.grid, F.gx, F.gy); gl.uniform2f(U.org, -f.pad, -f.pad); gl.uniform2f(U.px, w, h); gl.uniform4f(U.fit, ...f.fit); gl.uniform4f(U.sw, ...f.sw); gl.uniform4f(U.hand, f.hx, f.hy, f.pr, 0); gl.uniform1f(U.t, now % 1000); gl.uniform1f(U.k, w / f.W); gl.uniform1f(U.amp, f.amp); gl.uniform1f(U.beat, f.beat); gl.uniform1i(U.kind, f.ki); gl.uniform1i(U.cut, f.cut ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3); f.g.globalCompositeOperation = 'copy'; f.g.drawImage(cv, 0, cv.height - h, w, h, 0, 0, w, h);
  };
  return { start, tex, paint };
})();

/* ---------- how far each bit of the surface has been pushed */
class Field {
  constructor(kind, w, h) { const s = kind === 'velvet' ? 7 : kind === 'fur' ? 10 : 12; this.kind = kind; this.w = w; this.h = h; this.gx = Math.max(8, Math.min(64, Math.ceil(w / s) + 1)); this.gy = Math.max(8, Math.min(132, Math.ceil(h / s) + 1)); this.d = new Float32Array(this.gx * this.gy * 2); this.v = new Float32Array(this.gx * this.gy * 2); this.on = false; this.wave = kind === 'chrome' || kind === 'jelly'; }
  each(x, y, r, fn) { const cx = this.w / (this.gx - 1), cy = this.h / (this.gy - 1), R = r * 2.3, x0 = Math.max(0, Math.floor((x - R) / cx)), x1 = Math.min(this.gx - 1, Math.ceil((x + R) / cx)), y0 = Math.max(0, Math.floor((y - R) / cy)), y1 = Math.min(this.gy - 1, Math.ceil((y + R) / cy)); for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const a = i * cx - x, b = j * cy - y, g = Math.exp(-(a * a + b * b) / (r * r)); if (g > .01) fn((j * this.gx + i) * 2, g); } this.on = true; }
  push(x, y, dx, dy, r) {
    const d = this.d, v = this.v, k = this.kind, s = Math.hypot(dx, dy); if (!s) return;
    if (this.wave) return this.each(x, y, r * .62, (i, g) => { d[i] = Math.max(-1.6, d[i] - g * Math.min(.5, s * (k === 'jelly' ? .045 : .034))); });
    if (k === 'velvet') { const a = clamp((-dy * 1.0 + dx * .35) / Math.max(s, 1) * .95, -.72, .72), m = Math.min(1, s * .16); return this.each(x, y, r * .72, (i, g) => { d[i] += (a - d[i]) * g * m; }); }
    const M = k === 'fur' ? 24 : k === 'knit' ? 34 : k === 'foil' ? 11 : 30, q = k === 'fur' ? .55 : k === 'knit' ? .8 : k === 'foil' ? .5 : .62;
    this.each(x, y, r * (k === 'satin' ? 1.5 : k === 'knit' ? 1.35 : 1), (i, g) => { let a = d[i] + dx * g * q, b = d[i + 1] + dy * g * q; const l = Math.hypot(a, b); if (l > M) { a *= M / l; b *= M / l; } d[i] = a; d[i + 1] = b; if (k === 'satin' || k === 'knit') { v[i] *= 1 - g * .5; v[i + 1] *= 1 - g * .5; } });
  }
  press(x, y, s, r = 34) { const d = this.d, k = this.kind; if (this.wave) this.each(x, y, r, (i, g) => { d[i] -= g * s; }); else if (k !== 'velvet') { const cx = this.w / (this.gx - 1), cy = this.h / (this.gy - 1); this.each(x, y, r * 1.2, (i, g) => { const n = i / 2, a = (n % this.gx) * cx - x, b = Math.floor(n / this.gx) * cy - y, l = Math.hypot(a, b) || 1; d[i] -= a / l * g * s * 12 * Math.min(1, l / 16); d[i + 1] -= b / l * g * s * 12 * Math.min(1, l / 16); }); } }
  step(dt) {
    if (!this.on) return false; const d = this.d, v = this.v, n = d.length, k = this.kind; let m = 0; dt = Math.min(dt, .034);
    if (this.wave) {
      const X = this.gx, Y = this.gy, c2 = k === 'jelly' ? 1150 : 820, dm = k === 'jelly' ? 3.4 : 1.5, st = k === 'jelly' ? 60 : 3, h = dt / 3;
      for (let s = 0; s < 3; s++) { for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) { const o = (j * X + i) * 2, c = d[o], l = (i ? d[o - 2] : c) + (i < X - 1 ? d[o + 2] : c) + (j ? d[o - X * 2] : c) + (j < Y - 1 ? d[o + X * 2] : c) - 4 * c; v[o] += (l * c2 - c * st - v[o] * dm) * h; } for (let o = 0; o < n; o += 2) d[o] += v[o] * h; }
      for (let o = 0; o < n; o += 2) { const a = Math.abs(d[o]) + Math.abs(v[o]) * .02; if (a > m) m = a; } if (m < .004) { d.fill(0); v.fill(0); this.on = false; } return true;
    }
    if (k === 'satin' || k === 'knit') { const K = k === 'satin' ? 34 : 230, C = k === 'satin' ? 6.4 : 12, h = dt / 2; for (let s = 0; s < 2; s++) for (let i = 0; i < n; i++) { v[i] += (-K * d[i] - C * v[i]) * h; d[i] += v[i] * h; } for (let i = 0; i < n; i++) { const a = Math.abs(d[i]) + Math.abs(v[i]) * .05; if (a > m) m = a; } }
    else { const q = Math.exp(-dt / (k === 'fur' ? 2.4 : k === 'velvet' ? 11 : 2.8)); for (let i = 0; i < n; i++) { d[i] *= q; const a = Math.abs(d[i]); if (a > m) m = a; } }
    if (m < (k === 'velvet' ? .012 : .06)) { d.fill(0); v.fill(0); this.on = false; } return true;
  }
}

/* ---------- one surface. The node says which photograph it is and how it's cropped: data-m="m-fur|x|y|w|h" */
export class Fabric {
  constructor(node, { host = node, pad, r = 40, amp = 1, hand = true } = {}) {
    const [n, ...f] = node.dataset.m.split('|'); this.node = node; this.name = n; this.kind = kindOf(n); this.ki = KINDS.indexOf(this.kind); this.fit = f.map(Number); this.cut = !n.startsWith('m-'); this.pad = pad ?? (this.cut ? 12 : 0); this.w = parseFloat(node.style.width) || node.offsetWidth; this.h = parseFloat(node.style.height) || node.offsetHeight; this.W = this.w + this.pad * 2; this.H = this.h + this.pad * 2;
    this.field = new Field(this.kind, this.W, this.H); this.sw = [0, 0, 0, 0]; this.amp = amp; this.beat = 0; this.hx = this.w / 2; this.hy = this.h / 2; this.pr = 0; this.prTo = 0; this.r = r; this.strokes = []; this.dirty = true; this.n = 0; this.moving = this.kind === 'chrome' || this.kind === 'jelly' || this.kind === 'satin' || this.kind === 'foil';
    if (!loom.start()) { this.dead = true; return; } this.tex = loom.tex(n); const cv = this.cv = document.createElement('canvas'); cv.style.cssText = `position:absolute;left:${-this.pad}px;top:${-this.pad}px;width:${this.W}px;height:${this.H}px;border-radius:inherit;pointer-events:none;opacity:0`; node.prepend(cv); this.g = cv.getContext('2d'); this.size();
    if (hand) this.listen(host);
  }
  size() { const q = this.node.getBoundingClientRect().width / this.w || 1, k = Math.min(2.4, Math.max(.8, q * Math.min(2, devicePixelRatio || 1))), w = Math.round(this.W * k), h = Math.round(this.H * k); if (w !== this.cv.width || h !== this.cv.height) { this.cv.width = w; this.cv.height = h; this.dirty = true; } }
  at(e) { const r = this.node.getBoundingClientRect(); return [(e.clientX - r.left) * this.w / r.width, (e.clientY - r.top) * this.h / r.height]; }
  listen(host) {
    let l = null; host.addEventListener('pointermove', e => { const [x, y] = this.at(e); if (l && e.timeStamp - l[2] < 140) this.push(x, y, clamp(x - l[0], -40, 40), clamp(y - l[1], -40, 40)); l = [x, y, e.timeStamp]; this.hx = x; this.hy = y; });
    host.addEventListener('pointerdown', e => { const [x, y] = this.at(e); this.press(x, y); }); const up = () => { this.prTo = 0; }; addEventListener('pointerup', up); addEventListener('pointercancel', up); host.addEventListener('pointerleave', up);
  }
  push(x, y, dx, dy, r = this.r) { this.field.push(x + this.pad, y + this.pad, dx, dy, r); }
  press(x, y, s = 1) { this.hx = x; this.hy = y; this.prTo = 1; this.field.press(x + this.pad, y + this.pad, s * .7); }
  poke(x, y, s = 1, r) { this.field.press(x + this.pad, y + this.pad, s, r); }
  /* a finger nobody can see, for showing what a surface does */
  stroke(x0, y0, x1, y1, sec = .7, o = {}) { this.strokes.push({ x0, y0, x1, y1, sec, t: -(o.wait || 0), x: x0, y: y0, r: o.r }); }
  step(dt, now) {
    if (this.dead) return; if (this.strokes.length) this.strokes = this.strokes.filter(s => { s.t += dt; if (s.t < 0) return true; const q = clamp(s.t / s.sec), e = q * q * (3 - 2 * q), x = mix(s.x0, s.x1, e), y = mix(s.y0, s.y1, e); this.push(x, y, x - s.x, y - s.y, s.r); s.x = x; s.y = y; return q < 1; });
    const was = this.field.on; this.field.step(dt); if (Math.abs(this.prTo - this.pr) > .003) { this.pr += (this.prTo - this.pr) * Math.min(1, dt * 11); this.dirty = true; }
    if (!this.tex.ok) return; const key = this.sw.join(); if (key !== this.key) { this.key = key; this.dirty = true; } this.n++;
    if (!this.dirty && !was && !(this.beat > .01) && !(this.moving && this.amp && !calm && this.n % 2)) return; if (this.n % 45 === 1) this.size(); this.dirty = false; loom.paint(this, now); if (!this.up) { this.up = true; this.cv.style.opacity = 1; if (this.cut) this.node.style.backgroundImage = 'none'; }
  }
}
