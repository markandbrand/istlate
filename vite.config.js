import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { handleFlightRequest } from './src/lib/flightService.js'

/**
 * Monta /api/flight durante `npm run dev`.
 *
 * En producción esa ruta la sirve la función serverless del host; en local no
 * hay nada que la sirva, así que sin esto habría que instalar la CLI de
 * Netlify solo para probar la key. Es el mismo `handleFlightRequest`, de modo
 * que lo que pruebes en local es exactamente lo que se despliega.
 */
function apiDev(env) {
  return {
    name: 'isitlate-api-dev',
    configureServer(server) {
      server.middlewares.use('/api/flight', async (req, res) => {
        const url = `http://localhost${req.originalUrl ?? req.url}`
        const ip = req.socket.remoteAddress ?? 'local'
        const response = await handleFlightRequest(new Request(url), env, ip)
        res.statusCode = response.status
        response.headers.forEach((value, key) => res.setHeader(key, value))
        res.end(await response.text())
      })
    },
  }
}

/**
 * Rellena %SITE_URL% en index.html con la dirección pública del sitio.
 *
 * Los rastreadores de WhatsApp y compañía no ejecutan JavaScript y exigen la
 * URL completa de la imagen de vista previa, así que no vale una ruta
 * relativa. El orden de preferencia:
 *   1. SITE_URL, que es lo que se pone a mano cuando haya dominio propio;
 *   2. CF_PAGES_URL, que Cloudflare define sola en cada despliegue;
 *   3. nada, y entonces queda relativa, que es lo correcto en local.
 */
function direccionDelSitio(env) {
  const url = (env.SITE_URL || env.CF_PAGES_URL || '').replace(/\/$/, '')
  // Dirección provisional (o ninguna) = todavía no queremos salir en Google.
  return { url, provisional: url === '' || url.includes('.pages.dev') }
}

function siteUrl(env) {
  const { url, provisional } = direccionDelSitio(env)
  const noindex = provisional ? '<meta name="robots" content="noindex, nofollow" />' : ''
  // Sin dominio propio no se pone canonical: señalar como oficial una
  // dirección provisional es peor que no decir nada.
  const canonical = provisional ? '' : `<link rel="canonical" href="${url}/" />`
  return {
    name: 'isitlate-site-url',
    transformIndexHtml: (html) =>
      html
        .replaceAll('%SITE_URL%', url)
        .replaceAll('%NOINDEX%', noindex)
        .replaceAll('%CANONICAL%', canonical),
  }
}

/**
 * Escribe /version.json con la versión desplegada.
 *
 * Existe por un motivo muy concreto y muy caro: para saber si un cambio ya
 * estaba en el aire, se llamaba a /api/flight en bucle cada diez segundos.
 * Cada una de esas llamadas gastaba unidades del proveedor —tres bucles el
 * 28/11/2026 apuntaron más de 180— y acabó agotando la cuota del mes.
 *
 * Un archivo estático no gasta NADA. Es gratis mirarlo mil veces. A partir de
 * ahora, para saber si un despliegue ha entrado se mira esto y nunca la API.
 */
function version(env) {
  return {
    name: 'isitlate-version',
    apply: 'build',
    async closeBundle() {
      const { writeFile } = await import('node:fs/promises')
      await writeFile(
        'dist/version.json',
        JSON.stringify(
          {
            commit: env.CF_PAGES_COMMIT_SHA || 'local',
            rama: env.CF_PAGES_BRANCH || 'local',
            construido: new Date().toISOString(),
          },
          null,
          2,
        ),
      )
    },
  }
}

/**
 * Escribe sitemap.xml y le añade a robots.txt la línea que lo señala.
 *
 * Un sitemap es la lista de las páginas que queremos que Google mire. Aquí
 * son pocas y conocidas: la portada y la política de privacidad en los dos
 * idiomas. Las páginas de vuelo NO van: cambian cada hora, no hay nada
 * estable que indexar y cada visita de un robot gastaría una consulta de
 * pago. robots.txt ya las bloquea.
 *
 * Se genera al construir, y no a mano, para que la dirección salga de
 * SITE_URL y no haya que acordarse de cambiarla en dos sitios.
 */
