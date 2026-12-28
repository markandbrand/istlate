import { servirRanking } from '../../src/lib/servirRanking.js'

export const onRequestGet = (contexto) => servirRanking(contexto, 'en')
