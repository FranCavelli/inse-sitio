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
    'curso-molderia-corte-y-confeccion-anual': [25, ['presencial', 'online']],
    'curso-diseno-y-arquitectura-de-interiores': [21, ['presencial', 'online']],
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
  var CUOTAS_WEB = 3; // la web muestra al menos 3 cuotas sin interés (como el diseño); el sistema de pagos usa su propio ajuste
  var CARRERAS = 3; // categoría "Carreras" del panel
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
    // Con inscripción y cuota cargadas en el panel, el precio total es la matrícula y después van las cuotas mensuales
    if (+m.precio_inscripcion > 0 && cuota > 0 && mod !== 'grabado') {
      var nc = +m.cantidad_cuotas || 0;
      return {
        corto: 'Matrícula ' + pesos(total),
        html: '<div class="nf-pr"><span class="nf-pl">Matrícula</span><b>' + pesos(total) + '</b><div class="nf-alt"><div><small>' + (nc > 1 ? nc + ' cuotas mensuales de' : 'Cuota mensual') + '</small><span>' + pesos(cuota) + '</span></div></div></div>'
      };
    }
    if (cuotas > 1 && mod !== 'grabado') {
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

  // Tarjetas de "Próximos inicios" a partir de las comisiones del panel
  function comisiones(C, c, vivas, cuotas, titulo, tipoL, url) {
    var html = '', n = 0, hechas = {};
    vivas.forEach(function (mod) {
      var m = c.modalidades[mod], pr = precios(c, m, cuotas, mod);
      if (mod === 'grabado') {
        var kg = 'p' + c.id + '~grabado~0';
        C.P[kg] = { t: titulo, tipo: tipoL, img: c.imagen, url: url, p: pr.corto, det: 'Autogestivo 100% online · Empezás cuando quieras' + (m.duracion ? ' · ' + m.duracion : '') };
        C.LV[kg] = [c.id, 'grabado', 0];
        hechas.grabado = 1;
        html += tarjeta(kg, 'Empezás cuando quieras', [['Modalidad', NOMBRE_MOD.grabado]].concat(m.duracion ? [['Duración', m.duracion]] : []), pr.html);
        n++;
        return;
      }
      c.comisiones.filter(function (v) { return v.modalidad === mod; }).forEach(function (v) {
        var k = 'p' + c.id + '~' + mod + '~' + v.id;
        var dias = cap(v.dias_horas || m.dias_horarios);
        C.P[k] = { t: titulo, tipo: tipoL, img: c.imagen, url: url, p: pr.corto, det: (mod === 'presencial' ? 'Presencial' : 'Online en vivo') + (dias ? ' · ' + dias : '') + ' · Inicio ' + fecha(v.inicio) };
        C.LV[k] = [c.id, mod, v.id];
        var dl = [['Días', dias || 'A confirmar'], ['Modalidad', NOMBRE_MOD[mod] || mod]];
        if (m.duracion) dl.push(['Duración', m.duracion]);
        html += tarjeta(k, 'Inicia el ' + fecha(v.inicio), dl, pr.html, v.cupo > 0 && v.cupo <= 5 ? '¡Quedan ' + v.cupo + ' lugares!' : '');
        hechas[mod] = 1;
        n++;
      });
    });
    return { html: html, n: n, hechas: hechas };
  }

  function tipoDe(c) {
    if (c.categoria && c.categoria.id === CARRERAS) return 'Carrera';
    if (c.escuela_verano || (c.categoria && /intensiv/i.test(c.categoria.nombre))) return 'Intensivo';
    if (/taller/i.test(c.titulo)) return 'Taller';
    var ms = Object.keys(c.modalidades || {});
    if (ms.length === 1 && ms[0] === 'grabado') return 'Autogestivo';
    return 'Curso';
  }

  // Cursos activos del panel que se pueden comprar y no tienen ficha en la landing: ficha automática + listado + buscador
  function nuevos(C, data, porId, cuotas) {
    var usados = {};
    Object.keys(FICHAS).forEach(function (k) { usados[FICHAS[k][0]] = 1; });
    var areas = ['Moda', 'Diseño', 'Belleza', 'Fotografía', 'Negocios', 'Comunicación']; // las del buscador de la landing
    var lista = data.cursos.filter(function (c) {
      if (usados[c.id] || !c.modalidades) return false;
      var ms = Object.keys(c.modalidades);
      return ms.indexOf('grabado') > -1 || c.comisiones.length > 0;
    });
    if (!lista.length) return;

    var ultima = $$('.pg').pop(), links = '';
    lista.forEach(function (c) {
      var id = 'c-' + c.id, url = '#' + id, tipo = tipoDe(c);
      var vivas = ['presencial', 'online', 'grabado'].filter(function (m) { return c.modalidades[m]; });
      var r = comisiones(C, c, vivas, cuotas, c.titulo, tipo, url);
      var area = c.categoria && areas.indexOf(c.categoria.nombre) > -1 ? c.categoria.nombre : (c.categoria && /negocio|tecnolog/i.test(c.categoria.nombre) ? 'Negocios' : 'Moda');
      var mods = vivas.map(function (m) { return m === 'grabado' ? 'Autogestivo' : m === 'online' ? 'Online' : 'Presencial'; });
      var prox = c.comisiones[0];
      if (!document.getElementById('pg-' + id)) {
        var pg = document.createElement('div');
        pg.className = 'pg'; pg.id = 'pg-' + id;
        pg.innerHTML = '<section class="nf-hero"><div class="wrap"><div>' +
          '<div class="crumbs"><a href="#inicio">Inicio</a> / <a href="#cursos">Cursos y carreras</a> / <a href="#todos-los-cursos">' + esc(tipo) + '</a></div>' +
          '<h1>' + esc(c.titulo) + '</h1>' + (c.descripcion ? '<p class="nf-hl">' + esc(c.descripcion) + '</p>' : '') +
          '<ul class="nf-facts">' + mods.map(function (m) { return '<li>📍 ' + m + '</li>'; }).join('') + (prox ? '<li>🗓 Inicio ' + esc(fecha(prox.inicio)) + '</li>' : '') + '</ul>' +
          '<div class="nf-cta"><a class="btn btn-pink" href="#' + id + '-inscripcion">Inscribirme</a></div></div>' +
          (c.imagen ? '<div class="nf-himg"><img src="' + esc(c.imagen) + '" alt="' + esc(c.titulo) + '" loading="lazy"></div>' : '') +
          '</div></section>' +
          '<section class="nf" id="' + id + '-inscripcion"><div class="wrap"><span class="eyebrow">Próximos inicios</span><h2>Elegí tu fecha y <span class="brush">anotate</span></h2>' +
          '<div class="nf-car"><div class="nf-inis">' + r.html +
          '<article class="nf-ini nf-soon"><h3>¿Tenés dudas?</h3><p>Escribinos y te contamos todo sobre el curso.</p><a class="btn btn-line" href="https://wa.me/5491126841055?text=' + encodeURIComponent('Hola INSE! Quiero info sobre: ' + c.titulo) + '" target="_blank" rel="noopener">Consultar por WhatsApp</a></article>' +
          '</div><button class="nf-arr nf-prev" type="button" aria-label="Anterior">‹</button><button class="nf-arr nf-next" type="button" aria-label="Siguiente">›</button><div class="nf-dots"></div></div></div></section>';
        ultima.parentNode.insertBefore(pg, ultima.nextSibling);
        ultima = pg;
      } else if (r.n) { // página propia del curso: la arma el servidor, acá van las fechas y precios
        var inis = $('.nf-inis', document.getElementById('pg-' + id)), soon = inis && $('.nf-soon', inis);
        if (inis) inis.innerHTML = r.html + (soon ? soon.outerHTML : '');
      }
      C.M[id] = r.n + 1;
      links += '<a href="' + url + '">' + esc(c.titulo) + '</a>';
      if (window.COURSES && !COURSES.some(function (x) { return x.url === url; })) {
        COURSES.push({ t: c.titulo, area: area, tipo: tipo, url: url, img: c.imagen, mod: mods.join(' · '), mes: prox ? cap(fecha(prox.inicio).replace(/^\d+ de /, '')) : 'Inmediato', clases: '', prof: '', tag: mods[0] || '', tagc: 'green', ph: '', word: '', badge: '' });
      }
    });

    var of = $('.oferta.of-page');
    if (of && !document.getElementById('oferta-panel')) {
      var d = document.createElement('details');
      d.className = 'of-sec'; d.id = 'oferta-panel';
      d.innerHTML = '<summary><span>Nuevos cursos</span><small>Recién abiertos · inscripción abierta</small></summary><div class="of-body"><div class="of-grp"><h4>Inscripción abierta</h4>' + links + '</div></div>';
      of.insertBefore(d, of.firstChild);
    }
    // si se entró directo a la ficha automática, mostrarla ahora que existe
    if (/^#c-\d+/.test(location.hash)) window.dispatchEvent(new HashChangeEvent('hashchange'));
  }

  // Cada curso tiene su dirección propia (/cursos/...): los enlaces de la home llevan ahí
  function direcciones(C, rutas) {
    if (!rutas) return;
    function destino(h) {
      if (rutas[h]) return rutas[h];
      var f = '';
      Object.keys(rutas).forEach(function (k) { if (h.indexOf(k + '-') === 0 && k.length > f.length) f = k; });
      return f ? rutas[f] + '#' + h : '';
    }
    if (window.COURSES) COURSES.forEach(function (c) { c.url = destino(c.url.slice(1)) || c.url; });
    Object.keys(C.P).forEach(function (k) { var u = C.P[k].url || ''; if (u.charAt(0) === '#') C.P[k].url = destino(u.slice(1)) || u; });
    if (window.INSE_FICHA) return; // en la página del curso los enlaces ya vienen resueltos del servidor
    $$('a[href^="#curso-"],a[href^="#c-"]').forEach(function (a) {
      var d = destino(a.getAttribute('href').slice(1));
      if (d) a.setAttribute('href', d);
    });
    function ir() { var d = destino(location.hash.slice(1)); if (d) location.replace(d); }
    window.addEventListener('hashchange', ir);
    ir(); // enlaces viejos del tipo inseschool.com/#curso-...
  }

  function aplicar(data) {
    var C = window.INSE_CART;
    if (!C || !data || !data.cursos) return;
    var porId = {};
    data.cursos.forEach(function (c) { porId[c.id] = c; });
    var cuotas = Math.max(+data.cuotas_sin_interes || 1, CUOTAS_WEB);

    Object.keys(FICHAS).forEach(function (ficha) {
      var f = FICHAS[ficha], c = porId[f[0]], mods = f[1];
      var sec = document.getElementById(ficha + '-inscripcion');
      var vivas = c ? mods.filter(function (m) { return c.modalidades && c.modalidades[m]; }) : [];

      // Curso desactivado en el panel (o sin ninguna de sus modalidades): se ocultan sus tarjetas
      if (!vivas.length) {
        var ruta = (data.rutas || {})[ficha];
        $$('a[href="#' + ficha + '"]' + (ruta ? ',a[href="' + ruta + '"]' : '')).forEach(function (a) { if (a.matches('.ccard,.course,.tal,.oferta a')) a.style.display = 'none'; });
        if (window.COURSES) for (var i = COURSES.length - 1; i >= 0; i--) if (COURSES[i].url === '#' + ficha) COURSES.splice(i, 1);
        if (sec) $$('.nf-ini:not(.nf-soon)', sec).forEach(function (a) {
          a.innerHTML = '<span class="nf-st">Inscripciones cerradas</span><h3>Por ahora no hay fechas abiertas</h3><p>Escribinos y te avisamos del próximo inicio.</p>';
        });
        return;
      }
      if (!sec) return;
      var inis = $('.nf-inis', sec);
      if (!inis) return;

      var base = C.P[ficha + '~0'] || {}, titulo = base.t || c.titulo, tipoL = base.tipo || ((c.categoria && c.categoria.nombre) || '');
      var r = comisiones(C, c, vivas, cuotas, titulo, tipoL, '#' + ficha), html = r.html, n = r.n, hechas = r.hechas;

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

    nuevos(C, data, porId, cuotas);
    direcciones(C, data.rutas);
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
