// Shared interactions. Links stay native, including on touch and without JS.
(function () {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(any-hover: hover) and (any-pointer: fine)');
  const action = '.df-btn,.df-hero-cta,.df-cta-btn,.df-tf-btn,.df-cta-chips a,.df-serv-card-link,.df-mob-cta a';
  const surface = '.df-card,.df-service-card,.df-app-card,.df-industry-item,.df-two-col,.df-tf-card,.df-serv-card,#df-cta-contact,.df-cta-banner,.df-legal-close,.df-hero-brief';
  function init() {
    const footer = document.getElementById('df-footer');
    if (footer && footer.querySelector('.df-ft-bottom')) {
      const back = document.createElement('button');
      back.type = 'button';
      back.className = 'df-up';
      back.innerHTML = 'Volver arriba <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V4m-7 7 7-7 7 7"/></svg>';
      back.addEventListener('click', () => {
        const home = document.getElementById('df-logo-link');
        if (home) home.focus({preventScroll: true});
        window.scrollTo({top:0, behavior: reduced.matches ? 'instant' : 'smooth'});
      });
      footer.querySelector('.df-ft-bottom').append(back);
    }

    // Draw at most one local reflection per frame, never reposition a hit area.
    let frame = 0, sample;
    const clear = node => {
      node.classList.remove('df-tracking');
      node.style.removeProperty('--df-px');
      node.style.removeProperty('--df-py');
      node.style.removeProperty('--df-dx');
      node.style.removeProperty('--df-dy');
    };
    function track(e) {
      if (e.pointerType === 'touch' || !fine.matches || reduced.matches) return;
      sample = e;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const {target, clientX:x, clientY:y} = sample;
        sample = null;
        const nodes = [target.closest(action), target.closest(surface)].filter(el => el && el.matches(':hover'));
        const boxes = nodes.map(el => el.getBoundingClientRect());
        nodes.forEach((el, i) => {
          const b = boxes[i];
          if (!b.width || !b.height) return;
          const dx = Math.max(-.5, Math.min(.5, (x-b.left)/b.width-.5));
          const dy = Math.max(-.5, Math.min(.5, (y-b.top)/b.height-.5));
          el.style.setProperty('--df-px',(50+dx*100).toFixed(1)+'%');
          el.style.setProperty('--df-py',(50+dy*100).toFixed(1)+'%');
          el.style.setProperty('--df-dx',dx.toFixed(3));
          el.style.setProperty('--df-dy',dy.toFixed(3));
          el.classList.add('df-tracking');
        });
      });
    }
    document.querySelectorAll(action+','+surface).forEach(el => {
      el.addEventListener('pointermove',track,{passive:true});
      el.addEventListener('pointerleave',() => clear(el));
      el.addEventListener('pointercancel',() => clear(el));
    });
    function reset() {
      cancelAnimationFrame(frame);
      sample = null;
      frame = 0;
      document.querySelectorAll('.df-tracking').forEach(clear);
    }
    window.addEventListener('blur',reset);
    if (reduced.addEventListener) reduced.addEventListener('change',reset);

    // Feedback starts on contact, even when navigation is immediate.
    document.addEventListener('pointerdown', e => {
      if (e.button !== 0 || reduced.matches || !Element.prototype.animate) return;
      const button = e.target.closest(action);
      if (!button || button.matches(':disabled, [type=submit]')) return;
      const box = button.getBoundingClientRect();
      const circle = document.createElement('span');
      circle.className = 'df-press-wave';
      circle.setAttribute('aria-hidden','true');
      const size = Math.max(box.width,box.height)*2.1;
      Object.assign(circle.style,{width:size+'px',height:size+'px',left:(e.clientX-box.left-size/2)+'px',top:(e.clientY-box.top-size/2)+'px'});
      button.append(circle);
      const wave = circle.animate([{opacity:.21,transform:'scale(.03)'},{opacity:0,transform:'scale(1)'}],
        {duration:480,easing:'cubic-bezier(.2,.62,.32,1)'});
      wave.oncancel = wave.onfinish = () => circle.remove();
    }, {passive:true});

    const rail = document.querySelector('.df-sectors-grid');
    if (rail) {
      const meter = document.querySelector('.df-sector-meter');
      function measure() {
        const range = rail.scrollWidth - rail.clientWidth;
        meter.hidden = range < 2;
        rail.tabIndex = range < 2 ? -1 : 0;
        meter.style.setProperty('--df-thumb',100*rail.clientWidth/rail.scrollWidth+'%');
        meter.style.setProperty('--df-offset',100*Math.min(range,Math.max(0,rail.scrollLeft))/rail.scrollWidth+'%');
      }
      rail.addEventListener('scroll', measure, {passive:true});
      if ('ResizeObserver' in window) new ResizeObserver(measure).observe(rail);
      else window.addEventListener('resize',measure);
      measure();
    }

    // Entry transitions only decorate existing content, including with JS disabled.
    if ('IntersectionObserver' in window && !reduced.matches) {
      const enter = new IntersectionObserver(entries => {
        for (const {target,isIntersecting} of entries) {
          if (!isIntersecting) continue;
          target.classList.add('df-arrived');
          enter.unobserve(target);
        }
      },{threshold:.08});
      document.querySelectorAll('.df-sectors-grid,.df-tf-card,.df-quote-layers,.df-ft-top').forEach(el=>enter.observe(el));
    }
  }
  // Internal pages build their footer on DOMContentLoaded.
  if (document.readyState === 'complete') init();
  else document.addEventListener('DOMContentLoaded', () => requestAnimationFrame(init), {once:true});
}());
