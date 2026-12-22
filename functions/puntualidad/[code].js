import { servirPuntualidad } from '../../src/lib/servirPuntualidad.js'

export const onRequestGet = (c) => servirPuntualidad(c, 'es')
