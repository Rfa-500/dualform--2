/* dualform-page-common.js v12 — premium footer + chip helper */
(function() {

  function getSiteRoot() {
    if (window.location.protocol !== 'file:') return '/';

    var script = document.currentScript || document.querySelector('script[src*="dualform-page-common.js"]');
    var src = script ? script.getAttribute('src') || '' : '';
    var cleanSrc = src.split('?')[0];
    if (cleanSrc && cleanSrc.indexOf('/') !== -1) return cleanSrc.slice(0, cleanSrc.lastIndexOf('/') + 1);
    return './';
  }
  /* ── Premium Footer (matches home #df-footer) ─────────────── */
  function buildFooter() {
    var f = document.getElementById('df-footer');
    if (!f) return;
    var yr = new Date().getFullYear();
    var pfx = getSiteRoot();

    f.outerHTML =
      '<footer id="df-footer">' +
        '<div class="df-ft-inner">' +
          '<div class="df-ft-top">' +
            // Brand column
            '<div class="df-ft-brand">' +
              '<a class="df-ft-logo" href="' + pfx + '" title="Dualform">' +
                '<img src="' + pfx + 'Resources-Img-Vid/home/dualform-logo-background-removed.webp" alt="Dualform" class="df-ft-logo-img">' +
              '</a>' +
              '<div class="df-ft-brand-bar"></div>' +
              '<p class="df-ft-tagline">Manufactura avanzada en impresi\u00f3n 3D e inyecci\u00f3n pl\u00e1stica para industria y dise\u00f1o.</p>' +
              '<div class="df-ft-badges">' +
                '<span>Impresi\u00f3n 3D</span>' +
                '<span>Inyecci\u00f3n</span>' +
                '<span>Dise\u00f1o CAD</span>' +
              '</div>' +
            '</div>' +
            // Services column
            '<div class="df-ft-col"><h4>Servicios</h4><ul>' +
              '<li><a href="' + pfx + 'impresion-3d/">Impresi\u00f3n 3D</a></li>' +
              '<li><a href="' + pfx + 'inyeccion-de-plastico/">Inyecci\u00f3n de pl\u00e1stico</a></li>' +
              '<li><a href="' + pfx + 'servicios/#diseno-cad">Dise\u00f1o 3D</a></li>' +
              '<li><a href="' + pfx + 'servicios/#prototipado-rapido">Prototipado r\u00e1pido</a></li>' +
            '</ul></div>' +
            // Pages column
            '<div class="df-ft-col"><h4>P\u00e1ginas</h4><ul>' +
              '<li><a href="' + pfx + 'aplicaciones/">Aplicaciones</a></li>' +
              '<li><a href="' + pfx + 'industria/">Industria</a></li>' +
              '<li><a href="' + pfx + 'materiales/">Materiales</a></li>' +
            '</ul></div>' +
            // Contact column
            '<div class="df-ft-col"><h4>Contacto</h4><ul>' +
              '<li><a href="' + pfx + 'contacto/">Solicitar cotizaci\u00f3n</a></li>' +
              '<li><a href="' + pfx + 'contacto/">Soporte t\u00e9cnico</a></li>' +
              '<li><a href="mailto:Dualformindustries@gmail.com">Dualformindustries@gmail.com</a></li>' +
              '<li><a href="tel:+50760398078">+507 6039-8078</a></li>' +
              '<li><span>Río Abajo, Calle 18, entrando por repuestos mundiales #2 diagonal a grupo CUSA, Panama City, Panama 0000</span></li>' +
            '</ul></div>' +
          '</div>' +
          '<hr class="df-ft-divider">' +
          '<div class="df-ft-bottom">' +
            '<span class="df-ft-copy">&copy; ' + yr + ' Dualform. Todos los derechos reservados.</span>' +
            '<div class="df-ft-legal">' +
              '<a href="' + pfx + 'privacidad/">Privacidad</a>' +
              '<a href="' + pfx + 'terminos-de-uso/">T\u00e9rminos de uso</a>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</footer>';
  }

  // Keep each selector independent. Rapid taps always show the last selection.
  function element(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  }

  window.dfChips = function(barId, panelId, data, compact) {
    const bar = document.getElementById(barId);
    const panel = document.getElementById(panelId);
    if (!bar || !panel) return;
    panel.setAttribute('aria-live', 'polite');
    let current;

    function select(button, material) {
      if (current === button) return;
      if (current) {
        current.classList.remove('active');
        current.setAttribute('aria-pressed', 'false');
        panel.classList.add('is-changed');
      }
      current = button;
      current.classList.add('active');
      current.setAttribute('aria-pressed', 'true');

      const info = element('div', 'df-mat-panel-info');
      const title = material.title || button.textContent;
      info.append(element('span', 'df-mat-tag', material.tag),
                  element('div', 'df-mat-title', title),
                  element('p', 'df-mat-desc', material.desc));
      function addList(heading, items) {
        if (!items || !items.length) return;
        if (heading) info.append(element('h4', '', heading));
        const list = element('ul', 'df-mat-list');
        items.forEach(item => list.append(element('li', '', item)));
        info.append(list);
      }
      addList('Ventajas', material.adv);
      addList(compact ? '' : 'Usos recomendados', material.uses);

      const media = element('div', 'df-mat-media');
      const image = element('img', 'df-mat-media-img');
      image.alt = title;
      image.loading = 'lazy';
      image.decoding = 'async';
      image.src = material.img;
      media.append(image);
      panel.replaceChildren(info, media);
    }

    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Seleccionar material');
    bar.onkeydown = function (event) {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const buttons = Array.from(bar.querySelectorAll('button'));
      const index = buttons.indexOf(event.target);
      if (index < 0) return;
      let next;
      switch (event.key) {
        case 'ArrowRight': next = (index + 1) % buttons.length; break;
        case 'ArrowLeft': next = (index + buttons.length - 1) % buttons.length; break;
        case 'Home': next = 0; break;
        case 'End': next = buttons.length - 1; break;
        default: return;
      }
      event.preventDefault();
      buttons[next].focus();
      buttons[next].click();
    };
    bar.replaceChildren();
    Object.keys(data).forEach(key => {
      const button = element('button', 'df-chip', key);
      button.type = 'button';
      button.dataset.key = key;
      button.setAttribute('aria-controls', panelId);
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', () => select(button, data[key]));
      bar.append(button);
      if (!current) select(button, data[key]);
    });
  };

  function revealSections() {
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(entries => {
      let previousTop, delay = 0;
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const top = Math.round(entry.boundingClientRect.top);
        delay = top === previousTop ? Math.min(180, delay + 60) : 0;
        previousTop = top;
        entry.target.style.setProperty('--entry', delay + 'ms');
        entry.target.classList.add('df-in-view');
        observer.unobserve(entry.target);
      });
    }, {rootMargin: '0px 0px -4% 0px'});
    document.querySelectorAll('.df-section-header, .df-two-col, .df-card, .df-service-card, .df-industry-item, .df-app-card, .df-cta-banner, .df-legal-item, .df-info-box')
      .forEach(section => observer.observe(section));
  }

  /* ── Init ─────────────────────────────────────────────────── */
  document.addEventListener('DOMContentLoaded', function() {
    buildFooter();
    if (typeof window.dfPageInit === 'function') window.dfPageInit();
    revealSections();
  });

})();
