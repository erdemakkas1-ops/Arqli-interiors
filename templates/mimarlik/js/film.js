// Template: the scroll film. Four Gemini frames of one living room from one camera (img/film/; *-m are
// the 9:16 versions for tall screens) and 105 baked in-between frames (img/film/seq/, made by
// tools/film_frames.py), scrubbed over film seconds 0–12:
//   0–2.4     Plan      the architect's sketch
//   2.4–3.9   → Doku    colour wipes in from left to right behind a warm line: the finished surfaces
//   5.2–6.8   → Mobilya the furniture appears object by object, from the floor up
//   8.2–9.9   → Işık    the LEDs and ring light switch on first, then the room settles into evening
// The frames are drawn on one canvas (two neighbours cross-faded by the fraction), so there is never a visible
// jump between photographs. If the sequence cannot load, the old stack of four pictures below is used.
// html.live-film is set in the <head>; without it the section shows the evening frame and the chapters as text.
(() => {
  const film = document.getElementById('film');
  if (!document.documentElement.classList.contains('live-film')) return;
  const $ = (s, r = film) => r.querySelector(s), $$ = (s, r = film) => [...r.querySelectorAll(s)];
  const T_END = 12;
  // ---- baked sequence: film second -> frame position (0 … FRAMES-1); idx 0 plan, 1–52 plan→doku (generated video on desktop, computed morph on mobile), 53–82 furniture, 83–104 light
  const FRAMES = 105, canvas = $('#fr-canvas'), ctx = canvas && canvas.getContext('2d');
  const KEYS = [[0, 0], [2.4, 0], [3.9, 52], [5.2, 52], [6.8, 82], [8.2, 82], [9.9, 104], [12, 104]];
  const seqPos = t => { for (let i = 1; i < KEYS.length; i++) if (t <= KEYS[i][0]) { const [t0, f0] = KEYS[i - 1], [t1, f1] = KEYS[i]; return f0 + (f1 - f0) * (t1 > t0 ? (t - t0) / (t1 - t0) : 0); } return FRAMES - 1; };
  const sets = { d: [], m: [] };
  let seqOn = false, drawn = '';
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, v) => { const x = clamp((v - a) / (b - a)); return x * x * (3 - 2 * x); };

  const stage = $('.stage'), frames = $('.frames'), seam = $('.seam');
  const f2 = $('.fr-2 img'), f3 = $('.fr-3 img'), f4 = $('.fr-4 img');
  const pt = v => v && v.split(',').map(Number);
  [f2, f3, f4].forEach(img => img.decode?.().catch(() => {}));
  const intro = $('.intro'), introShade = $('.scrim-intro'), chaps = $$('.chap'), endEl = $('.end'), rail = $('.rail'), railBtns = $$('button', rail);
  const tags = $$('.tag').map(el => ({ el, d: pt(el.dataset.p), m: pt(el.dataset.m), from: +el.dataset.from, to: +el.dataset.to }));
  // the same query as the <source> elements, so tags follow the picture that is actually shown
  const portrait = matchMedia('(max-aspect-ratio:4/5)');
  const phone = matchMedia('(max-width:760px)');
  let W = 1, H = 1;

  // load a set's frames in order, the first one first; a frame that is not there yet is replaced by the nearest earlier one
  function loadSet(k) {
    if (sets[k].length) return;
    for (let i = 0; i < FRAMES; i++) {
      const im = new Image(); im.decoding = 'async';
      im.src = `img/film/seq/${k}-${String(i).padStart(2, '0')}.webp`;
      sets[k][i] = im;
    }
  }
  const have = (k, i) => { const im = sets[k][i]; return im && im.complete && im.naturalWidth ? im : null; };
  function frameAt(k, i) { for (let j = i; j >= 0; j--) { const im = have(k, j); if (im) return im; } return null; }
  function drawSeq(t) {
    if (!ctx) return;
    const k = portrait.matches ? 'm' : 'd', pos = seqPos(t), i = Math.floor(pos), fr = pos - i;
    const a = frameAt(k, i), b = fr > .001 && i + 1 < FRAMES ? frameAt(k, i + 1) : null;
    if (!a) return;
    if (canvas.width !== a.naturalWidth || canvas.height !== a.naturalHeight) { canvas.width = a.naturalWidth; canvas.height = a.naturalHeight; drawn = ''; }
    const key = `${k}${i}:${fr.toFixed(2)}:${b ? 1 : 0}`;
    if (key === drawn) return; drawn = key;
    ctx.globalAlpha = 1; ctx.drawImage(a, 0, 0);
    if (b && b !== a) { ctx.globalAlpha = fr; ctx.drawImage(b, 0, 0); ctx.globalAlpha = 1; }
    if (!seqOn) { seqOn = true; document.documentElement.classList.add('seq'); }
  }

  function apply(t) {
    drawSeq(t);
    if (!seqOn) {
      // fallback while the sequence is not there: the sketch turns into the finished surfaces from left to right, behind a warm line
      const w = smooth(2.4, 3.9, t), k3 = smooth(5.3, 6.6, t), k4 = smooth(8.4, 9.9, t);
      f2.style.clipPath = `inset(0 ${((1 - w) * 100).toFixed(2)}% 0 0)`;
      seam.style.left = (w * 100) + '%'; seam.style.opacity = w > 0 && w < 1 ? 1 : 0;
      f3.style.opacity = k3; f4.style.opacity = k4;
    }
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
    // object-fit: cover; object-position 52% 50% on the wide frames, centred on the tall ones (keep in step with the CSS)
    const IA = portrait.matches ? 572 / 1024 : 1024 / 572, POS = portrait.matches ? [.5, .5] : [.52, .5];
    const rw = W / H > IA ? W : H * IA, rh = rw / IA, ox = (W - rw) * POS[0], oy = (H - rh) * POS[1];
    for (const g of tags) {
      const p = portrait.matches ? g.m : g.d;
      const on = !!p && t >= g.from && t < g.to && !(phone.matches && g.el.dataset.mob === '0');
      g.el.classList.toggle('on', on);
      if (!on) continue;
      const x = W * .5 + (ox + p[0] * rw - W * .5) * s, y = H * .55 + (oy + p[1] * rh - H * .55) * s;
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
  // the sequence for the current screen shape first, the other one when the screen turns
  loadSet(portrait.matches ? 'm' : 'd');
  portrait.addEventListener?.('change', () => { loadSet(portrait.matches ? 'm' : 'd'); drawn = ''; read(); });
  // frames arrive while the visitor already scrolls: redraw when the page has loaded them
  addEventListener('load', () => { drawn = ''; if (!raf) raf = requestAnimationFrame(tick); });
  const warm = setInterval(() => { drawn = ''; if (!raf) raf = requestAnimationFrame(tick); }, 400);
  setTimeout(() => clearInterval(warm), 12000);
  addEventListener('scroll', read, { passive: true });
  addEventListener('resize', () => { size(); read(); });
  railBtns.forEach(b => b.addEventListener('click', () => {
    scrollTo({ top: film.offsetTop + (+b.dataset.go / T_END) * (film.offsetHeight - innerHeight), behavior: 'smooth' });
  }));
  size(); read(); cur = target; apply(cur);
  // for screenshots and checks: __film.seek(t) jumps to a film second
  window.__film = { seek: t => scrollTo(0, film.offsetTop + t / T_END * (film.offsetHeight - innerHeight)) };
})();
