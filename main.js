(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // Year
  $('#year').textContent = new Date().getFullYear();

  // Sticky header border
  const top = $('.top');
  const onScroll = () => top.classList.toggle('scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Mobile menu
  const burger = $('#burger'), nav = $('#nav');
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
  $$('a', nav).forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false');
  }));

  // Active nav link
  const links = $$('a', nav);
  const sections = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => spy.observe(s));

  // Language toggle (IT default, EN via data-en)
  const i18n = $$('[data-en]');
  i18n.forEach(el => { el.dataset.it = el.innerHTML; });
  const setLang = lang => {
    i18n.forEach(el => { el.innerHTML = lang === 'en' ? el.dataset.en : el.dataset.it; });
    document.documentElement.lang = lang;
    const btn = $('#lang');
    btn.textContent = lang === 'en' ? 'IT' : 'EN';
    btn.setAttribute('aria-label', lang === 'en' ? 'Passa all’italiano' : 'Switch to English');
    try { localStorage.setItem('sl-lang', lang); } catch (_) {}
  };
  $('#lang').addEventListener('click', () => setLang(document.documentElement.lang === 'en' ? 'it' : 'en'));
  try { if (localStorage.getItem('sl-lang') === 'en') setLang('en'); } catch (_) {}

  // Work filters
  const chips = $$('.chip'), cards = $$('#grid .card');
  chips.forEach(chip => chip.addEventListener('click', () => {
    chips.forEach(c => c.classList.toggle('is-on', c === chip));
    const f = chip.dataset.filter;
    cards.forEach(card => card.classList.toggle('is-hidden', f !== 'all' && card.dataset.cat !== f));
  }));

  // Lightbox
  const lb = $('#lightbox'), lbImg = $('#lb-img'), lbCap = $('#lb-cap');
  let group = [], idx = 0;
  const show = i => {
    idx = (i + group.length) % group.length;
    const img = group[idx];
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    const cap = img.closest('figure')?.querySelector('figcaption');
    lbCap.textContent = cap ? [...cap.children].map(c => c.textContent).join(' — ') || cap.textContent : img.alt;
  };
  const open = (img, scope) => {
    group = $$('img', scope).filter(i => !i.closest('.is-hidden'));
    show(group.indexOf(img));
    lb.showModal();
  };
  $$('#grid, .editions, .campiello-more').forEach(scope => {
    scope.addEventListener('click', e => {
      const img = e.target.closest('figure, img')?.querySelector?.('img') || (e.target.tagName === 'IMG' && e.target);
      if (img) open(img, scope);
    });
  });
  $('#lb-close').addEventListener('click', () => lb.close());
  $('#lb-prev').addEventListener('click', () => show(idx - 1));
  $('#lb-next').addEventListener('click', () => show(idx + 1));
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
  document.addEventListener('keydown', e => {
    if (!lb.open) return;
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });

  // Reveal on scroll
  const rev = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rev.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  $$('.section h2, .prose, .services article, .site-card, .logos, .web-list, .client-list, .contact-grid').forEach(el => {
    el.classList.add('reveal'); rev.observe(el);
  });
})();
