/**
 * Los archipiélagos españoles, en un sitio común.
 *
 * Los usan dos cosas que no se pueden tocar entre sí: la siembra, para
 * decidir qué vuelos vale la pena medir, y las clasificaciones, para
 * agrupar los resultados por zona. La siembra gasta dinero y las páginas
 * públicas no, así que no se importan la una a la otra; comparten esta
 * lista y nada más.
 */
export const BALEARES = new Set(['PMI', 'IBZ', 'MAH'])

export const CANARIAS = new Set(['LPA', 'TFN', 'TFS', 'ACE', 'FUE', 'SPC', 'VDE', 'GMZ'])

/** ¿Este código es de una isla? */
export const esIsla = (iata) => BALEARES.has(iata) || CANARIAS.has(iata)
