/**
 * Datos del responsable y interruptores de lo que exige cumplimiento legal.
 *
 * El RGPD obliga a identificar a quien recoge los datos: nombre o razón
 * social, NIF, domicilio y una vía de contacto. La LSSI pide lo mismo para
 * cualquier web con actividad económica, y esta va a tenerla (afiliación).
 *
 * Mientras estos campos estén vacíos, las páginas legales muestran un aviso
 * bien visible en lugar de publicarse incompletas, porque una política a
 * medias es peor que ninguna: da apariencia de cumplimiento sin cumplir.
 */
export const LEGAL = {
  /** Nombre y apellidos, o razón social. */
  titular: 'Fernando Garcés Ferrer',
  /** NIF o CIF. */
  nif: '53722247C',
  /** Domicilio fiscal. */
  direccion: 'C/ Banda de Música del Círculo Católico 35, bajo, 46901 Torrent (Valencia)',
  /** Email de contacto para ejercer derechos. */
  email: 'fernandogarces92@gmail.com',
  /** Proveedor de email marketing, cuando se contrate (p. ej. "Brevo, Francia"). */
  proveedorEmail: '',
  /** Última revisión del texto. */
  actualizado: '2026-11-30',
}

export const LEGAL_COMPLETO = Boolean(
  LEGAL.titular && LEGAL.nif && LEGAL.direccion && LEGAL.email,
)

/**
 * ¿Se puede enseñar el formulario de lista de espera?
 *
 * NO, y es a propósito. El formulario está hecho pero no envía a ninguna
 * parte: `Waitlist.jsx` solo escribe en la consola del navegador. Antes esto
 * dependía de `LEGAL_COMPLETO`, de modo que el día que se rellenaran los
 * datos legales aparecería un formulario que le dice a la gente «te hemos
 * apuntado» y tira su email a la basura. Es la misma clase de mentira que
 * enseñar un vuelo inventado, y se separa por eso.
 *
 * ENCENDIDO el 30/11/2026: el formulario envía a /api/subscribe, que guarda
 * en Cloudflare D1 (`src/lib/suscriptores.js`), y solo da las gracias cuando
 * el servidor confirma que lo ha guardado.
 *
 * Los emails viven en NUESTRA base de datos, no en la de un proveedor. No
 * hace falta ninguno para recoger; hará falta para enviar, y ese día se
 * rellena `proveedorEmail` y la política de privacidad lo dice sola.
 */
export const LISTA_ESPERA_ACTIVA = true
