(function () {
  'use strict';

  // Capturing also covers lazy images and replacements after switching materials.
  document.addEventListener('error', function (event) {
    var img = event.target;
    if (!(img instanceof HTMLImageElement)) return;
    if (img.matches('.df-mat-photo')) {
      var media = img.closest('.df-mat-img');
      if (!media) return;
      media.classList.remove('df-mat-img--photo');
      var fallback = document.createElement('div');
      fallback.className = 'df-mat-placeholder';
      var label = document.createElement('span');
      label.textContent = 'Imagen próximamente';
      fallback.appendChild(label);
      img.replaceWith(fallback);
    } else if (img.matches('.df-serv-real-img')) {
      img.style.display = 'none';
      var icon = img.parentElement.querySelector('.df-serv-card-icon');
      if (icon) icon.style.display = 'flex';
    } else if (img.matches('.df-logo-img') && img.closest('.df-logo-card')) {
      img.closest('.df-logo-card').style.display = 'none';
    } else if (img.matches('.df-sector-icon img, .df-tf-img img')) {
      img.style.display = 'none';
    }
  }, true);

  var catalogMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function whenVisible(element, update) {
    var onscreen = !('IntersectionObserver' in window);
    function notify() { update(onscreen && !document.hidden); }
    if (!onscreen) {
      new IntersectionObserver(function (entries) {
        onscreen = entries[entries.length - 1].isIntersecting;
        notify();
      }).observe(element);
    }
    document.addEventListener('visibilitychange', notify);
    notify();
  }

  function getSiteRoot() {
    if (window.location.protocol !== 'file:') return '/';

    var script = document.currentScript || document.querySelector('script[src*="dualform-overrides.js"]');
    var src = script ? script.getAttribute('src') || '' : '';
    var cleanSrc = src.split('?')[0];
    if (cleanSrc && cleanSrc.indexOf('/') !== -1) return cleanSrc.slice(0, cleanSrc.lastIndexOf('/') + 1);
    return './';
  }
  function svgIcon(path, vb) {
    vb = vb || '0 0 24 24';
    return '<svg viewBox="' + vb + '"><' + 'g>' + path + '<\/g><\/svg>';
  }

  var ICON = {
    printer: '<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
    layers:  '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    arrow:   '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>'
  };

  function injectServiciosSection() {
    if (document.getElementById('df-servicios-section')) return;
    var anchor = document.getElementById('df-sectors-section');
    if (!anchor) return;

    var ARROW_R = '<svg viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg>';

    var services = [
      {
        title: 'Impresión 3D',
        desc:  'Fabricación de piezas en plástico de alta precisión usando FDM, SLA y SLS. Ideal para prototipos y piezas funcionales.',
        href:  getSiteRoot() + 'impresion-3d/',
        img:   'Resources-Img-Vid/home/printer-p1s.webp',
        icon:  '<path d="M6 9V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4"/><rect x="2" y="9" width="20" height="13" rx="2"/><line x1="12" y1="13" x2="12" y2="19"/>'
      },
      {
        title: 'Inyección de Plástico',
        desc:  'Producción de piezas plásticas en volúmenes medianos y altos con excelente acabado superficial y repetibilidad.',
        href:  getSiteRoot() + 'inyeccion-de-plastico/',
        img:   'Resources-Img-Vid/home/machine-1280.webp',
        icon:  '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>'
      },
      {
        title: 'Dise\u00f1o 3D',
        desc:  'Modelado CAD profesional y dise\u00f1o orientado a manufactura (DFM). Del concepto al archivo listo para producci\u00f3n.',
        href:  getSiteRoot() + 'servicios/#diseno-cad',
        img:   '/Resources-Img-Vid/home/diseno-3d-diseno-cad-3d.webp',
        icon:  '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>'
      },
      {
        title: 'Prototipado R\u00e1pido',
        desc:  'Del concepto al prototipo f\u00edsico en horas. Validamos forma, ajuste y funci\u00f3n antes de comprometerte con herramienta.',
        href:  getSiteRoot() + 'servicios/#prototipado-rapido',
        img:   'Resources-Img-Vid/home/prototipo.webp',
        icon:  '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>'
      },
      {
        title: 'Piezas Funcionales',
        desc:  'Producci\u00f3n de piezas listas para uso final con los materiales y procesos \u00f3ptimos para cada aplicaci\u00f3n industrial.',
        href:  getSiteRoot() + 'servicios/#piezas-funcionales',
        img:   'Resources-Img-Vid/home/pieza-final.webp',
        icon:  '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 17.5h7M17.5 14v7"/>'
      },
      {
        title: 'Selecci\u00f3n de Materiales',
        desc:  'Asesor\u00eda en la elecci\u00f3n del material \u00f3ptimo seg\u00fan requerimientos mec\u00e1nicos, t\u00e9rmicos, qu\u00edmicos o est\u00e9ticos.',
        href:  getSiteRoot() + 'servicios/#seleccion-materiales',
        img:   'Resources-Img-Vid/home/materiales.webp',
        icon:  '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>'
      }
    ];

    var cards = services.map(function(s, i) {
      var num = (i + 1 < 10 ? '0' : '') + (i + 1);
      // Image area: real image with overlay, or icon placeholder if no image
      var imgContent;
      if (s.img) {
        imgContent =
          '<img src="' + s.img + '" alt="' + s.title + '" class="df-serv-real-img" draggable="false" loading="lazy" decoding="async"'
          + '>'
          + '<div class="df-serv-img-overlay"></div>'
          + '<span class="df-serv-num">' + num + '</span>'
          + '<div class="df-serv-card-icon" style="display:none">'
          + svgIcon(s.icon)
          + '<span class="df-serv-placeholder-label">Imagen pr\u00f3ximamente</span>'
          + '</div>';
      } else {
        imgContent =
          '<span class="df-serv-num">' + num + '</span>'
          + '<div class="df-serv-card-icon">'
          + svgIcon(s.icon)
          + '<span class="df-serv-placeholder-label">Imagen pr\u00f3ximamente</span>'
          + '</div>';
      }
      return '<div class="df-serv-card" data-service="' + i + '" role="group" aria-label="' + (i + 1) + ' de ' + services.length + '">'
        + '<div class="df-serv-card-img">'
        + imgContent
        + '</div>'
        + '<div class="df-serv-card-body">'
        + '<h3>' + s.title + '</h3>'
        + '<p>' + s.desc + '</p>'
        + '<a class="df-serv-card-link" draggable="false" aria-label="Ver más sobre ' + s.title + '" href="' + s.href + '">Ver m\u00e1s ' + ARROW_R + '</a>'
        + '</div>'
        + '</div>';
    }).join('');

    var sec = document.createElement('section');
    sec.id = 'df-servicios-section';
    sec.setAttribute('aria-labelledby', 'df-serv-heading');
    sec.setAttribute('aria-roledescription', 'carrusel');
    sec.innerHTML =
      '<div class="df-serv-inner">'
      + '<div class="df-serv-header">'
      + '<span class="df-serv-eyebrow">Nuestros servicios</span>'
      + '<h2 id="df-serv-heading">Servicios <span>principales</span></h2>'
      + '<p>Soluciones de manufactura aditiva e inyección para cada etapa de tu proyecto.</p>'
      + '</div>'
      + '<div class="df-serv-track-wrap">'
      + '<div class="df-serv-track" id="df-serv-track">' + cards + '</div>'
      + '</div>'
      + '<div class="df-serv-tools">'
      + '<div class="df-serv-count" aria-hidden="true"><strong>01</strong> / 0' + services.length + '</div>'
      + '<div class="df-serv-line" aria-hidden="true"></div>'
      + '<button class="df-serv-toggle" type="button" aria-label="Pausar carrusel de servicios" aria-controls="df-serv-track">'
      + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/><path d="M7 4l13 8-13 8z"/></svg></button>'
      + '<button class="df-serv-prev" type="button" aria-label="Servicio anterior" aria-controls="df-serv-track">' + ARROW_R + '</button>'
      + '<button class="df-serv-next" type="button" aria-label="Servicio siguiente" aria-controls="df-serv-track">' + ARROW_R + '</button>'
      + '<span class="df-serv-status" role="status"></span></div>'
      + '</div>';

    anchor.insertAdjacentElement('afterend', sec);
    sec.querySelector('.df-serv-header').id = 'servicios-principales';

    setupServices(sec, services);
  }

  function setupServices(sec, services) {
    var track = sec.querySelector('.df-serv-track');
    var toggle = sec.querySelector('.df-serv-toggle');
    var count = sec.querySelector('.df-serv-count strong');
    var line = sec.querySelector('.df-serv-line');
    var status = sec.querySelector('.df-serv-status');
    var total = services.length;
    var stride, active = 0, idle, timer, drag;
    var visible = false, hovering = false, paused = false;

    // Native momentum and snapping. The middle set alone participates in tab order.
    var originals = Array.from(track.children);
    function copy(card) {
      var cloned = card.cloneNode(true);
      cloned.setAttribute('aria-hidden', 'true');
      cloned.querySelector('a').tabIndex = -1;
      return cloned;
    }
    track.prepend.apply(track, originals.map(copy));
    track.append.apply(track, originals.map(copy));

    function schedule() {
      clearTimeout(timer);
      if (!visible || paused || drag || hovering || catalogMotion.matches ||
          track.contains(document.activeElement)) return;
      timer = setTimeout(function () { step(1); }, 5100);
    }

    function mark(index) {
      var next = (index % total + total) % total;
      if (next !== active) status.textContent = '';
      active = next;
      count.textContent = '0' + (active + 1);
      line.style.setProperty('--progress', (active + 1) / total);
    }

    function measure() {
      stride = (originals[1].offsetLeft - originals[0].offsetLeft);
      if (!stride) return;
      track.scrollLeft = (total + active) * stride;
      mark(active);
    }
    measure();
    if ('ResizeObserver' in window) new ResizeObserver(measure).observe(track);
    else window.addEventListener('resize', measure);

    function settle() {
      if (!stride || drag) return;
      var index = Math.round(track.scrollLeft / stride);
      mark(index);
      if (index < total || index >= total * 2) track.scrollLeft = (total + active) * stride;
      schedule();
    }

    function step(direction, manual) {
      if (!stride) return;
      clearTimeout(idle);
      // Advance from the last requested card even if a previous slide is mid-flight.
      // Use the nearest copy so crossing the seam never rewinds the whole rail.
      mark(active + direction);
      var position = track.scrollLeft / stride;
      var index = active + total * Math.round((position - active) / total);
      if (direction < 0 && index - position === total / 2) index -= total;
      if (index < 0 || index * stride > track.scrollWidth - track.clientWidth) index = total + active;
      if (manual) status.textContent = services[active].title + ', ' + (active + 1) + ' de ' + total;
      track.scrollTo({ left: index * stride, behavior: catalogMotion.matches ? 'auto' : 'smooth' });
      schedule();
    }

    track.addEventListener('scroll', function () {
      clearTimeout(timer);
      clearTimeout(idle);
      idle = setTimeout(settle, 180);
    }, { passive: true });
    sec.querySelector('.df-serv-prev').onclick = function () { step(-1, true); };
    sec.querySelector('.df-serv-next').onclick = function () { step(1, true); };
    toggle.onclick = function () {
      paused = toggle.classList.toggle('df-paused');
      toggle.setAttribute('aria-label', (paused ? 'Reanudar' : 'Pausar') + ' carrusel de servicios');
      schedule();
    };

    track.addEventListener('focusin', function (event) {
      schedule();
      if (!event.target.matches('a:focus-visible')) return;
      var card = event.target.closest('.df-serv-card');
      var index = Number(card.dataset.service);
      track.scrollLeft = (total + index) * stride;
      mark(index);
    });
    track.addEventListener('focusout', function () { setTimeout(schedule, 0); });
    track.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { hovering = true; schedule(); } });
    track.addEventListener('pointerleave', function () { hovering = false; schedule(); });
    track.addEventListener('pointerdown', function (e) {
      clearTimeout(timer);
      if (e.button !== 0 || e.pointerType !== 'mouse' || e.target.closest('a')) return;
      drag = { id: e.pointerId, x: e.clientX, left: track.scrollLeft };
      track.setPointerCapture(e.pointerId);
      track.classList.add('df-dragging');
    });
    track.addEventListener('pointermove', function (e) {
      if (drag && drag.id === e.pointerId) track.scrollLeft = drag.left + drag.x - e.clientX;
    });
    function release() {
      if (drag) {
        clearTimeout(idle);
        idle = setTimeout(settle, 180);
      }
      drag = null;
      track.classList.remove('df-dragging');
      schedule();
    }
    track.addEventListener('lostpointercapture', release);
    track.addEventListener('pointerup', release);
    track.addEventListener('pointercancel', release);
    if (catalogMotion.addEventListener) catalogMotion.addEventListener('change', schedule);
    whenVisible(track, function (show) { visible = show; schedule(); });
  }

  function injectTecnologiasFab() {
    if (document.getElementById('df-tecnologias-fab')) return;
    var anchor = document.getElementById('df-servicios-section');

    var cards = [
      { title:'Impresión 3D', desc:'Fabricación de prototipos, piezas funcionales y componentes personalizados mediante tecnologías de alta precisión.', adv:['Ideal para prototipado rápido','Bajo costo de entrada','Geometrías complejas sin molde','Producción flexible y personalizada'], img:'/Resources-Img-Vid/home/printer-grid.webp', icon:ICON.printer, href:getSiteRoot() + 'impresion-3d/' },
      { title:'Inyección de Plástico', desc:'Producción de piezas plásticas para bajo o alto volumen mediante procesos de moldeo e inyección con acabados superiores.', adv:['Ideal para producción repetitiva','Excelente acabado superficial','Escalable para alto volumen','Compatible con múltiples materiales'], img:'/Resources-Img-Vid/home/machine-grid.webp', icon:ICON.layers, href:getSiteRoot() + 'inyeccion-de-plastico/' }
    ];

    var cardsHTML = cards.map(function(c) {
      var advList = c.adv.map(function(a){ return '<li>'+a+'</li>'; }).join('');
      return '<div class="df-tf-card">'
        +'<div class="df-tf-img"><img src="'+c.img+'" alt="'+c.title+'" loading="lazy" decoding="async"><div class="df-tf-img-overlay"></div></div>'
        +'<div class="df-tf-body"><h3>'+c.title+'</h3><p>'+c.desc+'</p>'
        +'<ul class="df-tf-advantages">'+advList+'</ul>'
        +'<a class="df-tf-btn" href="'+c.href+'">Ver tecnología '+svgIcon(ICON.arrow)+'</a>'
        +'</div></div>';
    }).join('');

    var sec = document.createElement('div');
    sec.id = 'df-tecnologias-fab';
    sec.innerHTML = '<div class="df-tf-inner">'
      +'<div class="df-tf-header"><h2>Tecnologías de <span>fabricación</span></h2>'
      +'<p>Dos procesos complementarios para cualquier volumen, geometría o material.</p></div>'
      +'<div class="df-tf-grid">'+cardsHTML+'</div></div>';
    if (anchor) anchor.insertAdjacentElement('afterend', sec);
    else document.body.appendChild(sec);
  }

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
     7. INJECT â€” Materiales y aplicaciones (dual-tech selector)
  â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  var matData3D = {
    'PLA':{'img':'/Resources-Img-Vid/home/acido-polilactico-pla.webp','tag':'Biodegradable · Rígido','title':'PLA — Ácido Poliláctico','desc':'Material de entrada ideal para prototipos de forma, maquetas y piezas de baja carga. Fácil de imprimir, buena definición de detalles.','adv':['Fácil de imprimir','Biodegradable','Bajo costo','Buena definición de detalles'],'apps':['Prototipos de forma y ajuste','Maquetas de presentación','Modelos educativos','Piezas decorativas']},
    'PETG':{'img':'/Resources-Img-Vid/home/tereftalato-de-polietileno-petg.webp','tag':'Semi-rígido · Resistente','title':'PETG — Tereftalato de Polietileno','desc':'Excelente balance entre rigidez y tenacidad. Resistente a la humedad, translúcido, ideal para contenedores y piezas funcionales.','adv':['Resistente a la humedad','Translúcido disponible','Buena adhesión entre capas','Apto uso alimentario'],'apps':['Contenedores y tapas','Protectores de piezas','Piezas de uso final','Uso alimentario grado']},
    'ABS':{'img':'/Resources-Img-Vid/home/acrilonitrilo-butadieno-estireno-abs.webp','tag':'Rígido · Alta temperatura','title':'ABS — Acrilonitrilo Butadieno Estireno','desc':'Material técnico con alta resistencia al impacto y buenas propiedades mecánicas. Compatible con acabados superficiales.','adv':['Alta resistencia al impacto','Mecanizable y pintable','Acabado con acetona','Buena relación precio-desempeño'],'apps':['Carcasas técnicas','Piezas mecanizadas','Componentes automotrices','Prototipos funcionales']},
    'TPU':{'img':'/Resources-Img-Vid/home/poliuretano-termoplastico-tpu.webp','tag':'Flexible · Elástico','title':'TPU — Poliuretano Termoplástico','desc':'Material flexible ideal para juntas, sellos, protectores de impacto y piezas que requieren elasticidad sin perder resistencia.','adv':['Alta flexibilidad','Resistente a la abrasión','Elasticidad duradera','Agarre ergonómico'],'apps':['Juntas y sellos','Mangos ergonómicos','Protectores de golpes','Ajuste a presión']},
    'Nylon / PA':{'img':'/Resources-Img-Vid/home/nylon-pa.webp','tag':'Alta resistencia · Técnico','title':'Nylon / Poliamida (PA)','desc':'Excelente resistencia mecánica, tenacidad y resistencia química para piezas industriales de uso final.','adv':['Alta resistencia mecánica','Resistencia química','Bajo coeficiente de fricción','Duradero'],'apps':['Engranajes y poleas','Bujes y rodamientos','Piezas estructurales','Componentes de maquinaria']},
    'Resinas técnicas':{'img':'/Resources-Img-Vid/home/resinas-tecnicas-sla.webp','tag':'Alta precisión · SLA','title':'Resinas técnicas SLA','desc':'Alta resolución para piezas con detalle fino, superficies suaves y propiedades mecánicas específicas por formulación.','adv':['Altísima resolución','Superficies suaves','Amplia gama de propiedades','Detalle fino'],'apps':['Prototipos de alta fidelidad','Joyería y detalle fino','Odontología y medicina','Óptica y transparentes']},
    'Alta temperatura':{'img':'/Resources-Img-Vid/home/alta-temperatura.webp','tag':'PEEK · PPS · PC','title':'Materiales de alta temperatura','desc':'Polímeros de alto rendimiento que mantienen propiedades mecánicas y dimensionales a temperaturas superiores a 150°C.','adv':['Estabilidad >150°C','Alta rigidez térmica','Resistencia química','Baja deformación'],'apps':['Componentes cerca de motores','Piezas automotrices','Conectores eléctricos','Utillajes de producción']},
    'Flexibles':{'img':'/Resources-Img-Vid/home/flexibles.webp','tag':'TPE · Silicona · Goma','title':'Materiales flexibles','desc':'Formulaciones blandas para absorción de impactos, sellado hermético o movimiento repetitivo.','adv':['Absorción de impactos','Sellado hermético','Movimiento repetitivo','Tacto suave'],'apps':['Sellos y empaquetaduras','Piezas amortiguadoras','Suelas y agarre','Protectores de equipos']}
  };

  var matDataIny = {
    'ABS':{'img':'/Resources-Img-Vid/home/abs-inyectado.webp','tag':'Rígido · Técnico','title':'ABS Inyectado','desc':'Excelente resistencia al impacto, dureza superficial y fácil acabado para piezas de uso final en producción.','adv':['Alta resistencia al impacto','Fácil coloración','Estabilidad dimensional','Mecanizable'],'apps':['Carcasas electrónicas','Automotriz interior','Juguetes y accesorios','Componentes industriales']},
    'PP':{'img':'/Resources-Img-Vid/home/polipropileno.webp','tag':'Polipropileno · Versátil','title':'PP — Polipropileno','desc':'Material versátil con excelente resistencia química, bajo peso y buena flexibilidad. Estándar en envases industriales.','adv':['Resistencia química','Bajo peso','Flexible','Económico y escalable'],'apps':['Envases y tapas','Componentes de tubería','Piezas de bajo costo','Bisagras integrales']},
    'PE':{'img':'/Resources-Img-Vid/home/polietileno.webp','tag':'Polietileno · Ligero','title':'PE — Polietileno','desc':'Uno de los plásticos más utilizados. Excelente resistencia química, bajo costo y alta versatilidad.','adv':['Resistencia química','Bajo costo','Flexible y ligero','Apto alimentario'],'apps':['Envases alimentarios','Tuberías y conexiones','Tanques y contenedores','Piezas de baja carga']},
    'Nylon':{'img':'/Resources-Img-Vid/home/nylon.webp','tag':'PA · Alta resistencia','title':'Nylon / Poliamida Inyectado','desc':'Alta resistencia mecánica, bajo coeficiente de fricción y excelente durabilidad para piezas industriales.','adv':['Alta resistencia','Bajo rozamiento','Resistencia a fatiga','Compatible con refuerzos'],'apps':['Engranajes y poleas','Bujes autolubricados','Piezas estructurales','Maquinaria']},
    'PC':{'img':'/Resources-Img-Vid/home/policarbonato.webp','tag':'Policarbonato · Óptico','title':'PC — Policarbonato','desc':'Material transparente de alta resistencia al impacto. Ideal para óptica, estructuras y aplicaciones de seguridad.','adv':['Transparente y óptico','Alta resistencia al impacto','Estabilidad dimensional','Ignífugo disponible'],'apps':['Lentes y ventanas','Carcasas de equipos','Piezas de seguridad','Electrónica']},
    'POM':{'img':'/Resources-Img-Vid/home/polioximetileno.webp','tag':'Acetal · Precisión','title':'POM — Polioximetileno','desc':'Alta precisión dimensional, baja fricción y alta durabilidad. Ideal para piezas de movimiento y mecanismos.','adv':['Alta precisión','Bajo coeficiente de fricción','Resistencia química','Autolubricante'],'apps':['Engranajes de precisión','Rodillos y guías','Mecanismos','Conectores de precisión']},
    'TPU':{'img':'/Resources-Img-Vid/home/tpuinyectado.webp','tag':'Flexible · Inyectado','title':'TPU Inyectado','desc':'Mayor consistencia en geometrías complejas y mejores propiedades de superficie que el TPU impreso.','adv':['Flexibilidad controlada','Resistencia a abrasión','Geometrías complejas','Alta calidad de superficie'],'apps':['Suelas técnicas','Mangueras flexibles','Protectores','Empaquetaduras de precisión']},
    'Materiales técnicos':{'img':'/Resources-Img-Vid/home/materiales-tecnicos.webp','tag':'PC · POM · PSU · PEEK','title':'Materiales técnicos avanzados','desc':'Plásticos de ingeniería avanzada para aplicaciones con requisitos térmicos, mecánicos o químicos extremos.','adv':['Rendimiento extremo','Resistencia a alta temperatura','Resistencia química','Certificaciones disponibles'],'apps':['Aeroespacial','Médico','Electrónica avanzada','Aplicaciones de alta exigencia']}
  };
  function injectMateriales() {
    if (document.getElementById('df-materiales')) return;
    var anchor = document.getElementById('df-tecnologias-fab');
    var sec = document.createElement('section');
    sec.id = 'df-materiales';
    sec.setAttribute('aria-labelledby', 'df-mat-heading');
    sec.innerHTML =
      '<div class="df-mat-inner">'
      + '<div class="df-mat-header">'
      +   '<h2 id="df-mat-heading">Materiales y <span>aplicaciones reales</span></h2>'
      +   '<p>Elige la tecnología y selecciona un material para explorar sus propiedades y aplicaciones industriales.</p>'
      + '</div>'
      + '<div class="df-mat-tech-wrap">'
      +   '<div class="df-tech-switch" id="df-tech-switch" role="group" aria-label="Tecnología">'
      +     '<button type="button" class="df-tech-btn" data-tech="3d" aria-controls="df-mat-chips">Impresión 3D</button>'
      +     '<button type="button" class="df-tech-btn" data-tech="iny" aria-controls="df-mat-chips">Inyección de plástico</button>'
      +   '</div>'
      + '</div>'
      + '<div class="df-chip-bar" id="df-mat-chips" role="group" aria-label="Material"></div>'
      + '<div class="df-mat-panel" id="df-mat-panel" role="region" aria-labelledby="df-mat-title"></div>'
      + '</div>';
    if (anchor) anchor.insertAdjacentElement('afterend', sec);
    else document.body.appendChild(sec);

    var tech = sec.querySelector('#df-tech-switch');
    var chips = sec.querySelector('#df-mat-chips');
    var panel = sec.querySelector('#df-mat-panel');
    var catalogs = { '3d': matData3D, iny: matDataIny };
    var chosen = { '3d': 'PLA', iny: 'ABS' };

    function select(group, key, value) {
      var activeClass = key === 'tech' ? 'df-tech-active' : 'df-chip-active';
      group.querySelectorAll('button').forEach(function (btn) {
        var active = btn.dataset[key] === value;
        btn.classList.toggle(activeClass, active);
        btn.setAttribute('aria-pressed', String(active));
      });
    }

    // Commit data and controls synchronously even when several selections overlap.
    function material(key) {
      var type = tech.dataset.current;
      chosen[type] = key;
      select(chips, 'mat', key);
      panel.innerHTML = buildMatPanel(catalogs[type][key]);
      var photo = panel.querySelector('img');
      if (photo && !photo.complete) {
        photo.addEventListener('load', function () { photo.classList.add('df-photo-ready'); }, { once: true });
      }
    }
    function technology(type) {
      tech.dataset.current = type;
      select(tech, 'tech', type);
      chips.innerHTML = Object.keys(catalogs[type]).map(function (key) {
        return '<button type="button" class="df-chip" aria-controls="df-mat-panel" data-mat="' + key + '">' + key + '</button>';
      }).join('');
      material(chosen[type]);
    }

    function bind(group, change, key) {
      group.addEventListener('click', function (e) {
        var button = e.target.closest('button');
        if (button && button.getAttribute('aria-pressed') !== 'true') change(button.dataset[key]);
      });
      group.addEventListener('keydown', function (e) {
        if (e.altKey || e.metaKey || e.ctrlKey) return;
        var items = Array.from(group.children);
        var i = items.indexOf(e.target);
        if (e.key === 'ArrowRight') i = (i + 1) % items.length;
        else if (e.key === 'ArrowLeft') i = (i + items.length - 1) % items.length;
        else if (e.key === 'Home') i = 0;
        else if (e.key === 'End') i = items.length - 1;
        else return;
        e.preventDefault();
        items[i].focus();
        items[i].click();
      });
    }
    bind(tech, technology, 'tech');
    bind(chips, material, 'mat');
    technology('3d');
  }

  function buildMatPanel(d) {
    var adv = (d.adv || []).map(function(a) { return '<li>' + a + '</li>'; }).join('');
    var apps = (d.apps || []).map(function(a) { return '<li>' + a + '</li>'; }).join('');
    var imgHtml = d.img
      ? '<img class="df-mat-photo" src="' + d.img + '" alt="' + d.title + '" loading="lazy" decoding="async">'
      : '<div class="df-mat-placeholder"><span>Imagen próximamente</span></div>';
    var imgClass = 'df-mat-img' + (d.img ? ' df-mat-img--photo' : '');

    return '<div class="df-mat-left">'
      + '<div class="' + imgClass + '">' + imgHtml + '</div>'
      + '</div>'
      + '<div class="df-mat-right">'
      + '<span class="df-mat-tag">' + d.tag + '</span>'
      + '<div class="df-mat-title" id="df-mat-title" role="heading" aria-level="3">' + d.title + '</div>'
      + '<p class="df-mat-desc">' + d.desc + '</p>'
      + '<div class="df-mat-cols">'
      + '<div><div class="df-mat-col-label">Ventajas</div><ul class="df-mat-adv">' + adv + '</ul></div>'
      + '<div><div class="df-mat-col-label">Aplicaciones</div><ul class="df-mat-apps">' + apps + '</ul></div>'
      + '</div>'
      + '</div>';
  }
  /* ─────────────────────────────────────────────────────────
     8. INJECT — Clientes y proyectos (logo carousel)
  ───────────────────────────────────────────────────────── */
  function injectNuestrasTecnologias() {
    if (document.getElementById('df-nuestras-tech')) return;
    var anchor = document.getElementById('df-materiales');

    var LOGOS = [
      { name: 'Distribuidora Nord', src: '/Resources-Img-Vid/home/dnordlogo.webp', href: 'https://www.instagram.com/distribuidoranord/', dark: true },
      { name: 'NORD azul', src: '/Resources-Img-Vid/home/nordlogo.webp', href: 'https://www.facebook.com/persianasnord' },
      { name: 'Global Shade Supplier', src: '/Resources-Img-Vid/home/globallogo.webp', href: 'https://www.instagram.com/globalshadessupplier/' },
      { name: 'JMJ Toldos y Persianas', src: '/Resources-Img-Vid/home/jmjlogo.webp', href: 'https://www.toldosjmj.com/' }
    ];

    // One set spans at least the viewport. Its identical twin fills the other side of the seam.
    function logoSet(copy) {
      return '<div class="df-logo-set"' + (copy ? ' aria-hidden="true"' : '') + '>' +
        LOGOS.map(function(l) {
          return '<a class="df-logo-card' + (l.dark ? ' df-logo-card--dark' : '') + '" href="' + l.href +
            '" target="_blank" rel="noopener noreferrer"' + (copy ? ' tabindex="-1"' : '') + '>' +
            '<img class="df-logo-img" src="' + l.src + '" alt="' + l.name + '" loading="lazy" decoding="async" draggable="false"></a>';
        }).join('') + '</div>';
    }

    var sec = document.createElement('section');
    sec.id = 'df-nuestras-tech';
    sec.setAttribute('aria-labelledby', 'df-clientes-title');
    sec.innerHTML =
      '<div class="df-clientes-inner">'
      + '<div class="df-clientes-header">'
      + '<span class="df-clientes-eyebrow">Clientes y proyectos</span>'
      + '<h2 id="df-clientes-title">Empresas y proyectos que <span>confían en Dualform</span></h2>'
      + '</div>'
      + '<div class="df-clientes-band">'
      + '<button type="button" class="df-logo-toggle" aria-controls="df-logos-track" aria-label="Pausar carrusel de clientes">'
      + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/><path d="M7 4l13 8-13 8z"/></svg></button>'
      + '<div class="df-logos-track-wrap">'
      + '<div class="df-logos-track" id="df-logos-track">' + logoSet(false) + logoSet(true) + '</div>'
      + '</div></div></div>';

    if (anchor) anchor.insertAdjacentElement('afterend', sec);
    else document.body.appendChild(sec);

    var track = sec.querySelector('.df-logos-track');
    var toggle = sec.querySelector('.df-logo-toggle');
    toggle.addEventListener('click', function() {
      var paused = sec.classList.toggle('df-logo-paused');
      toggle.setAttribute('aria-label', (paused ? 'Reanudar' : 'Pausar') + ' carrusel de clientes');
    });

    // Seek the same CSS timeline for keyboard focus and dragging, avoiding jumps on resume.
    function loop() {
      return track.getAnimations && track.getAnimations()[0];
    }
    whenVisible(track.parentElement, function (visible) {
      track.classList.toggle('df-out-of-view', !visible);
    });
    track.addEventListener('focusin', function (event) {
      var animation = loop();
      if (!animation || !event.target.matches(':focus-visible')) return;
      track.classList.add('df-reading');
      var card = event.target.getBoundingClientRect();
      var viewport = track.parentElement.getBoundingClientRect();
      if (card.left < viewport.left || card.right > viewport.right) {
        var full = track.getBoundingClientRect();
        var offset = card.left - full.left - Math.max(0, (viewport.width - card.width) / 2);
        animation.currentTime = animation.effect.getTiming().duration * Math.max(0,offset) / full.width;
      }
    });
    track.addEventListener('focusout', function () { track.classList.remove('df-reading'); });
    var swipe, dragged, resume;
    track.addEventListener('pointerdown', function (e) {
      var animation = loop();
      dragged = false;
      if (!animation || !e.isPrimary || e.button !== 0) return;
      clearTimeout(resume);
      track.classList.add('df-swiping');
      swipe = { id: e.pointerId, x: e.clientX, start: animation.currentTime, animation: animation,
        duration: animation.effect.getTiming().duration, width: track.offsetWidth };
    });
    track.addEventListener('pointermove', function (e) {
      if (!swipe || swipe.id !== e.pointerId) return;
      var distance = swipe.x - e.clientX;
      if (!dragged && Math.abs(distance) < 6) return;
      if (!dragged) track.setPointerCapture(e.pointerId);
      dragged = true;
      var time = swipe.start + distance * swipe.duration / swipe.width;
      swipe.animation.currentTime = ((time % swipe.duration) + swipe.duration) % swipe.duration;
    });
    function finishSwipe(e) {
      if (!swipe || e.pointerId !== swipe.id) return;
      swipe = null;
      resume = setTimeout(function () { track.classList.remove('df-swiping'); }, dragged ? 1100 : 0);
    }
    track.addEventListener('pointerup', finishSwipe);
    track.addEventListener('pointercancel', finishSwipe);
    track.addEventListener('lostpointercapture', finishSwipe);
    track.addEventListener('pointerleave', function (e) { if (!dragged) finishSwipe(e); });
    track.addEventListener('dragstart', function (e) { e.preventDefault(); });
    track.addEventListener('click', function (e) { if (dragged && e.detail) e.preventDefault(); }, true);
  }

  // Stacked contours follow the three layers of the Dualform mark.
  function quoteLayers() {
    var lines = '';
    for (var i = 0; i < 3; i++) {
      var edges = '';
      for (var j = 0; j < 9; j++) {
        edges += '<path transform="translate(0 ' + (j * 5) + ')" opacity="' + (1 - j / 11) +
          '" d="M6 99L175 193Q185 199 195 193L364 99"/>';
      }
      lines += '<g transform="translate(0 ' + (i * 76) + ')">' +
        '<path d="M6 99L175 5Q185 -1 195 5L364 99M75 99L185 38L295 99L185 160Z"/>' +
        edges + '</g>';
    }
    return '<svg class="df-quote-layers" viewBox="0 0 370 390" aria-hidden="true" fill="none" stroke="currentColor">' + lines + '</svg>';
  }


  function injectCTA() {
    if (document.getElementById('df-cta-contact')) return;
    var anchor = document.getElementById('df-nuestras-tech');

    var root = getSiteRoot();
    var ctaHref = root + 'contacto/';

    var sec = document.createElement('div');
    sec.id = 'df-cta-contact';
    sec.innerHTML =
      quoteLayers() + '<div class="df-cta-inner">'
        +'<div class="df-cta-text">'
          +'<span class="df-cta-eyebrow">Cotizaci\u00f3n sin costo</span>'
          +'<h2>\u00bfTienes una pieza o proyecto en mente?</h2>'
          +'<p>Podemos ayudarte a convertir una idea, plano o muestra f\u00edsica en una pieza fabricada mediante impresi\u00f3n 3D o inyecci\u00f3n pl\u00e1stica.</p>'
          +'<div class="df-cta-chips">'
            +'<a href="'+root+'impresion-3d/">Impresión 3D</a>'
            +'<a href="'+root+'inyeccion-de-plastico/">Inyección de plástico</a>'
            +'<a href="'+root+'servicios/#diseno-cad">Diseño CAD</a>'
            +'<a href="'+root+'servicios/#prototipado-rapido">Prototipado rápido</a>'
          +'</div>'
        +'</div>'
        +'<div class="df-cta-action">'
          +'<div class="df-cta-stats">'
            +'<div class="df-cta-stat"><span class="df-cta-stat-num">24h</span><span class="df-cta-stat-lbl">Tiempo de respuesta</span></div>'
            +'<div class="df-cta-stat"><span class="df-cta-stat-num">100%</span><span class="df-cta-stat-lbl">Cotizaci\u00f3n gratuita</span></div>'
          +'</div>'
          +'<a class="df-cta-btn" href="'+ctaHref+'">'
            +'<span>Solicitar cotizaci\u00f3n</span>'
            +'<span class="df-quote-arrow" aria-hidden="true">'+svgIcon(ICON.arrow)+'</span>'
          +'</a>'
          +'<p class="df-cta-note">Sin compromiso \u00b7 Respuesta en menos de 24 horas</p>'
        +'</div>'
      +'</div>';
    if (anchor) anchor.insertAdjacentElement('afterend', sec);
    else document.body.appendChild(sec);
  }

  /* ─────────────────────────────────────────────────────────
     10. REPLACE FOOTER
  ───────────────────────────────────────────────────────── */
  function replaceFooter() {
    if (document.getElementById('df-footer')) return;


    var ftPfx = getSiteRoot();

    var yr = new Date().getFullYear();
    var footer = document.createElement('footer');
    footer.id = 'df-footer';
    footer.innerHTML = '<div class="df-ft-inner">'
      +'<div class="df-ft-top">'
        // ── Brand column ──────────────────────────────────────────────────────
        +'<div class="df-ft-brand">'
          +'<a class="df-ft-logo" href="'+ftPfx+'" title="Dualform \u2014 Inicio">'
            +'<img src="'+ftPfx+'Resources-Img-Vid/home/dualform-logo-background-removed.webp" alt="Dualform" class="df-ft-logo-img">'
          +'</a>'
          +'<div class="df-ft-brand-bar"></div>'
          +'<p class="df-ft-tagline">Manufactura avanzada en impresi\u00f3n 3D e inyecci\u00f3n pl\u00e1stica para industria y dise\u00f1o.</p>'
          +'<div class="df-ft-badges">'
            +'<span>Impresi\u00f3n 3D</span>'
            +'<span>Inyecci\u00f3n</span>'
            +'<span>Dise\u00f1o CAD</span>'
          +'</div>'
        +'</div>'
        // ── Link columns ──────────────────────────────────────────────────────
        +'<div class="df-ft-col"><h4>Servicios</h4><ul>'
          +'<li><a href="'+ftPfx+'impresion-3d/">Impresi\u00f3n 3D</a></li>'
          +'<li><a href="'+ftPfx+'inyeccion-de-plastico/">Inyecci\u00f3n de pl\u00e1stico</a></li>'
          +'<li><a href="'+ftPfx+'servicios/#diseno-cad">Dise\u00f1o 3D</a></li>'
          +'<li><a href="'+ftPfx+'servicios/#prototipado-rapido">Prototipado r\u00e1pido</a></li>'
        +'</ul></div>'
        +'<div class="df-ft-col"><h4>Aplicaciones</h4><ul>'
          +'<li><a href="'+ftPfx+'aplicaciones/#prototipos">Prototipado r\u00e1pido</a></li>'
          +'<li><a href="'+ftPfx+'aplicaciones/#uso-final">Piezas de uso final</a></li>'
          +'<li><a href="'+ftPfx+'industria/#ingenieria">Ingenier\u00eda</a></li>'
          +'<li><a href="'+ftPfx+'industria/#fabricacion">Fabricaci\u00f3n</a></li>'
        +'</ul></div>'
        +'<div class="df-ft-col"><h4>Contacto</h4><ul>'
          +'<li><a href="'+ftPfx+'contacto/">Solicitar cotizaci\u00f3n</a></li>'
          +'<li><a href="'+ftPfx+'contacto/">Soporte t\u00e9cnico</a></li>'
          +'<li><a href="mailto:Dualformindustries@gmail.com">Dualformindustries@gmail.com</a></li>'
          +'<li><a href="tel:+50760398078">+507 6039-8078</a></li>'
          +'<li><span>Río Abajo, Calle 18, entrando por repuestos mundiales #2 diagonal a grupo CUSA, Panama City, Panama 0000</span></li>'
        +'</ul></div>'
      +'</div>'
      +'<hr class="df-ft-divider">'
      +'<div class="df-ft-bottom">'
        +'<span class="df-ft-copy">&copy; '+yr+' Dualform. Todos los derechos reservados.</span>'
        +'<div class="df-ft-legal">'
          +'<a href="'+ftPfx+'privacidad/">Privacidad</a>'
          +'<a href="'+ftPfx+'terminos-de-uso/">Términos de uso</a>'
        +'</div>'
      +'</div>'
    +'</div>';


    document.body.appendChild(footer);
  }

  function run() {
    injectServiciosSection();
    injectTecnologiasFab();
    injectMateriales();
    injectNuestrasTecnologias();
    injectCTA();
    replaceFooter();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
}());
