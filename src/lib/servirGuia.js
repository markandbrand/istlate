/**
 * Sirve las guías con SU título y SU descripción en el HTML.
 *
 * Sin esto, todas las direcciones de la web devolverían el mismo index.html
 * con el título de la portada, y para Google todas las páginas serían la
 * misma. Es la diferencia entre tener contenido y que se note que lo tienes.
 *
 * No hace falta base de datos ni API: el texto de las guías está en el
 * código, así que esto es gratis y no puede fallar por falta de datos.
 */
import { escaparTexto, reescribirMeta } from './vistaPrevia.js'
import { guiaComoHtml, indiceComoHtml, datosEstructurados } from './guiaHtml.js'
import { GUIAS as GUIAS_ES } from '../content/guias.es.js'
import { GUIAS as GUIAS_EN } from '../content/guias.en.js'
import copyEs from '../i18n/es.js'
import copyEn from '../i18n/en.js'

const PORTADAS = {
  es: { base: '/guias', guias: GUIAS_ES, copy: copyEs, lang: 'es' },
  en: { base: '/guides', guias: GUIAS_EN, copy: copyEn, lang: 'en' },
}

/**
 * Mete el contenido dentro del HTML, donde React pintaría después.
 *
 * Es lo que hace que un robot que no ejecute JavaScript vea el artículo
 * entero en vez de una página vacía. Quien llega con JavaScript ve lo mismo:
 * React vuelve a pintarlo encima con las mismas clases.
 */
function conCuerpo(html, cuerpo, jsonLd) {
  let salida = html.replace('<div id="root"></div>', `<div id="root">${cuerpo}</div>`)
  if (jsonLd) {
    salida = salida.replace(
      '</head>',
      `  <script type="application/ld+json">${jsonLd}</script>\n  </head>`,
    )
  }
  return salida
}

const INDICE = {
  es: {
    titulo: 'Guías de derechos del pasajero | IsItLate?',
    descripcion:
      'Lo que de verdad te corresponde cuando un vuelo se cancela o llega tarde, explicado en lenguaje normal. Sin letra pequeña.',
  },
  en: {
    titulo: 'Air passenger rights guides | IsItLate?',
    descripcion:
      'What you are actually owed when a flight is cancelled or lands late, in plain language. No small print.',
  },
}

export async function servirGuia({ request, env, params }, idioma = 'es') {
  const indice = await env.ASSETS.fetch(new URL('/', request.url))
  const html = await indice.text()
  const pagina = (cuerpo) =>
    new Response(cuerpo, {
      status: 200,
      headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=600' },
    })

  try {
    const { base, guias, copy, lang } = PORTADAS[idioma] ?? PORTADAS.es
    const sitio = String(env?.SITE_URL ?? '').replace(/\/$/, '')
    const slug = params?.slug ? String(params.slug).replace(/\/$/, '') : null

    // El par de idiomas. Las guías se emparejan por su POSICIÓN en los dos
    // archivos, igual que en el sitemap: la primera en español es la
    // primera en inglés, aunque la dirección no se parezca. Por eso los dos
    // archivos van en el mismo orden y hay comprobación que lo vigila.
    const par = (i) =>
      sitio
        ? {
            es: `${sitio}/guias${i >= 0 ? `/${GUIAS_ES[i].slug}` : ''}`,
            en: `${sitio}/guides${i >= 0 ? `/${GUIAS_EN[i].slug}` : ''}`,
          }
        : null

    if (!slug) {
      const i = INDICE[idioma] ?? INDICE.es
      return pagina(
        conCuerpo(
          reescribirMeta(html, {
            titulo: escaparTexto(i.titulo),
            descripcion: escaparTexto(i.descripcion),
            canonical: sitio ? `${sitio}${base}` : null,
            alternas: par(-1),
          }),
          indiceComoHtml(guias, copy, base, idioma),
        ),
      )
    }

    const posicion = guias.findIndex((g) => g.slug === slug)
    const guia = posicion >= 0 ? guias[posicion] : null
    // Una dirección inventada devuelve la página tal cual: la aplicación ya
    // enseña el índice, y no conviene darle a Google un título falso.
    if (!guia) return pagina(html)

    const url = sitio ? `${sitio}${base}/${guia.slug}` : `${base}/${guia.slug}`
    return pagina(
      conCuerpo(
        reescribirMeta(html, {
          titulo: escaparTexto(`${guia.titulo} | IsItLate?`),
          descripcion: escaparTexto(guia.resumen),
          canonical: sitio ? url : null,
          alternas: GUIAS_EN[posicion] ? par(posicion) : null,
        }),
        guiaComoHtml(guia, copy, base, idioma),
        datosEstructurados(guia, url, lang),
      ),
    )
  } catch (err) {
    console.warn('[isitlate] guía servida sin etiquetas propias:', err.message)
    return pagina(html)
  }
}
