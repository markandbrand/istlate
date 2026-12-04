/**
 * Lo que le va a hacer falta a alguien AL LLEGAR: datos y traslado.
 *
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

/**
 * ¿Le viene bien un traslado desde el aeropuerto de destino?
 *
 * Cuando aterriza en otro país. Ahí es donde no conoce el sitio, no sabe si
 * hay tren a esas horas y la cola de taxis le pilla de nuevas.
 *
 * NO es para quien va a recoger a alguien: ese conduce él. Por eso esto vive
 * en el plan de "es mi vuelo" y no en el de recoger, aunque los dos hablen de
 * un coche y un aeropuerto.
 */
export function necesitaTraslado(flight) {
  const origen = flight?.route?.from?.pais
  const destino = flight?.route?.to?.pais
  if (!origen || !destino) return false
  if (YA_NO_SIRVE.has(flight?.status)) return false
  return String(origen).toUpperCase() !== String(destino).toUpperCase()
}
