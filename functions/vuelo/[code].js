// Página de un vuelo en español, con su propia vista previa al compartir.
import { servirVueloConVistaPrevia } from '../../src/lib/servirVuelo.js'

export const onRequestGet = (contexto) => servirVueloConVistaPrevia(contexto, 'es')
