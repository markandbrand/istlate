/**
 * Las guías, escritas ya en el HTML que sale del servidor.
 *
 * POR QUÉ: esta web se pinta con JavaScript, así que lo que servíamos era un
 * `<div id="root"></div>` vacío. Google ejecuta JavaScript y acaba viendo el
 * texto, pero tarda más en indexar y a veces falla. Bing y los rastreadores
 * de las IA lo hacen bastante peor. Para una web cuyo plan es que la
 * encuentren por su contenido, servir una página vacía es tirarlo todo.
 *
 * Ahora el texto completo va en el HTML. Quien llegue con JavaScript ve
 * exactamente lo mismo: React vuelve a pintarlo encima con las mismas clases,
 * así que no hay parpadeo.
 *
 * OJO AL TOCAR ESTO: el marcado de aquí tiene que seguir pareciéndose al de
 * `src/components/GuiaPage.jsx`. Son dos sitios que pintan lo mismo, uno en
 * el servidor y otro en el navegador. No se puede compartir el componente
 * sin meter React entero en la función, y no compensa.
 */

import { afiliado } from '../data/afiliados.js'

import { pieComoHtml } from './pieHtml.js'

const esc = (t) =>
  String(t ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

const seccion = (s) => `
      <section class="mb-7">
        <h2 class="mt-0 mb-2.5 font-display text-[17px] font-bold">${esc(s.h)}</h2>
        ${(s.body ?? [])
          .map((p) => `<p class="mt-0 mb-3 text-[14.5px] leading-[1.6] text-ink-dim">${esc(p)}</p>`)
          .join('')}
        ${
          s.list
            ? `<ul class="mt-0 mb-3 list-disc pl-5 text-[14.5px] leading-[1.6] text-ink-dim">${s.list
                .map((i) => `<li class="mb-1.5">${esc(i)}</li>`)
                .join('')}</ul>`
            : ''
        }
      </section>`

/** Una guía entera. */

/**
 * «¿Y si te ha pasado a ti?»: el enlace de reclamación al final de la guía.
 *
 * Solo en las guías donde de verdad puede haber dinero (cancelación, retraso
 * largo, huelga de la propia aerolínea, overbooking). En la de a qué hora
 * llegar al aeropuerto NO va: ahí perder el vuelo es cosa tuya y no hay
 * nada que reclamar. Poner el enlace sería mandar a la gente a perder el
 * tiempo, que es justo lo que esta web no hace.
 *
 * Los textos se reutilizan del panel de compensación, ya revisados, para
 * que no haya dos versiones de lo mismo contándolo distinto.
 */
function bloqueReclamacion(guia, copy) {
  if (!guia?.reclamacion) return ''
  const socio = afiliado('reclamaciones')
  const k = copy.compensacion
  return `<div class="mt-9 rounded-card border-2 border-alert-line bg-alert-dim px-6 py-5">
        <b class="mb-2 block font-display text-[15px] text-alert-ink">${esc(copy.guias.reclamaTitulo)}</b>
        ${
          socio
            ? `<a href="${esc(socio.url)}" target="_blank" rel="noopener nofollow sponsored" class="mt-1 mb-2 inline-block rounded-[11px] bg-blue px-5 py-3 font-display text-[14px] font-semibold text-white no-underline">${esc(k.boton(socio.nombre))}</a>`
            : ''
        }
        <p class="mt-0 mb-2 text-[13px] leading-[1.5] text-ink-dim">${esc(socio ? k.tambienSolo : k.puedesSolo)}</p>
        <p class="mt-0 mb-0 text-[12px] leading-[1.5] text-muted">${esc(k.aviso)}</p>
      </div>`
}

export function guiaComoHtml(guia, copy, base, idioma = 'es') {
  const c = copy.guias
  return `<div class="relative z-[2] mx-auto max-w-[900px] px-6"><div class="mx-auto max-w-[720px] pt-[26px] pb-[80px]">
    <a href="${esc(base)}" class="mb-8 inline-flex items-center gap-2 font-display text-[21px] font-bold text-blue">← IsItLate?</a>
    <div class="rounded-card bg-card p-7 shadow-soft md:p-10">
      <h1 class="mt-0 mb-2 font-display text-[30px] leading-[1.15] font-bold">${esc(guia.titulo)}</h1>
      <p class="mt-0 mb-8 text-[13px] text-ink-dim">${esc(c.updated)} ${esc(guia.actualizado)}</p>
      ${guia.secciones.map(seccion).join('')}
      ${bloqueReclamacion(guia, copy)}
      <div class="mt-9 rounded-2xl border-2 border-[#bfe9d6] bg-green-dim px-6 py-6 text-center">
        <b class="mb-1.5 block font-display text-[18px]">${esc(c.ctaTitulo)}</b>
        <p class="mt-0 mb-4 text-[14px] leading-[1.55] text-ink-dim">${esc(c.ctaTexto)}</p>
        <a href="/" class="inline-block rounded-[11px] bg-blue px-6 py-3 font-display text-[14.5px] font-semibold text-white no-underline">${esc(c.ctaBoton)}</a>
      </div>
    </div>
    ${pieComoHtml(copy, idioma)}
  </div></div>`
}

/** El índice de guías. */
export function indiceComoHtml(guias, copy, base, idioma = 'es') {
  const c = copy.guias
  return `<div class="relative z-[2] mx-auto max-w-[900px] px-6"><div class="mx-auto max-w-[720px] pt-[26px] pb-[80px]">
    <a href="/" class="mb-8 inline-flex items-center gap-2 font-display text-[21px] font-bold text-blue">← IsItLate?</a>
    <div class="rounded-card bg-card p-7 shadow-soft md:p-10">
      <h1 class="mt-0 mb-2 font-display text-[30px] leading-[1.15] font-bold">${esc(c.indiceTitulo)}</h1>
      <p class="mt-0 mb-8 text-[14.5px] leading-[1.6] text-ink-dim">${esc(c.indiceTexto)}</p>
      <ul class="m-0 list-none p-0">
        ${guias
          .map(
            (g) => `<li class="mb-4 border-b border-line pb-4">
          <a href="${esc(base)}/${esc(g.slug)}" class="font-display text-[17px] font-bold text-blue no-underline">${esc(g.titulo)}</a>
          <p class="mt-1 mb-0 text-[14px] leading-[1.55] text-ink-dim">${esc(g.resumen)}</p>
        </li>`,
          )
          .join('')}
      </ul>
    </div>
    ${pieComoHtml(copy, idioma)}
  </div></div>`
}

/**
 * Datos estructurados para Google.
 *
 * Es la forma de decirle "esto es un artículo, se llama así, se actualizó
 * tal día y responde a estas preguntas". Con las preguntas puede enseñar la
 * guía desplegada en los resultados, que ocupa más sitio y se pincha más.
 */
export function datosEstructurados(guia, url, idioma) {
  const faq = guia.secciones
    .filter((s) => (s.body?.length ?? 0) > 0)
    .slice(0, 8)
    .map((s) => ({
      '@type': 'Question',
      name: s.h,
      acceptedAnswer: {
        '@type': 'Answer',
        text: [...(s.body ?? []), ...(s.list ?? [])].join(' '),
      },
    }))

  return JSON.stringify([
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: guia.titulo,
      description: guia.resumen,
      inLanguage: idioma,
      dateModified: guia.actualizado,
      datePublished: guia.actualizado,
      mainEntityOfPage: url,
      author: { '@type': 'Organization', name: 'IsItLate?' },
      publisher: { '@type': 'Organization', name: 'IsItLate?' },
    },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq },
  ]).replace(/</g, '\\u003c')
}
