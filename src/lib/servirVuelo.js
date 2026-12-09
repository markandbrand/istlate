/**
 * Sirve /vuelo/XXXX y /flight/XXXX con la vista previa de ESE vuelo.
 *
 * Es la misma página de siempre: solo se reescriben las etiquetas que leen
 * los robots de WhatsApp y compañía, que no ejecutan JavaScript y por eso
 * veían siempre la tarjeta genérica.
 *
 * Regla de oro: pase lo que pase, se devuelve la página. Si no hay base de
 * datos, si el código es raro o si falla algo, sale la tarjeta de siempre.
 * Una vista previa fea es un problema menor; una página en blanco, no.
 */
import { vistaPrevia, conVistaPrevia } from './vistaPrevia.js'

const CODIGO = /^[A-Z0-9]{2,3}\d{1,4}$/

export async function servirVueloConVistaPrevia({ request, env, params }, idioma = 'es') {
  const indice = await env.ASSETS.fetch(new URL('/', request.url))
  const html = await indice.text()

  const pagina = (cuerpo) =>
    new Response(cuerpo, {
      status: 200,
      headers: {
        'content-type': 'text/html; charset=utf-8',
        // Corta: la hora prevista de un vuelo cambia, y una tarjeta
        // compartida con datos de hace horas sería peor que una genérica.
        'cache-control': 'public, max-age=120',
      },
    })

  try {
    const code = String(params?.code ?? '').replace(/\s+/g, '').toUpperCase()
    if (!CODIGO.test(code) || !env?.DB?.prepare) return pagina(html)

    const fila = await env.DB.prepare(
      `SELECT vuelo, origen, destino, salida_programada, salida_aerolinea,
              llegada_programada, llegada_aerolinea, llegada_prediccion
         FROM predicciones WHERE vuelo = ? ORDER BY fecha DESC LIMIT 1`,
    )
      .bind(code)
      .first()

    return pagina(conVistaPrevia(html, vistaPrevia(fila, idioma)))
  } catch (err) {
    console.warn('[isitlate] vista previa no generada:', err.message)
    return pagina(html)
  }
}
