/**
 * INSE – Pagos online con Mercado Pago (Checkout Pro)
 * Google Apps Script publicado como aplicación web.
 *
 * Qué hace:
 *  1. checkout:  recibe el carrito del sitio, toma los precios del catálogo publicado
 *                en inseschool.com (nunca los que manda el navegador) y crea el pago
 *                en Mercado Pago. Devuelve el link para pagar.
 *  2. webhook:   Mercado Pago avisa cada pago. Si está aprobado, envía un mail a
 *                CONFIG.EMAIL_AVISOS con los datos del alumno y la inscripción.
 *  3. solicitud: botón de arrepentimiento / baja de servicio. Envía la solicitud
 *                a INSE y un código de confirmación a la persona.
 *
 * Propiedades del script (Configuración del proyecto > Propiedades del script):
 *  - MP_ACCESS_TOKEN  Access token de Mercado Pago (primero el de prueba, después el de producción).
 *  - URL_APP          URL de esta aplicación web (termina en /exec).
 *
 * Instrucciones completas: pagos/LEEME-pagos.md
 */

var CONFIG = {
  SITIO: 'https://inseschool.com/',
  EMAIL_AVISOS: 'hola@inseschool.com',
  NOMBRE_EN_RESUMEN: 'INSE SCHOOL', // aparece en el resumen de la tarjeta (máx. 13 caracteres)
  CUOTAS_MAX: 3,
  MAX_ITEMS: 10,
  ZONA: 'America/Argentina/Buenos_Aires'
};
var MP_API = 'https://api.mercadopago.com';

function doGet() {
  return salida_({ ok: true, servicio: 'INSE pagos' });
}

function doPost(e) {
  var p = (e && e.parameter) || {};
  var body = {};
  try { body = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) {}
  try {
    if (p.origen === 'mp') return salida_(webhook_(body, p));
    if (body.accion === 'checkout') return salida_(checkout_(body));
    if (body.accion === 'solicitud') return salida_(solicitud_(body));
    return salida_({ ok: false, error: 'Acción no válida.' });
  } catch (err) {
    console.error(err && err.stack || err);
    return salida_({ ok: false, error: 'Ocurrió un error.' });
  }
}

/* ---------------- Checkout ---------------- */

function checkout_(b) {
  var nombre = limpiar_(b.nombre, 80), email = limpiar_(b.email, 120), tel = limpiar_(b.tel, 40);
  if (nombre.length < 3) return { ok: false, error: 'Completá tu nombre y apellido.' };
  if (!emailValido_(email)) return { ok: false, error: 'Revisá tu email.' };
  if (tel.replace(/\D/g, '').length < 8) return { ok: false, error: 'Revisá tu teléfono.' };

  var ids = Array.isArray(b.items) ? b.items.map(String) : [];
  ids = ids.filter(function (x, i) { return ids.indexOf(x) === i; });
  if (!ids.length) return { ok: false, error: 'Tu carrito está vacío.' };
  if (ids.length > CONFIG.MAX_ITEMS) return { ok: false, error: 'Tu carrito tiene demasiados cursos.' };

  var cat = catalogo_();
  var items = [];
  for (var i = 0; i < ids.length; i++) {
    var c = cat[ids[i]];
    if (!c) return { ok: false, error: 'Alguno de los cursos de tu carrito no se puede pagar online.' };
    items.push({
      id: ids[i],
      title: (c.t + (c.mpd ? ' - ' + c.mpd : '')).slice(0, 250),
      description: (c.tipo + ' · ' + c.det).slice(0, 250),
      quantity: 1,
      currency_id: 'ARS',
      unit_price: c.mp
    });
  }

  var ref = 'INSE-' + Utilities.formatDate(new Date(), CONFIG.ZONA, 'yyMMdd-HHmmss') + '-' + Math.floor(1000 + Math.random() * 9000);
  var partes = nombre.split(/\s+/);
  var pref = {
    items: items,
    payer: { name: partes.shift(), surname: partes.join(' '), email: email },
    back_urls: {
      success: CONFIG.SITIO + '?pago=exitoso',
      pending: CONFIG.SITIO + '?pago=pendiente',
      failure: CONFIG.SITIO + '?pago=rechazado'
    },
    auto_return: 'approved',
    notification_url: urlApp_() + '?origen=mp',
    external_reference: ref,
    statement_descriptor: CONFIG.NOMBRE_EN_RESUMEN,
    payment_methods: { installments: CONFIG.CUOTAS_MAX },
    metadata: { nombre: nombre, email: email, tel: tel, items: ids.join(',') }
  };
  var r = mp_('post', '/checkout/preferences', pref, ref);
  return { ok: true, url: r.init_point, ref: ref };
}

