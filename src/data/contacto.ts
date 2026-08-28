/**
 * Datos de contacto públicos, en un solo lugar.
 *
 * Ahora mismo **solo se usan los de WhatsApp**, en el portal de inicio
 * (`src/app/page.tsx`) y en la página del formulario
 * (`src/app/contacto/page.tsx`). Cambiar el número aquí lo cambia en los dos.
 *
 * El resto (correo, teléfono, ciudad y horario) quedó sin usar cuando el
 * cliente pidió quitar las tarjetas de contacto de debajo del formulario. Se
 * dejan porque son datos de la empresa y volver a mostrarlos es solo cuestión
 * de importarlos; ojo con que varios siguen siendo valores de relleno.
 */

/** wa.me exige el número internacional sin "+", espacios ni guiones. */
export const WHATSAPP_NUMERO = "573107992025";
export const WHATSAPP_VISIBLE = "+57 310 799 2025";
export const WHATSAPP_MENSAJE = "Hola, quiero información sobre sus soluciones.";
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(
  WHATSAPP_MENSAJE,
)}`;

export const CORREO_COMERCIAL = "comercial@novastar.com";
export const CORREO_SOPORTE = "soporte@novastar.com";

/** Fijo: `TELEFONO_TEL` es el formato que acepta un enlace `tel:`. */
export const TELEFONO_VISIBLE = "+57 (601) 000 0000";
export const TELEFONO_TEL = "+576010000000";

export const CIUDAD = "Bogotá, Colombia";
export const HORARIO = [
  "Lunes a viernes, 8:00 a 18:00",
  "Sábados, 9:00 a 13:00",
];
