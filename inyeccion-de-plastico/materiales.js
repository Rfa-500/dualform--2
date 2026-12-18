window.dfPageInit = function() {
  var mats = {
    'ABS':{ img: '/Resources-Img-Vid/home/abs-inyectado.webp', tag:'Rígido', title:'ABS', desc:'Buena resistencia al impacto, fácil de procesar, excelente acabado.', uses:['Carcasas electrónicas','Piezas automotrices','Juguetes','Componentes técnicos'] },
    'PP':{ img: '/Resources-Img-Vid/home/polipropileno.webp', tag:'Semi-rígido', title:'Polipropileno (PP)', desc:'Resistencia química, bajo peso y buena fatiga a la flexión.', uses:['Tapas y contenedores','Piezas médicas','Bisagras vivas','Empaque'] },
    'PE':{ img: '/Resources-Img-Vid/home/polietileno.webp', tag:'Flexible', title:'Polietileno (PE)', desc:'Alta resistencia química, bajo costo, ampliamente disponible.', uses:['Contenedores','Empaque','Piezas de bajo costo','Contacto con fluidos'] },
    'Nylon':{ img: '/Resources-Img-Vid/home/nylon.webp', tag:'Alta resistencia', title:'Nylon / Poliamida', desc:'Alta resistencia a la abrasión y propiedades mecánicas superiores.', uses:['Engranajes','Piezas de maquinaria','Conectores','Transmisiones'] },
    'PC':{ img: '/Resources-Img-Vid/home/policarbonato.webp', tag:'Transparente', title:'Policarbonato (PC)', desc:'Altísimo impacto, transparencia óptica y resistencia térmica.', uses:['Visores','Lentes','Carcasas','Cubiertas de iluminación'] },
    'POM':{ img: '/Resources-Img-Vid/home/polioximetileno.webp', tag:'Alta precisión', title:'POM / Acetal', desc:'Alta rigidez, baja fricción y excelente estabilidad dimensional.', uses:['Engranajes de precisión','Rodamientos','Válvulas','Mecanismos'] },
    'TPU':{ img: '/Resources-Img-Vid/home/tpuinyectado.webp', tag:'Flexible', title:'TPU — Poliuretano Termoplástico', desc:'Flexible, resistente al desgaste y aceites. Dureza controlada.', uses:['Sellos','Suelas','Mangos blandos','Amortiguadores'] },
    'Materiales técnicos':{ img: '/Resources-Img-Vid/home/materiales-tecnicos.webp', tag:'Alta performance', title:'Materiales técnicos especiales', desc:'PPS, PEEK y otros polímeros de alta performance para aplicaciones críticas.', uses:['Aeroespacial','Médico','Alta temperatura','Resistencia química extrema'] },
  };
  window.dfChips('inj-chips', 'inj-panel', mats, true);
};
