window.dfPageInit = function() {
  var mats = {
    'PLA': { img: '/Resources-Img-Vid/home/acido-polilactico-pla.webp', tag: 'Biodegradable · Rígido',
      title: 'PLA — Ácido Poliláctico',
      desc: 'Material de entrada ideal para prototipos de forma, maquetas y piezas de baja carga. Fácil de imprimir, buena definición de detalles.',
      uses: ['Prototipos de forma y ajuste', 'Maquetas de presentación', 'Modelos educativos', 'Piezas decorativas']
    },
    'PETG': { img: '/Resources-Img-Vid/home/tereftalato-de-polietileno-petg.webp', tag: 'Semi-rígido · Resistente',
      title: 'PETG — Tereftalato de Polietileno',
      desc: 'Excelente balance entre rigidez y tenacidad. Resistente a la humedad, translúcido, ideal para contenedores, protectores y piezas funcionales.',
      uses: ['Contenedores y tapas', 'Protectores de piezas', 'Piezas de uso final ligero', 'Aplicaciones en contacto con alimentos (grado alimenticio)']
    },
    'ABS': { img: '/Resources-Img-Vid/home/acrilonitrilo-butadieno-estireno-abs.webp', tag: 'Rígido · Alta temperatura',
      title: 'ABS — Acrilonitrilo Butadieno Estireno',
      desc: 'Material técnico con alta resistencia al impacto y buenas propiedades mecánicas. Compatible con acabados superficiales como lija, pintura y acetona.',
      uses: ['Carcasas técnicas', 'Piezas mecanizadas', 'Piezas automotrices', 'Prototipos funcionales de alta resistencia']
    },
    'TPU': { img: '/Resources-Img-Vid/home/poliuretano-termoplastico-tpu.webp', tag: 'Flexible · Elástico',
      title: 'TPU — Poliuretano Termoplástico',
      desc: 'Material flexible ideal para juntas, sellos, protectores de impacto y piezas que requieren elasticidad sin perder resistencia.',
      uses: ['Juntas y sellos', 'Mangos y agarre ergonómico', 'Protectores de golpes', 'Piezas con ajuste a presión']
    },
    'Nylon / PA': { img: '/Resources-Img-Vid/home/nylon-pa.webp', tag: 'Alta resistencia · Técnico',
      title: 'Nylon / Poliamida (PA)',
      desc: 'Material técnico con excelente resistencia mecánica, tenacidad y resistencia química. Ideal para piezas industriales de uso final.',
      uses: ['Engranajes y poleas', 'Bujes y rodamientos', 'Piezas estructurales ligeras', 'Componentes de maquinaria']
    },
    'Resinas técnicas': { img: '/Resources-Img-Vid/home/resinas-tecnicas-sla.webp', tag: 'Alta precisión · SLA',
      title: 'Resinas técnicas',
      desc: 'Materiales de alta resolución para piezas con detalle fino, superficies suaves y propiedades mecánicas específicas por formulación.',
      uses: ['Prototipos de alta fidelidad', 'Joyería y detalle fino', 'Odontología y medicina', 'Óptica y piezas transparentes']
    },
    'Alta temperatura': { img: '/Resources-Img-Vid/home/alta-temperatura.webp', tag: 'PEEK · PPS · PC',
      title: 'Materiales de alta temperatura',
      desc: 'Polímeros de alto rendimiento que mantienen sus propiedades mecánicas y dimensionales a temperaturas superiores a 150°C.',
      uses: ['Componentes cerca de motores', 'Piezas automotrices', 'Conectores eléctricos', 'Utillajes de producción']
    },
    'Flexibles': { img: '/Resources-Img-Vid/home/flexibles.webp', tag: 'TPE · Silicona · Goma',
      title: 'Materiales flexibles',
      desc: 'Formulaciones blandas para aplicaciones que requieren absorción de impactos, sellado hermético o movimiento repetitivo.',
      uses: ['Sellos y empaquetaduras', 'Piezas amortiguadoras', 'Suelas y agarre', 'Protectores de equipos electrónicos']
    }
  };

  window.dfChips('fdm-chips', 'fdm-panel', mats, true);
};
