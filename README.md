<p align="center">
  <img src=".github/readme-banner.jpg" alt="INSE · Trends & Digital School" width="100%">
</p>

<p align="center">
  <a href="https://inseschool.com"><img src="https://img.shields.io/badge/sitio-inseschool.com-e42bea?style=for-the-badge" alt="inseschool.com"></a>
  <img src="https://img.shields.io/badge/publicaci%C3%B3n-autom%C3%A1tica-9ce708?style=for-the-badge&labelColor=000" alt="Publicación automática">
  <img src="https://img.shields.io/badge/cursos-desde%20el%20panel-3dc7fc?style=for-the-badge&labelColor=000" alt="Cursos desde el panel">
</p>

<p align="center"><b>La web pública de INSE.</b> Diseño propio, cursos y precios reales del panel, y publicación automática en cada cambio.</p>

---

## ✨ Cómo funciona

```mermaid
flowchart LR
    A["✏️ Cambio en este repo<br/>(Claude o GitHub)"] -->|push a main| B["🌐 inseschool.com<br/>en 1-2 minutos"]
    C["🗂️ Panel<br/>inseschool.com/admin"] -->|fechas, precios, cupos| B
    B -->|Ir a pagar| D["💳 Carrito y pagos<br/>MercadoPago · cupones · cuotas"]
    D -->|cada compra| C
```

| Qué querés cambiar | Dónde se hace |
|---|---|
| Textos, fotos, secciones, diseño | En este repo (`index.html`, `img/`) |
| Fechas de inicio, días, horarios y cupos | En el **panel** → Cursos → **Convocatorias** |
| Precios | En el **panel** → Cursos → editar el curso |
| Cuotas sin interés | En el **panel** → Ecommerce → **Mercadopago API** |
| Activar o desactivar un curso | En el **panel** → Cursos → editar el curso (estado) |
| Ver inscripciones y pagos | En el **panel** → Ecommerce → **Compras** |

> 💡 Lo que está cargado en el panel manda: el bloque **"Próximos inicios"** de cada curso se completa solo con lo que haya ahí.

## 🚀 Hacer un cambio en la web

### Con Claude

Pedile el cambio a Claude en esta carpeta. Ya conoce las reglas del sitio (están en [`CLAUDE.md`](CLAUDE.md)). Él se encarga de:

1. Traer lo último (`git pull`).
2. Hacer el cambio.
3. Subirlo a `main`.

Después esperá **2 minutos** y mirá **[inseschool.com](https://inseschool.com)** (recargá con `Ctrl + F5`).

### Desde GitHub, sin instalar nada

1. Abrí el archivo que quieras cambiar y tocá el lápiz ✏️.
2. Hacé el cambio.
3. Abajo, **Commit changes** (dejá elegido *Commit directly to the main branch*).
4. En 2 minutos está publicado.

## 🎓 Cursos: qué pasa con cada uno

| En el panel… | En la web… |
|---|---|
| Tiene una convocatoria abierta | Aparecen la fecha, los días, el precio y el botón **Inscribirme** |
| Le quedan 5 lugares o menos | Muestra **"¡Quedan N lugares!"** |
| No tiene convocatoria abierta | Se ve lo escrito en la ficha y se consulta por WhatsApp |
| Está desactivado | Se oculta del listado, del buscador y de las tarjetas |
| Es nuevo y tiene convocatoria abierta | Aparece solo, con ficha automática, en **"Nuevos cursos"** y en el buscador |

## 📁 Qué hay en el repo

```
index.html      → todo el sitio (home, cursos, fichas, noticias, institucional)
img/            → fotos, logos de avales y aliados
video/          → clips cortos en MP4 con su portada
programas/      → PDF del programa de cada curso ("Descargar programa")
landing/        → conexión con el panel (no tocar)
CLAUDE.md       → reglas del sitio para Claude
```

> ⚠️ El servidor solo publica la home y las carpetas `img/`, `video/`, `programas/` y `landing/`. Un archivo en otra carpeta no va a cargar.

## 🚫 No tocar

- **`landing/panel.js`**: trae cursos, fechas y precios del panel y conecta el carrito con los pagos.
- **Los ids de las fichas** (`curso-…`): se puede cambiar todo el contenido, pero no el id.
- **Google Tag Manager y Pixel de Meta** del principio de `index.html`: miden las campañas.
- El archivo **`CNAME`**.

Si hace falta cambiar algo de esto, del carrito o de los pagos, consultalo antes con Francisco.

## 🎨 Marca

<p>
  <img src="https://img.shields.io/badge/Bright%20Pink-%23e42bea-e42bea?style=flat-square" alt="#e42bea">
  <img src="https://img.shields.io/badge/Fluo%20Green-%239ce708-9ce708?style=flat-square" alt="#9ce708">
  <img src="https://img.shields.io/badge/Rich%20Sky-%233dc7fc-3dc7fc?style=flat-square" alt="#3dc7fc">
  <img src="https://img.shields.io/badge/Red%20Orange-%23fa4616-fa4616?style=flat-square" alt="#fa4616">
  <img src="https://img.shields.io/badge/Old%20Black-%23000000-000000?style=flat-square" alt="#000000">
</p>

Paleta del Brand Book INSE 2022 · Tipografías web: **Outfit** y **Permanent Marker**.

---

<p align="center"><sub>INSE · Trends & Digital School · Av. Rivadavia 5040, Caballito · <a href="https://inseschool.com">inseschool.com</a></sub></p>
