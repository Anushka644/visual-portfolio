/* Real glass bends what's behind it, most of all near its edge. Chrome can do that to the live page; everywhere else the same
   button is plain clear glass with a bright rim. */
const Lens = (() => {
  const can = /Chrom(e|ium)\//.test(navigator.userAgent) && !matchMedia('(prefers-reduced-transparency: reduce)').matches; let box = null; const made = new Set();
  return (id, w, h, r, { edge = 13, bend = 20, soft = .5 } = {}) => {
    if (!can) return false; if (made.has(id)) return true; made.add(id);
    const c = document.createElement('canvas'), S = 2; c.width = w * S; c.height = h * S; const g = c.getContext('2d'), im = g.createImageData(c.width, c.height);
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
      const px = (x + .5) / S - w / 2, py = (y + .5) / S - h / 2, qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r), ax = Math.max(qx, 0), ay = Math.max(qy, 0), out = Math.hypot(ax, ay), deep = out > 0 ? r - out : r - Math.max(qx, qy);
      let nx = 0, ny = 0; if (out > .001) { nx = ax / out * Math.sign(px); ny = ay / out * Math.sign(py); } else if (qx > qy) nx = Math.sign(px); else ny = Math.sign(py);
      const t = Math.min(1, Math.max(0, 1 - Math.max(deep, 0) / edge)), k = 1 - Math.sqrt(Math.max(0, 1 - t * t)), i = (y * c.width + x) * 4; im.data[i] = 128 - nx * k * 127; im.data[i + 1] = 128 - ny * k * 127; im.data[i + 2] = 128; im.data[i + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    if (!box) { box = document.createElement('div'); box.setAttribute('aria-hidden', 'true'); box.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; document.body.append(box); }
    box.insertAdjacentHTML('beforeend', `<svg width="0" height="0"><filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/><feGaussianBlur in="SourceGraphic" stdDeviation="${soft}" result="b"/><feDisplacementMap in="b" in2="m" scale="${bend}" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`); return true;
  };
})();
