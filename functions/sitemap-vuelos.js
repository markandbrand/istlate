/**
 * Sitemap de las páginas de puntualidad.
 *
 * Va aparte del sitemap principal porque ese se genera al construir la web,
 * y estas páginas no existen hasta que hay datos medidos: aparecen solas
 * según se van acumulando vuelos. Este se construye al pedirlo, leyendo la
 * tabla de estadísticas.
 *
 * Sin extensión .xml a propósito: Cloudflare Pages redirige cualquier ruta
 * terminada en .html y no conviene jugársela con las extensiones. Google
 * acepta cualquier dirección mientras el tipo de contenido sea el correcto.
 */
import { vuelosPublicables } from '../src/lib/servirPuntualidad.js'

export const onRequestGet = async ({ env }) => {
  const sitio = String(env?.SITE_URL ?? 'https://isitlate.app').replace(/\/$/, '')
  let filas = []
  try {
    filas = await vuelosPublicables(env)
  } catch (err) {
    console.warn('[isitlate] sitemap de vuelos vacío:', err.message)
  }

  const entradas = filas
    .map(
      (r) => `  <url>
    <loc>${sitio}/puntualidad/${r.vuelo}</loc>
    <xhtml:link rel="alternate" hreflang="es" href="${sitio}/puntualidad/${r.vuelo}" />
    <xhtml:link rel="alternate" hreflang="en" href="${sitio}/punctuality/${r.vuelo}" />
    <changefreq>weekly</changefreq>
    <priority>0.6</priority>
  </url>
  <url>
    <loc>${sitio}/punctuality/${r.vuelo}</loc>
    <xhtml:link rel="alternate" hreflang="es" href="${sitio}/puntualidad/${r.vuelo}" />
    <xhtml:link rel="alternate" hreflang="en" href="${sitio}/punctuality/${r.vuelo}" />
    <changefreq>weekly</changefreq>
    <priority>0.6</priority>
  </url>`,
    )
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url>
    <loc>${sitio}/puntualidad</loc>
    <xhtml:link rel="alternate" hreflang="es" href="${sitio}/puntualidad" />
    <xhtml:link rel="alternate" hreflang="en" href="${sitio}/punctuality" />
    <changefreq>daily</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>${sitio}/punctuality</loc>
    <xhtml:link rel="alternate" hreflang="es" href="${sitio}/puntualidad" />
    <xhtml:link rel="alternate" hreflang="en" href="${sitio}/punctuality" />
    <changefreq>daily</changefreq>
    <priority>0.7</priority>
  </url>
${entradas}
</urlset>
`

  return new Response(xml, {
    status: 200,
    headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' },
  })
}
