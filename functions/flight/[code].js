// Flight page in English, with its own share preview.
import { servirVueloConVistaPrevia } from '../../src/lib/servirVuelo.js'

export const onRequestGet = (contexto) => servirVueloConVistaPrevia(contexto, 'en')
