import { useI18n } from '../i18n/index.jsx'
import { afiliado } from '../data/afiliados.js'

/**
 * «Puede que te deban dinero».
 *
 * Aparece cuando el vuelo da derecho a compensación europea: cancelado, o
 * con tres horas o más de retraso en la LLEGADA. Las reglas, en
 * `src/lib/compensacion.js`; aquí solo se pinta.
 *
 * Tiene su propio bloque y no un rincón del panel porque es el momento de
 * mayor valor para quien lo lee: alguien plantado en un aeropuerto que
 * acaba de descubrir que le deben 400 €.
 *
 * Si no hay afiliado configurado se enseña igual, diciendo que puede
 * reclamar solo y gratis. La información no depende de que cobremos.
 */
export default function Compensacion({ compensacion }) {
  const { copy, fmt } = useI18n()
  if (!compensacion) return null
  const c = copy.compensacion
  const socio = afiliado('reclamaciones')

  return (
    <div className="mt-5 rounded-card border-2 border-alert-line bg-alert-dim px-6 py-5">
      <b className="mb-1 block font-display text-[15px] text-alert-ink">{c.titulo}</b>

      <div className="my-3 font-display text-[32px] leading-none font-bold text-alert-ink">
        {fmt.money(compensacion.euros)}
      </div>

      <p className="mt-0 mb-2.5 text-[14px] leading-[1.55] text-ink-dim">
        {compensacion.motivo === 'cancelado' ? c.porCancelacion : c.porRetraso}
      </p>

      {compensacion.reducida && (
        <p className="mt-0 mb-2.5 text-[13px] leading-[1.5] text-ink-dim">{c.reducida}</p>
      )}

      {socio ? (
        <a
          href={socio.url}
          target="_blank"
          rel="noopener nofollow sponsored"
          className="mt-1 mb-2 inline-block rounded-[11px] bg-blue px-5 py-3 font-display text-[14px] font-semibold text-white no-underline hover:bg-blue-hover"
        >
          {c.boton(socio.nombre)}
        </a>
      ) : null}

      <p className="mt-0 mb-2 text-[13px] leading-[1.5] text-ink-dim">
        {socio ? c.tambienSolo : c.puedesSolo}
      </p>

      <p className="mt-0 mb-0 text-[12px] leading-[1.5] text-muted">{c.aviso}</p>
    </div>
  )
}
