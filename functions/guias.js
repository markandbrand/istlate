import { servirGuia } from '../src/lib/servirGuia.js'

// El índice de guías en español. Ver servirGuia.js.
export const onRequestGet = (c) => servirGuia(c, 'es')
