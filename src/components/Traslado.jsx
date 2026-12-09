import { useI18n } from '../i18n/index.jsx'
import { afiliado } from '../data/afiliados.js'

/**
 * «¿Y del aeropuerto a tu destino?»
 *
 * Va al final del plan de "es mi vuelo", que es donde la pregunta sale sola:
 * ya sabes a qué hora salir de casa, y lo siguiente que piensas es en el otro
 * extremo del viaje.
 */
export default function Traslado({ flight }) {
  const { copy } = useI18n()
  const socio = afiliado('traslado')
  if (!socio) return null
  const c = copy.traslado

  return (
    <div className="mt-5 rounded-[14px] border border-line bg-fc px-[18px] py-4">
      <b className="mb-1 block font-display text-[14px]">{c.titulo(flight?.route?.to?.city)}</b>
      <p className="mt-0 mb-2 text-[13px] leading-[1.55] text-ink-dim">{c.texto}</p>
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
