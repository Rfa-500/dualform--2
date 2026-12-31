/* Dualform · Interior interactions shared by the process, catalogue and contact pages.
   The existing WebGL renderer and its fallback remain the sole owners of the assembly. */
(() => {
  'use strict';
  const make = (tag, name, text) => {
    const node = document.createElement(tag);
    if (name) node.className = name;
    if (text) node.textContent = text;
    return node;
  };
  const icon = path => {
    const ns='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(ns,'svg');
    const glyph=document.createElementNS(ns,'path');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    glyph.setAttribute('d',path);
    svg.append(glyph);
    return svg;
  };
  const control=(label,glyph,fn)=>{
    const button=make('button','at-tool');
    button.type='button';
    button.setAttribute('aria-label',label);
    button.title=label;
    button.append(icon(glyph));
    button.addEventListener('click',fn);
    return button;
  };
  const expand='M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6';
  function panel(parent, id, name) {
    const dialog=make('dialog','at-dialog '+id);
    dialog.setAttribute('aria-label',name);
    const close=control('Cerrar vista ampliada','M5 5l14 14M19 5 5 19',()=>dialog.close());
    close.autofocus=true;
    dialog.append(close);
    dialog.addEventListener('click',e=>{
      if (e.target!==dialog) return;
      const box=dialog.getBoundingClientRect();
      if (e.clientX<box.left || e.clientY<box.top || e.clientX>box.right || e.clientY>box.bottom) dialog.close();
    });
    parent.append(dialog);
    return dialog;
  }
  const supportsDialog=typeof HTMLDialogElement!=='undefined' && typeof HTMLDialogElement.prototype.showModal==='function';

  // Projected markers and the canvas keep the same coordinate system when enlarged.
  const hero=document.querySelector('.df-hero');
  const stage=hero?.querySelector('[data-assembly]');
  if (stage && supportsDialog && 'ResizeObserver' in window) {
    const dialog=panel(hero,'at-inspect',stage.querySelector('img').alt);
    const slot=make('div','at-slot');
    stage.before(slot);
    const trigger=control('Ampliar modelo',expand,()=>{
      dialog.append(stage);
      dialog.showModal();
    });
    trigger.setAttribute('aria-haspopup','dialog');
    slot.append(stage,trigger);
    dialog.addEventListener('close',()=>{
      slot.prepend(stage);
      trigger.focus({preventScroll:true});
    });
  }

  // Use the original responsive sources. The preview never loads a second gallery.
  const photos=Array.from(document.querySelectorAll('.df-card-image > img'));
  if (photos.length && supportsDialog) {
    const gallery=panel(document.body,'at-gallery','Galería de piezas y procesos');
    const figure=make('figure'), image=make('img'), area=make('div','at-caption');
    const label=make('figcaption');
    label.setAttribute('aria-live','polite');
    const controls=make('div','at-controls');
    let index=0;
    function show(at){
      index=(at+photos.length)%photos.length;
      const source=photos[index];
      const item=source.closest('.df-two-col,.df-card,.df-app-card,.df-service-card,.df-industry-item');
      const title=item?.querySelector('h2,h3')?.textContent.trim();
      image.alt=source.alt;
      image.sizes='(max-width: 980px) 100vw, 960px';
      image.srcset=source.srcset;
      image.src=source.src;
      label.textContent=title || source.alt;
      gallery.scrollTop=0;
    }
    const previous=()=>show(index-1),next=()=>show(index+1);
    controls.append(control('Imagen anterior','M15 5l-7 7 7 7',previous),control('Imagen siguiente','M9 5l7 7-7 7',next));
    area.append(label);
    if(photos.length>1)area.append(controls);
    figure.append(image,area);
    gallery.append(figure);
    gallery.addEventListener('keydown',event=>{
      if(event.key==='ArrowLeft')previous();
      if(event.key==='ArrowRight')next();
    });
    let gesture;
    image.draggable=false;
    image.addEventListener('pointerdown',e=>{
      if(!e.isPrimary)return;
      gesture=[e.clientX,e.clientY];
      image.setPointerCapture(e.pointerId);
    });
    image.addEventListener('pointercancel',()=>gesture=null);
    image.addEventListener('pointerup',e=>{
      if(!gesture||!e.isPrimary)return;
      const x=e.clientX-gesture[0],y=e.clientY-gesture[1];gesture=null;
      if(Math.abs(x)>50 && Math.abs(y)<Math.abs(x))show(index+(x<0?1:-1));
    });
    photos.forEach((source,i)=>{
      const trigger=control('Ampliar imagen de '+source.alt,expand,()=>{
        show(i);
        gallery.showModal();
      });
      trigger.setAttribute('aria-haspopup','dialog');
      source.parentElement.append(trigger);
    });
  }

  // Only trusted material and process combinations may suggest a note. A visitor
  // can replace it, and the form's existing validation and submission stay intact.
  const form=document.getElementById('cotizacion-form');
  if(form){
    const params=new URLSearchParams(location.search);
    const method=params.get('proceso'),material=params.get('material');
    const pairs={fdm:['PLA','PETG','ABS','TPU','Nylon / PA','Resinas SLA','Alta temperatura','Flexibles'],
                 inyeccion:['ABS','PP','PE','Nylon / PA','PC','POM','TPU','Técnicos']};
    const message=form.elements.namedItem('mensaje');
    if(params.get('servicio')==='materiales' && (method==='fdm'||method==='inyeccion')
       && pairs[method].includes(material) && message && !message.value){
      const technique=method==='fdm'?'impresión 3D':'inyección de plástico';
      message.value='Me interesa fabricar una pieza mediante '+technique+'. Seleccioné «'+material+'» en el catálogo. ';
    }
  }

  const legal=document.querySelector('.df-legal-card');
  if(legal){
    const links=make('nav','at-toc');
    links.setAttribute('aria-label','Secciones del documento');
    const entries=Array.from(legal.querySelectorAll('.df-legal-item'));
    entries.forEach((entry,i)=>{
      const name=entry.querySelector('h2')?.textContent.replace(/^\s*\d+\.\s*/,'');
      if(!name)return;
      if(!entry.id)entry.id='apartado-'+(i+1);
      const a=make('a','',name);
      a.href='#'+entry.id;
      links.append(a);
    });
    if(links.children.length){
      const nav=make('details','at-index');
      const desktop=matchMedia('(min-width: 901px)');
      nav.open=desktop.matches;
      desktop.addEventListener?.('change',()=>nav.open=desktop.matches);
      nav.append(make('summary','','En esta página'),links);
      legal.before(nav);
      document.querySelector('.df-legal-section').classList.add('at-indexed');
      links.addEventListener('click',event=>{
        if(event.target.closest('a')&&!desktop.matches)nav.open=false;
      });
      if(/^#apartado-\d+$/.test(location.hash))document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'});
    }
  }
})();
