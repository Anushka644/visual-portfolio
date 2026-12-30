/* Posy. Everyone you're thinking of has a stem on the day it's for. Pick one, fill their bunch from photos of your walks,
   wrap it in the sky from one of those days, and read the line that goes on the card. */
const Posy = (root, { gift = false, k = 1 } = {}) => {
  let K = k;
  root.insertAdjacentHTML('afterbegin', `<div class="screen"><div class="app posy">
    <div class="haze"><i></i><i></i><i></i><i></i></div><p class="cap"></p><div class="fan"></div><canvas></canvas><div class="touch"></div><div class="days"></div>
    <header class="head"><button class="nav round glass" aria-label="Back to everyone">${ICON.back}</button><div class="who"><h3></h3><p class="sub-line"></p></div><div class="side"><button class="undone round glass" aria-label="Undo" disabled>${ICON.undo}</button><button class="skin round glass" tabindex="-1"><i></i></button></div></header>
    <button class="silk go">Wrap it up</button><button class="silk send" tabindex="-1"></button><div class="memo" aria-live="polite"></div>
    <div class="letter"><div class="dim"></div><div class="fold"><div class="sheet in"><p class="line"></p><small class="hi"></small></div><div class="cover"><div class="sheet out" aria-hidden="true"><span class="name"></span></div><div class="sheet lining"><b></b></div></div></div><div class="petal" aria-hidden="true"></div><p class="src"></p><button class="again pill glass">Another line</button></div>
    <button class="peek pill glass" tabindex="-1">Read the card</button><button class="pull pill glass" tabindex="-1">Pull the ribbon</button></div></div>`);
  /* Where everything sits, in points: the words end at 116, the bunch stays under TOP, the photos start at 636. */
  const TOP = 134, REST = gift ? { y: 640, s: 1.04 } : { y: 518, s: .92 }, WRAP = gift ? { y: 632, s: 1 } : { y: 569, s: .95 }, CUT = 624, PIC = { w: 116, h: 154.67, y: 636, R: 860, a: .1503 };
  const W = 402, H = 874, DIR = 'img/posy/', app = $('.app', root), cv = $('canvas', app), TAU = Math.PI * 2;
  const smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };

  /* ---------- The flowers. Sizes are in the pixels of the original pictures; s turns them into points on screen. ---------- */
  const KIND = {
    poppy:     { w: 352, h: 1453, neck: 265,  cx: 31,  cy: 142, s: .30,  rx: 44, ry: 42 },
    poppy2:    { w: 480, h: 1494, neck: 436,  cx: -2,  cy: 225, s: .27,  rx: 58, ry: 58 },
    rose:      { w: 608, h: 1481, neck: 309,  cx: 10,  cy: 160, s: .285, rx: 56, ry: 46 },
    tabebuia:  { w: 702, h: 1481, neck: 588,  cx: 5,   cy: 325, s: .225, rx: 74, ry: 64 },
    plumbago:  { w: 508, h: 1478, neck: 426,  cx: -6,  cy: 243, s: .225, rx: 54, ry: 48 },
    hollyhock: { w: 372, h: 1483, neck: 816,  cx: 0,   cy: 513, s: .27,  rx: 48, ry: 112 },
    orchid:    { w: 394, h: 1509, neck: 782,  cx: -23, cy: 438, s: .26,  rx: 44, ry: 104 },
    olive:     { w: 492, h: 1468, neck: 1017, cx: 19,  cy: 531, s: .25,  rx: 44, ry: 122, leaf: 1 },
    nigella:   { w: 530, h: 1493, neck: 285,  cx: 3,   cy: 181, s: .235, rx: 42, ry: 38 },
    jasmine:   { w: 508, h: 1514, neck: 856,  cx: 19,  cy: 469, s: .235, rx: 44, ry: 98 }
  };
  /* The photos: where each was taken, when, and where in it the flower is. */
  const SPOT = {
    rose: ['Her terrace', '7 July', [.265, .303, .745, .659]], plumbago: ['The wall on 4th Cross', '9 June', [.311, .317, .705, .612]], poppy2: ['Lalbagh flower show', '26 January', [.193, .319, .822, .722]],
    tabebuia: ['Jayanagar', '14 February', [.147, .215, .893, .752]], jasmine: ['Ajji\u2019s window', '30 November', [.33, .39, .66, .70]], orchid: ['The nursery on 9th Main', '18 August', [.276, .11, .728, .673]], hollyhock: ['Coonoor', '2 October', [.216, .135, .786, .881]]
  };
  const PIX = k => k === 'poppy2' ? 'poppy' : k;
  /* One walk, one sky. The paper takes its colours. */
  const SKIES = [
    { id: 'day', on: '7 July', own: 1, s: [.5, .7, .9], c: [.9, .93, .95] },
    { id: 'dusk', on: '30 November', s: [.80, .60, .66], c: [1, .845, .745] },
    { id: 'dawn', on: '26 January', s: [.655, .815, .765], c: [1, .935, .755] },
    { id: 'night', on: '2 October', s: [.165, .255, .435], c: [.60, .665, .79] }
  ];
  /* Everyone on the hill. The day is the day in January it's for. */
  const PEOPLE = [
    { name: 'Amma', day: 3, k: 'tabebuia', sky: 2, state: 'given', why: 'You gave her these on Sunday', hi: 'No reason, Amma', wd: 'Sunday',
      said: { tabebuia: 'She pulled over for this tree. In traffic.', poppy2: 'She wanted to know who irons them.', rose: 'She said hers never do this.' },
      card: { tabebuia: ['You once pulled over for this tree, in traffic. I\u2019d have pulled over too.', 'She did it in Jayanagar, 14 February'], poppy2: ['You asked who irons the poppies. Nobody does. They\u2019ve got away with it.', 'She said it at the flower show, 26 January'], rose: ['You said yours never do this. This one\u2019s yours now.', 'She said it on Meera\u2019s terrace, 7 July'] },
      bunch: [['olive', -98, 278, { flip: 1, tilt: -.07 }], ['olive', 104, 270, { tilt: .06 }], ['tabebuia', -58, 262, { tilt: -.03 }], ['tabebuia', 66, 236, { flip: 1, tilt: .04 }], ['poppy', 8, 306, {}], ['nigella', 98, 318, { tilt: .05 }], ['poppy2', 0, 204, {}], ['nigella', -112, 170, { flip: 1, size: .9 }], ['rose', -52, 150, {}], ['poppy', 112, 160, { size: .9, tilt: .05 }]] },
    { name: 'Ajji', day: 8, k: 'jasmine', sky: 1, state: 'set', why: 'She comes home on Friday', out: 'Hers goes out on Friday', at: 'She\u2019ll have it by lunch', hi: 'Welcome home, Ajji', wd: 'Friday',
      said: { jasmine: 'She picked these before she\u2019d even had her coffee.', hollyhock: 'She said it needed a stick, and a talking to.', plumbago: 'She\u2019s been taking cuttings of this wall for years.' },
      card: { jasmine: ['You said a house isn\u2019t a house until something in it smells of jasmine.', 'She said it at her window, 30 November'], hollyhock: ['The hollyhock\u2019s still up. Nobody gave it a stick, and nobody told it off.', 'She said it in Coonoor, 2 October'], plumbago: ['You\u2019ve taken so many cuttings of that wall. I asked this time.', 'She did it on 4th Cross, 9 June'] },
      bunch: [['olive', -96, 272, { flip: 1, tilt: -.07 }], ['jasmine', 92, 286, { tilt: .07 }], ['hollyhock', -36, 286, { tilt: .02 }], ['hollyhock', 48, 262, { flip: 1, tilt: .03, size: .94 }], ['jasmine', -108, 204, { flip: 1, tilt: -.08 }], ['nigella', 4, 332, {}], ['plumbago', 84, 190, {}], ['plumbago', -64, 176, { flip: 1 }], ['nigella', 20, 188, {}], ['jasmine', 126, 150, { size: .8, tilt: .1 }], ['nigella', -22, 132, { size: .92 }]] },
    { name: 'Meera', day: 10, k: 'rose', sky: 0, state: 'new', why: 'Her birthday\u2019s on Sunday', out: 'Hers goes out on Sunday', at: 'She\u2019ll have it at eight', hi: 'Happy birthday, Meera', wd: 'Sunday',
      said: { rose: 'It finally opened, the day after the rain.', plumbago: 'You two passed it every single morning.', poppy2: 'She said they look like tissue paper.', tabebuia: 'She made you stop the auto for this one.', jasmine: 'She said the whole room smelled of it.', orchid: 'She nearly bought it. Twice.', hollyhock: 'It was taller than her, which she minded.' },
      card: { jasmine: ['You said Ajji\u2019s whole room smelled of jasmine.', 'She said it at Ajji\u2019s window, 30 November'], poppy2: ['You said poppies look like tissue paper, so here\u2019s one in tissue paper.', 'She said it at the flower show, 26 January'], hollyhock: ['You minded that the hollyhock was taller than you. It still is.', 'She said it in Coonoor, 2 October'], orchid: ['You nearly bought this orchid twice. Third time lucky.', 'She said it at the nursery, 18 August'], rose: ['Your rose finally opened, the day after the rain.', 'She sent you the photo on 7 July'] },
      bunch: [['olive', -98, 278, { flip: 1, tilt: -.07 }], ['olive', 108, 280, { tilt: .06 }], ['hollyhock', -46, 274, { tilt: .05 }], ['orchid', 60, 296, { flip: 1, tilt: -.02 }], ['jasmine', -116, 196, { flip: 1, tilt: -.09 }], ['nigella', 4, 340, {}], ['tabebuia', 86, 218, { tilt: .04 }], ['plumbago', -80, 212, {}], ['poppy', 130, 292, { tilt: .05 }], ['nigella', 118, 150, { size: .9, flip: 1, tilt: .06 }], ['rose', -22, 158, { tilt: .05 }]] },
    { name: 'Rohan', day: 12, k: 'hollyhock', sky: 3, state: 'new', why: 'He starts his new job on Tuesday', out: 'His goes out on Tuesday', at: 'He\u2019ll have it before nine', hi: 'Good luck on Tuesday, Rohan', wd: 'Tuesday',
      said: { orchid: 'He asked for a smaller one. This was the smaller one.', hollyhock: 'He stood next to it for scale, and lost.', poppy2: 'He said they look badly ironed.', tabebuia: 'He parked under it, then complained about the petals.' },
      card: { hollyhock: ['You stood next to the hollyhock for scale, and lost. Stand up straight on Tuesday.', 'He did it in Coonoor, 2 October'], poppy2: ['You said poppies look badly ironed. Nobody will be looking at your shirt.', 'He said it at the flower show, 26 January'], orchid: ['You said you\u2019d never keep an orchid alive. This one only has to last until lunch.', 'He said it at the nursery, 18 August'], tabebuia: ['You parked under this tree and then blamed it. Take the bus on Tuesday.', 'He did it in Jayanagar, 14 February'] },
      bunch: [['olive', -100, 268, { flip: 1, tilt: -.08 }], ['olive', 100, 274, { tilt: .06 }], ['hollyhock', 44, 290, { flip: 1, tilt: .02 }], ['orchid', -58, 292, { tilt: -.03 }], ['nigella', -6, 336, {}], ['orchid', 112, 206, { flip: 1, tilt: .09 }], ['tabebuia', -78, 200, {}], ['poppy', 74, 196, {}], ['nigella', -118, 144, { size: .9 }], ['poppy', 0, 164, { flip: 1 }]] },
    { name: 'Kabir', day: 16, k: 'olive', sky: 2, state: 'new', why: 'He gets his keys on the 16th', out: 'His goes out on Saturday', at: 'He\u2019ll have it with the keys', hi: 'For the new place, Kabir', wd: 'Saturday',
      said: { plumbago: 'He said he\u2019d want exactly this wall.', rose: 'He took a cutting home in his coffee cup.', jasmine: 'He asked Ajji how, and wrote it all down.' },
      card: { plumbago: ['You said you wanted a wall like the one on 4th Cross. Start with this, and add a wall.', 'He said it on 4th Cross, 9 June'], rose: ['You took a cutting home in a coffee cup. Now it\u2019s got somewhere to live.', 'He did it on Meera\u2019s terrace, 7 July'], jasmine: ['Ajji told you how to grow it, and you wrote it all down. Here\u2019s your first go.', 'He asked her at the window, 30 November'] },
      bunch: [['olive', -92, 286, { flip: 1, tilt: -.06 }], ['olive', 96, 290, { tilt: .06 }], ['olive', 8, 318, {}], ['jasmine', -122, 204, { flip: 1, tilt: -.1 }], ['jasmine', 124, 212, { tilt: .09 }], ['plumbago', -60, 232, {}], ['plumbago', 72, 222, { flip: 1 }], ['nigella', 6, 244, {}], ['nigella', 112, 148, { size: .9 }], ['rose', -40, 154, {}], ['rose', 46, 142, { flip: 1, size: .9 }]] }
  ];
  let who = PEOPLE[2], WALKS = [];
  const EXTRA = { nigella: ['Lalbagh flower show', '26 January', { Meera: 'She asked its name, then asked again.' }, 'It\u2019s called love in a mist. You looked it up.'], olive: ['From the florist', 'today', {}, 'Just some leaves, to give everything room.'] };
  const HERS = { rose: 'Your rose finally opened, the day after the rain.', poppy2: 'You said poppies look like tissue paper.', hollyhock: 'You minded that it was taller than you.', orchid: 'You nearly bought this orchid. Twice.', jasmine: 'You said the whole room smelled of it.', tabebuia: 'You made me stop the auto for this one.', plumbago: 'We passed this every single morning.', nigella: 'You asked its name, then asked again.', olive: 'Just some leaves, to give everything room.' };
  const tale = k => { if (k === 'poppy') k = 'poppy2'; if (gift) { const [at, on] = SPOT[k] || EXTRA[k]; return { k: SPOT[k] && k, at, on, said: HERS[k] }; } const e = EXTRA[k]; if (e) return { at: e[0], on: e[1], said: e[2][who.name] || e[3] }; const [at, on] = SPOT[k]; return { k, at, on, said: who.said[k] || 'You took this one on a walk.' }; };

  /* ---------- Drawing ---------- */
  const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'high-performance' });
  if (!gl) return null;
  const make = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, '#version 300 es\nprecision highp float;\n' + s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.bindAttribLocation(p, 0, 'p'); gl.bindAttribLocation(p, 1, 't'); gl.bindAttribLocation(p, 2, 'k'); gl.linkProgram(p); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
  const VS = 'in vec2 p;in vec2 t;in float k;uniform vec2 off;out vec2 uv;out float sh;void main(){uv=t;sh=k;vec2 q=(p+off)/vec2(402.,874.)*2.-1.;gl_Position=vec4(q.x,-q.y,0.,1.);}';
  const plainP = make(VS, `in vec2 uv;in float sh;uniform sampler2D T;uniform float A,fog,dry;uniform vec3 tone;out vec4 o;
    void main(){vec4 c=texture(T,uv);c.rgb*=tone*min(sh,1.);c.rgb=mix(c.rgb,dot(c.rgb,vec3(.34,.52,.14))*vec3(1.03,.90,.74),dry*.66);c.rgb=mix(c.rgb,vec3(.976,.973,.965)*c.a,fog);o=c*A;}`);
  const paperP = make(VS, `in vec2 uv;in float sh;uniform sampler2D T;uniform float A,fog,go;uniform vec4 s0,c0,s1,c1;uniform vec2 from;out vec4 o;
    vec3 dye(vec3 q,vec4 s,vec4 c){float m=smoothstep(.60,.87,q.r/max(q.b,.02)),l=dot(q,vec3(.3,.5,.2));vec3 k=mix(s.rgb,c.rgb,m);k*=pow(clamp(q.b/.93,.0,1.1),1.55);k+=k*(l-mix(.60,.80,m)*q.b/.93)*1.1;return mix(k,q,s.a);}
    void main(){vec4 c=texture(T,uv);vec3 q=c.rgb/max(c.a,.004)*min(sh,1.);float d=distance(uv*vec2(.75,1.),from*vec2(.75,1.)),w=1.-smoothstep(go-.20,go,d),e=w*(1.-w)*4.;
      q=mix(dye(q,s0,c0),dye(q,s1,c1),w);q+=(1.-q)*e*.30;q=mix(q,vec3(.976,.973,.965),fog);o=vec4(clamp(q,0.,1.)*c.a,c.a)*A;}`);
  /* The hill: one very large round sheet of cotton paper. */
  const hillP = make(VS, `in vec2 uv;in float sh;uniform sampler2D T;uniform vec3 c;uniform float A;out vec4 o;
    void main(){vec2 p=uv*vec2(402.,874.);vec2 v=p-c.xy;float a=atan(v.x,-v.y),d=length(v)-c.z+sin(a*61.)*.55+sin(a*143.+1.)*.4+sin(a*29.+2.)*.7;float m=1.-smoothstep(-.7,.7,d);float t=dot(texture(T,vec2(uv.x*.9+.05,mix(.10,.88,abs(fract((p.y-c.y+c.z)/470.+.5)*2.-1.)))).rgb,vec3(.333));
      vec3 q=vec3(.988,.984,.972)*(t/.955);q=mix(q,vec3(1.),exp(d*.30)*.55);q*=1.-.045*smoothstep(-10.,-170.,d);float s=.20*exp(-max(d,0.)/11.)+.13*exp(-max(d,0.)/44.);vec3 ink=vec3(.10,.22,.32);o=(vec4(q,1.)*m+vec4(ink*s,s)*(1.-m))*A;}`);
  const shadeP = make(VS, `in vec2 uv;in float sh;uniform sampler2D T;uniform float A,lod;uniform vec3 ink;out vec4 o;
    void main(){float a=textureLod(T,uv,lod).a*.5+textureLod(T,uv,lod-1.).a*.5;vec2 m=min(uv,1.-uv);a*=A*clamp(2.-sh,0.,1.)*smoothstep(0.,.024,m.x)*smoothstep(0.,.02,m.y);o=vec4(ink*a,a);}`);
  const filmP = make(VS, `in vec2 uv;in float sh;uniform sampler2D T;uniform float A,tilt,sweep;uniform vec4 card;out vec4 o;
    vec3 hue(vec3 c,float a){float s=sin(a),k=cos(a);mat3 m=mat3(.299,.299,.299,.587,.587,.587,.114,.114,.114)+k*mat3(.701,-.299,-.300,-.587,.413,-.588,-.114,-.114,.886)+s*mat3(.168,-.328,1.25,.330,.035,-1.05,-.497,.292,-.203);return m*c;}
    void main(){vec4 c=texture(T,uv);float a=c.a;if(a<.004){o=vec4(0.);return;}vec3 q=c.rgb/a;
      q=clamp(hue(q,(tilt*1.9+(uv.x-.5)*1.4+uv.y*.7)),0.,1.);
      float g=exp(-pow((uv.x*.82+uv.y*.42-sweep)*4.6,2.));
      a*=mix(1.,mix(.50,1.,smoothstep(.10,.34,abs(uv.x-.505))),1.-smoothstep(.52,.70,uv.y));vec2 cq=abs(uv-card.xy)/vec2(.115,.055);a*=1.-card.z*.62*(1.-smoothstep(.75,1.35,max(cq.x,cq.y)));a=clamp(a*(.80+.75*g),0.,1.);q=mix(q,vec3(1.),g*.35);o=vec4(q*a,a)*A;}`);
  /* Silk: light moves across it, words are printed into the weave, and it has a paler side. */
  const silkP = make(VS, `in vec2 uv;in float sh;uniform sampler2D T,L;uniform float A,ink,fog,flip;uniform vec4 shine;out vec4 o;
    void main(){vec4 c=texture(T,uv);vec2 l=texture(L,uv).rg;vec3 q=c.rgb/max(c.a,.004);
      float b=step(cos(3.14159*smoothstep(uv.x*.55,uv.x*.55+.45,flip)),0.);
      q=mix(q,mix(vec3(dot(q,vec3(.34,.5,.16))),q,.56)*vec3(1.03,1.03,1.04)+.085,b)*sh;
      vec2 g=vec2(uv.x+uv.y*.16)-shine.xz;float w=exp(-pow(g.x*5.6,2.))*shine.y+exp(-pow(g.y*7.,2.))*shine.w;q+=(vec3(1.,.975,.93)-q)*clamp(w,0.,1.)*.46;
      q=mix(q,q*vec3(.23,.115,.08),mix(l.r,l.g,b)*ink);q=mix(q,vec3(.976,.973,.965),fog);o=vec4(clamp(q,0.,1.)*c.a,c.a)*A;}`);
  gl.useProgram(silkP.p); gl.uniform1i(silkP.u.L, 1);
  const buf = gl.createBuffer(), idx = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, 65536, gl.DYNAMIC_DRAW);
  for (const [i, n, o] of [[0, 2, 0], [1, 2, 8], [2, 1, 16]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 20, o); }
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const TEX = {};
  const load = n => new Promise((ok, no) => { const im = new Image(); im.onload = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 4); TEX[n] = t; ok(); }; im.onerror = no; im.src = DIR + n + '.webp'; });
  const fit = () => { const d = Math.min(3, devicePixelRatio || 1) * K, w = Math.round(W * d), h = Math.round(H * d); if (cv.width !== w) { cv.width = w; cv.height = h; } gl.viewport(0, 0, w, h); };
  let prog = null;
  const use = p => { if (prog !== p) { gl.useProgram(p.p); prog = p; } return p.u; };
  const SCR = new Float32Array(16384);

  /* How wide the paper is at each height above the ribbon, so everything tucks inside it. */
  const EDGE = [[31, 52, 65, 75, 85, 92, 100, 107, 114, 122, 130, 138, 146, 154, 162, 171, 178, 178, 178], [33, 48, 62, 76, 88, 97, 103, 110, 117, 122, 130, 136, 142, 145, 147, 153, 157, 162, 166]];
  const wide = (side, h) => { const q = clamp(h / 16.2, 0, 17.99), i = Math.floor(q); return mix(EDGE[side][i], EDGE[side][i + 1], q - i); };

  /* ---------- One stem ---------- */
  let uid = 0;
  const stems = [];
  class Stem {
    constructor(k, dx, up, o = {}) {
      this.id = ++uid; this.k = k; this.K = KIND[k]; this.dx = dx; this.up = up; this.flip = o.flip ? -1 : 1; this.size = o.size || 1; this.tilt = o.tilt || 0; this.z = o.z || 0; this.up = Math.min(up, (REST.y - TOP) / REST.s - this.K.cy * this.K.s * this.size - 3);
      this.x = new Spring(B.x.v + dx * .30, 1.35, 1); this.y = new Spring(B.y.v - Math.min(up, 128 + up * .12), 1.35, 1); this.a = new Spring(0, .5, 1); this.g = new Spring(1, .95, 1); this.lift = new Spring(0, .34, 1); this.fog = new Spring(0, .5, 1); this.m = new Spring(.72, 1.35, 1); this.m.to = 1;
      this.sw = 0; this.sv = 0; this.px = this.x.v; this.pv = 0; this.ph = (this.id * 2.399) % TAU; this.wait = o.wait || 0; this.held = false; this.was = null; this.bind = ((this.id * 7) % 11 - 5) * .9;
    }
    spot() {
      if (!wrapped) return [B.x.to + this.dx * SC.to, B.y.to - this.up * SC.to];
      const up = this.up * .955, r = this.K.w * this.K.s * .5 * this.size * mix(.98, .56, smooth(215, 275, up)); return [B.x.to + clamp(this.dx * .9, r - wide(0, up), wide(1, up) - r) * SC.to, B.y.to - up * SC.to];
    }
    step(dt, t) {
      if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) { this.wait = 0; this.a.to = 1; } else return; }
      if (!this.held && !this.gone) { const [x, y] = this.spot(); this.x.to = x; this.y.to = y; }
      this.x.step(dt); this.y.step(dt); this.a.step(dt); this.g.step(dt); this.lift.step(dt); this.fog.step(dt); this.m.step(dt); if (this.was) { this.was.t.step(dt); if (this.was.t.v > .995) this.was = null; }
      /* The stem is springy: moving a flower, a hand going past or a breath of air all set the head swaying. */
      const v = (this.x.v - this.px) / Math.max(dt, .001), acc = v - this.pv; this.px = this.x.v; this.pv = v;
      const air = calm ? 0 : (Math.sin(t * .62 + this.x.v * .011 + this.ph * .25) * .5 + Math.sin(t * 1.07 + this.ph) * .32) * (wrapped ? .010 : .021) * (this.K.ry > 90 ? .7 : 1);
      this.sv += clamp(-acc, -260, 260) * .0011;
      const w = TAU / 1.7; this.sv += (-w * w * (this.sw - air) - 2 * .42 * w * this.sv) * dt; this.sw += this.sv * dt; this.sw = clamp(this.sw, -.5, .5); if (calm) this.sw = 0;
      if (this.gone && this.a.v < .01) this.dead = true;
    }
    get head() { const s = SC.v * (1 + .07 * this.lift.v); const far = clamp((this.up - 150) / 230); return [this.x.v + this.sw * 58 + look.v * mix(5, -4, far), this.y.v - this.lift.v * 5, s]; }
    lean() { const [x, y] = this.head, h = B.y.v - y; return Math.atan2(x - B.x.v, Math.max(60, h)) * smooth(-60, 130, h); }
    /* Rows of points down the flower: the head first, then the stem as it bends to reach the hand holding the bunch. */
    mesh() {
      const k = this.K, [hx, hy, s0] = this.head, s = k.s * this.size * s0 * this.m.v, f = this.flip, ph = this.held && this.g.v < .9 ? this.sw * 1.2 : this.lean() * 1.02 + this.tilt + this.sw, rows = [], hw = k.w / 2 * s;
      const c = Math.cos(ph), n = Math.sin(ph), lx = -k.cx * s * f, ly = (k.neck - k.cy) * s, nx = hx + lx * c - ly * n, ny = hy + lx * n + ly * c;
      const R1 = k.ry > 90 ? 16 : 9; let x = nx, y = ny, a = ph; const up = [];
      for (let i = 1; i <= R1; i++) { const q = i / R1, st = k.neck * s / R1; a = ph + this.sw * .55 * q * q; x += Math.sin(a) * st; y -= Math.cos(a) * st; up.push([x, y, a, k.neck * (1 - q) / k.h]); }
      for (const r of up.reverse()) rows.push(r);
      /* pulled low enough, the whole stem slides out with its flower */
      const out = Math.max(0, ny + 92 * s0 - B.y.v), bx = mix(B.x.v + this.bind, nx, smooth(0, 150, out)), by = B.y.v + out, L = Math.hypot(bx - nx, by - ny), la = Math.atan2(nx - bx, Math.max(30, by - ny)), pb = la * .55;
      const x1 = nx - n * L * .40, y1 = ny + c * L * .40, x2 = bx + Math.sin(pb) * L * .36, y2 = by - Math.cos(pb) * L * .36, T = [], M = 26; let arc = 0, qx = nx, qy = ny;
      for (let i = 0; i <= M; i++) { const q = i / M, u = 1 - q, X = u * u * u * nx + 3 * u * u * q * x1 + 3 * u * q * q * x2 + q * q * q * bx, Y = u * u * u * ny + 3 * u * u * q * y1 + 3 * u * q * q * y2 + q * q * q * by; arc += Math.hypot(X - qx, Y - qy); T.push([X, Y, arc]); qx = X; qy = Y; }
      const have = (k.h - k.neck - 6) * s, tail = clamp(have - arc, 70, TAIL.v + this.bind * 1.6), total = arc + tail, str = Math.max(1, total / have), show = total * this.g.v, N = 34;
      for (let i = 0, j = 0; i <= N; i++) {
        const d = Math.min(show, total * i / N); let X, Y, an;
        if (d <= arc) { while (j < M - 1 && T[j + 1][2] < d) j++; const p = T[j], q = T[j + 1], u = clamp((d - p[2]) / Math.max(.001, q[2] - p[2])); X = mix(p[0], q[0], u); Y = mix(p[1], q[1], u); an = Math.atan2(-(q[0] - p[0]), q[1] - p[1]); }
        else { const e = d - arc; X = bx - Math.sin(pb) * e; Y = by + Math.cos(pb) * e; an = pb; }
        if (i) rows.push([X, Y, an, (k.neck + d / str / s) / k.h, 1 + smooth(total - 34, total - 4, d)]); else rows.push([X, Y, mix(ph, an, .5), k.neck / k.h]);
      }
      /* soften the turn between rows so leaves near the stem don't pinch */
      for (let r = 0; r < 2; r++) for (let i = 1; i < rows.length - 1; i++) rows[i][2] = (rows[i - 1][2] + rows[i][2] * 2 + rows[i + 1][2]) / 4;
      const fold = smooth(.1, .9, Math.min(PAPER.left.p.v, PAPER.right.p.v)); let o = 0, r = 0;
      for (const [X, Y, an, v, e = 1] of rows) {
        const cx = Math.cos(an) * hw * f, sx = Math.sin(an) * hw * f; let xa = X - cx, xb = X + cx;
        if (fold > 0 && r++ > R1) { const h = (B.y.v - Y) / SC.v, w = fold * (1 - smooth(165, 205, h)); if (w > 0) { const lo = B.x.v - (wide(0, Math.max(0, h)) - 5) * SC.v, hi = B.x.v + (wide(1, Math.max(0, h)) - 5) * SC.v; xa = mix(xa, clamp(xa, lo, hi), w); xb = mix(xb, clamp(xb, lo, hi), w); } }
        SCR[o++] = xa; SCR[o++] = Y - sx; SCR[o++] = 0; SCR[o++] = v; SCR[o++] = e; SCR[o++] = xb; SCR[o++] = Y + sx; SCR[o++] = 1; SCR[o++] = v; SCR[o++] = e;
      }
      return rows.length * 2;
    }
    draw() {
      if (this.wait > 0 || this.a.v * GA < .004) return; const born = (this.was ? smooth(0, .3, this.was.t.v) : 1) * GA; const n = this.mesh(), l = this.lift.v; gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, SCR, 0, n * 5); gl.bindTexture(gl.TEXTURE_2D, TEX[this.k]);
      let u = use(shadeP); gl.uniform2f(u.off, 2 + l * 4, 5 + l * 16); gl.uniform1f(u.A, (.30 - l * .06) * this.a.v * born * (1 - this.fog.v * .6)); gl.uniform1f(u.lod, 3.2 + l * 1.2); gl.uniform3f(u.ink, .10, .13, .17); gl.drawArrays(gl.TRIANGLE_STRIP, 0, n);
      const far = clamp((this.up - 170) / 240) * (1 - l) * (this.K.leaf ? 1.25 : 1); u = use(plainP); gl.uniform2f(u.off, 0, 0); gl.uniform1f(u.A, this.a.v * born); gl.uniform1f(u.fog, this.fog.v * .72); gl.uniform3f(u.tone, 1 - far * .13, 1 - far * .10, 1 - far * .07); gl.drawArrays(gl.TRIANGLE_STRIP, 0, n);
      if (this.was) this.photo(this.was);
    }
    photo(w) {
      const [x, y, s] = this.head, k = s * this.m.v / w.m0 * w.w, cx = (w.box[0] + w.box[2]) / 2, cy = (w.box[1] + w.box[3]) / 2, r = 4 / 3, c = Math.cos(this.sw * 1.2 + w.a), n = Math.sin(this.sw * 1.2 + w.a); let o = 0;
      for (const [u, v] of [[0, 0], [0, 1], [1, 0], [1, 1]]) { const X = (u - cx) * k, Y = (v - cy) * k * r; SCR[o++] = x + X * c - Y * n; SCR[o++] = y + X * n + Y * c; SCR[o++] = u; SCR[o++] = v; SCR[o++] = 1; }
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, SCR, 0, o); gl.bindTexture(gl.TEXTURE_2D, TEX[w.tex]); const A = 1 - smooth(.25, 1, w.t.v), l = this.lift.v;
      let q = use(shadeP); gl.uniform2f(q.off, 2 + l * 4, 5 + l * 16); gl.uniform1f(q.A, .26 * A); gl.uniform1f(q.lod, 3.4); gl.uniform3f(q.ink, .10, .13, .17); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      q = use(plainP); gl.uniform2f(q.off, 0, 0); gl.uniform1f(q.A, A); gl.uniform1f(q.fog, 0); gl.uniform3f(q.tone, 1, 1, 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    hit(x, y) { const k = this.K, [hx, hy, s] = this.head, a = -(this.lean() + this.tilt), dx = x - hx, dy = y - hy, X = dx * Math.cos(a) - dy * Math.sin(a), Y = dx * Math.sin(a) + dy * Math.cos(a), q = this.size * s; return (X / (k.rx * q)) ** 2 + (Y / (k.ry * q)) ** 2; }
  }

  /* ---------- The paper, the film and the ribbon ---------- */
  const PX = .405, WX = 492, WY = 903, PAPER = {
    back:   { r: 1.15, wait: 0,    f: p => [.10 + .90 * p, 0, .55 + .45 * p] },
    skirt:  { r: 1.05, wait: .16,  f: p => [.12 + .88 * p, 0, .40 + .60 * p], down: 1 },
    left:   { r: 1.10, wait: .34,  f: p => [mix(.30, 1, p), -(1 - p) * 1.35, .88 + .12 * p] },
    right:  { r: 1.10, wait: .56,  f: p => [mix(.30, 1, p), (1 - p) * 1.35, .88 + .12 * p] },
    film:   { r: 1.50, wait: .98,  f: p => [.42 + .58 * p, 0, .80 + .20 * p], px: .425, wx: 484, wy: 886 }
  };
  for (const n in PAPER) { PAPER[n].p = new Spring(0, PAPER[n].r, 1); PAPER[n].q = 0; }
  const GX = 18, GY = 22; { const a = []; for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) { const i = y * (GX + 1) + x; a.push(i, i + 1, i + GX + 1, i + 1, i + GX + 2, i + GX + 1); } gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(a), gl.STATIC_DRAW); }
  const sheet = (n, how) => {
    const s = PAPER[n], p = s.p.v; if (p < .003) return; const px = (s.px || PX) * SC.v, wx = s.wx || WX, wy = s.wy || WY, [ft, th0, fr] = s.f(p); let o = 0; const sh = n === 'left' || n === 'right' ? mix(.66, 1, smooth(0, .95, p)) : 1, sway = look.v * .012;
    for (let j = 0; j <= GY; j++) for (let i = 0; i <= GX; i++) {
      const u = i / GX, v = j / GY; let lx = (u * 960 - wx) * px, ly = (v * 1280 - wy) * px, r = Math.hypot(lx, ly), dn = s.down || (n === 'film' && ly > 0), th = dn ? Math.atan2(lx, ly) : Math.atan2(lx, -ly);
      th = th * ft + th0 + (dn ? -sway : sway) * (r / 200); r *= fr; lx = Math.sin(th) * r; ly = (dn ? 1 : -1) * Math.cos(th) * r;
      SCR[o++] = B.x.v + lx; SCR[o++] = B.y.v + ly; SCR[o++] = u; SCR[o++] = v; SCR[o++] = sh;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, SCR, 0, o); gl.bindTexture(gl.TEXTURE_2D, TEX[n]); const A = smooth(0, n === 'film' ? .9 : .22, p) * GA;
    const go = () => gl.drawElements(gl.TRIANGLES, GX * GY * 6, gl.UNSIGNED_SHORT, 0);
    if (how) { const u = use(shadeP); gl.uniform2f(u.off, how[0], how[1]); gl.uniform1f(u.A, how[2] * A); gl.uniform1f(u.lod, how[3]); gl.uniform3f(u.ink, .10, .17, .25); go(); return; }
    if (n === 'film') { const u = use(filmP); gl.uniform2f(u.off, 0, 0); gl.uniform1f(u.A, A * .94); gl.uniform1f(u.tilt, look.v * .9 + drift); gl.uniform1f(u.sweep, sweep.v); gl.uniform4f(u.card, .507, .540, CARD.p.v * (1 - CARD.out.v), 0); go(); return; }
    const u = use(paperP), a = SKIES[dye.a], b = SKIES[dye.b]; gl.uniform2f(u.off, 0, 0); gl.uniform1f(u.A, A); gl.uniform1f(u.fog, veil.v * .72); gl.uniform4f(u.s0, ...a.s, a.own || 0); gl.uniform4f(u.c0, ...a.c, 0); gl.uniform4f(u.s1, ...b.s, b.own || 0); gl.uniform4f(u.c1, ...b.c, 0); gl.uniform1f(u.go, dye.go.v); gl.uniform2f(u.from, ...dye.from); go();
  };
  const dye = { a: 0, b: 0, go: new Spring(1.6, 1.7, 1), from: [.51, .7] };

  /* ---------- The little card under the ribbon ---------- */
  const CARD = { w: 92, h: 57.6, p: new Spring(0, .95, 1), out: new Spring(0, .5, 1), a: -.035, x: 2, up: 78, tex: 'card' };
  const bitmap = (n, c) => { const t = TEX[n] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); return t; };
  let cotton = null;
  const letter = name => {
    if (TEX['card-' + name]) return; const S = 5, c = document.createElement('canvas'), pad = 8; c.width = (CARD.w + pad * 2) * S; c.height = (CARD.h + pad * 2) * S; const g = c.getContext('2d'); g.scale(S, S); g.translate(pad, pad); g.drawImage(cotton, 0, 0, CARD.w, CARD.h);
    g.fillStyle = '#1b1917'; g.font = '25px "IM Fell Great Primer"'; g.letterSpacing = '-.4px'; g.textAlign = 'center'; g.fillText(name, CARD.w / 2, CARD.h / 2 + 7.6); bitmap('card-' + name, c);
  };
  const spotCard = () => [B.x.v + CARD.x * SC.v + look.v * 2, B.y.v - (CARD.up - (1 - CARD.p.v) * 54) * SC.v, CARD.a - (1 - CARD.p.v) * .16];
  const drawCard = () => {
    const p = CARD.p.v; if (p < .004 || !TEX[CARD.tex]) return; const [x, y, a] = spotCard(), s = SC.v, W2 = (CARD.w / 2 + 8) * s, H2 = (CARD.h / 2 + 8) * s, c = Math.cos(a), n = Math.sin(a); let o = 0;
    for (const [u, v] of [[0, 0], [0, 1], [1, 0], [1, 1]]) { const X = (u * 2 - 1) * W2, Y = (v * 2 - 1) * H2; SCR[o++] = x + X * c - Y * n; SCR[o++] = y + X * n + Y * c; SCR[o++] = u; SCR[o++] = v; SCR[o++] = 1; }
    gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, SCR, 0, o); gl.bindTexture(gl.TEXTURE_2D, TEX[CARD.tex]); const A = smooth(0, .5, p) * (1 - CARD.out.v) * GA;
    for (const [ox, oy, k, l] of [[0, 7, .34, 5.2], [0, 1.5, .30, 3]]) { const u = use(shadeP); gl.uniform2f(u.off, ox, oy); gl.uniform1f(u.A, k * A); gl.uniform1f(u.lod, l); gl.uniform3f(u.ink, .08, .16, .26); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    const u = use(plainP); gl.uniform2f(u.off, 0, 0); gl.uniform1f(u.A, A); gl.uniform1f(u.fog, veil.v * .72); gl.uniform3f(u.tone, 1, 1, 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  /* ---------- The silk: a button first, and the bow afterwards ---------- */
  const knobs = () => ({ hov: new Spring(0, .6, 1), prs: new Spring(0, .2, 1), at: new Spring(.5, .3, 1), glow: new Spring(0, .55, 1) });
  const SILK = { w: 256, h: 140.5, tie: new Spring(0, 1.05, 1), loops: new Spring(0, .95, 1), word: new Spring(1, .4, 1), up: new Spring(0, .5, 1), on: new Spring(0, 1.2, 1), ...knobs() };
  const SASH = { w: 252, h: 84.8, y: 788, into: new Spring(0, 1.25, 1), flip: new Spring(0, 1.15, 1), words: 'w-make', ...knobs() }, LOOP = { w: 126, h: 70.2 };
  const sag = d => .3058 - .0022 * d - .4963 * d * d - 11.258 * d ** 4, lie = d => .408 - .0092 * d - .1435 * d * d + .8172 * d ** 3;
  const words = async (n, S0, line, size, front, back) => {
    await document.fonts.load('24px "IM Fell Great Primer"'); const S = 4, c = document.createElement('canvas'), g = c.getContext('2d'), w = c.width = S0.w * S, h = c.height = Math.round(S0.h * S), z = size * S; g.globalCompositeOperation = 'lighter'; g.font = `${z}px "IM Fell Great Primer"`; g.textAlign = 'center';
    const put = (text, ink, over) => { const m = k => g.measureText(text.slice(0, k)).width - k * z * .004; let x = w / 2 - m(text.length) / 2; g.fillStyle = ink; for (let i = 0; i < text.length; i++) { const cx = x + (m(i) + m(i + 1)) / 2, d = cx / w - .5; g.save(); g.translate(cx, line(d) * h); g.rotate(Math.atan2((line(d + .01) - line(d - .01)) * h, .02 * w)); if (over) g.scale(1, -1); g.fillText(text[i], 0, z * .27); g.restore(); } };
    put(front, '#f00'); if (back) put(back, '#0f0', true);
    bitmap(n, c);
  };
  const WEAVE = {}, weave = (gx, gy) => WEAVE[gx + 'x' + gy] || (WEAVE[gx + 'x' + gy] = (() => { const a = [], b = gl.createBuffer(), cols = [...Array(gx).keys()].sort((p, q) => Math.abs(q + .5 - gx / 2) - Math.abs(p + .5 - gx / 2)); for (const x of cols) for (let y = 0; y < gy; y++) { const i = y * (gx + 1) + x; a.push(i, i + 1, i + gx + 1, i + 1, i + gx + 2, i + gx + 1); } gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(a), gl.STATIC_DRAW); return { b, n: a.length }; })());
  const V = [0, 0, 1, 1], LUM = new Float32Array(3276);
  const cloth = (n, gx, gy, bend, shade, A, set = {}) => {
    let o = 0, m = 0; for (let j = 0; j <= gy; j++) for (let i = 0; i <= gx; i++) { V[3] = 1; bend(i / gx, j / gy); SCR[o++] = V[0]; SCR[o++] = V[1]; SCR[o++] = i / gx; SCR[o++] = j / gy; SCR[o++] = 2 - V[3]; LUM[m++] = V[2]; }
    gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, SCR, 0, o); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, TEX[set.words || 'w-silk']); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TEX[n]);
    const g = weave(gx, gy), go = () => gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.b);
    for (const [ox, oy, a, l] of shade) { const u = use(shadeP); gl.uniform2f(u.off, ox, oy); gl.uniform1f(u.A, a * A); gl.uniform1f(u.lod, l); gl.uniform3f(u.ink, .16, .13, .16); go(); }
    for (let i = 0; i < m; i++) SCR[i * 5 + 4] = LUM[i]; gl.bufferSubData(gl.ARRAY_BUFFER, 0, SCR, 0, o);
    const u = use(silkP); gl.uniform2f(u.off, 0, 0); gl.uniform1f(u.A, A); gl.uniform1f(u.ink, set.ink || 0); gl.uniform1f(u.fog, veil.v * .72); gl.uniform1f(u.flip, set.flip || 0); gl.uniform4f(u.shine, ...(set.shine || [0, 0, 0, 0])); go(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx);
  };
  /* Every few seconds, and right after a flower goes in, light runs along it. */
  let lit = 2.2, born = 0, pt = 9; const gleam = (S, t, on) => { const q = (lit % 7) / 2.1; return [S.at.v, S.glow.v * .8, q < 1 ? mix(-.35, 1.45, q) : -1, on && q < 1 && !calm ? Math.sin(q * Math.PI) * .75 * (1 - S.glow.v) : 0]; };
  const silkStep = dt => {
    const S = SILK, Z = SASH, make = scene === 'make'; lit += dt; if (born < 1.15) born += dt; S.on.to = +(make && (wrapped || born >= 1.15 || calm)); S.on.r = make ? 1.2 : .5; S.loops.to = wrapped && wt > 1.18 ? 1 : 0; S.loops.r = wrapped ? .95 : .5; S.tie.to = wrapped ? +(wt > .66) : +(S.loops.v > .16); S.word.to = +(!wrapped && S.tie.v < .2); S.word.r = wrapped ? .3 : .6; S.up.to = +(wrapped && wt < .74);
    const say = make ? (who.state === 'given' ? 'w-again' : 'w-' + who.wd) : 'w-make', over = +(make ? who.state === 'set' : near().state !== 'new'), on = make ? wrapped && wt > 1.75 && !reading && !gift : pt > .5;
    if (Z.words !== say) { Z.into.to = 0; if (Z.into.v < .02) { Z.words = say; Z.flip.set(over); } } else { Z.into.to = +on; Z.flip.to = over; } Z.into.r = Z.into.to ? 1.25 : .62;
    for (const o of [S, Z]) for (const k in o) if (o[k].step) o[k].step(dt);
  };
  const SEAM = [[.28, .335], [.34, .315], [.40, .290], [.46, .25], [.50, .15]], seam = v => { if (v <= .28) return .335; for (let i = 1; i < 5; i++) if (v < SEAM[i][0]) return mix(SEAM[i - 1][1], SEAM[i][1], (v - SEAM[i - 1][0]) / (SEAM[i][0] - SEAM[i - 1][0])); return .15; };
  const silk = (t, bare) => {
    const S = SILK, T = calm ? 0 : t, bx = B.x.v, by = B.y.v, e = S.tie.v, w = S.w * (1 - S.prs.v * .012), h = S.h, k0 = SC.v / WRAP.s, rise = S.up.v * 7 + S.hov.v * 1.6 - S.prs.v * 2.4;
    const swagBend = (u, v) => {
      const d = u - .5, a = Math.abs(d), sd = d < 0 ? -1 : 1, tail = Math.max(smooth(.335, .40, a), smooth(.40, .52, v) * smooth(.15, .25, a)), q1 = clamp((v - .04) / .92);
      let x = d * w, y = (v - .3058) * h, k = 1 + (1 - tail) * Math.sin(u * 9 - T * 1.15) * .02 - S.prs.v * .05 * Math.exp(-(((u - S.at.v) * 5) ** 2));
      x += tail * q1 * (Math.sin(T * .85 + sd * 1.3) * 2.3 + Math.sin(T * 1.55 + sd) * 1.0) * (1 + S.hov.v * .5) + sd * tail * q1 * S.up.v * 10 * (1 - e); y += (1 - tail) * Math.sin(u * 7 - T * 1.05) * .45 + S.prs.v * 1.5 * Math.exp(-(((u - S.at.v) * 4) ** 2)) - tail * q1 * S.up.v * 9 * (1 - e);
      if (S.on.v < 1) { x *= mix(.90, 1, S.on.v); y -= (1 - S.on.v) * (16 - tail * q1 * 30); }
      if (e > .001) {
        /* tied: the middle goes round the waist, the two ends come in under the knot and hang */
        const s0 = seam(v), sw = mix(.05, .009, smooth(.24, .37, v)), loose = smooth(s0 - sw, s0 + sw, a), m = clamp(e * 1.3 - tail * q1 * .3), q = m * m * (3 - 2 * m), ph = clamp(d / .285, -1, 1) * 1.32, back = smooth(.285, .33, a); let x1 = Math.sin(ph) * mix(37, 5, back), y1 = ((v - sag(clamp(d, -.33, .33))) * h * .36 + Math.cos(ph) * 3.5 - 1) * mix(1, .4, back), k1 = .62 + .38 * Math.cos(ph);
        if (loose > 0) { const s = (u - (sd < 0 ? .137 : .902)) / (sd < 0 ? .108 : .095), hw = mix(5.5, sd < 0 ? 16.5 : 17.5, smooth(0, .42, q1)), x2 = sd * (2 + 27 * q1 ** 1.1 + Math.sin(q1 * Math.PI) * 2.5) + s * hw + q1 * q1 * (Math.sin(T * .8 + sd * 1.3) * 2.2), y2 = q1 * (sd < 0 ? 116 : 103); x1 = mix(x1, x2, loose); y1 = mix(y1, y2, loose); k1 = mix(k1, mix(.70, 1, smooth(.05, .42, q1)), loose); }
        const f = Math.sin(Math.PI * q); x = mix(x, x1 * k0, q) + sd * f * tail * (6 + q1 * 12); y = mix(y, y1 * k0, q) - f * tail * q1 * 8; k = mix(k, k1, q); V[3] = 1 - smooth(0, .2, q) * smooth(0, .05, v - sag(clamp(d, -.3, .3)) - .15) * smooth(-.012, .02, (v < .5 ? mix(.318, .29, clamp((v - .34) / .16)) : mix(.29, .25, clamp((v - .5) / .3))) - a);
      }
      V[0] = bx + x + look.v * 1.4 * (1 - e); V[1] = by + y - rise; V[2] = k;
    };
    const A = smooth(0, .5, S.on.v) * GA, up = S.up.v + S.hov.v * .25 - S.prs.v * .3; const busy = e > .002 && e < .985; cloth('silk', busy ? 80 : 40, busy ? 36 : 14, swagBend, [[mix(2, .8, e), mix(6 + up * 9, 2.6, smooth(0, .45, e)), mix(.30, .24, e), mix(4.6 + up * .5, 3.6, e)], [.6, 1.6, .20, 2.6]], A, { ink: S.word.v, shine: gleam(S, t, !wrapped) });
    const g = S.loops.v; if (g > .004) {
      const n = smooth(0, .35, g), q = smooth(0, 1, g), z = LOOP;
      cloth('loops', 24, 12, (u, v) => { const dx = (u - .5) * z.w, dy = (v - .513) * z.h, sd = dx < 0 ? -1 : 1, far = smooth(7, 17, Math.abs(dx)), th = sd * (1 - q) * 1.0 * far + Math.sin(T * .9 + sd) * .012 * far, sx = mix(mix(.6, 1, n), mix(.22, 1, q), far), sy = mix(mix(.6, 1, n), mix(.40, 1, q), far), X = dx * sx, Y = dy * sy, c = Math.cos(th), s = Math.sin(th); V[0] = bx + (X * c - Y * s) * k0; V[1] = by + (X * s + Y * c + 1) * k0 - rise; V[2] = mix(.80, 1, q); }, [[1.5, 5, .34, 4], [.4, 1.4, .26, 2.4]], smooth(0, .22, g) * GA, { shine: [0, 0, mix(-.4, 1.5, q), Math.sin(q * Math.PI) * .7] });
    }
    const Z = SASH, i = Z.into.v; if (i > .004 && !bare) {
      const off = (1 - i) * 372, zw = Z.w * (1 - Z.prs.v * .014), fl = Z.flip.v;
      cloth('sash', 44, 10, (u, v) => { const d = u - .5, m = lie(d), th = Math.PI * smooth(u * .55, u * .55 + .45, fl), c = Math.cos(th), n = Math.sin(th), a = Math.abs(d), hang = smooth(.28, .5, a); let y = (m - .408) * Z.h * mix(1, c, .85) + (v - m) * Z.h * c; y += Math.sin(u * 7 + off * .045) * Math.min(13, off * .075) + Math.sin(u * 6.5 - T * 1.05) * .5 + hang * Math.sin(T * .9 + d * 3) * 1.3 + Z.prs.v * 1.3 - Z.hov.v * 1.5; V[0] = 201 + off + d * zw * (1 + n * (v - m) * .22); V[1] = Z.y + y; V[2] = mix(.74, 1, Math.abs(c)) + Math.sin(u * 7 + off * .045) * Math.min(.1, off * .0006); }, [[2, 6 + Z.hov.v * 2, .28, 4.6], [.6, 1.6, .18, 2.6]], 1, { words: Z.words, ink: 1, flip: fl, shine: gleam(Z, t, i > .98) });
    }
  };

  /* ---------- State ---------- */
  const B = { x: new Spring(201, 1.1, 1), y: new Spring(REST.y, 1.1, 1) }, SC = new Spring(REST.s, 1.1, 1), TAIL = new Spring(85, .9, 1), look = new Spring(0, .9, 1), sweep = new Spring(-1.2, 2.6, 1), veil = new Spring(0, .5, 1);
  let wrapped = false, wt = 99, drift = 0, hand = null, open = null, scene = 'make', GA = 1;
  const here = new Spring(1, .5, 1);

  /* ---------- The hill: turn it and the days go past, each with the stem of whoever it's for ---------- */
  const RIM = { y: 652, R: 560, step: .096, s: .325 }, days = new Spring(10, .85, 1), ppl = new Spring(0, 1, 1), REG = { x0: 20, x1: 382, y0: 126, y1: 714, foot: 706 };
  for (const p of PEOPLE) Object.assign(p, { sw: 0, sv: 0, pa: 0, pv: 0, h: new Spring(0, .95, 1), hov: new Spring(0, .5, 1), tex: null, live: false });
  const near = () => PEOPLE.reduce((a, b) => Math.abs(b.day - days.to) < Math.abs(a.day - days.to) ? b : a);
  const centre = () => RIM.y + RIM.R + (1 - ppl.v) * 420;
  const hill = A => { const at = [[0, 0], [0, 1], [1, 0], [1, 1]]; let o = 0; for (const [u, v] of at) { SCR[o++] = u * W; SCR[o++] = v * H; SCR[o++] = u; SCR[o++] = v; SCR[o++] = 1; } gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, SCR, 0, o); gl.bindTexture(gl.TEXTURE_2D, TEX.cotton); const u = use(hillP); gl.uniform2f(u.off, 0, 0); gl.uniform3f(u.c, 201, centre(), RIM.R); gl.uniform1f(u.A, A); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  /* One picture standing on the hill, bending as it sways. */
  const lone = (tex, w, h, x, y, a, s, bend, { A = 1, fog = 0, dry = 0, up = false } = {}) => {
    const N = 32, hw = w / 2 * s, L = h * s / N; let X = x, Y = y, o = 0;
    for (let j = 0; j <= N; j++) { const q = j / N, an = a + bend * q * q * 1.5, v = up ? q : 1 - q; if (j) { X += Math.sin(an) * L; Y -= Math.cos(an) * L; } const c = Math.cos(an) * hw, n = Math.sin(an) * hw; SCR[o++] = X - c; SCR[o++] = Y - n; SCR[o++] = 0; SCR[o++] = v; SCR[o++] = 1; SCR[o++] = X + c; SCR[o++] = Y + n; SCR[o++] = 1; SCR[o++] = v; SCR[o++] = 1; }
    gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, SCR, 0, o); gl.bindTexture(gl.TEXTURE_2D, tex); const go = () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, (N + 1) * 2);
    let u = use(shadeP); gl.uniform2f(u.off, 3, 8); gl.uniform1f(u.A, .26 * A * (1 - fog)); gl.uniform1f(u.lod, 3.6); gl.uniform3f(u.ink, .10, .16, .24); go();
    u = use(plainP); gl.uniform2f(u.off, 0, 0); gl.uniform1f(u.A, A); gl.uniform1f(u.fog, fog); gl.uniform1f(u.dry, dry); gl.uniform3f(u.tone, 1, 1, 1); go(); gl.uniform1f(u.dry, 0); return [X, Y];
  };
  const stand = p => { const a = (p.day - days.v) * RIM.step, r = RIM.R - 14, cy = centre(); return [a, 201 + Math.sin(a) * r, cy - Math.cos(a) * r, clamp(Math.abs(a) / .19)]; };
  const crowd = (t, posies) => {
    if (ppl.v < .003 && !PEOPLE.some(p => p.h.v > .01 && !p.live)) return;
    for (const p of [...PEOPLE].sort((a, b) => Math.abs(b.day - days.v) - Math.abs(a.day - days.v))) {
      if (!!p.tex !== posies || p.live || (!p.tex && p === who && scene === 'make')) continue; const [a, x, y, far] = stand(p); if (Math.abs(a) > .62 && p.h.v < .01) continue;
      const h = p.h.v, A = h > .01 ? 1 : smooth(.3, .92, ppl.v), air = calm ? 0 : Math.sin(t * .62 + p.day) * .012, z = mix(1, .88, far) * (1 + p.hov.v * .02);
      if (p.tex) lone(p.tex, REG.x1 - REG.x0, REG.y1 - REG.y0, mix(x, 201, h), mix(y + 6, REG.y1, h), mix(a, 0, h), mix(.72 * z, 1, h), (p.sw * .5 + air * .4) * (1 - h), { A, fog: far * .34 * (1 - h), dry: p.state === 'given' ? 1 - h * .35 : 0, up: true });
      else { const k = KIND[p.k]; lone(TEX[p.k], k.w, k.h, x, y + 8, a, RIM.s * z, p.sw + air, { A, fog: far * .34 }); }
    }
  };
  /* Once a posy is wrapped, a picture of it is kept, and that's what stands on the hill. */
  const snap = p => {
    fit(); const d = cv.width / W, w = Math.round((REG.x1 - REG.x0) * d), h = Math.round((REG.y1 - REG.y0) * d), t = p.tex || gl.createTexture(), fb = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const e of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, e, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.viewport(Math.round(-REG.x0 * d), Math.round(-(H - REG.y1) * d), cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); prog = null; const g = GA; GA = 1; bunch(performance.now() / 1000, true); GA = g;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); p.tex = t;
  };

  const bunch = (t, bare) => {
    const L = [...stems].sort((a, b) => (a.held || a.lift.v > .5 ? 1e4 : 0) - (b.held || b.lift.v > .5 ? 1e4 : 0) || (b.up + (b.K.leaf ? 90 : 0) - b.z) - (a.up + (a.K.leaf ? 90 : 0) - a.z));
    if (GA > .003) {
      sheet('back', [0, 16, .34, 5]); sheet('skirt', [0, 12, .26, 4.4]); sheet('back');
      for (const s of L) if (!(s.held && s.g.v < .95)) s.draw();
      sheet('left', [1, -6, .42, 4]); sheet('left'); sheet('right', [-2, -5, .42, 4]); sheet('right'); sheet('skirt'); drawCard(); sheet('film');
    }
    silk(t, bare); if (GA > .003) for (const s of L) if (s.held && s.g.v < .95) s.draw();
  };
  const paint = t => {
    fit(); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); prog = null; GA = 1;
    crowd(t, false); if (ppl.v > .003) hill(1); crowd(t, true); GA = here.v; bunch(t); GA = 1;
  };
  const tick = (dt, t) => {
    for (const s of [B.x, B.y, SC, TAIL, look, sweep, veil, here, days, ppl, dye.go]) s.step(dt); drift = calm ? 0 : Math.sin(t * .23) * .35; pt += dt;
    for (const p of PEOPLE) { const a = (p.day - days.v) * RIM.step, v = (a - p.pa) / Math.max(dt, .001), acc = v - p.pv; p.pa = a; p.pv = v; p.sv += clamp(-acc, -3, 3) * .42; const w = TAU / 1.55; p.sv += (-w * w * p.sw - 2 * .36 * w * p.sv) * dt; p.sw = calm ? 0 : clamp(p.sw + p.sv * dt, -.42, .42); p.h.step(dt); p.hov.step(dt); if (p === who && scene === 'make' && wrapped && !p.live && p.h.v > .992) { p.live = true; here.set(1); } }
    wt += dt; for (const n in PAPER) { const s = PAPER[n]; const on = wrapped ? wt > s.wait : !(wt > (1.12 - s.wait) * .55); s.p.to = on ? 1 : 0; s.p.r = wrapped ? s.r : s.r * .7; s.p.step(dt); }
    silkStep(dt); for (const s of stems) s.step(dt, t); for (let i = stems.length; i--;) if (stems[i].dead) stems.splice(i, 1);
    CARD.p.to = wrapped && wt > 1.55 ? 1 : 0; CARD.p.r = wrapped ? .95 : .45; CARD.p.step(dt); CARD.out.step(dt); low.to = +!(scene === 'make' && !wrapped && born > .45 && !gift); fan(dt); dial2();
  };
  const frame = (dt, t) => { tick(dt, t); paint(t); };

  /* The numbers on the hill. */
  const plate = $('.days', app), WD = ['Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu'], FULL = { Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday', Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday' };
  plate.innerHTML = Array.from({ length: 20 }, (_, i) => { const d = i + 1, w = WD[i % 7], p = PEOPLE.find(p => p.day === d); return p ? `<button class="d for" data-d="${d}" tabindex="-1" aria-label="${p.name}, ${FULL[w]} ${d} January"><i>${w}</i><b>${d}</b></button>` : `<span class="d" data-d="${d}" aria-hidden="true"><i>${w}</i><b>${d}</b></span>`; }).join('');
  const nums = $$('.d', plate); let mid = null;
  const dial2 = () => {
    const off = ppl.v < .01 && !ppl.to; plate.style.visibility = off ? 'hidden' : ''; if (off) return; const cy = centre(), r = RIM.R - 43;
    for (const e of nums) { const a = (+e.dataset.d - days.v) * RIM.step, z = Math.abs(a); if (z > .5) { e.style.visibility = 'hidden'; continue; } e.style.visibility = ''; e.style.transform = `translate(${(201 + Math.sin(a) * r).toFixed(2)}px,${(cy - Math.cos(a) * r).toFixed(2)}px) translate(-50%,-50%) rotate(${(a * 57.296).toFixed(2)}deg) scale(${mix(1.22, 1, clamp(z / .096)).toFixed(3)})`; e.style.opacity = ((1 - smooth(.28, .42, z)) * (e.classList.contains('for') ? 1 : .42)).toFixed(3); }
    const n = near(); if (n !== mid) { mid = n; if (scene === 'people') face(); }
  };

  /* ---------- The photos, held like a hand of cards ---------- */
  const box = $('.fan', app), cap = $('.cap', app), dial = new Spring(2, .62, 1), low = new Spring(0, .9, 1); let shown = -1;
  let pics = [];
  const photos = () => {
    WALKS = Object.keys(who.said).map(k => ({ k, p: PIX(k), at: SPOT[k][0], on: SPOT[k][1], box: SPOT[k][2] })); shown = -1; dial.set(Math.max(0, WALKS.findIndex(w => w.k === 'poppy2')));
    box.innerHTML = WALKS.map((w, i) => `<button class="pic" data-i="${i}" aria-label="${w.at}, ${w.on}. Add this flower"><img src="${DIR}p-${w.p}.webp" alt="" draggable="false"><img class="sub" src="${DIR}s-${w.p}.webp" alt="" draggable="false"></button>`).join(''); pics = $$('.pic', box);
  };
  const fan = dt => {
    dial.step(dt); low.step(dt); const n = WALKS.length; if (!n) return;
    pics.forEach((p, i) => { let d = ((i - dial.v) % n + n) % n; if (d > n / 2) d -= n; const a = d * PIC.a, z = Math.abs(d), x = Math.sin(a) * PIC.R, y = (1 - Math.cos(a)) * PIC.R + low.v * 290, s = mix(1, .84, clamp(z)); p.pose = { x, y, a, s }; p.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${(a * 57.3).toFixed(2)}deg) scale(${s.toFixed(3)})`; p.style.zIndex = 20 - Math.round(z * 4); const see = 1 - smooth(1.02, Math.min(1.8, n / 2 - .06), z); p.style.opacity = see.toFixed(3); p.style.pointerEvents = see < .1 ? 'none' : ''; p.style.setProperty('--d', clamp(z).toFixed(3)); p.classList.toggle('mid', z < .5); });
    const c = ((Math.round(dial.to) % n) + n) % n; if (c !== shown) { shown = c; const w = WALKS[c]; swap(cap, `<b>${w.at}</b> ${w.on}`); }
  };

  low.set(1);

  /* ---------- Lifting a flower out of a photo ---------- */
  const at = e => { const r = app.getBoundingClientRect(); return [(e.clientX - r.left) / K, (e.clientY - r.top) / K]; };
  const roof = s => (REST.y - TOP) / REST.s - s.K.cy * s.K.s * s.size - 3;
  const room = (s, x, y) => [clamp((x - B.x.to) / SC.to, -148, 148), clamp((B.y.to - y) / SC.to, 120, roof(s))];
  /* A new flower takes the space it needs, and its neighbours lean out of the way. */
  const settle = me => { for (let r = 0; r < 4; r++) for (const s of stems) { if (s === me || s.gone || s.K.leaf) continue; const dx = s.dx - me.dx, dy = s.up - me.up, d = Math.hypot(dx, dy) || 1, need = (Math.min(s.K.rx, 60) + Math.min(me.K.rx, 60)) * .74; if (d < need) { const p = (need - d) * .5; s.dx = clamp(s.dx + dx / d * p, -150, 150); s.up = clamp(s.up + dy / d * p, 118, roof(s)); } } };
  const lift = i => {
    app.classList.add('did'); const w = WALKS[i], k = KIND[w.k], pic = pics[i], z = pic.pose, pw = PIC.w * z.s, ph = pw * 4 / 3, ox = ((w.box[0] + w.box[2]) / 2 - .5) * pw, oy = ((w.box[1] + w.box[3]) / 2 - .5) * ph, c = Math.cos(z.a), n = Math.sin(z.a);
    const cx = 201 + z.x + ox * c - oy * n, cy = PIC.y + PIC.h / 2 + z.y + ox * n + oy * c, s = new Stem(w.k, 0, 200, { flip: false, tilt: (Math.random() - .5) * .14 });
    s.x.set(cx); s.y.set(cy); s.px = cx; s.a.set(1); s.g.set(0); s.lift.to = 1; s.held = true; s.z = 64; const m0 = clamp((w.box[2] - w.box[0]) * pw / (k.rx * 2 * SC.v), .45, 1.3); s.m.r = .6; s.m.set(m0); s.m.to = 1; s.x.r = s.y.r = .17;
    s.was = { tex: 's-' + w.p, box: w.box, w: pw * 1.03 / SC.v, m0, a: z.a, t: new Spring(0, 1.05, 1) }; s.was.t.to = 1; stems.push(s); pic.classList.add('gone'); setTimeout(() => pic.classList.remove('gone'), 1400); return s;
  };
  const drop = (s, x, y, how) => {
    const was = stems.map(o => [o, o.dx, o.up]), fresh = !s.from; s.from = s.from || [0, 0]; s.g.r = .95; s.held = false; s.x.r = s.y.r = .8; s.lift.to = 0; s.g.to = 1; [s.dx, s.up] = room(s, x, y); settle(s);
    past.push(() => { for (const [o, a, b] of was) { o.dx = a; o.up = b; } if (fresh) leave(s); else [s.dx, s.up] = s.from; }); if (fresh) lit = -.9; mark(); tellPage(fresh ? 'added' : 'moved', s);
  };
  const past = [], back = $('.undone', app), mark = () => { const off = !past.length; if (off && back.matches(':focus-visible')) $('.go', app).focus({ preventScroll: true }); back.disabled = off; }, tellPage = (what, s) => root.dispatchEvent(new CustomEvent('posy', { detail: { what, k: s && s.k, who: scene === 'people' ? near().name : who.name, sky: SKIES[scene === 'people' ? near().sky : who.sky].id, state: scene === 'people' ? near().state : who.state } }));
  const pull = s => { leave(s); const { k, dx, up, size, tilt, flip, from } = s; past.push(() => { const n = new Stem(k, ...(from || [dx, up]), { size, tilt, flip: flip < 0 }); n.a.to = 1; stems.push(n); }); mark(); tellPage('removed', s); };
  const leave = s => { s.gone = true; s.held = false; s.a.to = 0; s.a.r = .5; s.y.to = s.y.v + 120; s.x.to = s.x.v; s.y.r = s.x.r = 1; s.a.r = .62; };
  /* Tapping a photo does it for you, and finds the emptiest place. */
  const auto = i => {
    const s = lift(i); let best = null;
    for (let x = -96; x <= 96; x += 12) for (let y = 176; y <= Math.min(312, roof(s)); y += 12) { let m = 1e9; for (const o of stems) if (o !== s && !o.K.leaf && !o.gone) m = Math.min(m, Math.hypot(o.dx - x, o.up - y) - Math.min(o.K.rx, 60) * .5); m -= Math.abs(x) * .20 + Math.abs(y - 246) * .16; if (!best || m > best[0]) best = [m, x, y]; }
    s.x.r = s.y.r = .78; s.x.to = B.x.to + best[1] * SC.to; s.y.to = B.y.to - best[2] * SC.to; setTimeout(() => { if (s.held && hand !== s) drop(s, B.x.to + best[1] * SC.to, B.y.to - best[2] * SC.to); }, calm ? 0 : 620);
  };

  let spin = 0, mode = '';
  drag(box, { slop: 5, start(e) { if (wrapped || scene !== 'make') return false; mode = ''; spin = dial.v; close(); const p = e.target.closest('.pic'); hand = null; box.dataset.i = p ? p.dataset.i : ''; if (p && p.classList.contains('mid')) p.classList.add('press'); },
    move(dx, dy, e) { const i = +box.dataset.i, [x, y] = at(e); if (!mode) { mode = box.dataset.i !== '' && dy < -4 && -dy > Math.abs(dx) * .8 ? 'lift' : 'turn'; if (mode === 'lift') { hand = lift(i, x, y); dial.to = turnBy(i); } $$('.press', box).forEach(p => p.classList.remove('press')); }
      if (mode === 'lift') { hand.x.to = x; hand.y.to = y - 14; } else { dial.v = dial.to = spin - dx / K / (PIC.R * PIC.a); dial.s = 0; } },
    end({ moved, vx, e }) { $$('.press', box).forEach(p => p.classList.remove('press')); if (mode === 'lift') { const [x, y] = at(e); y > CUT ? leave(hand) : drop(hand, x, y - 14); hand = null; } else if (mode === 'turn') dial.to = Math.round(dial.v - vx / K / (PIC.R * PIC.a) * .22); box.dataset.moved = moved ? 1 : ''; } });
  const turnBy = i => { const n = WALKS.length, c = Math.round(dial.to); let d = ((i - c) % n + n) % n; if (d > n / 2) d -= n; return c + d; };
  box.addEventListener('click', e => { if (box.dataset.moved && e.detail) { box.dataset.moved = ''; return; } const p = e.target.closest('.pic'); if (!p || wrapped || scene !== 'make') return; const i = +p.dataset.i; if (turnBy(i) === Math.round(dial.to)) auto(i); else dial.to = turnBy(i); });
  for (const e of [app, app.parentElement, box]) e.addEventListener('scroll', () => { e.scrollLeft = e.scrollTop = 0; });
  box.addEventListener('focusin', e => { const p = e.target.closest('.pic'); if (p && p.matches(':focus-visible')) dial.to = turnBy(+p.dataset.i); });

  /* ---------- Moving flowers around the bunch, and brushing past them ---------- */
  const touch = $('.touch', app), memo = $('.memo', app); let on = '';
  const pick = (x, y) => { const L = stems.filter(s => !s.gone && s.a.v > .5).map(s => [s.hit(x, y), s]).filter(h => h[0] < 1.05); L.sort((a, b) => (a[1].K.leaf ? 1 : 0) - (b[1].K.leaf ? 1 : 0) || a[0] - b[0]); return L[0] && L[0][1]; };
  let spun = 0;
  const reach = (x, y) => Math.hypot(x - 201, y - centre()) * RIM.step, whom = (x, y) => { const d = days.v + Math.atan2(x - 201, centre() - y) / RIM.step, p = PEOPLE.reduce((a, b) => Math.abs(b.day - d) < Math.abs(a.day - d) ? b : a); return Math.abs(p.day - d) < 1.15 ? p : null; };
  const onPaper = (x, y) => { if (!wrapped || reading) return null; const h = (B.y.v - y) / SC.v, d = (x - B.x.v) / SC.v; if (h > 0 ? h < 170 && Math.abs(d) < wide(+(d > 0), h) : h > -135 && Math.abs(d) < 24 - h * .45) return [(d / PX + WX) / 960, (-h / PX + WY) / 1280]; return null; };
  drag(touch, { slop: 5, start(e) { const [x, y] = at(e); hand = null; on = ''; if (scene === 'people') { on = 'hill'; spun = days.v; days.set(days.v); return; } on = onCard(x, y) ? 'card' : onBow(x, y) ? 'bow' : ''; if (on) return; hand = pick(x, y); if (!hand) { if (!open && onPaper(x, y)) on = 'paper'; close(); return; } hand.off = [hand.x.v - x, hand.y.v - y]; hand.from = [hand.dx, hand.up]; if (!wrapped) hand.lift.to = 1; },
    move(dx, dy, e) { if (on === 'hill') { const [x, y] = at(e); let d = spun - dx / K / reach(x, y); const lo = PEOPLE[0].day, hi = PEOPLE[PEOPLE.length - 1].day; if (d < lo) d = lo - (lo - d) * .3; if (d > hi) d = hi + (d - hi) * .3; days.v = days.to = d; days.s = 0; return; } if (!hand || wrapped) return; close(); const [x, y] = at(e); hand.held = true; hand.x.r = hand.y.r = .14; hand.x.to = x + hand.off[0]; hand.y.to = y + hand.off[1]; },
    end({ moved, vx, e }) { const [x, y] = at(e); if (on === 'hill') { on = ''; if (!moved) { const p = whom(x, y); if (p) p === near() ? openUp(p) : turnTo(p); else turnTo(near()); } else { const v = -vx / K / reach(x, y); days.to = clamp(days.v + v * .24, 0, 31); turnTo(near()); } return; } if (on) { if (!moved) on === 'card' ? read(true) : who.state === 'given' || (gift && on === 'paper') ? 0 : on === 'bow' ? wrap(false) : newSky((who.sky + 1) % 4, onPaper(x, y)); on = ''; return; } if (!hand) return; const s = hand; hand = null; s.lift.to = 0; if (!moved) { tell(s); return; } if (wrapped) return; const q = s.y.to; q > B.y.to - 40 && !gift ? pull(s) : drop(s, s.x.to, q); } });
  const turnTo = p => { days.to = p.day; tellPage('turn'); };
  const feel = (el, S, u) => {
    el.addEventListener('pointerenter', e => { if (e.pointerType === 'touch') return; S.at.set(u(e)); S.hov.to = S.glow.to = 1; }); el.addEventListener('pointermove', e => { S.at.to = u(e); });
    el.addEventListener('pointerdown', e => { S.at.set(u(e)); S.prs.to = S.glow.to = 1; }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(n, e => { S.prs.to = 0; if (n !== 'pointerup' || e.pointerType === 'touch') S.hov.to = S.glow.to = 0; });
  };
  feel($('.go', app), SILK, e => (at(e)[0] - B.x.v) / SILK.w + .5); feel($('.send', app), SASH, e => (at(e)[0] - 201) / SASH.w + .5);
  let lx = 0, ly = 0;
  app.addEventListener('pointermove', e => {
    const [x, y] = at(e), vx = x - lx; lx = x; ly = y; if (hand) return;
    if (scene === 'people') { const p = whom(x, y); if (!finger) touch.style.cursor = p && p === near() ? 'pointer' : 'grab'; for (const q of PEOPLE) { q.hov.to = +(q === p); const [a, bx, by] = stand(q), hx = bx + Math.sin(a) * 400, d = Math.abs(x - hx); if (d < 80 && Math.abs(vx) < 80 && !calm) q.sv += clamp(vx, -26, 26) * .0034 * (1 - d / 80); } return; }
    if (!finger) touch.style.cursor = y < CUT && (onCard(x, y) || onBow(x, y) || pick(x, y)) ? wrapped ? 'pointer' : 'grab' : onPaper(x, y) ? 'pointer' : '';
    if (Math.abs(vx) > 80 || calm) return; for (const s of stems) { const [hx, hy] = s.head, d = Math.hypot(x - hx, (y - hy) * .8); if (d < 74) s.sv += clamp(vx, -26, 26) * .0068 * (1 - d / 74) * (wrapped ? .5 : 1); }
  });
  addEventListener('pointermove', e => { const r = root.getBoundingClientRect(); look.to = clamp((e.clientX - r.left - r.width / 2) / (innerWidth * .5), -1, 1); }, { passive: true });

  /* ---------- Tap a flower and it tells you where it came from ---------- */
  function tell(s) {
    if (open === s) return close(); open = s; const w = tale(s.k), [hx, hy] = s.head; for (const o of stems) o.fog.to = o === s ? 0 : 1; veil.to = 1; s.lift.to = 1;
    const n = w.k ? `<img src="${DIR}p-${PIX(w.k)}.webp" alt="">` : ''; memo.innerHTML = `${n}<div><b>${w.at}</b><i>${w.on}</i><p>${tidy(w.said)}</p></div>`; memo.classList.toggle('bare', !n);
    const below = hy < 300, r = Math.min(70, s.K.ry); memo.style.setProperty('--x', clamp(hx - 134, 20, 402 - 20 - 268) + 'px'); memo.style.setProperty('--y', (below ? Math.min(hy + r + 16, 378) : Math.max(hy - r - 16 - 104, 126)) + 'px'); memo.style.transformOrigin = `${clamp(hx - clamp(hx - 134, 20, 114), 20, 248)}px ${below ? 0 : 104}px`; memo.classList.add('on');
  }
  function close() { if (!open) return; open.lift.to = 0; open = null; for (const o of stems) o.fog.to = 0; veil.to = 0; memo.classList.remove('on'); }

  /* ---------- The card: it comes off the paper, straightens up, and opens like a real one ---------- */
  const PRESS = { poppy2: [214, 97, 68, .30], poppy: [214, 88, 68, .34], rose: [206, 92, 69, .315], tabebuia: [206, 100, 69, .27], jasmine: [178, 104, 70, .30], orchid: [184, 100, 70, .285], hollyhock: [176, 102, 70, .30], plumbago: [208, 96, 69, .30] };
  const letterEl = $('.letter', app), petal = $('.petal', letterEl), CW = 326; let at0 = '', reading = false, since = 0, shutT = 0;
  const onCard = (x, y) => { if (!wrapped || CARD.p.v < .8 || reading) return false; const [cx, cy, a] = spotCard(), dx = x - cx, dy = y - cy, c = Math.cos(-a), n = Math.sin(-a); return Math.abs(dx * c - dy * n) < CARD.w / 2 + 6 && Math.abs(dx * n + dy * c) < CARD.h / 2 + 6; };
  const onBow = (x, y) => wrapped && !reading && SILK.loops.v > .8 && ((x - B.x.v) / 60) ** 2 + ((y - B.y.v) / 32) ** 2 < 1;
  const held = k => stems.find(o => !o.gone && o.k === k) || (k === 'poppy2' && stems.find(o => !o.gone && o.k === 'poppy')), own = () => { const l = Object.keys(who.card).filter(held); return l.length ? l : Object.keys(who.card).slice(0, 1); };
  const lineUp = k => {
    at0 = k; letterEl.classList.toggle('long', who.card[k][0].length > 66); swap($('.line', letterEl), tidy(who.card[k][0])); swap($('.src', letterEl), gift ? who.card[k][1].replace(/^She sent you/, 'You sent me').replace(/^She/, 'You') : who.card[k][1]); const f = (held(k) || { k }).k; if (petal.dataset.k === f) return; petal.dataset.k = f;
    const q = KIND[f], [x, y, r, z] = PRESS[f], im = new Image(); im.alt = ''; im.draggable = false; im.src = DIR + f + '.webp'; const ox = (q.w / 2 + q.cx) * z, oy = q.cy * z; im.style.cssText = `width:${(q.w * z).toFixed(1)}px;left:${(x - ox).toFixed(1)}px;top:${(y - oy).toFixed(1)}px;transform-origin:${ox.toFixed(1)}px ${oy.toFixed(1)}px;--r:${r}deg;clip-path:inset(-20px -20px ${((1 - (oy + (x - 27) / Math.sin(r / 57.296)) / (q.h * z)) * 100).toFixed(1)}% -20px)`;
    for (const o of $$('img', petal)) { o.classList.add('gone'); setTimeout(() => o.remove(), calm ? 0 : 700); } im.className = 'fresh'; petal.append(im); im.getBoundingClientRect(); im.classList.remove('fresh');
  };
  let byKey = false; $('.peek', app).addEventListener('click', e => { byKey = !e.detail; read(true); byKey = false; });
  const read = on => {
    if (on === reading || (on && (!wrapped || scene !== 'make'))) return; reading = on; since = performance.now(); clearTimeout(shutT); app.classList.toggle('reading', on); const [x, y, a] = spotCard(), s = CARD.w * SC.v / CW; for (const [k, v] of [['--fx', (x - 201).toFixed(1) + 'px'], ['--fy', (y - 474).toFixed(1) + 'px'], ['--fs', s.toFixed(4)], ['--fa', a.toFixed(3) + 'rad']]) letterEl.style.setProperty(k, v); face();
    if (on) { const l = own(), last = stems[stems.length - 1]; $('.name', letterEl).textContent = who.name; $('.hi', letterEl).textContent = who.hi; $('.lining', letterEl).dataset.sky = SKIES[who.sky].id; lineUp(last && l.includes(last.k) && !who.bunch.some(b => b[0] === last.k) ? last.k : l.includes(at0) ? at0 : l[0]); letterEl.classList.add('ready'); letterEl.getBoundingClientRect(); letterEl.classList.add('on'); CARD.out.set(1); tellPage('read'); if (byKey) $('.again', letterEl).focus({ preventScroll: true }); }
    else { if (letterEl.contains(document.activeElement)) $('.peek', app).focus({ preventScroll: true }); letterEl.classList.remove('on'); shutT = setTimeout(() => { if (!reading) { letterEl.classList.remove('ready'); CARD.out.set(0); } }, calm ? 0 : 1000); tellPage('wrapped'); }
  };
  $('.again', letterEl).addEventListener('click', () => { const l = own(); lineUp(l[(l.indexOf(at0) + 1) % l.length]); });
  letterEl.addEventListener('click', e => { if (!e.target.closest('.again') && performance.now() - since > 450) read(false); });

  /* ---------- What the top of the screen says ---------- */
  if (typeof Lens === 'function') app.classList.toggle('lens', Lens('lens-round', 44, 44, 22) && Lens('lens-pill', 142, 44, 22, { bend: 26 }));
  const nav = $('.nav', app), skin = $('.skin', app), send = $('.send', app), haze = $$('.haze i', app);
  const face = () => {
    const P = scene === 'people', n = P ? near() : who, set = n.state === 'set', sky = SKIES[n.sky]; app.classList.toggle('people', P); app.classList.toggle('dark', sky.id === 'night'); app.classList.toggle('given', n.state === 'given');
    swap($('.who h3', app), P ? n.name : 'For ' + n.name); swap($('.sub-line', app), P ? (set ? n.out : n.why) : !wrapped || n.state === 'given' ? n.why : set ? n.at : 'In the sky from ' + sky.on);
    nav.setAttribute('aria-label', reading ? 'Put the card back' : wrapped && !set && n.state !== 'given' ? 'Unwrap it' : 'Back to everyone'); send.textContent = P ? (n.state === 'new' ? 'Make a posy' : 'See the posy') : n.state === 'given' ? 'Make another' : (set ? 'Set for ' : 'Send on ') + n.wd;
    haze.forEach((e, i) => { const on = i === n.sky; if (on && !e.style.backgroundImage) e.style.backgroundImage = `url(${DIR}sky${i ? '-' + SKIES[i].id : ''}.webp)`; e.classList.toggle('on', on); });
    const nx = (n.sky + 1) % 4; skin.setAttribute('aria-label', 'Use the sky from ' + SKIES[nx].on); skin.firstElementChild.dataset.sky = SKIES[nx].id;
    if (gift) { swap($('.who h3', app), 'From Anushka'); swap($('.sub-line', app), reading ? 'For your birthday' : wrapped ? 'Pull the ribbon' : 'Every flower has a story, tap one'); $('.go', app).tabIndex = wrapped ? -1 : 0; $('.peek', app).tabIndex = wrapped && !reading ? 0 : -1; $('.pull', app).tabIndex = wrapped && !reading ? 0 : -1; return; }
    const cut = P || reading; for (const b of [$('.go', app), ...pics]) b.tabIndex = cut || wrapped ? -1 : 0; for (const b of [skin, $('.peek', app)]) b.tabIndex = !P && wrapped && !reading ? 0 : -1; send.tabIndex = P || (wrapped && !reading) ? 0 : -1; nav.tabIndex = P ? -1 : 0; for (const b of $$('.for', plate)) b.tabIndex = P ? 0 : -1;
  };
  const newSky = (i, from) => { if (dye.go.v < 1 && !calm) return; dye.a = dye.b; dye.b = who.sky = i; dye.from = from || [.51, .72]; dye.go.set(-.05); dye.go.to = 1.6; if (who.state === 'set') who.state = 'new'; face(); tellPage('sky'); };
  skin.addEventListener('click', () => newSky((who.sky + 1) % 4));

  /* ---------- Wrapping ---------- */
  let lateT = 0, goT = 0;
  const late = ms => { clearTimeout(lateT); app.classList.remove('sashed'); lateT = setTimeout(() => app.classList.add('sashed'), calm ? 0 : ms); };
  const wrap = on => {
    if (on === wrapped || scene !== 'make') return; close(); read(false); clearTimeout(goT); wrapped = on; wt = calm ? 9 : 0; app.classList.toggle('wrapped', on); if (on) late(1900); else { clearTimeout(lateT); app.classList.remove('sashed'); who.state = 'new'; who.h.set(0); if (who.tex) { gl.deleteTexture(who.tex); who.tex = null; } } who.live = on; here.set(1); lit = 2.2; B.y.to = on ? WRAP.y : REST.y; SC.to = on ? WRAP.s : REST.s; low.r = .9; sweep.set(-1.2); sweep.to = -1.2; born = 9;
    stems.forEach((s, i) => { s.x.r = s.y.r = on ? 1.0 + (i % 4) * .09 : .95; if (!calm) s.sv += (s.dx > 0 ? -1 : 1) * .22; });
    if (on) setTimeout(() => { if (wrapped) sweep.to = 2.2; }, calm ? 0 : 1250); face(); mark(); tellPage(on ? 'wrapped' : 'open');
  };
  /* Skips to the end of wrapping, or back to loose stems, with nothing moving. */
  const still = on => {
    wrapped = on; wt = 99; for (const n in PAPER) PAPER[n].p.set(+on); B.x.set(201); B.y.set(on ? WRAP.y : REST.y); SC.set(on ? WRAP.s : REST.s); SILK.tie.set(+on); SILK.loops.set(+on); SILK.word.set(+!on); SILK.on.set(+on); SILK.up.set(0); CARD.p.set(+on); CARD.out.set(0); veil.set(0); sweep.set(on ? 2.2 : -1.2); app.classList.toggle('wrapped', on);
    if (on) for (const s of stems) { s.wait = 0; for (const k of ['a', 'g', 'm']) s[k].set(1); s.lift.set(0); s.fog.set(0); const [x, y] = s.spot(); s.x.set(x); s.y.set(y); s.px = x; s.pv = s.sw = s.sv = 0; }
  };
  const take = p => { if (who !== p || !stems.length) { if (stems.length) who.kept = stems.slice(); stems.length = 0; who = p; if (p.kept) stems.push(...p.kept); else for (const [k, x, y, o] of p.bunch) stems.push(new Stem(k, x, y, o)); } past.length = 0; letter(p.name); CARD.tex = 'card-' + p.name; dye.a = dye.b = p.sky; dye.go.set(1.6); at0 = ''; };
  /* The stems come up one at a time. If you came from the hill, the first one is already in your hand. */
  const enter = from => {
    born = 0; SILK.on.set(0); lit = -2.4; [...stems].sort((a, b) => b.up - a.up).forEach((s, i) => { s.a.set(0); s.g.set(1); s.wait = calm ? .001 : .2 + i * .11; s.x.set(B.x.v + s.dx * .3); s.y.set(B.y.v - Math.min(s.up, 128 + s.up * .12)); s.x.r = s.y.r = 1.35; s.px = s.x.v; s.pv = 0; s.m.r = 1.35; s.m.set(.72); s.m.to = 1; });
    const f = from && stems.find(s => s.k === who.k); if (f) { f.wait = 0; f.a.set(1); f.x.set(from[0]); f.y.set(from[1]); f.px = from[0]; f.m.set(from[2]); f.m.to = 1; }
  };
  const openUp = p => {
    if (scene !== 'people') return; days.to = p.day; const k = KIND[p.k], y = centre() - RIM.R + 22 - (k.h - k.cy) * RIM.s, from = p.tex ? null : [201 + k.cx * RIM.s, y, RIM.s / (k.s * REST.s)]; scene = 'make'; pt = 0; ppl.r = .95; ppl.to = 0; take(p); photos(); low.set(1); low.r = 1.3;
    if (p.tex) { still(true); here.set(0); p.live = false; p.h.r = .95; p.h.to = 1; late(1100); } else { still(false); here.set(1); enter(from); }
    face(); mark(); tellPage(p.tex ? 'see' : 'start');
  };
  const toPeople = () => {
    if (scene === 'people') return; clearTimeout(goT); clearTimeout(lateT); close(); if (reading) { read(false); letterEl.classList.remove('ready'); CARD.out.set(0); }
    if (wrapped) { if (who.live) { snap(who); who.h.set(1); } who.h.r = 1.05; who.h.to = 0; who.live = false; here.set(0); } else { here.to = 0; B.y.to = REST.y + 70; }
    scene = 'people'; pt = 0; mid = null; days.set(who.day); ppl.r = 1.05; ppl.to = 1; app.classList.remove('wrapped'); app.classList.add('sashed'); dial2(); face(); tellPage('people');
  };
  nav.addEventListener('click', e => { const key = !e.detail; if (reading) return read(false); if (wrapped && who.state === 'new') { wrap(false); if (key) $('.go', app).focus({ preventScroll: true }); } else { toPeople(); if (key) $(`.for[data-d="${who.day}"]`, plate).focus({ preventScroll: true }); } });
  plate.addEventListener('click', e => { const b = e.target.closest('.for'); if (!b || scene !== 'people') return; const p = PEOPLE.find(p => p.day === +b.dataset.d); if (p === near()) { openUp(p); if (!e.detail) nav.focus({ preventScroll: true }); } else turnTo(p); });
  plate.addEventListener('focusin', e => { const b = e.target.closest('.for'); if (b && b.matches(':focus-visible') && scene === 'people') turnTo(PEOPLE.find(p => p.day === +b.dataset.d)); });
  plate.addEventListener('keydown', e => { const i = PEOPLE.indexOf(near()) + (e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0); if (!/Arrow(Left|Right)/.test(e.key) || !PEOPLE[i]) return; e.preventDefault(); $(`.for[data-d="${PEOPLE[i].day}"]`, plate).focus({ preventScroll: true }); turnTo(PEOPLE[i]); });
  $('.pull', app).addEventListener('click', () => { wrap(false); $('.go', app).focus({ preventScroll: true }); });
  /* with a keyboard, the focus moves to whichever button undoes what was just done */
  $('.go', app).addEventListener('click', e => { wrap(true); if (!e.detail) (gift ? $('.pull', app) : nav).focus({ preventScroll: true }); });
  send.addEventListener('click', e => {
    if (scene === 'people') { openUp(near()); if (!e.detail) nav.focus({ preventScroll: true }); return; } if (!wrapped || reading) return; if (who.state === 'set') return toPeople(); if (who.state === 'given') { who.why = 'No reason at all'; wrap(false); if (!e.detail) $('.go', app).focus({ preventScroll: true }); return; } who.state = 'set'; face(); tellPage('set'); const key = !e.detail;
    goT = setTimeout(() => { if (who.state === 'set' && scene === 'make' && wrapped && !reading) { toPeople(); if (key) $(`.for[data-d="${who.day}"]`, plate).focus({ preventScroll: true }); } }, calm ? 900 : 2300);
  });
  back.addEventListener('click', () => { const u = past.pop(); close(); if (u) u(); mark(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') { close(); read(false); } });

  const intro = () => { stems.length = 0; who.kept = null; take(who); photos(); still(false); enter(); };
  const words2 = ['Sunday', 'Friday', 'Tuesday', 'Saturday'].map(d => ['w-' + d, 'Send on ' + d, 'Set for ' + d]);
  const ready = document.fonts.load('24px "IM Fell Great Primer"').then(() => Promise.all([
    new Promise(ok => { cotton = new Image(); cotton.onload = ok; cotton.src = DIR + 'card.webp'; }), words('w-silk', SILK, sag, 22.5, gift ? 'Happy birthday' : 'Wrap it up'), words('w-make', SASH, lie, 22.5, 'Make a posy', 'See the posy'), words('w-again', SASH, lie, 22.5, 'Make another'), ...words2.map(([n, a, b]) => words(n, SASH, lie, 22.5, a, b)),
    ...['silk', 'loops', 'sash', ...Object.keys(KIND), ...Object.keys(PAPER), ...new Set(Object.keys(SPOT).map(k => 's-' + PIX(k)))].map(load)])).then(() => {
    bitmap('cotton', cotton); const me = who; if (gift) { take(me); stems.push(new Stem('poppy2', 40, 214, {})); const o = stems.find(s => s.k === 'rose'); if (o) { o.dx = -46; o.up = 150; } still(true); low.set(1); for (let i = 0; i < 40; i++) for (const s of stems) s.step(1 / 60, i / 60); app.classList.add('gift', 'in'); face(); Clock.add(root, frame); return; } for (const p of PEOPLE) if (p.state !== 'new') { take(p); still(true); for (let i = 0; i < 40; i++) for (const s of stems) s.step(1 / 60, i / 60); snap(p); }
    stems.length = 0; who = me; take(me); photos(); still(false); enter(); low.r = 1.5; face(); Clock.add(root, frame); mark(); app.classList.add('in');
  });
  return { set k(v) { K = v; }, get k() { return K; }, frame, ready, SILK, SASH, intro, stems, wrap, tell, close, auto, read, B, SC, spotCard, PEOPLE, SKIES, days, dye, near, openUp, toPeople, turnTo, newSky, snap, take, still, get pics() { return pics; }, get wrapped() { return wrapped; }, get reading() { return reading; }, get scene() { return scene; }, get who() { return who; }, KIND, step: (s) => { for (let i = 0; i < s * 60; i++) frame(1 / 60, performance.now() / 1000 + i / 60); } };
};
