/**
 * Sirve /clasificacion y /rankings.
 *
 * Son las páginas pensadas para que alguien las enlace: «los 10 vuelos menos
 * puntuales de Baleares» es algo que un periódico local puede citar, y una
 * página de un vuelo suelto no. Para un dominio nuevo, un enlace así vale
 * más que cien páginas.
 *
 * Salen de nuestra tabla de estadísticas, así que no gastan ni una unidad
 * del proveedor por mucho que las rastreen.
 *
 * Si no hay candidatos suficientes la página se sirve con noindex: una
 * clasificación con cuatro filas no es una clasificación.
 */
import { reescribirMeta, escaparTexto } from './vistaPrevia.js'
import { vuelosPublicables } from './servirPuntualidad.js'
import { CLASIFICACIONES, clasificacionPorSlug, construirLista } from './rankings.js'
import { clasificacionComoHtml, indiceClasificacionesComoHtml, datosClasificacion, tituloDe } from './rankingHtml.js'
import copyEs from '../i18n/es.js'
import copyEn from '../i18n/en.js'

const IDIOMAS = {
  es: { copy: copyEs, base: '/clasificacion', puntualidad: '/puntualidad', lang: 'es' },
  en: { copy: copyEn, base: '/rankings', puntualidad: '/punctuality', lang: 'en' },
}

/** Qué clasificaciones tienen hoy datos para publicarse. */
export async function clasificacionesPublicables(env) {
  const resumenes = await vuelosPublicables(env)
  return CLASIFICACIONES.map((c) => ({ c, lista: construirLista(c, resumenes) }))
    .filter(({ lista }) => lista)
    .map(({ c, lista }) => ({ id: c.id, slug: c.slug, lista }))
}

export async function servirRanking({ request, env, params }, idioma = 'es') {
  const { copy, base, puntualidad, lang } = IDIOMAS[idioma] ?? IDIOMAS.es
  const indice = await env.ASSETS.fetch(new URL('/', request.url))
  const html = await indice.text()
  const sitio = String(env?.SITE_URL ?? '').replace(/\/$/, '')

  const pagina = (cuerpo, indexable = true) =>
    new Response(cuerpo, {
      status: 200,
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'public, max-age=1800',
        ...(indexable ? {} : { 'x-robots-tag': 'noindex' }),
      },
    })

  const montar = (htmlBase, cuerpo, datos, jsonLd) => {
    let salida = htmlBase.replace('<div id="root"></div>', `<div id="root">${cuerpo}</div>`)
    const guion = `<script id="datos-clasificacion" type="application/json">${JSON.stringify(datos).replace(/</g, '\\u003c')}</script>`
    return salida.replace(
      '</head>',
      `  ${guion}\n${jsonLd ? `  <script type="application/ld+json">${jsonLd}</script>\n` : ''}  </head>`,
    )
  }

  try {
    const slug = params?.slug ? String(params.slug).replace(/\/$/, '').toLowerCase() : null
    const c = copy.clasificacion

    if (!slug) {
      const disponibles = (await clasificacionesPublicables(env)).map((d) => ({ id: d.id, slug: d.slug[lang] }))
      return pagina(
        montar(
          reescribirMeta(html, {
            titulo: escaparTexto(`${c.indiceTitulo} | IsItLate?`),
            descripcion: escaparTexto(c.indiceTexto),
            canonical: sitio ? `${sitio}${base}` : null,
            alternas: sitio ? { es: `${sitio}/clasificacion`, en: `${sitio}/rankings` } : null,
          }),
          indiceClasificacionesComoHtml(disponibles, copy, base, idioma),
          { tipo: 'indice', idioma, disponibles },
        ),
        disponibles.length > 0,
      )
    }

    const definicion = clasificacionPorSlug(slug, lang)
    // Dirección que no existe: la página tal cual y fuera de Google.
    if (!definicion) return pagina(html, false)

    const lista = construirLista(definicion, await vuelosPublicables(env))
    // Sin candidatos suficientes tampoco se publica.
    if (!lista) return pagina(html, false)

    const url = sitio ? `${sitio}${base}/${definicion.slug[lang]}` : `${base}/${definicion.slug[lang]}`
    const titulo = tituloDe(lista.id, copy)
    return pagina(
      montar(
        reescribirMeta(html, {
          titulo: escaparTexto(`${titulo} | IsItLate?`),
          descripcion: escaparTexto(c.resumen(lista, titulo)),
          canonical: sitio ? url : null,
          alternas: sitio
            ? { es: `${sitio}/clasificacion/${definicion.slug.es}`, en: `${sitio}/rankings/${definicion.slug.en}` }
            : null,
        }),
        clasificacionComoHtml(lista, copy, base, puntualidad, idioma),
        { tipo: 'clasificacion', idioma, lista },
        datosClasificacion(lista, url, lang, copy, puntualidad, sitio),
      ),
    )
  } catch (err) {
    console.warn('[isitlate] clasificación servida sin datos:', err.message)
    return pagina(html, false)
  }
}