function sitemap(env) {
  const { url, provisional } = direccionDelSitio(env)
  return {
    name: 'isitlate-sitemap',
    apply: 'build',
    async closeBundle() {
      // En una dirección provisional no hay sitemap que valga: pediríamos a
      // Google que indexara justo lo que le estamos pidiendo que ignore.
      if (provisional) return
      const { writeFile, readFile } = await import('node:fs/promises')

      // Las guías salen del propio contenido, así que añadir una guía nueva
      // la mete sola en el sitemap. Ni una lista que mantener a mano.
      const { GUIAS: guiasEs } = await import('./src/content/guias.es.js')
      const { GUIAS: guiasEn } = await import('./src/content/guias.en.js')

      const paginas = [
        { ruta: '/', prioridad: '1.0', cambia: 'daily' },
        // Las guías son lo que tiene que encontrar Google: van por delante
        // de las legales en prioridad.
        { ruta: '/guias', prioridad: '0.8', cambia: 'weekly', idioma: 'es' },
        { ruta: '/guides', prioridad: '0.8', cambia: 'weekly', idioma: 'en' },
        ...guiasEs.map((g) => ({ ruta: `/guias/${g.slug}`, prioridad: '0.7', cambia: 'monthly', idioma: 'es' })),
        ...guiasEn.map((g) => ({ ruta: `/guides/${g.slug}`, prioridad: '0.7', cambia: 'monthly', idioma: 'en' })),
        { ruta: '/privacidad', prioridad: '0.3', cambia: 'yearly', idioma: 'es' },
        { ruta: '/privacy', prioridad: '0.3', cambia: 'yearly', idioma: 'en' },
        { ruta: '/aviso-legal', prioridad: '0.3', cambia: 'yearly', idioma: 'es' },
        { ruta: '/legal-notice', prioridad: '0.3', cambia: 'yearly', idioma: 'en' },
      ]
      // Cada página con su equivalente en el otro idioma, para que Google
      // sepa que son la misma cosa y no contenido duplicado.
      const parejas = {
        '/guias': ['/guias', '/guides'],
        '/guides': ['/guias', '/guides'],
        '/privacidad': ['/privacidad', '/privacy'],
        '/privacy': ['/privacidad', '/privacy'],
        '/aviso-legal': ['/aviso-legal', '/legal-notice'],
        '/legal-notice': ['/aviso-legal', '/legal-notice'],
      }
      // Las guías se emparejan por su posición: la primera en español es la
      // primera en inglés. Por eso los dos archivos tienen que ir en el
      // mismo orden, y hay una comprobación que lo vigila.
      guiasEs.forEach((g, i) => {
        const en = guiasEn[i]
        if (!en) return
        const par = [`/guias/${g.slug}`, `/guides/${en.slug}`]
        parejas[par[0]] = par
        parejas[par[1]] = par
      })
      const alternas = ([es, en]) => `    <xhtml:link rel="alternate" hreflang="es" href="${url}${es}" />
    <xhtml:link rel="alternate" hreflang="en" href="${url}${en}" />`
      const cuerpo = paginas
        .map(({ ruta, prioridad, cambia, idioma }) => `  <url>
    <loc>${url}${ruta}</loc>
${idioma ? `${alternas(parejas[ruta])}\n` : ''}    <changefreq>${cambia}</changefreq>
    <priority>${prioridad}</priority>
  </url>`)
        .join('\n')
      await writeFile(
        'dist/sitemap.xml',
        `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${cuerpo}
</urlset>
`,
      )
      // Y que robots.txt diga dónde está, que es como lo encuentran.
      const robots = await readFile('dist/robots.txt', 'utf8')
      if (!robots.includes('Sitemap:')) {
        // Dos sitemaps: el de las páginas fijas, que se genera aquí, y el de
        // las páginas de puntualidad, que se construye al pedirlo porque
        // depende de cuántos vuelos llevemos medidos.
        await writeFile(
          'dist/robots.txt',
          `${robots.trimEnd()}\n\nSitemap: ${url}/sitemap.xml\nSitemap: ${url}/sitemap-vuelos\n`,
        )
      }
    },
  }
}

export default defineConfig(({ mode }) => {
  // El tercer argumento vacío carga TODAS las variables, no solo las VITE_*,
  // que es justo lo que queremos: la key nunca lleva ese prefijo.
  const env = loadEnv(mode, process.cwd(), '')
  return { plugins: [react(), tailwindcss(), apiDev(env), siteUrl(env), sitemap(env), version(env)] }
})
