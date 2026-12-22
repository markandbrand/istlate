import { useEffect } from 'react'
import { useI18n } from '../i18n/index.jsx'

/**
 * Puntualidad de un vuelo, o el índice.
 *
 * Los datos NO se piden aquí: el servidor ya los ha dejado escritos en la
 * página, en una etiqueta con JSON. Así la página existe para los
 * rastreadores que no ejecutan JavaScript, y cuando React arranca repinta
 * lo mismo en vez de dejarla en blanco.
 */
function leerDatos() {
  if (typeof document === 'undefined') return null
  try {
    const guion = document.getElementById('datos-puntualidad')
    return guion ? JSON.parse(guion.textContent) : null
  } catch {
    return null
  }
}

const Dato = ({ etiqueta, valor, nota }) => (
  <div className="rounded-[14px] border-2 border-line bg-fc px-[18px] py-4">
    <div className="mb-2 text-[11px] tracking-[0.06em] text-ink-dim uppercase">{etiqueta}</div>
    <div className="font-mono text-[26px] font-bold">{valor}</div>
    {nota && <div className="mt-1 text-[12px] text-ink-dim">{nota}</div>}
  </div>
)

export default function PuntualidadPage({ forceLocale }) {
  const { copy, locale, setLocale } = useI18n()

  useEffect(() => {
    if (forceLocale && forceLocale !== locale) setLocale(forceLocale)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forceLocale])

  const c = copy.puntualidad
  const datos = leerDatos()
  const base = (forceLocale ?? locale) === 'en' ? '/punctuality' : '/puntualidad'
  const r = datos?.tipo === 'vuelo' ? datos.resumen : null
  const filas = datos?.tipo === 'indice' ? (datos.filas ?? []) : null

  return (
    <div className="mx-auto max-w-[720px] pt-[26px] pb-[80px]">
      <a href={r || filas ? base : '/'} className="mb-8 inline-flex items-center gap-2 font-display text-[21px] font-bold text-blue">
        ← IsItLate?
      </a>

      <div className="rounded-card bg-card p-7 shadow-soft md:p-10">
        {r ? (
          <>
            <h1 className="mt-0 mb-2 font-display text-[30px] leading-[1.15] font-bold">
              {c.titulo(r.vuelo, r.ruta)}
            </h1>
            {r.ruta && <p className="mt-0 mb-5 font-display text-[20px] font-bold text-ink">{r.ruta}</p>}
            <p className="mt-0 mb-7 text-[14.5px] leading-[1.6] text-ink-dim">{c.resumen(r)}</p>

            <div className="mb-6 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2">
              <Dato etiqueta={c.sale} valor={`${r.porcentajePuntual}%`} nota={c.delLosDias} />
              <Dato etiqueta={c.retrasoMedio} valor={c.minutos(r.retrasoMedio)} nota={c.muestra(r.muestras)} />
            </div>

            <p className="mt-0 mb-6 text-[13.5px] leading-[1.55] text-ink-dim">{c.queEsPuntual}</p>

            {r.comparacion && (
              <section className="mb-6">
                <h2 className="mt-0 mb-2.5 font-display text-[17px] font-bold">{c.comparacionTitulo}</h2>
                <p className="mt-0 mb-0 text-[14.5px] leading-[1.6] text-ink-dim">{c.comparacion(r.comparacion)}</p>
              </section>
            )}

            <p className="mt-0 mb-1 text-[12.5px] leading-[1.55] text-muted">{c.honestidad}</p>
            <p className="mt-0 mb-0 text-[12.5px] text-muted">
              {c.actualizado} {r.actualizado}
            </p>

            <div className="mt-9 rounded-2xl border-2 border-[#bfe9d6] bg-green-dim px-6 py-6 text-center">
              <b className="mb-1.5 block font-display text-[18px]">{c.ctaTitulo}</b>
              <p className="mt-0 mb-4 text-[14px] leading-[1.55] text-ink-dim">{c.ctaTexto}</p>
              <a
                href={`/?code=${r.vuelo}`}
                className="inline-block rounded-[11px] bg-blue px-6 py-3 font-display text-[14.5px] font-semibold text-white no-underline hover:bg-blue-hover"
              >
                {c.ctaBoton(r.vuelo)}
              </a>
            </div>
          </>
        ) : (
          <>
            <h1 className="mt-0 mb-2 font-display text-[30px] leading-[1.15] font-bold">{c.indiceTitulo}</h1>
            <p className="mt-0 mb-8 text-[14.5px] leading-[1.6] text-ink-dim">{c.indiceTexto}</p>
            {filas?.length ? (
              <ul className="m-0 list-none p-0">
                {filas.map((f) => (
                  <li key={f.vuelo} className="mb-4 border-b border-line pb-4 last:border-0">
                    <a
                      href={`${base}/${f.vuelo}`}
                      className="font-display text-[17px] font-bold text-blue no-underline hover:underline"
                    >
                      {f.vuelo}
                      {f.ruta ? ` · ${f.ruta}` : ''}
                    </a>
                    <p className="mt-1 mb-0 text-[14px] leading-[1.55] text-ink-dim">{c.resumen(f)}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-0 mb-0 text-[14.5px] leading-[1.6] text-ink-dim">{c.indiceVacio}</p>
            )}
          </>
        )}
      </div>
    </div>
  )
}
