// Arqli: the scroll film. Four Gemini frames of one living room from one camera (img/film/),
// scrubbed over film seconds 0–12:
//   0–2.4   Plan     the architect's sketch
//   2.4–3.9 → Doku   colour wipes in from left to right behind a warm line: the finished surfaces
//   5.3–6.6 → Mobilya the furniture fades in
//   8.4–9.9 → Işık   the evening frame fades in, LEDs and the ring light on
// html.live-film is set in the <head>; without it the section shows the evening frame and the chapters as text.
(() => {
  const film = document.getElementById('film');
  if (!document.documentElement.classList.contains('live-film')) return;
  const $ = (s, r = film) => r.querySelector(s), $$ = (s, r = film) => [...r.querySelectorAll(s)];
  const T_END = 12;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, v) => { const x = clamp((v - a) / (b - a)); return x * x * (3 - 2 * x); };

  const stage = $('.stage'), frames = $('.frames'), seam = $('.seam');
  const f2 = $('.fr-2'), f3 = $('.fr-3'), f4 = $('.fr-4');
  [f2, f3, f4].forEach(img => img.decode?.().catch(() => {}));
  const intro = $('.intro'), introShade = $('.scrim-intro'), chaps = $$('.chap'), endEl = $('.end'), rail = $('.rail'), railBtns = $$('button', rail);
  const tags = $$('.tag').map(el => ({ el, p: el.dataset.p.split(',').map(Number), from: +el.dataset.from, to: +el.dataset.to }));
  const IA = 1024 / 572;       // the frames' aspect
  const POS = [.52, .5];       // object-position of the frames (keep in step with the CSS)
  const phone = matchMedia('(max-width:760px)');
  let W = 1, H = 1;

  function apply(t) {
    const w = smooth(2.4, 3.9, t), k3 = smooth(5.3, 6.6, t), k4 = smooth(8.4, 9.9, t);
    // the sketch turns into the finished surfaces from left to right, behind a warm line
    f2.style.clipPath = `inset(0 ${((1 - w) * 100).toFixed(2)}% 0 0)`;
    seam.style.left = (w * 100) + '%'; seam.style.opacity = w > 0 && w < 1 ? 1 : 0;
    f3.style.opacity = k3; f4.style.opacity = k4;
    // a slow push-in over the whole film
    const s = 1.07 - .07 * t / T_END;
    frames.style.transform = `scale(${s.toFixed(4)})`;
    intro.classList.toggle('off', t > .35); introShade.classList.toggle('off', t > .35);
    chaps.forEach(c => c.classList.toggle('on', t >= +c.dataset.from && t < +c.dataset.to));
    endEl.classList.toggle('on', t > 11.05);
    rail.classList.toggle('off', t > 11.05);
    const ci = t < 3.1 ? 0 : t < 5.95 ? 1 : t < 9.1 ? 2 : 3;
    railBtns.forEach((b, i) => { b.classList.toggle('on', i === ci); b.setAttribute('aria-current', i === ci ? 'step' : 'false'); });
    // tags sit on points of the picture: map them through object-fit: cover, the object-position and the push-in
    const rw = W / H > IA ? W : H * IA, rh = rw / IA, ox = (W - rw) * POS[0], oy = (H - rh) * POS[1];
    for (const g of tags) {
      const on = t >= g.from && t < g.to && !(phone.matches && g.el.dataset.mob === '0');
      g.el.classList.toggle('on', on);
      if (!on) continue;
      const x = W * .5 + (ox + g.p[0] * rw - W * .5) * s, y = H * .55 + (oy + g.p[1] * rh - H * .55) * s;
      const flip = x > W * .66;
      g.el.classList.toggle('flip', flip);
      const left = clamp(x + (flip ? -g.el.offsetWidth + 5 : -5), 8, W - g.el.offsetWidth - 8);
      g.el.style.transform = `translate3d(${left.toFixed(1)}px,${(y - g.el.offsetHeight / 2).toFixed(1)}px,0)`;
    }
  }

  // ease towards the scroll target so wheel steps glide; stop when settled
  let target = 0, cur = 0, raf = 0, last = 0;
  function tick(now) {
    const dt = Math.min(.1, (now - (last || now - 16)) / 1000); last = now;
    cur += (target - cur) * Math.min(1, dt * 10);
    if (Math.abs(target - cur) < .002) cur = target;
    apply(cur);
    raf = cur === target ? 0 : requestAnimationFrame(tick);
    if (!raf) last = 0;
  }
  function read() {
    const r = film.getBoundingClientRect();
    target = clamp(-r.top / Math.max(1, r.height - innerHeight)) * T_END;
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function size() { W = stage.clientWidth; H = stage.clientHeight; apply(cur); }
  addEventListener('scroll', read, { passive: true });
  addEventListener('resize', () => { size(); read(); });
  railBtns.forEach(b => b.addEventListener('click', () => {
    scrollTo({ top: film.offsetTop + (+b.dataset.go / T_END) * (film.offsetHeight - innerHeight), behavior: 'smooth' });
  }));
  size(); read(); cur = target; apply(cur);
  // for screenshots and checks: __film.seek(t) jumps to a film second
  window.__film = { seek: t => scrollTo(0, film.offsetTop + t / T_END * (film.offsetHeight - innerHeight)) };
})();
