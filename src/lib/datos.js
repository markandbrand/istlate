/**
 * ¿Le hace falta a esta persona una tarjeta de datos?
 *
 * La regla es corta y la decisión de fondo importa: **solo fuera de Europa**.
 *
 * Dentro de la UE, Islandia, Noruega y Suiza, una tarifa española navega
 * igual que en casa desde 2017 ("roaming como en casa"). Ofrecerle una eSIM a
 * quien vuela a Roma sería cobrarle por un problema que no tiene, y eso es
 * exactamente lo que el aviso legal promete que no hacemos.
 *
 * Tampoco se enseña si el vuelo ya aterrizó (tarde) o está cancelado (no va
 * a ninguna parte). Y si no sabemos el país, no se enseña: ante la duda,
 * callarse.
 */
import { esDeLaUE } from '../data/paises.js'

const YA_NO_SIRVE = new Set(['arrived', 'canceled', 'canceledUncertain', 'diverted'])

export function necesitaDatos(flight) {
  const destino = flight?.route?.to?.pais
  if (!destino) return false
  if (YA_NO_SIRVE.has(flight?.status)) return false
  return !esDeLaUE(destino)
}
