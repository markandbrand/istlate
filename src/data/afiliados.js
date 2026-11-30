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
  /** Reclamación de compensaciones por retraso o cancelación. */
  reclamaciones: {
    nombre: '',
    url: '',
  },
}

/** El afiliado, solo si está configurado de verdad. */
export const afiliado = (clave) => {
  const a = AFILIADOS[clave]
  return a?.nombre && a?.url ? a : null
}
