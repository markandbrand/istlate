import { servirGuia } from '../src/lib/servirGuia.js'

// The guides index in English. See servirGuia.js.
export const onRequestGet = (c) => servirGuia(c, 'en')
