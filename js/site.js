// Akçe Mimarlık: header and menu, reveals, the process line, the contact form.
(() => {
  const IG = 'akcemimarlik';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  // header + menu
  const top = $('#top'), btn = $('.menu-btn'), nav = $('#nav');
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', open); nav.classList.toggle('open', open); onScroll();
  });
  nav.addEventListener('click', e => { if (e.target.closest('a')) { btn.setAttribute('aria-expanded', 'false'); nav.classList.remove('open'); } });
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { btn.click(); btn.focus(); } });

  // process line
  const steps = $('#steps'), stepItems = $$('li', steps);
  function moveSteps() {
    const r = steps.getBoundingClientRect();
    const vertical = getComputedStyle(steps).gridTemplateColumns.split(' ').length === 1;
    const p = vertical ? clamp((innerHeight * .7 - r.top) / r.height) : clamp((innerHeight * .85 - r.top) / (innerHeight * .5));
    steps.style.setProperty('--p', p.toFixed(3));
    stepItems.forEach((li, i) => li.classList.toggle('lit', p >= (vertical ? (li.offsetTop + 8) / r.height : i / (stepItems.length - 1) - .001)));
  }

  function onScroll() {
    top.classList.toggle('solid', scrollY > 24 || nav.classList.contains('open'));
    moveSteps();
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  // reveals
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach(el => io.observe(el));

  // toast + "copy, then open Instagram" (Instagram DMs cannot be prefilled)
  const toast = $('#toast'); let tt = 0;
  function say(msg) { toast.textContent = msg; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 4200); }
  async function copyAndOpen(text) {
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch {
      const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); try { ok = document.execCommand('copy'); } catch { ok = false; } ta.remove();
    }
    window.open(`https://ig.me/m/${IG}`, '_blank', 'noopener');
    say(ok ? 'Mesaj kopyalandı. Instagram sohbetine yapıştırıp gönderin.' : 'Instagram açıldı. Mesajınızı yazıp gönderin.');
  }

  // contact form
  const form = $('#ct-form'), err = $('#ct-err');
  $('#ct-send').addEventListener('click', () => {
    const f = new FormData(form), name = $('#ct-name');
    name.removeAttribute('aria-invalid');
    if (!f.get('name').trim()) { name.setAttribute('aria-invalid', 'true'); err.textContent = 'Adınızı yazın, size nasıl hitap edeceğimizi bilelim.'; name.focus(); return; }
    err.textContent = '';
    const kinds = f.getAll('kind');
    const msg = ['Merhaba Akçe Mimarlık, web sitenizden yazıyorum.',
      `Ad: ${f.get('name').trim()}`,
      f.get('city').trim() && `Yer: ${f.get('city').trim()}`,
      kinds.length && `Mekân: ${kinds.join(', ')}`,
      `Hizmet: ${f.get('svc')}`,
      f.get('note').trim() && `Not: ${f.get('note').trim()}`].filter(Boolean).join('\n');
    copyAndOpen(msg);
  });
  form.addEventListener('submit', e => e.preventDefault());
})();
