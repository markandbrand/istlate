/**
 * Enlaces de afiliación. Vacíos hasta que haya acuerdo firmado.
 *
 * Mientras un hueco esté vacío, la web sigue contando lo mismo al usuario y
 * le dice que puede reclamar él solo y gratis. Es a propósito: la
 * información vale por sí misma y no depende de que cobremos. El día que
 * haya acuerdo, se rellena aquí y aparece el botón. Nada más.
 *
 * Y una regla que no se negocia, escrita también en el aviso legal: la
 * comisión NO cambia lo que le contamos a nadie sobre su vuelo. Si el vuelo
 * va bien, decimos que va bien aunque no cobremos.
 */
export const AFILIADOS = {
  /**
   * Reclamación de compensaciones por retraso o cancelación.
   *
   * Acuerdo con AirHelp desde el 04/12/2026. Enlace general en español
   * (ES-ES-LINK--Website): vale para cualquier reclamación, no solo huelgas.
   *
   * OJO al tocar esta dirección: lo que hace que cobremos es `a_aid=isitlate`
   * y `a_bid`. Si se pierden al editar, el enlace sigue funcionando y a nadie
   * le salta nada — simplemente dejamos de cobrar sin enterarnos. Hay una
   * comprobación que lo impide.
   */
  reclamaciones: {
    nombre: 'AirHelp',
    url: 'https://www.airhelp.es/?utm_medium=affiliate&utm_source=pap&utm_campaign=aff-isitlate&utm_content=&a_aid=isitlate&a_bid=8b622f14',
  },

  /**
   * Tarjeta de datos (eSIM) para quien vuela FUERA de Europa.
   *
   * Dentro de la UE no se enseña, y es a propósito: con una tarifa española
   * el roaming europeo es gratis, así que ofrecerle datos a alguien que vuela
   * a Roma sería venderle algo que no necesita.
   *
   * Travelpayouts, 18% y cookie de 90 días. Enlace con Sub ID "vuelo" para
   * poder saber desde qué parte de la web llegan los clics.
   */
  esim: {
    nombre: 'Yesim',
    url: 'https://yesim.tpx.lv/JFGYAKD4',
  },

  /**
   * Traslado desde el aeropuerto para quien aterriza lejos de casa.
   *
   * OJO con el momento: NO es para quien va a recoger a alguien —ese conduce
   * él y no necesita taxi—, sino para quien llega a un sitio donde no le
   * espera nadie. Va en el plan de "es mi vuelo", no en el de recoger.
   *
   * Travelpayouts, 9-11% y cookie de 30 días.
   */
  traslado: {
    nombre: 'Kiwitaxi',
    url: 'https://kiwitaxi.tpx.lv/K2kahjzP',
  },
}

/** El afiliado, solo si está configurado de verdad. */
export const afiliado = (clave) => {
  const a = AFILIADOS[clave]
  return a?.nombre && a?.url ? a : null
}
