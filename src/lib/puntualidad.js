/**
 * Las páginas de puntualidad: "el IB1082 sale puntual el 71% de los días".
 *
 * Es la única jugada de contenido de este proyecto que no se puede copiar,
 * porque sale de medir vuelos durante meses. Y es gratis de servir: no llama
 * al proveedor, lee nuestra propia tabla de estadísticas.
 *
 * LA REGLA QUE NO SE TOCA: con pocos datos NO se publica página. Decir "sale
 * puntual el 100% de los días" cuando se ha visto un vuelo no es un dato, es
 * una casualidad con pinta de dato. Y publicar cientos de páginas flojas es
 * exactamente lo que hace que Google te tome por una fábrica de ruido.
 */

/** Por debajo de esto no hay página: no es una muestra, es una anécdota. */
export const MIN_MUESTRAS = 5

/** Un vuelo es puntual si llega con menos de 15 minutos de retraso. */
export const PUNTUAL_MIN = 15

/**
 * Convierte una fila de `estadisticas` en lo que se puede afirmar.
 * Devuelve null si no hay datos suficientes para decir nada honesto.
 */
export function resumenPublicable(fila) {
  if (!fila?.vuelo) return null
  const muestras = Number(fila.muestras ?? 0)
  if (muestras < MIN_MUESTRAS) return null

  const puntuales = Number(fila.puntuales ?? 0)
  const comparables = Number(fila.comparables ?? 0)

  const resumen = {
    vuelo: fila.vuelo,
    ruta: fila.origen && fila.destino ? `${fila.origen} → ${fila.destino}` : null,
    // Solo si el proveedor nos lo ha dicho. Nunca deducido del prefijo.
    aerolinea: fila.aerolinea || null,
    muestras,
    porcentajePuntual: Math.round((puntuales / muestras) * 100),
    retrasoMedio: Math.round(Number(fila.suma_retraso ?? 0) / muestras),
    actualizado: (fila.actualizado ?? '').slice(0, 10),
  }

  // La comparación con la aerolínea solo si hay con qué compararla.
  if (comparables >= MIN_MUESTRAS) {
    resumen.comparacion = {
      muestras: comparables,
      aerolinea: Math.round(Number(fila.error_aerolinea ?? 0) / comparables),
      nuestro: Math.round(Number(fila.error_nuestro ?? 0) / comparables),
    }
  }
  return resumen
}

/** Código de vuelo limpio, o null si no lo parece. */
export function codigoLimpio(bruto) {
  const c = String(bruto ?? '').replace(/\s+/g, '').toUpperCase()
  return /^[A-Z0-9]{2,3}\d{1,4}$/.test(c) ? c : null
}
