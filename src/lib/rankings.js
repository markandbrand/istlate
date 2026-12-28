/**
 * Las clasificaciones: «los 10 vuelos menos puntuales de Baleares».
 *
 * POR QUÉ EXISTEN. Las páginas de puntualidad sirven para quien ya sabe su
 * número de vuelo. Esto es lo contrario: una lista que se puede enlazar y
 * contar, y la única cosa de esta web que un periódico local podría citar.
 * Para un dominio nuevo, un enlace así vale más que cien páginas.
 *
 * Salen de NUESTRA tabla de estadísticas, así que no cuestan ni una unidad
 * del proveedor por mucho que las rastreen.
 *
 * LAS DOS REGLAS QUE NO SE TOCAN:
 *
 * 1. Llamar «el peor vuelo de Baleares» a uno medido tres veces es una
 *    calumnia con pinta de dato, y encima de una aerolínea con nombre y
 *    apellidos. Solo entran vuelos con muestra suficiente, y la página dice
 *    siempre sobre cuántos vuelos se ha medido cada uno.
 * 2. Una clasificación con cuatro filas no es una clasificación. Si no hay
 *    suficientes candidatos, la página no se publica.
 */
import { BALEARES, CANARIAS } from '../data/islas.js'

/** Por debajo de esto la lista es un pinchazo, no un ranking. */
export const MIN_EN_LISTA = 8

/** Nunca más de diez: una lista larga no la lee nadie y diluye el titular. */
export const MAX_EN_LISTA = 10

const tocaZona = (r, zona) => {
  if (!r?.ruta) return false
  const [origen, destino] = r.ruta.split('→').map((x) => x.trim())
  return zona.has(origen) || zona.has(destino)
}

/**
 * Las clasificaciones que publicamos.
 *
 * `orden` dice qué es «el primero» de la lista. Las de peores ordenan por
 * porcentaje de puntualidad de menor a mayor, y desempatan por retraso
 * medio: entre dos vuelos que fallan igual de a menudo, encabeza el que
 * hace esperar más.
 */
export const CLASIFICACIONES = [
  {
    id: 'peores-baleares',
    slug: { es: 'vuelos-menos-puntuales-baleares', en: 'least-punctual-flights-balearics' },
    zona: BALEARES,
    sentido: 'peores',
  },
  {
    id: 'mejores-baleares',
    slug: { es: 'vuelos-mas-puntuales-baleares', en: 'most-punctual-flights-balearics' },
    zona: BALEARES,
    sentido: 'mejores',
  },
  {
    id: 'peores-canarias',
    slug: { es: 'vuelos-menos-puntuales-canarias', en: 'least-punctual-flights-canaries' },
    zona: CANARIAS,
    sentido: 'peores',
  },
  {
    id: 'mejores-canarias',
    slug: { es: 'vuelos-mas-puntuales-canarias', en: 'most-punctual-flights-canaries' },
    zona: CANARIAS,
    sentido: 'mejores',
  },
]

/** Busca una clasificación por su dirección en un idioma. */
export function clasificacionPorSlug(slug, idioma = 'es') {
  const limpio = String(slug ?? '').toLowerCase()
  return CLASIFICACIONES.find((c) => c.slug[idioma] === limpio) ?? null
}

/**
 * Construye la lista. Devuelve null si no hay candidatos suficientes: más
 * vale no tener página que tener una con tres filas.
 */
export function construirLista(clasificacion, resumenes) {
  if (!clasificacion) return null
  const candidatos = (resumenes ?? []).filter((r) => tocaZona(r, clasificacion.zona))
  if (candidatos.length < MIN_EN_LISTA) return null

  const peores = clasificacion.sentido === 'peores'
  const ordenados = [...candidatos].sort((a, b) => {
    if (a.porcentajePuntual !== b.porcentajePuntual) {
      return peores
        ? a.porcentajePuntual - b.porcentajePuntual
        : b.porcentajePuntual - a.porcentajePuntual
    }
    // Empate a porcentaje: manda el retraso medio, en el sentido que toque.
    return peores ? b.retrasoMedio - a.retrasoMedio : a.retrasoMedio - b.retrasoMedio
  })

  const filas = ordenados.slice(0, MAX_EN_LISTA)
  return {
    id: clasificacion.id,
    sentido: clasificacion.sentido,
    filas,
    // De cuántos vuelos sale la lista, no cuántos se enseñan. Es lo que
    // hace honesto un «top 10»: decir entre cuántos se ha elegido.
    deCuantos: candidatos.length,
    vuelosMedidos: candidatos.reduce((n, r) => n + r.muestras, 0),
    actualizado: candidatos.map((r) => r.actualizado).sort().at(-1) ?? null,
  }
}
