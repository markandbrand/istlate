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

// ─────────────────────────────────────────────────────────────────────────
// Clasificación por aerolínea
// ─────────────────────────────────────────────────────────────────────────
//
// Es la pieza más delicada de la web y la más valiosa. Decir «Vueling es la
// aerolínea menos puntual de Canarias» es afirmar algo sobre una empresa
// real, y es justo el tipo de frase que un periódico local cita. Las dos
// cosas obligan a lo mismo: o el dato aguanta, o no se publica.
//
// De ahí los tres frenos de abajo. Son deliberadamente más duros que los de
// la clasificación de vuelos sueltos, porque allí se habla de un vuelo y
// aquí de una compañía entera.

/** Una aerolínea no entra con dos vuelos medidos. Eso no es su operativa. */
export const MIN_VUELOS_POR_AEROLINEA = 3

/** Ni con veinte llegadas. Un mal fin de semana no define a nadie. */
export const MIN_LLEGADAS_POR_AEROLINEA = 30

/** Y una comparativa de dos no es una comparativa. */
export const MIN_AEROLINEAS = 4

export const CLASIFICACIONES_AEROLINEA = [
  {
    id: 'aerolineas-baleares',
    slug: { es: 'aerolineas-mas-puntuales-baleares', en: 'most-punctual-airlines-balearics' },
    zona: BALEARES,
  },
  {
    id: 'aerolineas-canarias',
    slug: { es: 'aerolineas-mas-puntuales-canarias', en: 'most-punctual-airlines-canaries' },
    zona: CANARIAS,
  },
]

/** Busca una clasificación de aerolíneas por su dirección en un idioma. */
export function clasificacionAerolineaPorSlug(slug, idioma = 'es') {
  const limpio = String(slug ?? '').toLowerCase()
  return CLASIFICACIONES_AEROLINEA.find((c) => c.slug[idioma] === limpio) ?? null
}

/**
 * Agrupa los vuelos por aerolínea y ordena de más a menos puntual.
 *
 * Solo entran los vuelos de los que sabemos de quién son POR EL PROVEEDOR.
 * Un vuelo sin nombre de aerolínea se queda fuera y se dice cuántos son:
 * callarlo haría parecer que la comparativa cubre todo cuando no es así.
 *
 * El porcentaje se calcula sobre el total de llegadas, no promediando los
 * porcentajes de cada vuelo. Si no, una ruta de seis llegadas pesaría lo
 * mismo que una de sesenta y el número saldría torcido.
 */
export function construirListaAerolineas(clasificacion, resumenes) {
  if (!clasificacion) return null
  const enZona = (resumenes ?? []).filter((r) => tocaZona(r, clasificacion.zona))
  const conNombre = enZona.filter((r) => r.aerolinea)

  const porAerolinea = new Map()
  for (const r of conNombre) {
    const a = porAerolinea.get(r.aerolinea) ?? {
      aerolinea: r.aerolinea, vuelos: 0, llegadas: 0, puntuales: 0, sumaRetraso: 0,
    }
    a.vuelos += 1
    a.llegadas += r.muestras
    a.puntuales += Math.round((r.porcentajePuntual / 100) * r.muestras)
    a.sumaRetraso += r.retrasoMedio * r.muestras
    porAerolinea.set(r.aerolinea, a)
  }

  const filas = [...porAerolinea.values()]
    .filter((a) => a.vuelos >= MIN_VUELOS_POR_AEROLINEA && a.llegadas >= MIN_LLEGADAS_POR_AEROLINEA)
    .map((a) => ({
      aerolinea: a.aerolinea,
      vuelos: a.vuelos,
      llegadas: a.llegadas,
      porcentajePuntual: Math.round((a.puntuales / a.llegadas) * 100),
      retrasoMedio: Math.round(a.sumaRetraso / a.llegadas),
    }))
    .sort((x, y) =>
      x.porcentajePuntual !== y.porcentajePuntual
        ? y.porcentajePuntual - x.porcentajePuntual
        : x.retrasoMedio - y.retrasoMedio,
    )

  if (filas.length < MIN_AEROLINEAS) return null

  return {
    id: clasificacion.id,
    filas,
    // Cuántos vuelos de la zona no hemos podido atribuir. Va en la página.
    sinAtribuir: enZona.length - conNombre.length,
    vuelosMedidos: filas.reduce((n, a) => n + a.llegadas, 0),
    actualizado: conNombre.map((r) => r.actualizado).sort().at(-1) ?? null,
  }
}