/** Lee el catálogo (var P=...) del sitio publicado. Solo toma los cursos con monto online (mp). */
function catalogo_() {
  var cache = CacheService.getScriptCache();
  var guardado = cache.get('catalogo');
  if (guardado) return JSON.parse(guardado);
  var res = UrlFetchApp.fetch(CONFIG.SITIO + '?c=' + Date.now(), { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) throw new Error('No se pudo leer el sitio: ' + res.getResponseCode());
  var html = res.getContentText('UTF-8');
  var i = html.indexOf('var P=');
  if (i < 0) throw new Error('No se encontró el catálogo (var P=) en el sitio.');
  var P = JSON.parse(extraerObjeto_(html, i + 6));
  var cat = {};
  Object.keys(P).forEach(function (k) {
    var x = P[k];
    if (x && Number(x.mp) > 0) cat[k] = { t: x.t, tipo: x.tipo || '', det: x.det || '', mp: Number(x.mp), mpd: x.mpd || '' };
  });
  cache.put('catalogo', JSON.stringify(cat), 600); // 10 minutos
  return cat;
}

function extraerObjeto_(s, desde) {
  var prof = 0, enTexto = false, escape = false;
  for (var j = desde; j < s.length; j++) {
    var ch = s.charAt(j);
    if (enTexto) {
      if (escape) escape = false;
      else if (ch === '\\') escape = true;
      else if (ch === '"') enTexto = false;
      continue;
    }
    if (ch === '"') enTexto = true;
    else if (ch === '{') prof++;
    else if (ch === '}') { prof--; if (prof === 0) return s.slice(desde, j + 1); }
  }
  throw new Error('El catálogo del sitio está incompleto.');
}

/* ---------------- Aviso de pagos (webhook) ---------------- */

function webhook_(b, p) {
  var tipo = b.type || b.topic || p.type || p.topic;
  var id = (b.data && b.data.id) || p['data.id'] || p.id;
  if (tipo !== 'payment' || !id) return { ok: true };
  id = String(id).replace(/\D/g, '');
  if (!id) return { ok: true };

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var props = PropertiesService.getScriptProperties();
    if (props.getProperty('pago_' + id)) return { ok: true }; // ya avisado
    // Se consulta el pago a Mercado Pago: un aviso falso no puede simular un pago aprobado.
    var pago = mp_('get', '/v1/payments/' + id);
    if (pago.status !== 'approved') return { ok: true };
    avisarPago_(pago);
    props.setProperty('pago_' + id, new Date().toISOString());
  } finally {
    lock.releaseLock();
  }
  return { ok: true };
}

function avisarPago_(pago) {
  var m = pago.metadata || {};
  var items = ((pago.additional_info && pago.additional_info.items) || []).map(function (it) {
    return '• ' + it.title + ': ' + pesos_(Number(it.unit_price) * Number(it.quantity || 1));
  }).join('\n');
  var cuotas = Number(pago.installments || 1);
  var cuerpo = [
    'Se acreditó un pago desde la web.',
    '',
    'ALUMNO/A',
    'Nombre: ' + (m.nombre || ''),
    'Email: ' + (m.email || (pago.payer && pago.payer.email) || ''),
    'Teléfono: ' + (m.tel || ''),
    '',
    'INSCRIPCIÓN',
    items || '(sin detalle)',
    '',
    'PAGO',
    'Total: ' + pesos_(pago.transaction_amount),
    'Medio: ' + (pago.payment_method_id || '') + (cuotas > 1 ? ' en ' + cuotas + ' cuotas' : ''),
    'N.º de operación de Mercado Pago: ' + pago.id,
    'Referencia: ' + (pago.external_reference || ''),
    'Fecha: ' + Utilities.formatDate(new Date(pago.date_approved || pago.date_created || new Date()), CONFIG.ZONA, 'dd/MM/yyyy HH:mm')
  ].join('\n');
  var mail = {
    to: CONFIG.EMAIL_AVISOS,
    subject: 'Nueva inscripción paga: ' + (m.nombre || 'web') + ' (' + pesos_(pago.transaction_amount) + ')',
    body: cuerpo
  };
  if (emailValido_(m.email || '')) mail.replyTo = m.email;
  MailApp.sendEmail(mail);
}

