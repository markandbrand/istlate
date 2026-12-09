import { useI18n } from '../i18n/index.jsx'
import { afiliado } from '../data/afiliados.js'

/**
 * «Vas a necesitar datos».
 *
 * Solo aparece en vuelos a países de fuera de Europa, por lo que explica
 * `src/lib/datos.js`: dentro de la UE el roaming es gratis y ofrecer datos
 * ahí sería vender humo.
 *
 * Deliberadamente más discreto que el bloque de compensación: aquello es una
 * noticia que le cambia el día a alguien (te deben 400 €), esto es un apaño
 * útil. Si los dos pesaran igual en pantalla, la web empezaría a parecer un
 * escaparate.
 */
export default function Datos({ flight }) {
  const { copy } = useI18n()
  const socio = afiliado('esim')
  if (!socio) return null
  const c = copy.datos
  const destino = flight?.route?.to?.city

  return (
    <div className="mt-4 rounded-card border border-line bg-card px-6 py-4">
      <b className="mb-1 block font-display text-[14.5px]">{c.titulo(destino)}</b>
      <p className="mt-0 mb-2.5 text-[13.5px] leading-[1.55] text-ink-dim">{c.texto}</p>
      <a
        href={socio.url}
        target="_blank"
        rel="noopener nofollow sponsored"
        className="mt-1 inline-block rounded-[11px] border-2 border-line bg-card px-[18px] py-3 text-[13.5px] font-semibold text-blue no-underline hover:border-blue hover:text-blue-hover"
      >
        {c.enlace(socio.nombre)}
      </a>
    </div>
  )
}
