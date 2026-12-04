/*
 * Cursos desde el panel de INSE (inseschool.com/admin).
 * Lee /api/web/cursos y, en cada ficha de la landing que corresponde a un curso del panel:
 *  - reemplaza "Próximos inicios" por las comisiones abiertas del panel (fecha, días, cupo y precio reales);
 *  - si el curso no tiene comisiones abiertas, deja lo que estaba escrito (se consulta por WhatsApp);
 *  - si el curso está desactivado en el panel, oculta sus tarjetas y cierra la inscripción.
 * Si el panel no responde (o la página se abre fuera de inseschool.com) no cambia nada.
 *
 * FICHAS: id de la ficha en la landing -> [id del curso en el panel, modalidades que muestra].
 * Para sumar una ficha nueva, agregá una línea acá con el id que figura en el panel.
 */
(function () {
  var FICHAS = {
    'curso-molderia-corte-y-confeccion': [83, ['presencial', 'online']],
    'curso-diseno-de-carteras-y-bolsos': [92, ['presencial', 'online']],
    'curso-peinado-y-maquillaje-social': [89, ['presencial', 'online']],
    'curso-diseno-de-escenografia': [74, ['presencial', 'online']],
    'curso-fotografia-basica-e-iluminacion': [67, ['presencial', 'online']],
    'curso-asesoramiento-de-imagen': [85, ['presencial', 'online']],
    'curso-diseno-de-lenceria': [87, ['presencial', 'online']],
    'curso-emprendimiento-y-direccion-de-negocios': [109, ['presencial', 'online']],
    'curso-asesoramiento-de-imagen-y-personal-styling': [1, ['presencial', 'online', 'grabado']],
    'curso-produccion-y-estilismo-de-moda': [27, ['presencial', 'online', 'grabado']],
    'curso-diseno-de-indumentaria-y-textil': [16, ['presencial', 'online', 'grabado']],
    'curso-maquillaje-profesional': [31, ['presencial', 'online']],
    'curso-fotografia-profesional': [50, ['presencial', 'online']],
    'curso-diseno-de-vidrieras-y-visual-merchandising': [17, ['presencial', 'online']],
    'curso-organizacion-de-eventos-integrales': [7, ['presencial', 'online', 'grabado']],
    'curso-taller-de-modelaje-profesional-unisex-para-teens': [80, ['presencial']],
    'curso-taller-de-fotografia-integral-y-creativa-para-teens': [91, ['presencial']],
    'curso-taller-de-diseno-de-indumentaria-para-teens': [103, ['presencial']],
    'curso-taller-de-moda-y-costura-para-teens': [70, ['presencial']],
    'curso-diseno-de-corseteria-autogestivo': [75, ['grabado']],
    'curso-molderia-corte-y-confeccion-autogestivo': [25, ['grabado']],
    'curso-diseno-de-indumentaria-y-textil-autogestivo': [16, ['grabado']],
    'curso-produccion-de-moda-y-personal-styling-autogestivo': [27, ['grabado']],
    'curso-colorimetria-autogestivo': [40, ['grabado']],
    'curso-diseno-de-interiores-autogestivo': [21, ['grabado']],
    'curso-diseno-de-espacios-comerciales-visual-merchandising-autogestivo': [39, ['grabado']]
  };
  var CARRERAS = 3; // categoría "Carreras" del panel: el precio total es la matrícula
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var NOMBRE_MOD = { presencial: 'Presencial · Caballito · Av. Rivadavia 5040', online: 'Online en vivo', grabado: 'Autogestivo 100% online · a tu ritmo' };

  if (!/(^|\.)inseschool\.com$/.test(location.hostname)) return;

  function $(q, c) { return (c || document).querySelector(q); }
  function $$(q, c) { return [].slice.call((c || document).querySelectorAll(q)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pesos(n) { return '$' + Math.round(n).toLocaleString('es-AR'); }
  function fecha(iso) { var p = String(iso).split('-'); return +p[2] + ' de ' + MESES[+p[1] - 1] + ' de ' + p[0]; }
  function cap(s) { s = String(s || '').trim(); return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }

  // Texto de precio corto (carrito) y bloque de precio (ficha)
  function precios(c, m, cuotas, mod) {
    var total = +m.precio_total || 0, cuota = +m.precio_cuota || 0;
    if (!total) return { corto: '', html: '<div class="nf-pr"><span class="nf-pl">Valor</span><b>A confirmar</b></div>' };
    if (c.categoria && c.categoria.id === CARRERAS && cuota > 0 && mod !== 'grabado') {
      return {
        corto: 'Matrícula ' + pesos(total),
        html: '<div class="nf-pr"><span class="nf-pl">Matrícula</span><b>' + pesos(total) + '</b><div class="nf-alt"><div><small>Cuota mensual</small><span>' + pesos(cuota) + '</span></div></div></div>'
      };
    }
    if (cuotas > 1) {
      return {
        corto: cuotas + ' cuotas de ' + pesos(total / cuotas) + ' con tarjeta',
        html: '<div class="nf-pr"><span class="nf-pl">Con tarjeta de crédito</span><b>' + cuotas + ' cuotas de ' + pesos(total / cuotas) + '</b><span class="nf-cu" style="color:var(--pink);font-weight:800">sin interés</span><div class="nf-alt"><div><small>Precio total</small><span>' + pesos(total) + '</span></div></div></div>'
      };
    }
    return { corto: pesos(total), html: '<div class="nf-pr"><span class="nf-pl">Precio</span><b>' + pesos(total) + '</b></div>' };
  }

  function tarjeta(key, titulo, dl, pr, aviso) {
    return '<article class="nf-ini"><span class="nf-st">Inscripciones abiertas</span><h3>' + esc(titulo) + '</h3>' +
      (aviso ? '<p style="color:var(--pink);font-weight:800;margin:-4px 0 8px">' + esc(aviso) + '</p>' : '') +
      '<dl>' + dl.map(function (d) { return '<dt>' + esc(d[0]) + '</dt><dd>' + esc(d[1]) + '</dd>'; }).join('') + '</dl>' +
      pr + '<button class="btn btn-pink add-cart" type="button" data-add="' + key + '">Inscribirme</button></article>';
  }

  function aplicar(data) {
    var C = window.INSE_CART;
    if (!C || !data || !data.cursos) return;
    var porId = {};
    data.cursos.forEach(function (c) { porId[c.id] = c; });
    var cuotas = +data.cuotas_sin_interes || 1;

    Object.keys(FICHAS).forEach(function (ficha) {
      var f = FICHAS[ficha], c = porId[f[0]], mods = f[1];
      var sec = document.getElementById(ficha + '-inscripcion');
      var vivas = c ? mods.filter(function (m) { return c.modalidades && c.modalidades[m]; }) : [];

      // Curso desactivado en el panel (o sin ninguna de sus modalidades): se ocultan sus tarjetas
      if (!vivas.length) {
        $$('a[href="#' + ficha + '"]').forEach(function (a) { if (a.matches('.ccard,.course,.tal')) a.style.display = 'none'; });
        if (sec) $$('.nf-ini:not(.nf-soon)', sec).forEach(function (a) {
          a.innerHTML = '<span class="nf-st">Inscripciones cerradas</span><h3>Por ahora no hay fechas abiertas</h3><p>Escribinos y te avisamos del próximo inicio.</p>';
        });
        return;
      }
      if (!sec) return;
      var inis = $('.nf-inis', sec);
      if (!inis) return;

      var base = C.P[ficha + '~0'] || {}, titulo = base.t || c.titulo, tipoL = base.tipo || ((c.categoria && c.categoria.nombre) || '');
      var html = '', n = 0, hechas = {};
      vivas.forEach(function (mod) {
        var m = c.modalidades[mod], pr = precios(c, m, cuotas, mod);
        if (mod === 'grabado') {
          var kg = 'p' + c.id + '~grabado~0';
          C.P[kg] = { t: titulo, tipo: tipoL, img: c.imagen, url: '#' + ficha, p: pr.corto, det: 'Autogestivo 100% online · Empezás cuando quieras' + (m.duracion ? ' · ' + m.duracion : '') };
          C.LV[kg] = [c.id, 'grabado', 0];
          hechas.grabado = 1;
          html += tarjeta(kg, 'Empezás cuando quieras', [['Modalidad', NOMBRE_MOD.grabado]].concat(m.duracion ? [['Duración', m.duracion]] : []), pr.html);
          n++;
          return;
        }
        c.comisiones.filter(function (v) { return v.modalidad === mod; }).forEach(function (v) {
          var k = 'p' + c.id + '~' + mod + '~' + v.id;
          var dias = cap(v.dias_horas || m.dias_horarios);
          C.P[k] = { t: titulo, tipo: tipoL, img: c.imagen, url: '#' + ficha, p: pr.corto, det: (mod === 'presencial' ? 'Presencial' : 'Online en vivo') + (dias ? ' · ' + dias : '') + ' · Inicio ' + fecha(v.inicio) };
          C.LV[k] = [c.id, mod, v.id];
          var dl = [['Días', dias || 'A confirmar'], ['Modalidad', NOMBRE_MOD[mod] || mod]];
          if (m.duracion) dl.push(['Duración', m.duracion]);
          html += tarjeta(k, 'Inicia el ' + fecha(v.inicio), dl, pr.html, v.cupo > 0 && v.cupo <= 5 ? '¡Quedan ' + v.cupo + ' lugares!' : '');
          hechas[mod] = 1;
          n++;
        });
      });

      // Sin comisiones abiertas en el panel: queda lo escrito en la ficha (consulta por WhatsApp)
      if (!n) return;
      var quedan = '';
      $$('.nf-ini:not(.nf-soon)', inis).forEach(function (a) {
        var b = $('[data-add]', a), det = b && C.P[b.dataset.add] ? C.P[b.dataset.add].det : '';
        var mod = /^Presencial/i.test(det) ? 'presencial' : /^Online/i.test(det) ? 'online' : /^Autogest/i.test(det) ? 'grabado' : '';
        if (!mod || !hechas[mod]) quedan += a.outerHTML;
      });
      var soon = $('.nf-soon', inis);
      inis.innerHTML = html + quedan + (soon ? soon.outerHTML : '');
      C.M[ficha] = n + 1; // el "+" de las tarjetas lleva a elegir fecha
    });

    C.render();
    document.dispatchEvent(new CustomEvent('inse:panel', { detail: data }));
  }

  function cargar() {
    fetch('/api/web/cursos', { credentials: 'same-origin' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(aplicar)
      .catch(function (e) { if (window.console) console.warn('Panel INSE no disponible, se muestran los datos de la página.', e); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', cargar); else cargar();
})();
