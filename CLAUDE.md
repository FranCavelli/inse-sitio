# Sitio de INSE (inseschool.com): cómo trabajar

Esta es la web pública de INSE: un `index.html` único con todo el diseño, más las carpetas `img/`, `video/`, `programas/` (PDF de cada curso) y `landing/` (conexión con el panel).

## Cómo se publica

Todo lo que se sube a la rama **`main`** aparece solo en https://inseschool.com en 1 o 2 minutos. El servidor lo trae de GitHub; no hay que subir nada a mano ni tocar el servidor. Lo que se sube a otra rama no se publica.

## Paso a paso para hacer un cambio

1. Traer lo último: `git pull`.
2. Hacer el cambio pedido en `index.html` (o agregar imágenes en `img/`).
3. Revisar el resultado abriendo `index.html` en el navegador. Ojo: las fechas, precios y cupos que vienen del panel solo se ven en inseschool.com, no en el archivo local.
4. Commit con un mensaje claro de qué se cambió: `git commit -am "Cambia el texto de la home"`.
5. Subir: `git push` a `main`.
6. Esperar 2 minutos y revisar en https://inseschool.com (recargar con Ctrl+F5).

## Qué NO tocar

- **`landing/panel.js`**: trae los cursos, fechas y precios reales del panel. Si se borra o se rompe, la web deja de mostrarlos y el carrito deja de cobrar.
- En `index.html`, dentro del script del carrito: `window.INSE_CART`, `var LV`, `function modo()`, `function precio()` y la línea `<script src="landing/panel.js" defer></script>` al final.
- Los **ids de las fichas** de cursos (`pg-curso-...`, `curso-...-inscripcion`): `landing/panel.js` los usa para ubicar cada curso. Se puede cambiar todo el contenido de una ficha, pero no sus ids.
- El **Google Tag Manager** (`GTM-KQMWDPK`) y el **Pixel de Meta** (`1250372753089626`) del `<head>` y del principio del `<body>`: miden las campañas de Google y Meta.
- El archivo `CNAME`.

## Qué se cambia en el panel y no en el código

Fechas de inicio, días y horarios, precios, cuotas, cupos y activar o desactivar cursos se hacen en el panel: **https://inseschool.com/admin**. La web los toma sola en un par de minutos; el bloque "Próximos inicios" de cada ficha se reemplaza con lo que está cargado ahí. No hace falta (ni sirve) cambiarlos en `index.html`.

- Un curso **desactivado** en el panel se oculta de la web.
- Un curso **nuevo** aparece solo, con una ficha automática, cuando en el panel tiene una comisión abierta (o la modalidad autogestiva activa). Si se quiere una ficha completa con el diseño de las demás, pedírselo a Francisco.

## Cada curso tiene su propia página

Cada ficha se ve también en su propia dirección (por ejemplo `inseschool.com/cursos/beauty/fotografia-profesional`), que es la que aparece en Google. El servidor arma esas páginas a partir de este mismo `index.html`, así que un cambio en una ficha se ve en las dos.

- Cada ficha tiene que seguir siendo un `<div class="pg" id="pg-curso-...">` independiente, uno detrás del otro.
- Los enlaces entre secciones se siguen escribiendo como `#curso-...`: el servidor los convierte solo en la dirección propia.
- Una ficha nueva de un curso del panel: agregarla a `FICHAS` en `landing/panel.js`. Así toma la dirección del curso.

## Archivos nuevos: dónde ponerlos

El servidor solo sirve desde este repo la home (`/`) y las carpetas **`img/`**, **`video/`**, **`programas/`** y **`landing/`**. Cualquier otra ruta (`/js/...`, `/css/...`, `/cursos/...`, `/admin`, `/compra/...`) la atiende el sistema de cursos y pagos. Por eso:

- Imágenes en `img/` (JPG o WebP, hasta 1100 px de ancho y menos de 200 KB). Toda `<img>` nueva lleva `loading="lazy"`: sin eso, el celular la baja aunque esté en una sección que no se ve.
- Un `<video>` que se reproduce solo lleva `data-auto preload="none"` y poster, sin `autoplay`: arranca cuando se ve.
- Videos en `video/` (MP4 cortos, con su portada `.jpg`).
- PDF de programas en `programas/`.
- No crear carpetas nuevas en la raíz: no van a cargar.

## Ante dudas

Cualquier cosa del servidor, el panel, los pagos o el carrito: consultar a Francisco antes de cambiarlo.
