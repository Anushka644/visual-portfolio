/* An old page whose print has faded, and a glass to read it with. */
const E = [
  ['Emil Kowalski', 'emilkowal.ski', 'https://emilkowal.ski', "A designer who writes about easing. Consulted whenever a button feels wrong and nobody can say why. The remedy is nearly always to make it shorter, and it nearly always works."],
  ['Fluid Interfaces, Designing', 'the talk', 'https://developer.apple.com/videos/play/wwdc2018/803/', "A lecture given at Apple in 2018, which explains why an iPhone seems to listen to your thumb. The lesson is that anything moving should be easy to catch, and that you're allowed to change your mind halfway."],
  ['Formula 1', 'formula1.com', 'https://www.formula1.com', "A travelling exhibition of liveries, shown at three hundred kilometres an hour on a shaky camera. Anything you can still recognise under those conditions is good branding. There's also a race."],
  ['Freiberg, Rauno', 'the essay', 'https://rauno.me/craft/interaction-design', "Author of a long essay on the small things that happen under your thumb. Reading it makes a phone noticeably slower to use, because you keep stopping to check whether it's all true."],
  ['Nights', 'the song', 'https://en.wikipedia.org/wiki/Nights_(Frank_Ocean_song)', "A song by Frank Ocean that changes completely at three and a half minutes, which is the exact middle of its album. You don't need to know this to feel it, and that's the whole idea."],
  ['One Year', 'the app', 'https://apps.apple.com/app/id6740510762', "A journal in which every day you write becomes a plant. Studied for its manners. It has no badges and nothing to keep up with, only a year that slowly starts to look like something."],
  ['Pinterest', 'pinterest.com', 'https://www.pinterest.com', "A bottomless well. One goes down for a single reference and comes up three hours later with a kitchen. Still the quickest way to find a feeling before there's a word for it."],
  ['Powers of Ten', 'the film', 'https://en.wikipedia.org/wiki/Powers_of_Ten_(film_series)', "A nine minute film by Charles and Ray Eames, from 1977. It starts at a picnic in Chicago and pulls back until you've lost the galaxy. Nobody has made a better zoom since, and everybody's tried."],
  ['Sixty frames', '60fps.design', 'https://60fps.design', "A library of app animations, kept for people who rewind. One goes in to see how somebody else did a toggle, and comes out having watched forty of them, with firm opinions about most."],
  ['Slaughterhouse-Five', 'the book', 'https://en.wikipedia.org/wiki/Slaughterhouse-Five', "A novel told entirely out of order, in which the reader is somehow never lost. To be quoted at anyone who insists that a flow has to go in a straight line."],
  ['User Friendly', 'the book', 'https://www.goodreads.com/book/show/41940285-user-friendly', "A book by Cliff Kuang and Robert Fabricant. It opens beside a nuclear plant whose control room made no sense, and ends up explaining my job to my relatives better than I ever have."],
  ['Visualexplr', '@visualexplr', 'https://x.com/visualexplr', "An account on X that posts the moving thing and spares you the thread about it. Clips are replayed until the curve can be guessed, which is usually around the fortieth time."]];
const book = $('#book'), leaf = $('#leaf'), lens = $('#lens'), inn = $('.loupe-in', lens), hint = document.createElement('div');
leaf.innerHTML = `<div class="folio"><span>Emil</span><span>214</span><span>Visualexplr</span></div><div class="cols">${E.map(([n, , u, d]) => `<a href="${u}" target="_blank" rel="noopener"><b>${n}.</b> ${d}</a>`).join('')}</div>`;
hint.className = 'loupe-tag'; lens.append(hint);
/* two copies of the same page inside the glass: a clear one, and one that goes soft towards the rim */
const near = leaf.cloneNode(true), edge = leaf.cloneNode(true);
[near, edge].forEach((n, i) => { n.removeAttribute('id'); n.className = 'leaf copy'; n.inert = true; const w = document.createElement('div'); w.className = i ? 'loupe-soft' : 'loupe-clear'; w.append(n); inn.append(w); });
const x = new Spring(0, .42), y = new Spring(0, .42), links = $$('.cols a', leaf); let named = -1, wide = 0;
const at = i => { const a = links[i].getBoundingClientRect(), b = book.getBoundingClientRect(); return [a.left - b.left + a.width * .5, a.top - b.top + a.height * .5]; };
document.fonts.ready.then(() => { const [a, b] = at(finger ? 0 : 5); x.set(a); y.set(b); step(0); });
if (!finger) book.addEventListener('pointermove', e => { const r = book.getBoundingClientRect(); x.to = e.clientX - r.left; y.to = e.clientY - r.top; });
links.forEach((l, i) => l.addEventListener('focus', () => { [x.to, y.to] = at(i); if (calm) step(0); }));
function step(dt) {
  const r = book.getBoundingClientRect(), R = lens.offsetWidth / 2, w = leaf.offsetWidth, M = finger ? 1.2 : 1.36;
  if (finger) { x.to = r.width / 2; y.to = clamp(innerHeight * .44 - r.top, R + 10, r.height - R - 60); }
  const X = x.step(dt), Y = y.step(dt); lens.classList.toggle('up', !finger && Y + R + 60 > r.height); lens.style.transform = `translate(${(X - R).toFixed(2)}px,${(Y - R).toFixed(2)}px)`;
  if (w !== wide) { wide = w; near.style.width = edge.style.width = w + 'px'; }
  near.style.transform = edge.style.transform = `translate(${(R - X * M).toFixed(2)}px,${(R - Y * M).toFixed(2)}px) scale(${M})`;
  let best = -1, bd = 1e9; links.forEach((l, i) => { const a = l.getBoundingClientRect(), d = Math.hypot(clamp(X + r.left, a.left, a.right) - X - r.left, clamp(Y + r.top, a.top, a.bottom) - Y - r.top); if (d < bd) { bd = d; best = i; } });
  if (best !== named) { named = best; swap(hint, `${finger ? 'Tap' : 'Click'} to open ${E[best][1]}`); }
}
Clock.add(book, step);
