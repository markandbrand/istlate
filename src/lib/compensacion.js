/**
 * ¿Le deben dinero por este vuelo? Reglamento (CE) 261/2004.
 *
 * Esta es la función más delicada del proyecto, porque es la única que habla
 * de dinero. Decirle a alguien que le deben 600 € cuando no es verdad es
 * peor que no decirle nada: le hace perder una tarde reclamando y nos deja
 * de mentirosos. Así que la regla aquí es **ante la duda, no se promete**.
 *
 * CUÁNDO APLICA EL REGLAMENTO (y mucha gente no lo sabe):
 *   - Si sales de un aeropuerto de la UE, con CUALQUIER aerolínea del mundo.
 *   - Si llegas a la UE desde fuera, SOLO si la aerolínea es europea.
 *
 * Por eso un Nueva York - Madrid con Iberia da derecho y el mismo trayecto
 * con American Airlines no. Es el motivo de que haga falta saber el país de
 * cada aeropuerto y quién opera el vuelo.
 *
 * CUÁNTO:
 *   - Hasta 1.500 km ....................... 250 €
 *   - Más de 1.500 dentro de la UE, y
 *     entre 1.500 y 3.500 fuera ............ 400 €
 *   - Más de 3.500 fuera de la UE .......... 600 €, o 300 € si el retraso se
 *                                            queda entre 3 y 4 horas.
 *
 * CUÁNDO SE COBRA: cancelación, o llegar con 3 HORAS O MÁS de retraso al
 * destino final (sentencia Sturgeon). El retraso que cuenta es el de
 * LLEGADA, no el de salida: salir dos horas tarde y recuperar en vuelo no da
 * derecho a nada, y es la confusión más habitual.
 *
 * LO QUE NO PODEMOS SABER: si hubo «circunstancias extraordinarias»
 * (temporal, huelga de controladores, cierre de espacio aéreo), que eximen a
 * la aerolínea. Por eso los textos nunca dicen «te deben», dicen «suele dar
 * derecho» y avisan de esto.
 */

/** UE más Islandia, Noruega y Suiza, que están dentro del reglamento. */
const PAISES = new Set([
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR',
  'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK',
  'SI', 'ES', 'SE', 'IS', 'NO', 'CH',
])

/**
 * Aerolíneas europeas, por su código IATA.
 *
 * Lista CORTA a propósito. Solo hace falta para el caso de llegar a Europa
 * desde fuera, y una aerolínea que falte aquí significa que no prometemos
 * nada (el usuario se queda igual que ahora). Una que sobre significaría
 * prometer dinero que no le deben. El error barato es dejarse alguna.
 *
 * No están las británicas: desde el Brexit el Reino Unido tiene su propio
 * reglamento, parecido pero distinto, y mezclarlos sería inventar.
 */
const AEROLINEAS = new Set([
  'IB', 'I2', 'YW', 'VY', 'UX', 'NT', 'V7', // España
  'FR', 'EI', // Irlanda
  'LH', 'EW', 'DE', 'X3', // Alemania
  'AF', 'KL', 'TO', 'HV', // Francia y Países Bajos
  'AZ', 'TP', 'SK', 'AY', 'LO', 'A3', 'OA', 'SN', 'OS', 'LX', // resto UE
  'BT', 'OU', 'RO', 'LG', 'KM', 'FB', 'OK', 'JU', 'PS',
  'DY', 'D8', 'FI', // Noruega e Islandia
  'W6', // Hungría
])

/**
 * El código de aerolínea que lleva delante el número de vuelo: "IB 114" → "IB".
 *
 * Se prueba PRIMERO con dos caracteres, que es lo que usa IATA y lo que
 * llevan todas las de la lista de arriba. Con la expresión anterior,
 * "FR1234" devolvía "FR1" —se tragaba el primer dígito— y entonces Ryanair
 * no aparecía como europea y nadie cobraba nada en sus vuelos.
 *
 * Tres letras es un código OACI (p. ej. "EZY"): se devuelve tal cual, no
 * está en la lista, y por tanto no se promete nada. Que es lo correcto.
 */
export function aerolineaDe(code) {
  const limpio = String(code ?? '').toUpperCase().replace(/\s+/g, '')
  const iata = limpio.match(/^([A-Z0-9]{2})\d{1,4}$/)
  if (iata) return iata[1]
  const oaci = limpio.match(/^([A-Z]{3})\d{1,4}$/)
  return oaci ? oaci[1] : null
}

/** Importe según distancia, con la regla de la reducción a la mitad. */
function importe(km, dentroDeLaUE, retrasoMin) {
  if (km == null) return null
  if (km <= 1500) return { euros: 250, reducida: false }
  if (dentroDeLaUE || km <= 3500) return { euros: 400, reducida: false }
  // Más de 3.500 km fuera de la UE: la mitad si el retraso no llega a 4 horas.
  const aMedias = retrasoMin != null && retrasoMin < 240
  return { euros: aMedias ? 300 : 600, reducida: aMedias }
}

/**
 * @returns {null|{euros:number, reducida:boolean, motivo:'cancelado'|'retraso'}}
 *   null siempre que no se pueda afirmar con seguridad.
 */
export function derechoACompensacion({
  paisSalida, paisLlegada, aerolinea, distanciaKm, cancelado = false, retrasoLlegadaMin = null,
}) {
  // Sin saber de dónde sale o a dónde llega no se promete nada.
  if (!paisSalida || !paisLlegada) return null

  const saleDeLaUE = PAISES.has(paisSalida)
  const llegaALaUE = PAISES.has(paisLlegada)
  const aplica = saleDeLaUE || (llegaALaUE && AEROLINEAS.has(aerolinea))
  if (!aplica) return null

  const motivo = cancelado ? 'cancelado' : retrasoLlegadaMin >= 180 ? 'retraso' : null
  if (!motivo) return null

  const cuanto = importe(distanciaKm, saleDeLaUE && llegaALaUE, cancelado ? null : retrasoLlegadaMin)
  return cuanto ? { ...cuanto, motivo } : null
}
