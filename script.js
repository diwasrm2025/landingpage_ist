document.documentElement.classList.add('js');
document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, el = document) => [...el.querySelectorAll(s)];

  const header = document.querySelector('header'), bar = document.getElementById('progress');
  const shot = document.querySelector('.hero .shot'), line = document.querySelector('.timeline .line');
  let queued = false;
  const paint = () => {
    queued = false;
    const max = root.scrollHeight - innerHeight;
    header.classList.toggle('solid', scrollY > 40);
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    if (shot && !still && scrollY < innerHeight) shot.style.translate = `0 ${scrollY * 0.25}px`;
    if (line) {
      const r = line.parentElement.getBoundingClientRect();
      line.style.setProperty('--p', Math.max(0, Math.min(1, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.2))));
    }
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(paint); } }, { passive: true });
  paint();

  const burger = document.querySelector('.burger'), menu = document.getElementById('menu');
  const setMenu = open => {
    menu.classList.toggle('open', open); header.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  document.addEventListener('click', e => { if (!e.target.closest('header')) setMenu(false); });

  const tabs = $('[data-tab]');
  const select = slug => tabs.forEach(t => {
    const on = t.dataset.tab === slug;
    t.setAttribute('aria-selected', on);
    document.getElementById(t.dataset.tab).hidden = !on;
  });
  tabs.forEach(t => t.addEventListener('click', () => select(t.dataset.tab)));

  const countUp = el => {
    const end = +el.dataset.count, t0 = performance.now();
    const tick = now => {
      const p = Math.min((now - t0) / 1600, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 4)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const start = () => {
    root.classList.add('loaded');
    if (!('IntersectionObserver' in window)) { root.classList.remove('js'); return; }
    const io = new IntersectionObserver(entries => entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      target.classList.add('in');
      $('[data-count]', target).forEach(n => { if (!still) countUp(n); });
      io.unobserve(target);
    }), { threshold: 0.15 });
    $('[data-reveal]').forEach(el => io.observe(el));
    const spy = new IntersectionObserver(es => es.forEach(e => {
      const l = document.querySelector(`[data-spy="${e.target.id}"]`);
      if (l) l.classList.toggle('active', e.isIntersecting);
    }), { rootMargin: '-45% 0px -50% 0px' });
    $('section[id]').forEach(s => spy.observe(s));
  };
  setTimeout(start, still ? 0 : 600);

  if (fine && !still) {
    // 3D tilt and light spot follow the pointer
    $('.tilt, .spot').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty('--mx', x * 100 + '%'); el.style.setProperty('--my', y * 100 + '%');
        if (el.classList.contains('tilt')) el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 8}deg) rotateY(${(x - 0.5) * 8}deg) translateY(-6px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
    $('.magnet').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.18}px ${(e.clientY - r.top - r.height / 2) * 0.3}px`;
      });
      el.addEventListener('pointerleave', () => { el.style.translate = ''; });
    });
  }
});