/* ---------------- Botón de arrepentimiento / baja ---------------- */

function solicitud_(b) {
  if (b.web) return { ok: true, codigo: 'OK' }; // campo trampa para bots
  var tipo = b.tipo === 'baja' ? 'baja' : 'arrepentimiento';
  var d = {
    nombre: limpiar_(b.nombre, 80), dni: limpiar_(b.dni, 20), email: limpiar_(b.email, 120),
    tel: limpiar_(b.tel, 40), curso: limpiar_(b.curso, 150), operacion: limpiar_(b.operacion, 40),
    comentario: limpiar_(b.comentario, 1000)
  };
  if (d.nombre.length < 3 || !emailValido_(d.email) || !d.curso) {
    return { ok: false, error: 'Completá tu nombre, un email válido y el curso o servicio.' };
  }
  var titulo = tipo === 'baja' ? 'Baja de servicio' : 'Arrepentimiento de compra';
  var codigo = (tipo === 'baja' ? 'BAJ-' : 'ARR-') + Utilities.formatDate(new Date(), CONFIG.ZONA, 'yyMMdd') + '-' +
    Utilities.getUuid().slice(0, 6).toUpperCase();
  var fecha = Utilities.formatDate(new Date(), CONFIG.ZONA, 'dd/MM/yyyy HH:mm');
  var detalle = [
    'Código: ' + codigo, 'Fecha: ' + fecha, 'Tipo: ' + titulo, 'Nombre: ' + d.nombre, 'DNI: ' + d.dni,
    'Email: ' + d.email, 'Teléfono: ' + d.tel, 'Curso o servicio: ' + d.curso,
    'N.º de operación de Mercado Pago: ' + d.operacion, 'Comentario: ' + d.comentario
  ].join('\n');

  MailApp.sendEmail({
    to: CONFIG.EMAIL_AVISOS, replyTo: d.email,
    subject: titulo + ' ' + codigo + ': ' + d.nombre,
    body: 'Llegó una solicitud desde el botón de la web.\n\n' + detalle
  });
  MailApp.sendEmail({
    to: d.email, replyTo: CONFIG.EMAIL_AVISOS, name: 'INSE',
    subject: 'Recibimos tu solicitud (' + codigo + ')',
    body: 'Hola ' + d.nombre + ':\n\nRecibimos tu solicitud de ' + titulo.toLowerCase() + '. ' +
      'Tu código de solicitud es ' + codigo + '. Guardalo por cualquier consulta.\n\n' +
      'Nos vamos a comunicar con vos a la brevedad.\n\n' + detalle + '\n\nINSE Trends & Digital School\n' + CONFIG.EMAIL_AVISOS
  });
  return { ok: true, codigo: codigo };
}

/* ---------------- Utilidades ---------------- */

function mp_(metodo, ruta, datos, idempotencia) {
  var token = PropertiesService.getScriptProperties().getProperty('MP_ACCESS_TOKEN');
  if (!token) throw new Error('Falta MP_ACCESS_TOKEN en las propiedades del script.');
  var op = { method: metodo, muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + token } };
  if (datos) { op.contentType = 'application/json'; op.payload = JSON.stringify(datos); }
  if (idempotencia) op.headers['X-Idempotency-Key'] = idempotencia;
  var res = UrlFetchApp.fetch(MP_API + ruta, op);
  var code = res.getResponseCode(), txt = res.getContentText();
  if (code >= 300) throw new Error('Mercado Pago ' + code + ': ' + txt.slice(0, 500));
  return JSON.parse(txt);
}

function urlApp_() {
  return PropertiesService.getScriptProperties().getProperty('URL_APP') || ScriptApp.getService().getUrl();
}

function salida_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function limpiar_(v, max) {
  return String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);
}

function emailValido_(e) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
}

function pesos_(n) {
  var x = Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return '$' + x;
}

/** Prueba manual desde el editor: muestra el catálogo que se puede pagar online. */
function probarCatalogo() {
  CacheService.getScriptCache().remove('catalogo');
  var cat = catalogo_();
  Object.keys(cat).forEach(function (k) { console.log(k + ' -> ' + cat[k].mpd + ' ' + pesos_(cat[k].mp)); });
}
