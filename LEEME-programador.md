# INSE – Nuevo diseño del sitio (para integrar)

Sitio estático en HTML/CSS/JS, sin dependencias. Abrí `index.html` para ver el diseño completo.

## Páginas
| Archivo | Qué es | Reemplaza en el sitio actual |
|---|---|---|
| `index.html` | Home nuevo | `/` |
| `cursos.html` | Cursos y carreras (incluye Experiencias, Talleres y Galería de fotos y videos) | `/cursos` (landing) |
| `busqueda.html` | Búsqueda avanzada con filtros | búsqueda avanzada actual |
| `noticias.html` | Listado de noticias / blog | Noticias |
| `institucional.html` | Institucional: propuesta, espacios, docentes, avales, comunidad, contacto | Institucional |

## Archivos compartidos
- `css/base.css`: paleta del Brand Book 2022, tipografía, header, footer y componentes.
- `css/pages.css`: estilos de las páginas internas, la galería y el lightbox.
- `js/inse.js`: menú móvil, logos aliados y galería con lightbox.
- `img/`: fotos optimizadas, tomadas del Drive de INSE.
- `video/`: clips cortos en MP4 (H.264), con su imagen de portada en .jpg.

## Novedades de esta versión
- Botón flotante de WhatsApp con mensaje precargado, más botones de WhatsApp en todo el sitio.
- Formulario de contacto (`#contacto`) en todas las páginas: hoy arma la consulta y la envía por WhatsApp. Se puede conectar además a un email o CRM.
- Íconos de Instagram, TikTok, YouTube, Facebook, LinkedIn y WhatsApp. **Hay que confirmar los usuarios de TikTok y YouTube**: se usó `@inseschool` de forma provisoria.
- Animaciones: aparición al hacer scroll, contadores, entrada del hero, brillo en los botones. Se respeta la preferencia `prefers-reduced-motion`.
- Contenido real de inseschool.com: 9 intensivos, 8 carreras, 4 talleres teens, notas del blog, preguntas frecuentes, profesores, espacios y Comunidad IN.

## Para conectar con el sistema actual
1. **Búsqueda avanzada**: `busqueda.html` usa un listado de ejemplo (`var COURSES = [...]`). Reemplazalo por el catálogo real: un endpoint JSON o renderizado del lado del servidor. Los filtros esperan estos campos: `area`, `mod`, `tipo`, `mes`, `t`, `prof`, `url`, `img`.
2. **Links de cursos**: todos apuntan a las URLs reales de inseschool.com.
3. **Noticias**: las notas apuntan al blog actual. Las bajadas son resúmenes cortos; se pueden reemplazar por el extracto real de cada nota.
4. **Newsletter**: conectá el formulario a la herramienta de mailing.
5. **Videos de intensivos**: están en el Drive y son pesados (40–60 MB). Lo recomendable es subirlos a YouTube o Instagram y reemplazar los links de la sección "Conocé los intensivos de verano".
6. **Reseñas**: son resúmenes de las reseñas de Google. Conviene reemplazarlos por el texto textual de cada reseña.
7. **Tipografías**: la marca usa Codec Pro y Heaters. Si hay licencia web, reemplazá Outfit y Permanent Marker en `css/base.css` (variables `--font` y `--brush`).
8. **Vista previa**: `inse-sitio-completo.html` es una versión de un solo archivo para revisar el diseño. No hay que subirla al servidor.

## Profesores (página #profesores)
- Los datos de los 43 docentes (nombre, área, especialidad, formación, biografía y cursos) están en el script `INSE_DOCS` del index.html.
- Fotos: guardar cada foto cuadrada (mín. 600×600) en `img/docentes/<slug>.jpg`. El slug de cada docente está en el atributo `data-doc` de su tarjeta (ej.: `img/docentes/valeria-bambace.jpg`). Si falta la foto, se muestran sus iniciales en un color de marca.
- Ya tienen foto: Stefania Ferrari, Lautaro Marchioli y Gustavo Peláez.

## Fichas de cursos, carreras y talleres (nuevo diseño)
- Orden: intro → Sobre el curso → Próximos inicios (cada comisión con botón que suma al carrito) → Formas de pago y promociones → Programa completo → Objetivos y salida laboral → Por qué elegirnos → Certificación y docente → Galería → Opiniones → Preguntas.
- El botón "Descargar programa" baja `programas/<curso>.pdf`. Hay un PDF por curso en la carpeta `programas/`; si cambia un programa, reemplazar ese PDF.
