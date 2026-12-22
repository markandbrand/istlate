import { servirPuntualidad } from '../src/lib/servirPuntualidad.js'

// Punctuality index in English. See servirPuntualidad.js.
export const onRequestGet = (c) => servirPuntualidad(c, 'en')
