/* Small progressive enhancements for the home; no external runtime. */
(function () {
  'use strict';
  if (!document.body.classList.contains('df-home')) return;

  var stage = document.getElementById('df-machine-stage');
  var motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var pointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  var hero = document.getElementById('df-home-hero');

  if (stage && hero) {
    var warehouse = hero.querySelector('.df-hero-bg-img');
    var light = hero.querySelector('.df-bay-light');
    var object = stage.querySelector('.df-machine-object');
    var controls = stage.querySelector('.df-machine-controls');
    var points = Array.from(stage.querySelectorAll('.df-machine-point'));
    var detail = document.getElementById('df-machine-detail');
    var descriptions = {
      clamp: ['Unidad de cierre', 'La zona donde se aloja el molde.'],
      control: ['Panel de control', 'La interfaz de operación de la máquina.'],
      injection: ['Unidad de inyección', 'El conjunto que alimenta el molde.']
    };

    // A complete, usable still remains if an optional layer cannot be decoded.
    var texture = new Image();
    texture.src = stage.querySelector('.df-machine-panel image').getAttribute('href');
    var layers = Array.from(stage.querySelectorAll('.df-machine-rig img')).concat(texture);
    Promise.all(layers.map(function (img) { return img.decode ? img.decode() : Promise.reject(); })).then(function () {
      stage.classList.add('df-parts-ready');
      controls.hidden = false;
    }).catch(function () { /* Keep the static fallback. */ });

    var hovered = null;
    var selected = null;
    var focused = null;
    var active = null;

    function updatePart() {
      var part = hovered || focused || selected;
      if (part === active) return;
      active = part;
      if (part) {
        object.dataset.activePart = part;
        detail.querySelector('.df-machine-detail-label').textContent = descriptions[part][0];
        detail.querySelector('.df-machine-detail-text').textContent = descriptions[part][1];
      } else {
        object.removeAttribute('data-active-part');
      }
      detail.hidden = !part;
      points.forEach(function (button) {
        button.setAttribute('aria-expanded', String(button.dataset.part === part));
      });
    }

    function closeParts() {
      hovered = focused = selected = null;
      updatePart();
    }

    // Hit areas stay fixed while the mechanism moves behind them.
    points.forEach(function (button) {
      var part = button.dataset.part;
      button.addEventListener('pointerenter', function (event) {
        if (event.pointerType === 'touch') return;
        hovered = part;
        updatePart();
      });
      button.addEventListener('pointerleave', function () {
        hovered = null;
        updatePart();
      });
      button.addEventListener('pointercancel', closeParts);
      button.addEventListener('focus', function () {
        if (!button.matches(':focus-visible')) return;
        hovered = selected = null;
        focused = part;
        updatePart();
      });
      button.addEventListener('blur', function () {
        focused = null;
        if (selected === part) selected = null;
        updatePart();
      });
      button.addEventListener('click', function () {
        // Mouse preview closes on leave. A tap or keyboard activation toggles it.
        if (hovered === part) return;
        selected = selected === part ? null : part;
        focused = null;
        updatePart();
      });
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeParts();
    });
    document.addEventListener('pointerdown', function (event) {
      if (!controls.contains(event.target)) closeParts();
    });

    // Follow the whole banner. Damping is time-based and the frame loop sleeps at rest.
    var frameId = 0;
    var lastTime = 0;
    var x = 0, y = 0, targetX = 0, targetY = 0;
    function paint() {
      if (light) light.style.transform = 'translate3d(' + (x*24).toFixed(2) + '%, ' + (y*16).toFixed(2) + '%, 0) skew(-20deg)';
      if (warehouse) {
        warehouse.style.setProperty('--bay-x', (-x * 10).toFixed(1) + 'px');
        warehouse.style.setProperty('--bay-y', (-y * 5).toFixed(1) + 'px');
      }
      object.style.setProperty('--machine-rx', (-y * 3).toFixed(2) + 'deg');
      object.style.setProperty('--machine-ry', (x * 6).toFixed(2) + 'deg');
      object.style.setProperty('--shadow-x', (-x * 12).toFixed(1) + 'px');
      object.style.setProperty('--reflection-x', (x * 32).toFixed(2) + '%');
    }
    function follow(now) {
      var elapsed = lastTime ? Math.max(0, now - lastTime) : 16;
      var ease = 1 - Math.exp(-elapsed / 100);
      x += (targetX - x) * ease;
      y += (targetY - y) * ease;
      if (Math.max(Math.abs(targetX - x), Math.abs(targetY - y)) < .002) {
        x = targetX;
        y = targetY;
        lastTime = frameId = 0;
      } else {
        lastTime = now;
        frameId = requestAnimationFrame(follow);
      }
      paint();
    }
    function aim(nextX, nextY) {
      targetX = nextX;
      targetY = nextY;
      if (!frameId && (x !== nextX || y !== nextY)) frameId = requestAnimationFrame(follow);
    }
    function reset() {
      cancelAnimationFrame(frameId);
      frameId = lastTime = x = y = targetX = targetY = 0;
      paint();
      closeParts();
    }
    hero.addEventListener('pointermove', function (event) {
      if (motion.matches || !pointer.matches || event.pointerType === 'touch') return;
      var box = hero.getBoundingClientRect();
      aim(2 * (event.clientX - box.left) / box.width - 1,
          2 * (event.clientY - box.top) / box.height - 1);
    }, { passive: true });
    hero.addEventListener('pointerleave', function () { aim(0, 0); });
    hero.addEventListener('pointercancel', reset);
    if (motion.addEventListener) {
      motion.addEventListener('change', reset);
      pointer.addEventListener('change', reset);
    }
    // Short, natural depth on touch screens. Never capture or change the page scroll.
    var sceneFrame = 0;
    function drift() {
      if (!warehouse || sceneFrame) return;
      sceneFrame = requestAnimationFrame(function () {
        sceneFrame = 0;
        var delta = motion.matches || pointer.matches ? 0 : Math.min(1, Math.max(0, window.scrollY / hero.offsetHeight));
        warehouse.style.setProperty('--scroll-push', (1.035 + delta * .045).toFixed(4));
      });
    }
    if ('IntersectionObserver' in window && warehouse) {
      new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) {
          drift();
          window.addEventListener('scroll', drift, {passive:true});
        } else window.removeEventListener('scroll', drift);
      }).observe(hero);
    }
    window.addEventListener('blur', reset);
    document.addEventListener('visibilitychange', function () { if (document.hidden) reset(); });
  }

  // Prepare the whole loop as it approaches. A horizontal swipe can reach
  // duplicate slides before a mobile browser's lazy loading threshold.
  var band = document.getElementById('df-logos-track');
  if (band && 'IntersectionObserver' in window) {
    var preload = new IntersectionObserver(function (entries) {
      if (!entries.some(function (entry) { return entry.isIntersecting; })) return;
      preload.disconnect();
      band.querySelectorAll('img').forEach(function (logo) { logo.loading = 'eager'; });
    }, {rootMargin: '650px 0px'});
    preload.observe(band.parentElement);
  }

  // Reveal only at entry: content never starts hidden or depends on the observer.
  if ('IntersectionObserver' in window && !motion.matches) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('df-reveal');
        observer.unobserve(entry.target);
      });
    }, { threshold: .12 });
    document.querySelectorAll('.df-serv-header, .df-tf-header, .df-mat-header, .df-clientes-header, .df-cta-inner').forEach(function (section) {
      observer.observe(section);
    });
    if (motion.addEventListener) motion.addEventListener('change', function () {
      if (motion.matches) observer.disconnect();
    });
  }
})();
