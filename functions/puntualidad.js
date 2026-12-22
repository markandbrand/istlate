import { servirPuntualidad } from '../src/lib/servirPuntualidad.js'

// Índice de puntualidad en español. Ver servirPuntualidad.js.
export const onRequestGet = (c) => servirPuntualidad(c, 'es')
