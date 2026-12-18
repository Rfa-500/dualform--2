window.dfPageInit = function() {
  var mats = {
    'ABS':{ img: '/Resources-Img-Vid/Vectores/ABS%20inyectado.png', tag:'Rígido', title:'ABS', desc:'Buena resistencia al impacto, fácil de procesar, excelente acabado.', uses:['Carcasas electrónicas','Piezas automotrices','Juguetes','Componentes técnicos'] },
    'PP':{ img: '/Resources-Img-Vid/Vectores/Polipropileno.png', tag:'Semi-rígido', title:'Polipropileno (PP)', desc:'Resistencia química, bajo peso y buena fatiga a la flexión.', uses:['Tapas y contenedores','Piezas médicas','Bisagras vivas','Empaque'] },
    'PE':{ img: '/Resources-Img-Vid/Vectores/Polietileno.png', tag:'Flexible', title:'Polietileno (PE)', desc:'Alta resistencia química, bajo costo, ampliamente disponible.', uses:['Contenedores','Empaque','Piezas de bajo costo','Contacto con fluidos'] },
    'Nylon':{ img: '/Resources-Img-Vid/Vectores/nylon.png', tag:'Alta resistencia', title:'Nylon / Poliamida', desc:'Alta resistencia a la abrasión y propiedades mecánicas superiores.', uses:['Engranajes','Piezas de maquinaria','Conectores','Transmisiones'] },
    'PC':{ img: '/Resources-Img-Vid/Vectores/policarbonato.png', tag:'Transparente', title:'Policarbonato (PC)', desc:'Altísimo impacto, transparencia óptica y resistencia térmica.', uses:['Visores','Lentes','Carcasas','Cubiertas de iluminación'] },
    'POM':{ img: '/Resources-Img-Vid/Vectores/Polioximetileno.png', tag:'Alta precisión', title:'POM / Acetal', desc:'Alta rigidez, baja fricción y excelente estabilidad dimensional.', uses:['Engranajes de precisión','Rodamientos','Válvulas','Mecanismos'] },
    'TPU':{ img: '/Resources-Img-Vid/Vectores/tpuinyectado.png', tag:'Flexible', title:'TPU — Poliuretano Termoplástico', desc:'Flexible, resistente al desgaste y aceites. Dureza controlada.', uses:['Sellos','Suelas','Mangos blandos','Amortiguadores'] },
    'Materiales técnicos':{ img: '/Resources-Img-Vid/Vectores/Materiales%20tecnicos.png', tag:'Alta performance', title:'Materiales técnicos especiales', desc:'PPS, PEEK y otros polímeros de alta performance para aplicaciones críticas.', uses:['Aeroespacial','Médico','Alta temperatura','Resistencia química extrema'] },
  };
  var keys = Object.keys(mats), active = keys[0];
  var bar = document.getElementById('inj-chips');
  var panel = document.getElementById('inj-panel');
  if (!bar || !panel) return;
  bar.innerHTML = keys.map(function(k){ return '<button class="df-chip'+(k===active?' active':'')+'" data-key="'+k+'">'+k+'</button>'; }).join('');
  bar.querySelectorAll('.df-chip').forEach(function(btn){
    btn.addEventListener('click', function(){
      active = btn.getAttribute('data-key');
      bar.querySelectorAll('.df-chip').forEach(function(b){ b.classList.remove('active'); });
      btn.classList.add('active'); render();
    });
  });
  function render(){
    var d=mats[active]; panel.classList.add('fading');
    setTimeout(function(){
      panel.innerHTML='<div class="df-mat-panel-info"><span class="df-mat-tag">'+d.tag+'</span><div class="df-mat-title">'+d.title+'</div><p class="df-mat-desc">'+d.desc+'</p><ul class="df-mat-list">'+d.uses.map(function(u){ return '<li>'+u+'</li>'; }).join('')+'</ul></div><div class="df-mat-media"><img class="df-mat-media-img" src="'+d.img+'" alt="'+d.title+'" loading="lazy" decoding="async"></div>';
      panel.classList.remove('fading');
    },160);
  }
  render();
};
