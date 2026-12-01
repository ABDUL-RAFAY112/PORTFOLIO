/* V3 interactions: accessible project lightbox and WhatsApp project brief. */
(() => {
  'use strict';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('v3-ready');

  // Accessible in-page screenshot viewer; Escape and backdrop click both close it.
  const dialog = document.getElementById('imageLightbox');
  const dialogImage = document.getElementById('lightboxImage');
  const dialogCaption = document.getElementById('lightboxCaption');
  const closeButton = document.getElementById('lightboxClose');
  const screenshotLinks = document.querySelectorAll('[data-lightbox="project"]');
  const closeDialog = () => {
    if (dialog?.open) dialog.close();
    document.body.classList.remove('lightbox-open');
  };
  screenshotLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      const image = link.querySelector('img');
      if (!dialog || !dialogImage || !image) return;
      event.preventDefault();
      dialogImage.src = link.href;
      dialogImage.alt = image.alt || 'Project screenshot';
      if (dialogCaption) dialogCaption.textContent = image.alt || 'PROJECT SCREENSHOT';
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
        document.body.classList.add('lightbox-open');
      } else {
        window.open(link.href, '_blank', 'noopener,noreferrer');
      }
    });
  });
  closeButton?.addEventListener('click', closeDialog);
  dialog?.addEventListener('click', (event) => {
    if (event.target === dialog) closeDialog();
  });
  dialog?.addEventListener('close', () => document.body.classList.remove('lightbox-open'));

  // Create a useful pre-filled project inquiry from the visitor's own answers.
  const form = document.getElementById('projectInquiryForm');
  const status = document.getElementById('briefStatus');
  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const type = String(data.get('projectType') || '').trim();
    const message = String(data.get('message') || '').trim();
    if (!name || !type || !message) return;
    const composed = [
      'Assalam-o-Alaikum Abdul Rafay!',
      '',
      'I visited your portfolio and would like to discuss a project.',
      `Name: ${name}`,
      `Project type: ${type}`,
      `Brief: ${message}`
    ].join('\n');
    const url = `https://wa.me/923093404836?text=${encodeURIComponent(composed)}`;
    if (status) status.textContent = 'Opening WhatsApp with your project brief…';
    const opened = window.open(url, '_blank');
    if (opened) opened.opener = null;
    else window.location.href = url;
  });

  // Gentle reveal for newly added project capabilities and inquiry form.
  const revealItems = document.querySelectorAll('.project-capabilities, .quick-brief');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const observer = new IntersectionObserver((entries, activeObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('v3-visible');
          activeObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    revealItems.forEach((item) => { item.classList.add('v3-reveal'); observer.observe(item); });
  }
})();
