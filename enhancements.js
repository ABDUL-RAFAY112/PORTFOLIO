/* V2.2 interactive polish — does not change the original character/audio logic. */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const progress = document.querySelector('#scrollProgress > span');
  const topButton = document.getElementById('backToTop');
  let scrollTick = false;
  const updateScrollUI = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const amount = max > 0 ? (window.scrollY / max) * 100 : 0;
    if (progress) progress.style.width = `${amount}%`;
    if (topButton) topButton.classList.toggle('visible', window.scrollY > 650);
    scrollTick = false;
  };
  window.addEventListener('scroll', () => {
    if (!scrollTick) { requestAnimationFrame(updateScrollUI); scrollTick = true; }
  }, { passive: true });
  updateScrollUI();
  topButton?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

  // Desktop-only cursor: a small terracotta point with a soft orbit ring.
  if (finePointer && !reduceMotion) {
    const dot = document.getElementById('cursorDot');
    const glow = document.getElementById('cursorGlow');
    let x = -100, y = -100, gx = -100, gy = -100;
    let frame = 0;
    document.body.classList.add('has-custom-cursor');
    const move = (event) => {
      x = event.clientX; y = event.clientY;
      if (dot) { dot.style.left = `${x}px`; dot.style.top = `${y}px`; dot.style.opacity = '1'; }
      if (!frame) frame = requestAnimationFrame(function follow() {
        gx += (x - gx) * .2; gy += (y - gy) * .2;
        if (glow) { glow.style.left = `${gx}px`; glow.style.top = `${gy}px`; glow.style.opacity = '1'; }
        if (Math.abs(x-gx) > .2 || Math.abs(y-gy) > .2) frame = requestAnimationFrame(follow); else frame = 0;
      });
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.querySelectorAll('a,button,.service-card,.journey-step,.project-shot').forEach(el => {
      el.addEventListener('pointerenter', () => { dot?.classList.add('cursor-active'); glow?.classList.add('cursor-active'); });
      el.addEventListener('pointerleave', () => { dot?.classList.remove('cursor-active'); glow?.classList.remove('cursor-active'); });
    });
    window.addEventListener('pointerleave', () => { if (dot) dot.style.opacity = '0'; if (glow) glow.style.opacity = '0'; });
  }

  // Soft entrance reveals (keep content visible when scripts/observers are unavailable).
  const revealTargets = document.querySelectorAll('.section-heading,.featured-project,.project-gallery,.about-grid,.about-facts,.skills-layout,.services-heading,.service-card,.journey-intro,.journey-step,.journey-foot,.contact-content');
  revealTargets.forEach((el, i) => { el.classList.add('js-reveal'); if (el.classList.contains('services-grid') || el.classList.contains('journey-steps')) el.classList.add('js-reveal-stagger'); el.style.setProperty('--reveal-delay', `${(i % 4) * 75}ms`); });
  if ('IntersectionObserver' in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -35px 0px' });
    revealTargets.forEach(el => revealObserver.observe(el));
  } else revealTargets.forEach(el => el.classList.add('is-visible'));

  // Animate skill lines only when the toolkit enters the viewport.
  const meters = document.querySelectorAll('.skill-meter');
  const animateMeters = () => meters.forEach(item => {
    const amount = Math.max(0, Math.min(100, Number(item.dataset.level) || 0));
    const line = item.querySelector('.skill-track span');
    if (line) line.style.width = `${amount}%`;
  });
  const meterPanel = document.getElementById('skillMeters');
  if (meterPanel && 'IntersectionObserver' in window && !reduceMotion) {
    const meterObserver = new IntersectionObserver((entries, observer) => {
      if (entries.some(entry => entry.isIntersecting)) { animateMeters(); observer.disconnect(); }
    }, { threshold: .25 });
    meterObserver.observe(meterPanel);
  } else animateMeters();

  // Keep nav highlight in sync with the section currently in view.
  const navLinks = [...document.querySelectorAll('.main-nav a[href^="#"]')];
  const sections = navLinks.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
      });
    }, { rootMargin: '-28% 0px -62% 0px', threshold: 0 });
    sections.forEach(section => sectionObserver.observe(section));
  }

  // Gentle pointer tilt on the featured project only; disabled for mobile/touch.
  if (finePointer && !reduceMotion) {
    document.querySelectorAll('.featured-project').forEach(card => {
      card.addEventListener('pointermove', event => {
        const box = card.getBoundingClientRect();
        const rx = ((event.clientY - box.top) / box.height - .5) * -1.4;
        const ry = ((event.clientX - box.left) / box.width - .5) * 1.4;
        card.style.transform = `translateY(-3px) perspective(1100px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }
})();
