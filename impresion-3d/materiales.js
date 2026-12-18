(function() {
  var mats = {
    'PLA': { img: '/Resources-Img-Vid/Vectores/Ácido%20poliláctico%20—%20PLA.png', tag: 'Biodegradable · Rígido',
      title: 'PLA — Ácido Poliláctico',
      desc: 'Material de entrada ideal para prototipos de forma, maquetas y piezas de baja carga. Fácil de imprimir, buena definición de detalles.',
      uses: ['Prototipos de forma y ajuste', 'Maquetas de presentación', 'Modelos educativos', 'Piezas decorativas']
    },
    'PETG': { img: '/Resources-Img-Vid/Vectores/Tereftalato%20de%20polietileno%20—%20PETG.png', tag: 'Semi-rígido · Resistente',
      title: 'PETG — Tereftalato de Polietileno',
      desc: 'Excelente balance entre rigidez y tenacidad. Resistente a la humedad, translúcido, ideal para contenedores, protectores y piezas funcionales.',
      uses: ['Contenedores y tapas', 'Protectores de piezas', 'Piezas de uso final ligero', 'Aplicaciones en contacto con alimentos (grado alimenticio)']
    },
    'ABS': { img: '/Resources-Img-Vid/Vectores/Acrilonitrilo%20butadieno%20estireno%20—%20ABS.png', tag: 'Rígido · Alta temperatura',
      title: 'ABS — Acrilonitrilo Butadieno Estireno',
      desc: 'Material técnico con alta resistencia al impacto y buenas propiedades mecánicas. Compatible con acabados superficiales como lija, pintura y acetona.',
      uses: ['Carcasas técnicas', 'Piezas mecanizadas', 'Piezas automotrices', 'Prototipos funcionales de alta resistencia']
    },
    'TPU': { img: '/Resources-Img-Vid/Vectores/Poliuretano%20termoplástico%20—%20TPU.png', tag: 'Flexible · Elástico',
      title: 'TPU — Poliuretano Termoplástico',
      desc: 'Material flexible ideal para juntas, sellos, protectores de impacto y piezas que requieren elasticidad sin perder resistencia.',
      uses: ['Juntas y sellos', 'Mangos y agarre ergonómico', 'Protectores de golpes', 'Piezas con ajuste a presión']
    },
    'Nylon / PA': { img: '/Resources-Img-Vid/Vectores/Nylon%20%20PA.png', tag: 'Alta resistencia · Técnico',
      title: 'Nylon / Poliamida (PA)',
      desc: 'Material técnico con excelente resistencia mecánica, tenacidad y resistencia química. Ideal para piezas industriales de uso final.',
      uses: ['Engranajes y poleas', 'Bujes y rodamientos', 'Piezas estructurales ligeras', 'Componentes de maquinaria']
    },
    'Resinas técnicas': { img: '/Resources-Img-Vid/Vectores/Resinas%20técnicas%20SLA.png', tag: 'Alta precisión · SLA',
      title: 'Resinas técnicas',
      desc: 'Materiales de alta resolución para piezas con detalle fino, superficies suaves y propiedades mecánicas específicas por formulación.',
      uses: ['Prototipos de alta fidelidad', 'Joyería y detalle fino', 'Odontología y medicina', 'Óptica y piezas transparentes']
    },
    'Alta temperatura': { img: '/Resources-Img-Vid/Vectores/Alta%20temperatura.png', tag: 'PEEK · PPS · PC',
      title: 'Materiales de alta temperatura',
      desc: 'Polímeros de alto rendimiento que mantienen sus propiedades mecánicas y dimensionales a temperaturas superiores a 150°C.',
      uses: ['Componentes cerca de motores', 'Piezas automotrices', 'Conectores eléctricos', 'Utillajes de producción']
    },
    'Flexibles': { img: '/Resources-Img-Vid/Vectores/Flexibles.png', tag: 'TPE · Silicona · Goma',
      title: 'Materiales flexibles',
      desc: 'Formulaciones blandas para aplicaciones que requieren absorción de impactos, sellado hermético o movimiento repetitivo.',
      uses: ['Sellos y empaquetaduras', 'Piezas amortiguadoras', 'Suelas y agarre', 'Protectores de equipos electrónicos']
    }
  };

  var keys = Object.keys(mats);
  var active = keys[0];

  function buildChips() {
    var bar = document.getElementById('fdm-chips');
    if (!bar) return;
    bar.innerHTML = keys.map(function(k) {
      return '<button class="df-chip' + (k === active ? ' active' : '') + '" data-key="' + k + '">' + k + '</button>';
    }).join('');
    bar.querySelectorAll('.df-chip').forEach(function(btn) {
      btn.addEventListener('click', function() {
        active = btn.getAttribute('data-key');
        bar.querySelectorAll('.df-chip').forEach(function(b) { b.classList.remove('active'); });
        btn.classList.add('active');
        renderPanel();
      });
    });
  }

  function renderPanel() {
    var panel = document.getElementById('fdm-panel');
    if (!panel) return;
    var d = mats[active];
    panel.classList.add('fading');
    setTimeout(function() {
      panel.innerHTML =
        '<div class="df-mat-panel-info">' +
          '<span class="df-mat-tag">' + d.tag + '</span>' +
          '<div class="df-mat-title">' + d.title + '</div>' +
          '<p class="df-mat-desc">' + d.desc + '</p>' +
          '<ul class="df-mat-list">' + d.uses.map(function(u) { return '<li>' + u + '</li>'; }).join('') + '</ul>' +
        '</div>' +
        '<div class="df-mat-media">' +
          '<img class="df-mat-media-img" src="' + d.img + '" alt="' + d.title + '" loading="lazy" decoding="async">' +
        '</div>';
      panel.classList.remove('fading');
    }, 160);
  }

  function buildFooter() {
    var footer = document.getElementById('df-footer');
    if (!footer) return;
    var yr = new Date().getFullYear();
    footer.innerHTML =
      '<div style="background:#0d0d0d;color:#fff;padding:48px 24px 28px;font-family:Inter,sans-serif;">' +
        '<div style="max-width:1200px;margin:0 auto;">' +
          '<div style="display:flex;flex-wrap:wrap;gap:48px;justify-content:space-between;margin-bottom:40px;">' +
            '<div style="max-width:280px;">' +
              '<a href="../index.html" style="display:inline-block;margin-bottom:12px;">' +
                '<img src="../Resources-Img-Vid/Dualform_logo_background_removed.png" alt="Dualform" style="height:36px;width:auto;object-fit:contain;">' +
              '</a>' +
              '<p style="color:#666;font-size:0.88rem;line-height:1.6;">Manufactura avanzada en impresión 3D e inyección plástica para industria y diseño.</p>' +
            '</div>' +
            '<div><h4 style="font-size:0.8rem;font-weight:600;text-transform:uppercase;letter-spacing:0.08em;color:#555;margin-bottom:16px;">Servicios</h4><ul style="list-style:none;display:flex;flex-direction:column;gap:10px;"><li><a href="../impresion-3d/index.html" style="color:#aaa;font-size:0.88rem;text-decoration:none;">Impresión 3D</a></li><li><a href="../inyeccion-de-plastico/index.html" style="color:#aaa;font-size:0.88rem;text-decoration:none;">Inyección de plástico</a></li><li><a href="../servicios/index.html" style="color:#aaa;font-size:0.88rem;text-decoration:none;">Diseño 3D</a></li></ul></div>' +
            '<div><h4 style="font-size:0.8rem;font-weight:600;text-transform:uppercase;letter-spacing:0.08em;color:#555;margin-bottom:16px;">Contacto</h4><ul style="list-style:none;display:flex;flex-direction:column;gap:10px;"><li><a href="../contacto/index.html" style="color:#aaa;font-size:0.88rem;text-decoration:none;">Solicitar cotización</a></li><li><span style="color:#aaa;font-size:0.88rem;">Dualformindustries@gmail.com</span></li></ul></div>' +
          '</div>' +
          '<div style="border-top:1px solid #1e1e1e;padding-top:20px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;">' +
            '<span style="color:#444;font-size:0.8rem;">&copy; ' + yr + ' Dualform. Todos los derechos reservados.</span>' +
            '<div style="display:flex;gap:20px;"><a href="../privacidad/" style="color:#444;font-size:0.8rem;text-decoration:none;">Privacidad</a><a href="../terminos-de-uso/" style="color:#444;font-size:0.8rem;text-decoration:none;">Términos</a></div>' +
          '</div>' +
        '</div></div>';
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      buildChips();
      renderPanel();
    });
  } else {
    buildChips();
    renderPanel();
  }
})();
