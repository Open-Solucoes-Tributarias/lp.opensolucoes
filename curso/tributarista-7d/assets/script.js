(() => {
  const header = document.querySelector('#siteHeader');
  const menu = header.querySelector('.menu-toggle');
  const nav = header.querySelector('#nav-principal');
  const mobile = window.matchMedia('(max-width: 940px)');
  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
  const sections = [...document.querySelectorAll('main > section, .site-footer')];
  let headerFrame = 0;

  // Resolve fragments from the current page, not the asset base URL.
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.href = new URL(link.getAttribute('href'), window.location.href).href;
    link.setAttribute('data-page-link', '');
  });

  function setMenu(open, returnFocus = false) {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Fechar navegação' : 'Abrir navegação');
    nav.classList.toggle('is-open', open);
    if (returnFocus) menu.focus();
    nav.inert = mobile.matches && !open;
  }

  const menuIsOpen = () => menu.getAttribute('aria-expanded') === 'true';
  menu.addEventListener('click', () => setMenu(!menuIsOpen()));
  header.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-page-link]');
    if (!link || !menuIsOpen() || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(link.hash.slice(1));
    if (target) target.focus({ preventScroll: true });
    setMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuIsOpen()) setMenu(false, true);
  });
  document.addEventListener('pointerdown', (event) => {
    if (menuIsOpen() && !header.contains(event.target)) setMenu(false, nav.contains(document.activeElement));
  });
  mobile.addEventListener('change', () => {
    const navHadFocus = nav.contains(document.activeElement);
    const menuHadFocus = document.activeElement === menu;
    setMenu(false, mobile.matches && navHadFocus);
    if (!mobile.matches && menuHadFocus) nav.querySelector('a').focus();
  });
  setMenu(false);
  header.classList.add('is-enhanced');

  function updateHeader() {
    headerFrame = 0;
    const midline = header.offsetTop + header.offsetHeight / 2;
    const surface = sections.find((section) => section.getBoundingClientRect().bottom > midline);
    header.classList.toggle('dark-mode', surface?.dataset.surface === 'dark');
  }

  function scheduleHeader() {
    if (!headerFrame) headerFrame = window.requestAnimationFrame(updateHeader);
  }

  window.addEventListener('scroll', scheduleHeader, { passive: true });
  window.addEventListener('resize', scheduleHeader);
  window.addEventListener('pageshow', scheduleHeader);
  if ('ResizeObserver' in window) {
    const layout = new ResizeObserver(scheduleHeader);
    sections.forEach((section) => layout.observe(section));
  }
  updateHeader();

  const deadline = Date.parse('2027-01-16T03:00:00Z');
  const promoNodes = document.querySelectorAll('[data-promo-only]');
  const prices = [...document.querySelectorAll('[data-price], [data-payment], [data-price-answer]')].map((node) => ({
    node,
    regular: node.textContent,
    promotion: node.dataset.promo ?? (node.hasAttribute('data-price') ? 'R$ 3.948' : 'ou 12x de R$ 329 sem juros')
  }));
  const clocks = [...document.querySelectorAll('.countdown')].map((clock) => ['days', 'hours', 'minutes', 'seconds'].map((unit) => clock.querySelector(`[data-${unit}]`)));
  let promoActive;
  let timer;

  function updateOffer() {
    window.clearTimeout(timer);
    const remaining = deadline - Date.now();
    const active = remaining > 0;
    if (active !== promoActive) {
      prices.forEach(({ node, regular, promotion }) => { node.textContent = active ? promotion : regular; });
      promoNodes.forEach((node) => { node.hidden = !active; });
      promoActive = active;
    }
    if (!active) return;

    const seconds = Math.ceil(remaining / 1000);
    const values = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60]
      .map((value) => String(value).padStart(2, '0'));
    clocks.forEach((clock) => clock.forEach((node, index) => {
      if (node.textContent !== values[index]) node.textContent = values[index];
    }));
    timer = window.setTimeout(updateOffer, remaining % 1000 || 1000);
  }

  document.querySelector('[data-year]').textContent = String(new Date().getFullYear());
  updateOffer();
  window.addEventListener('focus', updateOffer);
  window.addEventListener('pageshow', updateOffer);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) updateOffer();
  });

  if (motion.matches) {
    const hero = document.querySelector('.hero');
    const { hash } = window.location;
    const title = hero.querySelector('h1').getBoundingClientRect();
    if (!hash && title.bottom > 0 && title.top < window.innerHeight) hero.classList.add('hero-arrived');
    if (!hash && !header.contains(document.activeElement)) {
      header.classList.add('header-arrived');
      header.addEventListener('focusin', () => header.classList.remove('header-arrived'), { once: true });
    }

    const revealNodes = [...document.querySelectorAll('[data-reveal]')];
    const pending = new Set();
    const bottomInset = () => Math.round(window.innerHeight * .25);
    let observedInset;
    let reveal;

    function finishReveal(node, animate) {
      if (!pending.delete(node)) return;
      node.classList.remove('will-enter');
      if (animate) node.classList.add('has-entered');
      reveal?.unobserve(node);
    }

    function skipHashTarget() {
      const section = document.getElementById(window.location.hash.slice(1))?.closest('main > section');
      if (section) pending.forEach((node) => {
        if (section.contains(node)) finishReveal(node, false);
      });
    }

    function observeReveals() {
      const inset = bottomInset();
      if (!pending.size || inset === observedInset) return;
      observedInset = inset;
      reveal?.disconnect();
      reveal = new IntersectionObserver((entries, observer) => {
        if (observer !== reveal) return;
        skipHashTarget();
        entries.forEach(({ isIntersecting, target }) => {
          if (isIntersecting) finishReveal(target, true);
        });
      }, { rootMargin: `0px 0px -${inset}px 0px`, threshold: 0 });
      pending.forEach((node) => reveal.observe(node));
    }

    if ('IntersectionObserver' in window) {
      const destination = document.getElementById(hash.slice(1));
      // The browser may not have scrolled to the initial fragment yet.
      const initialBoundary = destination
        ? window.innerHeight + Math.max(0, destination.getBoundingClientRect().top)
        : window.innerHeight - bottomInset();
      revealNodes.forEach((node) => {
        if (node.getBoundingClientRect().top < initialBoundary) return;
        pending.add(node);
        node.classList.add('will-enter');
      });
      skipHashTarget();
      observeReveals();
      window.addEventListener('resize', observeReveals);
      window.addEventListener('hashchange', skipHashTarget);
    }
    motion.addEventListener('change', () => {
      if (motion.matches) return;
      header.classList.remove('header-arrived');
      hero.classList.remove('hero-arrived');
      reveal?.disconnect();
      pending.clear();
      revealNodes.forEach((node) => node.classList.remove('will-enter', 'has-entered'));
    });
  }
})();
