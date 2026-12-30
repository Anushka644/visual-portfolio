/* Puts the live phones, widgets and islands where the pages ask for them. */
import { mount, mountBit } from './phone.js'; import { perf } from './kit.js';
const PH = $$('.phone[data-at]'); PH.forEach(n => mount(n)); $$('[data-bit]').forEach(mountBit);
/* Posy was built first and draws itself, so it only needs to know how big it is on the page */
$$('.posyphone').forEach(n => soon(n, () => { const at = n.dataset.start, A = Posy(n, { k: n.getBoundingClientRect().width / 402, gift: at === 'gift' }); if (!A) return; A.ready.then(() => { if (at === 'wrap') A.wrap(true); if (at === 'hill') A.toPeople(); }); dress(n); n.posy = A; new ResizeObserver(() => { const w = n.getBoundingClientRect().width; if (w) A.k = w / 402; }).observe(document.documentElement); n.dispatchEvent(new CustomEvent('posyready')); }, '60%'));
/* Perf's card is a real stamp, so its teeth are cut to fit whatever size it is */
$$('.stampy').forEach(n => { const f = () => { const w = n.clientWidth, h = n.clientHeight; if (w) n.style.clipPath = `path('${perf(w, h, { p: clamp(w / 22.5, 19, 34) })}')`; }; f(); new ResizeObserver(f).observe(n); });
/* The glass bar: one clear pane slides under whichever name you're on */
$$('.five').forEach(g => { const i = $('i', g); if (finger) return; $$('a', g).forEach(a => { const on = () => { i.style.width = a.offsetWidth + 'px'; i.style.transform = `translateX(${a.offsetLeft - 6}px)`; i.style.opacity = 1; }; a.addEventListener('pointerenter', on); a.addEventListener('focus', on); }); g.addEventListener('pointerleave', () => i.style.opacity = 0); g.addEventListener('focusout', () => i.style.opacity = 0); });
