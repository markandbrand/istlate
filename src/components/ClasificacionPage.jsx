import { useEffect } from 'react'
import { useI18n } from '../i18n/index.jsx'

/**
 * Una clasificación, o el índice de todas.
 *
 * Igual que la puntualidad: los datos NO se piden aquí, el servidor ya los
 * ha dejado escritos en la página. React repinta lo mismo para que quien
 * llega con navegador no vea un parpadeo.
 */
function leerDatos() {
  if (typeof document === 'undefined') return null
  try {
    const guion = document.getElementById('datos-clasificacion')
    return guion ? JSON.parse(guion.textContent) : null
  } catch {
    return null
  }
}

export default function ClasificacionPage({ forceLocale }) {
  const { copy, locale, setLocale } = useI18n()

  useEffect(() => {
    if (forceLocale && forceLocale !== locale) setLocale(forceLocale)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forceLocale])

  const c = copy.clasificacion
  const datos = leerDatos()
  const idioma = forceLocale ?? locale
  const base = idioma === 'en' ? '/rankings' : '/clasificacion'
  const basePuntualidad = idioma === 'en' ? '/punctuality' : '/puntualidad'

  const Marco = ({ children }) => (
    <div className="mx-auto max-w-[760px] pt-[26px] pb-[80px]">
      <a href="/" className="mb-8 inline-flex items-center gap-2 font-display text-[21px] font-bold text-blue">
        ← IsItLate?
      </a>
      <div className="rounded-card bg-card p-7 shadow-soft md:p-10">{children}</div>
    </div>
  )

  const Cierre = () => (
    <div className="mt-9 rounded-2xl border-2 border-[#bfe9d6] bg-green-dim px-6 py-6 text-center">
      <b className="mb-1.5 block font-display text-[18px]">{c.ctaTitulo}</b>
      <p className="mt-0 mb-4 text-[14px] leading-[1.55] text-ink-dim">{c.ctaTexto}</p>
      <a
        href="/"
        className="inline-block rounded-[11px] bg-blue px-6 py-3 font-display text-[14.5px] font-semibold text-white no-underline hover:bg-blue-hover"
      >
        {c.ctaBoton}
      </a>
    </div>
  )

  // La tabla de aerolíneas. Sin enlaces en las filas: no hay página de
  // aerolínea y un enlace que no lleva a ningún sitio es peor que ninguno.
  if (datos?.tipo === 'aerolineas') {
    const a = copy.aerolineas
    const lista = datos.lista
    const ha = a.cabeceras
    return (
      <Marco>
        <h1 className="mt-0 mb-2 font-display text-[30px] leading-[1.15] font-bold">
          {a.titulos[lista.id] ?? lista.id}
        </h1>
        <p className="mt-0 mb-6 text-[15px] leading-[1.6] text-ink-dim">
          {a.entradilla.replace('{llegadas}', lista.vuelosMedidos)}
        </p>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b-2 border-line">
                {[ha.puesto, ha.aerolinea, ha.puntualidad, ha.retraso, ha.vuelos].map((t) => (
                  <th key={t} className="pb-2 pr-3 text-[12px] font-semibold text-muted">
                    {t}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lista.filas.map((r, i) => (
                <tr key={r.aerolinea} className="border-b border-line/60">
                  <td className="py-2.5 pr-3 text-[13px] text-muted">{i + 1}</td>
                  <td className="py-2.5 pr-3 font-display text-[14.5px] font-semibold">{r.aerolinea}</td>
                  <td className="py-2.5 pr-3 text-[14.5px] font-semibold">{r.porcentajePuntual}%</td>
                  <td className="py-2.5 pr-3 text-[13.5px] text-ink-dim">{a.minutos(r.retrasoMedio)}</td>
                  <td className="py-2.5 text-[12.5px] text-muted">{a.vuelosYllegadas(r.vuelos, r.llegadas)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-5 mb-2 text-[13px] leading-[1.5] text-ink-dim">{a.alcance}</p>
        {lista.sinAtribuir ? (
          <p className="mt-0 mb-2 text-[13px] leading-[1.5] text-ink-dim">{a.sinAtribuir(lista.sinAtribuir)}</p>
        ) : null}
        <p className="mt-0 mb-0 text-[12.5px] leading-[1.5] text-muted">{a.honestidad}</p>
        <div className="mt-9 rounded-2xl border-2 border-[#bfe9d6] bg-green-dim px-6 py-6 text-center">
          <b className="mb-1.5 block font-display text-[18px]">{a.ctaTitulo}</b>
          <p className="mt-0 mb-4 text-[14px] leading-[1.55] text-ink-dim">{a.ctaTexto}</p>
          <a
            href="/"
            className="inline-block rounded-[11px] bg-blue px-6 py-3 font-display text-[14.5px] font-semibold text-white no-underline hover:bg-blue-hover"
          >
            {a.ctaBoton}
          </a>
        </div>
      </Marco>
    )
  }

  // El índice, o una página sin datos: en los dos casos se enseña la lista
  // de lo que hay, que puede estar vacía.
  if (!datos || datos.tipo !== 'clasificacion') {
    const disponibles = datos?.disponibles ?? []
    return (
      <Marco>
        <h1 className="mt-0 mb-2 font-display text-[30px] leading-[1.15] font-bold">{c.indiceTitulo}</h1>
        <p className="mt-0 mb-8 text-[14.5px] leading-[1.6] text-ink-dim">{c.indiceTexto}</p>
        {disponibles.length ? (
          <ul className="m-0 list-none p-0">
            {disponibles.map((d) => (
              <li key={d.slug} className="mb-3">
                <a href={`${base}/${d.slug}`} className="font-display text-[16px] font-semibold text-blue no-underline">
                  {d.titulo ?? c.titulos[d.id] ?? d.id}
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-0 mb-0 text-[14.5px] leading-[1.6] text-ink-dim">{c.indiceVacio}</p>
        )}
      </Marco>
    )
  }

  const lista = datos.lista
  const titulo = c.titulos[lista.id] ?? lista.id
  const entradilla = (c.entradillas[lista.sentido] ?? '').replace('{deCuantos}', lista.deCuantos)
  const h = c.cabeceras

  return (
    <Marco>
      <h1 className="mt-0 mb-2 font-display text-[30px] leading-[1.15] font-bold">{titulo}</h1>
      <p className="mt-0 mb-6 text-[15px] leading-[1.6] text-ink-dim">{entradilla}</p>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b-2 border-line">
              {[h.puesto, h.vuelo, h.ruta, h.puntual, h.retraso, h.medido].map((t) => (
                <th key={t} className="pb-2 pr-3 text-[12px] font-semibold text-muted">
                  {t}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {lista.filas.map((r, i) => (
              <tr key={r.vuelo} className="border-b border-line/60">
                <td className="py-2.5 pr-3 text-[13px] text-muted">{i + 1}</td>
                <td className="py-2.5 pr-3">
                  <a
                    href={`${basePuntualidad}/${r.vuelo}`}
                    className="font-display text-[14.5px] font-semibold text-blue no-underline"
                  >
                    {r.vuelo}
                  </a>
                </td>
                <td className="py-2.5 pr-3 text-[13.5px] text-ink-dim">{r.ruta ?? ''}</td>
                <td className="py-2.5 pr-3 text-[14.5px] font-semibold">{r.porcentajePuntual}%</td>
                <td className="py-2.5 pr-3 text-[13.5px] text-ink-dim">{r.retrasoMedio} min</td>
                <td className="py-2.5 text-[12.5px] text-muted">{c.vuelosCortos(r.muestras)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-5 mb-2 text-[13px] leading-[1.5] text-ink-dim">{c.deCuantos(lista)}</p>
      <p className="mt-0 mb-0 text-[12.5px] leading-[1.5] text-muted">{c.honestidad}</p>
      <Cierre />
    </Marco>
  )
}
