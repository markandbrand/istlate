/**
 * Sirve /puntualidad y /puntualidad/XXXX.
 *
 * Son las páginas que tienen que salir en Google cuando alguien busca el
 * número de su vuelo. Se construyen con NUESTRA tabla de estadísticas, así
 * que no gastan ni una unidad del proveedor por mucho que las rastreen. Esa
 * es toda la gracia: la página de /vuelo/XXXX consulta en vivo y cuesta
 * dinero, por eso sigue bloqueada a los buscadores; esta no.
 *
 * Si un vuelo no tiene datos suficientes NO se publica nada indexable: se
 * devuelve la página normal con noindex. Mejor no existir en Google que
 * existir con un porcentaje sacado de dos vuelos.
 */
import { reescribirMeta, escaparTexto } from './vistaPrevia.js'
import { resumenPublicable, codigoLimpio, MIN_MUESTRAS } from './puntualidad.js'
import { asegurarEstadisticas } from './registro.js'
import { puntualidadComoHtml, indicePuntualidadComoHtml, datosPuntualidad } from './puntualidadHtml.js'
import copyEs from '../i18n/es.js'
import copyEn from '../i18n/en.js'

const IDIOMAS = {
  es: { copy: copyEs, base: '/puntualidad', lang: 'es' },
  en: { copy: copyEn, base: '/punctuality', lang: 'en' },
}

const COLUMNAS = `vuelo, origen, destino, muestras, puntuales, suma_retraso,
                  comparables, error_aerolinea, error_nuestro, actualizado,
                  aerolinea`

/** Todos los vuelos con datos suficientes, los más medidos primero. */
export async function vuelosPublicables(env, limite = 500) {
  if (!env?.DB?.prepare) return []
  try {
    // Sin esto, el día que se añade una columna nueva la consulta falla y se
    // cae TODA la sección: ya pasó con `aerolinea`. La migración está
    // memorizada, así que a partir de la primera vez no cuesta nada.
    await asegurarEstadisticas(env)
    const r = await env.DB.prepare(
      `SELECT ${COLUMNAS} FROM estadisticas WHERE muestras >= ?
        ORDER BY muestras DESC LIMIT ?`,
    )
      .bind(MIN_MUESTRAS, limite)
      .all()
    return (r?.results ?? []).map(resumenPublicable).filter(Boolean)
  } catch (err) {
    console.warn('[isitlate] no se pudieron leer las estadísticas:', err.message)
    return []
  }
}

export async function servirPuntualidad({ request, env, params }, idioma = 'es') {
  const { copy, base, lang } = IDIOMAS[idioma] ?? IDIOMAS.es
  const indice = await env.ASSETS.fetch(new URL('/', request.url))
  const html = await indice.text()
  const sitio = String(env?.SITE_URL ?? '').replace(/\/$/, '')

  const pagina = (cuerpo, indexable = true) =>
    new Response(cuerpo, {
      status: 200,
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'public, max-age=1800',
        // Una página sin datos suficientes no debe entrar en Google.
        ...(indexable ? {} : { 'x-robots-tag': 'noindex' }),
      },
    })

  /** Mete el contenido y deja los datos a mano para que React los repinte. */
  const montar = (htmlBase, cuerpo, datos, jsonLd) => {
    let salida = htmlBase.replace('<div id="root"></div>', `<div id="root">${cuerpo}</div>`)
    const guion = `<script id="datos-puntualidad" type="application/json">${JSON.stringify(datos).replace(/</g, '\\u003c')}</script>`
    salida = salida.replace('</head>', `  ${guion}\n${jsonLd ? `  <script type="application/ld+json">${jsonLd}</script>\n` : ''}  </head>`)
    return salida
  }

  try {
    const code = params?.code ? codigoLimpio(params.code) : null

    // El par de idiomas: la misma página con el otro prefijo. Sin esto
    // Google ve dos páginas casi iguales (las cifras y los códigos son los
    // mismos) y se queda con una sola.
    const par = (cola = '') =>
      sitio ? { es: `${sitio}/puntualidad${cola}`, en: `${sitio}/punctuality${cola}` } : null

    if (!code) {
      const filas = await vuelosPublicables(env)
      const c = copy.puntualidad
      return pagina(
        montar(
          reescribirMeta(html, {
            titulo: escaparTexto(`${c.indiceTitulo} | IsItLate?`),
            descripcion: escaparTexto(c.indiceTexto),
            canonical: sitio ? `${sitio}${base}` : null,
            alternas: par(),
          }),
          indicePuntualidadComoHtml(filas, copy, base, idioma),
          { tipo: 'indice', idioma, filas },
        ),
        filas.length > 0,
      )
    }

    let fila = null
    if (env?.DB?.prepare) {
      // Igual que arriba: asegurar el esquema antes de pedir las columnas.
      await asegurarEstadisticas(env)
      fila = await env.DB.prepare(`SELECT ${COLUMNAS} FROM estadisticas WHERE vuelo = ?`).bind(code).first()
    }
    const r = resumenPublicable(fila)
    // Sin datos suficientes: página normal y fuera de Google.
    if (!r) return pagina(html, false)

    const url = sitio ? `${sitio}${base}/${r.vuelo}` : `${base}/${r.vuelo}`
    const c = copy.puntualidad
    return pagina(
      montar(
        reescribirMeta(html, {
          titulo: escaparTexto(`${c.titulo(r.vuelo, r.ruta)} | IsItLate?`),
          descripcion: escaparTexto(c.resumen(r)),
          canonical: sitio ? url : null,
          alternas: par(`/${r.vuelo}`),
        }),
        puntualidadComoHtml(r, copy, base, idioma),
        { tipo: 'vuelo', idioma, resumen: r },
        datosPuntualidad(r, url, lang, copy),
      ),
    )
  } catch (err) {
    console.warn('[isitlate] puntualidad servida sin datos:', err.message)
    return pagina(html, false)
  }
}
