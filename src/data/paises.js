/**
 * Países donde hay "roaming como en casa" y donde aplica el reglamento de
 * compensaciones: los 27 de la UE más Islandia, Noruega y Suiza.
 *
 * Sirve para dos cosas distintas y las dos importan:
 *
 *   1. Saber si a un vuelo le aplica el reglamento (CE) 261/2004.
 *   2. Saber si a quien vuela le hace falta una tarjeta de datos. Dentro de
 *      esta lista NO le hace falta: con una tarifa española navega igual que
 *      en casa. Ofrecerle una eSIM para ir a Roma sería venderle algo que no
 *      necesita, y eso no lo hacemos.
 */
export const PAISES_UE = new Set([
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR',
  'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK',
  'SI', 'ES', 'SE', 'IS', 'NO', 'CH',
])

/** ¿Está este país dentro? Tolerante con minúsculas y con nada. */
export const esDeLaUE = (pais) => Boolean(pais) && PAISES_UE.has(String(pais).toUpperCase())
