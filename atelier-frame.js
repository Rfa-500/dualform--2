/* Only presentation is added here. The site still owns its menu, focus and routing. */
(() => {
  'use strict';
  function setup() {
    const header = document.getElementById('df-header');
    if (!header || header.dataset.atelier) return;
    header.dataset.atelier = 'true';
    const setHeader = () => header.classList.toggle('af-scrolled', window.scrollY > 24);
    setHeader();
    window.addEventListener('scroll', setHeader, { passive:true });
    window.addEventListener('pageshow', setHeader);

    const cta = document.getElementById('df-cta-main');
    if (cta) {
      const full = document.createElement('span');
      full.className = 'af-long';
      full.textContent = cta.textContent.trim();
      const short = document.createElement('span');
      short.className = 'af-short';
      short.textContent = 'Cotizar';
      cta.replaceChildren(full, short);
      cta.addEventListener('pointerenter', event => {
        if (event.pointerType === 'touch') return;
        const b = cta.getBoundingClientRect();
        cta.style.setProperty('--af-x', Math.min(100,Math.max(0,100*(event.clientX - b.left)/b.width)) + '%');
      }, {passive:true});
    }

    const footer = document.getElementById('df-footer');
    if (!footer) return;
    const logo = footer.querySelector('.df-ft-logo');
    if (logo) logo.setAttribute('aria-label','Dualform, inicio');
    const pages = footer.querySelector('.df-ft-col:nth-child(3) ul');
    if (pages && !pages.querySelector('a[href$="software/"]')) {
      const software = header.querySelector('a[href$="software/"]');
      if (software) {
        const entry = document.createElement('li');
        const link = software.cloneNode(false);
        link.textContent = 'Software';
        entry.append(link);
        pages.append(entry);
      }
    }
    // Internal pages get this control from dualform-motion.js.
    const bottom = footer.querySelector('.df-ft-bottom');
    if (bottom && !bottom.querySelector('.df-up') && !document.querySelector('script[src*="dualform-motion.js"]')) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'df-up';
      button.textContent = 'Volver arriba';
      button.addEventListener('click', () => {
        const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
        document.getElementById('df-logo-link')?.focus({preventScroll:true});
        window.scrollTo({top:0, behavior:reduce ? 'instant' : 'smooth'});
      });
      bottom.append(button);
    }
  }
  // The existing header script and the footer builder finish at DOMContentLoaded.
  if (document.readyState === 'complete') setup();
  else document.addEventListener('DOMContentLoaded', () => queueMicrotask(setup), {once:true});
})();
