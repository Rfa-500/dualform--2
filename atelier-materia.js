(() => {
  'use strict';
  const section = document.querySelector('#materiales.am');
  if (!section) return;

  const materials = [
    {"method":"fdm","label":"PLA","name":"Ácido poliláctico (PLA)","intro":"Para comprobar la forma y el encaje de un diseño antes de fabricarlo, el PLA reproduce detalles finos a bajo costo.","uses":["Maquetas","Prototipos de ajuste","Modelos educativos"],"asset":"acido-polilactico-pla.webp","purpose":"Comprobar el encaje","alt":"Filamento y prototipos de PLA"},
    {"method":"fdm","label":"PETG","name":"PETG","intro":"Si la pieza estará expuesta a la humedad, el PETG combina rigidez y resistencia a golpes y admite acabados translúcidos.","uses":["Contenedores","Tapas","Protectores"],"asset":"tereftalato-de-polietileno-petg.webp","purpose":"Resistir la humedad","alt":"Piezas transparentes y bobina de PETG"},
    {"method":"fdm","label":"ABS","name":"ABS para impresión 3D","intro":"Una buena opción para probar una carcasa que recibirá golpes y que después quieras lijar, mecanizar o pintar.","uses":["Carcasas técnicas","Prototipos funcionales","Piezas automotrices"],"asset":"acrilonitrilo-butadieno-estireno-abs.webp","purpose":"Lijar y pintar la pieza","alt":"Carcasa, cubo aligerado y filamento negro de ABS"},
    {"method":"fdm","label":"TPU","name":"Poliuretano termoplástico (TPU)","intro":"Su elasticidad permite que una pieza se doble y recupere su forma, incluso cuando el uso diario la expone al roce.","uses":["Juntas","Mangos ergonómicos","Protectores de impacto"],"asset":"poliuretano-termoplastico-tpu.webp","purpose":"Recuperar su forma","alt":"Piezas flexibles y fuelle de TPU"},
    {"method":"fdm","label":"Nylon / PA","name":"Nylon o poliamida","intro":"Combina resistencia mecánica y baja fricción para probar piezas que giran o se deslizan en contacto con otras.","uses":["Engranajes","Poleas","Bujes"],"asset":"nylon-pa.webp","purpose":"Girar con poca fricción","alt":"Engranajes y soportes de nylon","caption":"Nylon"},
    {"method":"fdm","label":"Resinas SLA","name":"Resinas técnicas para SLA","intro":"Cuando importa el acabado de cerca, la impresión en resina reproduce relieves pequeños y deja superficies lisas.","uses":["Prototipos de detalle","Modelos de joyería","Piezas transparentes"],"asset":"resinas-tecnicas-sla.webp","purpose":"Reproducir detalles finos","alt":"Piezas detalladas y resina para impresión SLA","caption":"SLA"},
    {"method":"fdm","label":"Alta temperatura","name":"Polímeros de alta temperatura","intro":"Si la pieza trabaja cerca de una fuente de calor, conviene elegir el polímero según la temperatura y la carga que debe soportar.","uses":["Conectores eléctricos","Útiles de producción","Piezas cercanas a motores"],"asset":"alta-temperatura.webp","purpose":"Trabajar a alta temperatura","alt":"Componentes de polímeros resistentes al calor","caption":"Alta temp."},
    {"method":"fdm","label":"Flexibles","name":"Materiales flexibles","intro":"La elección de la dureza depende de si la pieza debe amortiguar un golpe, sellar una unión o doblarse repetidamente.","uses":["Sellos","Amortiguadores","Protectores de equipos"],"asset":"flexibles.webp","purpose":"Amortiguar impactos","alt":"Ejemplos de estructuras y juntas flexibles"},
    {"method":"inyeccion","label":"ABS","name":"ABS para inyección","intro":"Su resistencia a los golpes y la facilidad para darle color lo hacen útil en series de piezas con superficies visibles.","uses":["Carcasas electrónicas","Piezas de interior de vehículos","Accesorios"],"asset":"abs-inyectado.webp","purpose":"Resistir golpes","alt":"Gránulos negros y carcasas de ABS inyectado"},
    {"method":"inyeccion","label":"PP","name":"Polipropileno (PP)","intro":"Ligero y resistente a la flexión repetida, permite moldear una tapa y su bisagra juntas en una sola pieza.","uses":["Tapas abatibles","Bisagras integradas","Envases industriales"],"asset":"polipropileno.webp","purpose":"Flexionarse repetidamente","alt":"Piezas de polipropileno y granza"},
    {"method":"inyeccion","label":"PE","name":"Polietileno (PE)","intro":"Para envases y conexiones ligeras, el polietileno ofrece flexibilidad y resistencia al contacto con muchos productos químicos.","uses":["Contenedores","Conexiones de tubería","Piezas de empaque"],"asset":"polietileno.webp","purpose":"Fabricar envases flexibles","alt":"Juntas, cubiertas y piezas de polietileno"},
    {"method":"inyeccion","label":"Nylon / PA","name":"Nylon inyectado","intro":"Su resistencia al desgaste y al esfuerzo repetido lo hace útil para fabricar en serie componentes que transmiten movimiento.","uses":["Poleas","Engranajes","Bujes"],"asset":"nylon.webp","purpose":"Transmitir movimiento","alt":"Engranajes y soportes de nylon inyectado","caption":"Nylon"},
    {"method":"inyeccion","label":"PC","name":"Policarbonato (PC)","intro":"Su transparencia y resistencia a los impactos permiten observar el interior de un equipo a través de una cubierta protectora.","uses":["Visores","Lentes","Cubiertas de iluminación"],"asset":"policarbonato.webp","purpose":"Ver a través de la pieza","alt":"Piezas y tapas de policarbonato"},
    {"method":"inyeccion","label":"POM","name":"Acetal o polioximetileno (POM)","intro":"La baja fricción y la estabilidad de sus dimensiones ayudan a mantener el ajuste entre piezas móviles de precisión.","uses":["Guías deslizantes","Rodillos","Engranajes de precisión"],"asset":"polioximetileno.webp","purpose":"Deslizarse con precisión","alt":"Conjunto de piezas de acetal"},
    {"method":"inyeccion","label":"TPU","name":"TPU para inyección","intro":"La dureza se puede ajustar para conseguir el agarre o la elasticidad que requiere la pieza, con buen acabado superficial.","uses":["Empuñaduras","Juntas de precisión","Suelas técnicas"],"asset":"tpuinyectado.webp","purpose":"Mejorar el agarre","alt":"Cubiertas y juntas de TPU inyectado"},
    {"method":"inyeccion","label":"Técnicos","name":"Plásticos de ingeniería","intro":"Para piezas sometidas a calor, esfuerzo o sustancias químicas, evaluamos opciones como PPS o PEEK según el entorno de trabajo.","uses":["Componentes electrónicos","Piezas de alta exigencia térmica","Piezas en contacto con químicos"],"asset":"materiales-tecnicos.webp","purpose":"Resistir calor o químicos","alt":"Engranajes y carcasas de plásticos de ingeniería"}
  ];
  const find = selector => section.querySelector(selector);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const methods = [...section.querySelectorAll('[data-am-process]')];
  const samples = find('.am-samples');
  const purpose = find('.am-finder select');
  const main = find('.am-main');
  const facts = find('.am-facts');
  const zoom = find('.am-view');
  const expand = find('.am-enlarge');
  const remembered = { fdm: 0, inyeccion: 0 };
  const src = item => '/Resources-Img-Vid/home/' + item.asset;
  let method;
  let available;

  function animate(element) {
    if (reduced.matches || !element.animate || !element.getAnimations) return;
    element.getAnimations().filter(a => a.id === 'am-enter').forEach(a => a.cancel());
    element.animate([{ opacity: .36, transform: 'translateY(5px)' }, { opacity:1, transform: 'none' }],
      { id:'am-enter', duration:360, easing:'cubic-bezier(.2,.75,.22,1)' });
  }

  function showSelection(item, animateChange) {
    if (main.getAttribute('src') !== src(item)) {
      main.src = src(item);
      main.alt = item.alt;
      if (animateChange) animate(main);
    }
    find('.am-facts h3').textContent = item.name;
    find('.am-facts p').textContent = item.intro;
    find('.am-facts ul').replaceChildren(...item.uses.map(use => {
      const li = document.createElement('li');
      li.textContent = use;
      return li;
    }));
    find('.am-ask').href = '/contacto/?' + new URLSearchParams({
      servicio:'materiales', material:item.label, proceso:method
    }) + '#solicitud';
    if (zoom.open) showLarge(item);
    if (animateChange) animate(facts);
  }

  function select(index, animateChange = true) {
    remembered[method] = index;
    purpose.selectedIndex = index;
    Array.from(samples.children).forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === index));
    });
    const active = samples.children[index];
    if (samples.scrollWidth > samples.clientWidth) {
      const target = active.getBoundingClientRect();
      const rail = samples.getBoundingClientRect();
      if (target.left < rail.left || target.right > rail.right) {
        samples.scrollTo({
          left: samples.scrollLeft + target.left - rail.left - (rail.width - target.width) / 2,
          behavior: reduced.matches || !animateChange ? 'instant' : 'smooth'
        });
      }
    }
    showSelection(available[index], animateChange);
  }

  function chooseProcess(requested) {
    if (requested === method) return;
    const initial = !method;
    method = requested;
    methods.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.amProcess === method)));
    available = materials.filter(item => item.method === method);
    purpose.replaceChildren(...available.map((item, i) => new Option(item.purpose, String(i))));
    samples.replaceChildren(...available.map((item, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      const thumb = document.createElement('img');
      thumb.alt = '';
      thumb.width = thumb.height = 56;
      thumb.loading = 'lazy';
      thumb.decoding = 'async';
      thumb.src = src(item);
      button.append(thumb, item.caption || item.label);
      if (item.caption) button.setAttribute('aria-label', item.label);
      button.addEventListener('click', () => select(i));
      return button;
    }));
    select(remembered[method], !initial);
  }

  function showLarge(item) {
    const image = find('.am-zoom img');
    image.src = src(item);
    image.alt = item.alt;
    find('#am-caption').textContent = item.name;
    animate(image);
  }

  function step(delta) {
    select((remembered[method] + delta + available.length) % available.length);
  }

  if (typeof zoom.showModal === 'function') {
    expand.hidden = false;
    find('.am-plate').addEventListener('click', () => {
      expand.focus({ preventScroll: true });
      zoom.showModal();
      showLarge(available[remembered[method]]);
    });
    find('.am-close').addEventListener('click', () => zoom.close());
    section.querySelectorAll('[data-am-step]').forEach(b => {
      b.addEventListener('click', () => step(Number(b.dataset.amStep)));
    });
    zoom.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        step(e.key === 'ArrowRight' ? 1 : -1);
      }
    });
    const large = find('.am-zoom img');
    let touch;
    large.addEventListener('touchstart', e => {
      touch = e.touches.length === 1 ? e.touches[0] : null;
    }, { passive:true });
    large.addEventListener('touchend', e => {
      if (!touch || e.touches.length) return;
      const delta = e.changedTouches[0].clientX - touch.clientX;
      const dy = e.changedTouches[0].clientY - touch.clientY;
      if (Math.abs(delta) > 48 && Math.abs(delta) > Math.abs(dy) * 1.5) {
        step(delta > 0 ? -1 : 1);
      }
      touch = null;
    }, { passive:true });
    zoom.addEventListener('click', e => {
      if (e.target === zoom) zoom.close();
    });
  }
  samples.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    step(e.key === 'ArrowRight' ? 1 : -1);
    samples.children[remembered[method]].focus({preventScroll:true});
  });
  purpose.addEventListener('change', () => select(purpose.selectedIndex));
  methods.forEach(b => b.addEventListener('click', () => chooseProcess(b.dataset.amProcess)));
  [find('.am-process'), find('.am-finder'), samples].forEach(el => { el.hidden = false; });
  chooseProcess('fdm');
})();
