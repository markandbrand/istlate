import { useEffect } from 'react'
import { useI18n } from '../i18n/index.jsx'
import { afiliado } from '../data/afiliados.js'
import { GUIAS as GUIAS_ES } from '../content/guias.es.js'
import { GUIAS as GUIAS_EN } from '../content/guias.en.js'

export const GUIAS_POR_IDIOMA = { es: GUIAS_ES, en: GUIAS_EN }

/**
 * Una guía, o el índice de todas.
 *
 * Mismo aspecto que las páginas legales: no hace falta inventar un diseño
 * nuevo para texto largo, y así todo el contenido de la web se lee igual.
 *
 * Lo único que NO se puede olvidar aquí es el bloque del final: toda guía
 * termina mandando al buscador. El contenido trae a la gente desde Google;
 * el producto es lo que hace que se queden. Una guía que acaba en un punto
 * final es tráfico tirado a la basura.
 */
export default function GuiaPage({ forceLocale, slug }) {
  const { copy, locale, setLocale } = useI18n()

  useEffect(() => {
    if (forceLocale && forceLocale !== locale) setLocale(forceLocale)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forceLocale])

  const idioma = forceLocale ?? locale
  const guias = GUIAS_POR_IDIOMA[idioma] ?? GUIAS_ES
  const guia = slug ? guias.find((g) => g.slug === slug) : null
  const c = copy.guias

  return (
    <div className="mx-auto max-w-[720px] pt-[26px] pb-[80px]">
      <a
        href={idioma === 'en' ? '/guides' : '/guias'}
        className="mb-8 inline-flex items-center gap-2 font-display text-[21px] font-bold text-blue"
      >
        ← IsItLate?
      </a>

      <div className="rounded-card bg-card p-7 shadow-soft md:p-10">
        {guia ? (
          <>
            <h1 className="mt-0 mb-2 font-display text-[30px] leading-[1.15] font-bold">
              {guia.titulo}
            </h1>
            <p className="mt-0 mb-8 text-[13px] text-ink-dim">
              {c.updated} {guia.actualizado}
            </p>

            {guia.secciones.map((s) => (
              <section key={s.h} className="mb-7">
                <h2 className="mt-0 mb-2.5 font-display text-[17px] font-bold">{s.h}</h2>
                {s.body?.map((p, i) => (
                  <p key={i} className="mt-0 mb-3 text-[14.5px] leading-[1.6] text-ink-dim">
                    {p}
                  </p>
                ))}
                {s.list && (
                  <ul className="mt-0 mb-3 list-disc pl-5 text-[14.5px] leading-[1.6] text-ink-dim">
                    {s.list.map((item) => (
                      <li key={item} className="mb-1.5">
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            {/*
              El enlace de reclamación, solo donde de verdad puede haber
              dinero. En la guía de a qué hora llegar al aeropuerto NO va:
              ahí perder el vuelo es cosa tuya y no hay nada que reclamar.
            */}
            {guia.reclamacion && (
              <div className="mt-9 rounded-card border-2 border-alert-line bg-alert-dim px-6 py-5">
                <b className="mb-2 block font-display text-[15px] text-alert-ink">{c.reclamaTitulo}</b>
                {afiliado('reclamaciones') && (
                  <a
                    href={afiliado('reclamaciones').url}
                    target="_blank"
                    rel="noopener nofollow sponsored"
                    className="mt-1 mb-2 inline-block rounded-[11px] bg-blue px-5 py-3 font-display text-[14px] font-semibold text-white no-underline hover:bg-blue-hover"
                  >
                    {copy.compensacion.boton(afiliado('reclamaciones').nombre)}
                  </a>
                )}
                <p className="mt-0 mb-2 text-[13px] leading-[1.5] text-ink-dim">
                  {afiliado('reclamaciones') ? copy.compensacion.tambienSolo : copy.compensacion.puedesSolo}
                </p>
                <p className="mt-0 mb-0 text-[12px] leading-[1.5] text-muted">{copy.compensacion.aviso}</p>
              </div>
            )}

            {/* El motivo de que exista la guía: que acabe en el producto. */}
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
          </>
        ) : (
          <>
            <h1 className="mt-0 mb-2 font-display text-[30px] leading-[1.15] font-bold">
              {c.indiceTitulo}
            </h1>
            <p className="mt-0 mb-8 text-[14.5px] leading-[1.6] text-ink-dim">{c.indiceTexto}</p>
            <ul className="m-0 list-none p-0">
              {guias.map((g) => (
                <li key={g.slug} className="mb-4 border-b border-line pb-4 last:border-0">
                  <a
                    href={`${idioma === 'en' ? '/guides' : '/guias'}/${g.slug}`}
                    className="font-display text-[17px] font-bold text-blue no-underline hover:underline"
                  >
                    {g.titulo}
                  </a>
                  <p className="mt-1 mb-0 text-[14px] leading-[1.55] text-ink-dim">{g.resumen}</p>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  )
}
