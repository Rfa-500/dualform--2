(function () {
  'use strict';

  function getSiteRoot() {
    if (window.location.protocol !== 'file:') return '/';

    var script = document.currentScript || document.querySelector('script[src*="dualform-header.js"]');
    var src = script ? script.getAttribute('src') || '' : '';
    var cleanSrc = src.split('?')[0];
    if (cleanSrc && cleanSrc.indexOf('/') !== -1) return cleanSrc.slice(0, cleanSrc.lastIndexOf('/') + 1);
    return './';
  }
  // Use the same destinations in the desktop dropdowns and the phone drawer.
  var sections = [
    ['impresion', 'Impresión 3D', 'impresion-3d/', [
      ['Impresión FDM', '#fdm'], ['Diseño 3D', '#diseno-3d'],
      ['Materiales para impresión', 'materiales/'], ['Software relacionado', 'software/']
    ]],
    ['inyeccion', 'Inyección de Plástico', 'inyeccion-de-plastico/', [
      ['Inyección de alto volumen', '#alto-volumen'], ['Inyección de bajo volumen', '#bajo-volumen']
    ]],
    ['aplicaciones', 'Aplicaciones', 'aplicaciones/', [
      ['Creación rápida de prototipos', '#prototipos'], ['Fabricación de piezas de uso final', '#uso-final']
    ]],
    ['industria', 'Industria', 'industria/', [
      ['Ingeniería', '#ingenieria'], ['Fabricación', '#fabricacion']
    ]],
    ['servicios', 'Servicios', 'servicios/', [
      ['Prototipado rápido', '#prototipado-rapido'], ['Fabricación de piezas funcionales', '#piezas-funcionales'],
      ['Asesoría técnica', '#asesoria-tecnica'], ['Solicitar cotización', 'contacto/']
    ]],
    ['contacto', 'Contacto', 'contacto/']
  ];
  var chevron = '<svg class="df-chevron" aria-hidden="true" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>';

  function navigation(root, mobile) {
    return sections.map(function (section, idx) {
      var id = section[0], label = section[1], path = section[2], children = section[3];
      var current = location.pathname.replace(/\/(?:index\.html)?$/, '') + '/' === '/' + path;
      var target = (mobile ? 'df-mob-sub-' : 'df-nav-sub-') + idx;
      var itemClass = mobile ? 'df-mob-item' : 'df-nav-item';
      var link = '<a class="' + (mobile ? 'df-mob-link' : 'df-nav-link') + '" href="' + root + path + '"' +
        (current ? ' aria-current="page"' : '') + (mobile ? '' : ' id="nav-' + id + '"') + '>' + label + '</a>';
      var toggle = '', panel = '';
      if (children) {
        toggle = '<button type="button" class="' + (mobile ? 'df-mob-trigger' : 'df-nav-toggle') +
          '" aria-expanded="false" aria-label="Opciones de ' + label + '" aria-controls="' + target + '">' + chevron + '</button>';
        var links = children.map(function (child, n) {
          var url = child[1][0] === '#' ? path + child[1] : child[1];
          var divider = !mobile && ((idx === 0 && n === 2) || (idx === 4 && n === 3));
          return (divider ? '<div class="df-drop-divider"></div>' : '') +
            '<a href="' + root + url + '">' + child[0] + '</a>';
        }).join('');
        panel = '<div id="' + target + '" class="' + (mobile ? 'df-mob-sub' : 'df-dropdown') + '" inert>' +
          (mobile ? '<div>' + links + '</div>' : links) + '</div>';
      }
      return '<li class="' + itemClass + '">' + link + toggle + panel + '</li>';
    }).join('');
  }

  function buildHeader() {
    var h = document.createElement('header');
    h.id = 'df-header';
    var root = getSiteRoot();
    h.innerHTML = '<div class="df-inner">' +
      '<a class="df-logo" href="' + root + '" id="df-logo-link" aria-label="Dualform, inicio">' +
        '<img src="' + root + 'Resources-Img-Vid/home/dualform-logo-background-removed.webp" alt="" class="df-logo-img" width="591" height="665" draggable="false">' +
        '<span class="df-logo-brand-text">Dualform</span>' +
      '</a>' +
      '<nav aria-label="Menú principal"><ul class="df-nav" id="df-main-nav">' + navigation(root, false) + '</ul></nav>' +
      '<div class="df-cta"><a class="df-cta-btn" href="' + root + 'contacto/" id="df-cta-main">' +
        '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.5 1.23 2 2 0 012.48 1h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L6.91 8.91a16 16 0 006.16 6.16l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/></svg>' +
        'Solicitar cotización</a></div>' +
      '<button type="button" class="df-hamburger" id="df-hamburger-btn" aria-label="Abrir menú" aria-expanded="false" aria-controls="df-mobile-drawer">' +
        '<span aria-hidden="true"></span></button></div>';
    return { header: h, root: root };
  }

  function buildDrawer(root) {
    var d = document.createElement('nav');
    d.id = 'df-mobile-drawer';
    d.setAttribute('aria-label', 'Menú de navegación');
    d.setAttribute('inert', '');
    d.innerHTML = '<ul>' + navigation(root, true) + '</ul>' +
      '<div class="df-mob-cta"><a href="' + root + 'contacto/">Solicitar cotización</a></div>';
    return d;
  }

  function initMenus(header, drawer) {
    var burger = header.querySelector('.df-hamburger');
    var wide = window.matchMedia('(min-width: 1200px)');
    var open = null, timer = 0, pinned = false;
    function expand(button, state) {
      button.setAttribute('aria-expanded', String(state));
      button.nextElementSibling.toggleAttribute('inert', !state);
      button.parentElement.classList.toggle('df-nav-open', state);
    }
    function choose(button, pin) {
      clearTimeout(timer);
      if (open && open !== button) expand(open, false);
      if (button && open !== button) expand(button, true);
      open = button;
      pinned = !!pin;
    }
    function showDrawer(state) {
      choose(null);
      drawer.toggleAttribute('inert', !state);
      drawer.classList.toggle('df-drawer-open', state);
      header.classList.toggle('df-mobile-open', state);
      burger.setAttribute('aria-expanded', String(state));
      burger.setAttribute('aria-label', state ? 'Cerrar menú' : 'Abrir menú');
      document.documentElement.classList.toggle('df-nav-lock', state);
      if (state) drawer.scrollTop = 0;
    }
    burger.addEventListener('click', function () {
      showDrawer(!drawer.classList.contains('df-drawer-open'));
    });
    drawer.addEventListener('click', function (e) {
      var button = e.target.closest('.df-mob-trigger');
      if (button) choose(open === button ? null : button, true);
      else if (e.target.closest('a')) showDrawer(false);
    });
    header.querySelectorAll('.df-nav-toggle').forEach(function (button) {
      var item = button.parentElement;
      item.addEventListener('pointerenter', function (e) {
        if (e.pointerType === 'touch' || (open && open.nextElementSibling.contains(document.activeElement))) return;
        if (open === button) clearTimeout(timer);
        else choose(button);
      });
      item.addEventListener('pointerleave', function () {
        if (open === button && !pinned && !item.contains(document.activeElement)) {
          timer = setTimeout(function () { choose(null); }, 160);
        }
      });
      button.addEventListener('click', function () {
        choose(open === button && pinned ? null : button, true);
      });
      item.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
        e.preventDefault();
        choose(button, true);
        var links = Array.from(button.nextElementSibling.querySelectorAll('a'));
        var index = links.indexOf(e.target);
        var next = e.key === 'ArrowDown' ? index + 1 : (index > 0 ? index - 1 : links.length - 1);
        links[next % links.length].focus();
      });
    });
    header.addEventListener('click', function (e) {
      if (e.target.closest('a')) choose(null);
    });
    function dismiss(e) {
      if (drawer.classList.contains('df-drawer-open')) {
        if (!drawer.contains(e.target) && !burger.contains(e.target)) showDrawer(false);
      } else if (open && !open.parentElement.contains(e.target)) choose(null);
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (drawer.classList.contains('df-drawer-open')) {
        showDrawer(false);
        burger.focus();
      } else if (open) {
        if (open.parentElement.contains(document.activeElement)) open.focus();
        choose(null);
      }
    });
    // A rotating tablet or a return via browser history must never leave scrolling locked.
    function reset() { showDrawer(false); }
    if (wide.addEventListener) wide.addEventListener('change', reset);
    else wide.addListener(reset);
    window.addEventListener('pagehide', reset);
  }

  /* ── Basic external-link hardening ─────────────────────── */
  function hardenExternalLinks() {
    document.querySelectorAll('a[target="_blank"]').forEach(function (link) {
      var rel = (link.getAttribute('rel') || '').split(/\s+/).filter(Boolean);
      ['noopener', 'noreferrer'].forEach(function (token) {
        if (rel.indexOf(token) === -1) rel.push(token);
      });
      link.setAttribute('rel', rel.join(' '));
    });
  }

  /* ── Main init ─────────────────────────────────────────── */
  function init() {
    if (document.getElementById('df-header')) return;
    // Inject CSS link if not already present
    if (!document.querySelector('link[rel="stylesheet"][href*="dualform-header.css"]')) {
      var pfx     = getSiteRoot();

      var link    = document.createElement('link');
      link.id     = 'df-header-css';
      link.rel    = 'stylesheet';
      link.href   = pfx + 'dualform-header.css?v=8';
      document.head.insertBefore(link, document.head.firstChild);
    }

    var built  = buildHeader();
    var header = built.header;
    var drawer = buildDrawer(built.root);

    // Insert before any existing content
    var body = document.body;
    body.insertBefore(drawer, body.firstChild);
    body.insertBefore(header, body.firstChild);

    var skip = body.querySelector('.df-skip');
    if (skip) body.insertBefore(skip, header);
    // Offset body
    body.classList.add('df-header-active');


    // Harden any legacy/new tabs without changing URLs or layout
    hardenExternalLinks();

    initMenus(header, drawer);

    // A single reflection travels over the glass without moving any link targets.
    var finePointer = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    var lightFrame, pointerX;
    header.addEventListener('pointermove', function(event) {
      if (!finePointer.matches) return;
      pointerX = event.clientX;
      if (lightFrame) return;
      lightFrame = requestAnimationFrame(function() {
        lightFrame = 0;
        header.style.setProperty('--df-light-x', (pointerX - header.getBoundingClientRect().left) + 'px');
      });
    });

  }

  // Run after DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
