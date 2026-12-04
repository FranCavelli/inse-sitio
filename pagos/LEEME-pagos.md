# Pagos online con Mercado Pago

El carrito del sitio cobra con **Mercado Pago Checkout Pro**. Una pequeña aplicación de **Google Apps Script** (`inse-pagos.gs`) hace de intermediaria:

1. El carrito le manda los cursos elegidos y los datos de la persona.
2. La app busca los precios **en el sitio publicado** (campo `mp` del catálogo `var P` del `index.html`), no en lo que manda el navegador, así nadie puede cambiar un precio.
3. Crea el pago en Mercado Pago y devuelve el link. La persona paga en Mercado Pago y vuelve al sitio (`?pago=exitoso`, `pendiente` o `rechazado`).
4. Cuando Mercado Pago aprueba el pago, la app envía un mail a **hola@inseschool.com** con el alumno, los cursos, el monto y el número de operación.

La misma app recibe las solicitudes del **botón de arrepentimiento y de baja de servicio** y envía el código de solicitud a la persona.

Mientras `window.INSE_PAGOS_URL` esté vacía en el `index.html`, el carrito funciona como antes (finaliza por WhatsApp) y el botón de arrepentimiento abre un mail ya armado.

## Instalación (una sola vez)

### 1. Credenciales de Mercado Pago
1. Entrá a <https://www.mercadopago.com.ar/developers> con la cuenta de Mercado Pago de INSE.
2. **Tus integraciones → Crear aplicación**. Tipo de pago: pagos online; producto: **Checkout Pro**.
3. En la aplicación, copiá el **Access Token de prueba** (más adelante vas a usar el de producción).
4. Guardá también los **usuarios de prueba** (comprador y vendedor) para hacer compras de prueba.

> El Access Token es una clave privada: no lo pegues en el sitio, en GitHub ni en un chat. Solo va en las propiedades del script (paso 2).

### 2. Crear la app en Google Apps Script
1. Con la cuenta de Google desde la que querés que salgan los avisos (idealmente la de hola@inseschool.com), entrá a <https://script.google.com> → **Nuevo proyecto**. Nombre: `INSE pagos`.
2. Borrá el contenido de `Código.gs` y pegá todo el contenido de `inse-pagos.gs`. Guardá.
3. **Configuración del proyecto** (ícono de engranaje) → **Zona horaria**: `(GMT-03:00) Buenos Aires`.
4. En la misma pantalla, **Propiedades del script → Agregar propiedad**:
   - `MP_ACCESS_TOKEN` = el Access Token de prueba.
5. **Implementar → Nueva implementación** → tipo **Aplicación web**:
   - Ejecutar como: **Yo**.
   - Quién tiene acceso: **Cualquier usuario**.
   - Autorizá los permisos que pide (leer sitios externos y enviar mails).
6. Copiá la **URL de la aplicación web** (termina en `/exec`).
7. Volvé a **Propiedades del script** y agregá `URL_APP` = esa URL.
8. Opcional: en el editor elegí la función `probarCatalogo` y tocá **Ejecutar**. En el registro tienen que aparecer los cursos con su monto.

### 3. Conectar el sitio
En `index.html`, buscá `window.INSE_PAGOS_URL=''` y poné la URL entre las comillas. Con eso aparece el botón **Pagar con Mercado Pago** en el carrito.

### 4. Probar y pasar a producción
1. Hacé una compra con el **usuario comprador de prueba** y una tarjeta de prueba de Mercado Pago. Revisá que vuelvas a la página de pago exitoso y que llegue el mail a hola@inseschool.com.
2. Probá también el botón de arrepentimiento.
3. Cuando todo funcione, cambiá `MP_ACCESS_TOKEN` por el **Access Token de producción**. No hace falta volver a implementar.

## Cuotas sin interés
El carrito permite hasta 3 cuotas (`CUOTAS_MAX`). Que las cuotas sean **sin interés para el alumno** se configura en la cuenta de Mercado Pago (Tu negocio → Costos → cuotas sin interés). Ese costo lo absorbe INSE.

## Cambiar precios o cursos
Los montos que se cobran están en el catálogo `var P` del `index.html`, en cada comisión:
- `mp`: monto en pesos, sin puntos (ej.: `411000`).
- `mpd`: qué se cobra (`Valor total`, `Matrícula` o `Pago único`).

Una comisión sin `mp` no se puede pagar online: el carrito la deja finalizar por WhatsApp. La app toma los cambios del sitio publicado en hasta 10 minutos.

## Cambios en el código de la app
Si modificás `inse-pagos.gs`, en Apps Script usá **Implementar → Administrar implementaciones → Editar → Versión: nueva versión**. Así la URL sigue siendo la misma.

## Límites a tener en cuenta
- Los mails salen de la cuenta de Google que creó la app (cuenta de Gmail: hasta 100 por día; Google Workspace: hasta 1.500).
- La app registra cada pago avisado para no mandar el mail dos veces si Mercado Pago repite la notificación.
- Mercado Pago no emite la factura: hay que hacerla como hasta ahora.
