/**
 * Las páginas de puntualidad, escritas en el HTML del servidor.
 *
 * Mismo motivo que las guías: si solo se pintan con JavaScript, para la
 * mitad de los rastreadores no existen. Y estas nacen justo para que las
 * encuentre Google cuando alguien busca "IB1082".
 */
import { pieComoHtml } from './pieHtml.js'

const esc = (t) =>
  String(t ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

const dato = (etiqueta, valor, nota) => `
        <div class="rounded-[14px] border-2 border-line bg-fc px-[18px] py-4">
          <div class="mb-2 text-[11px] tracking-[0.06em] text-ink-dim uppercase">${esc(etiqueta)}</div>
          <div class="font-mono text-[26px] font-bold">${esc(valor)}</div>
          ${nota ? `<div class="mt-1 text-[12px] text-ink-dim">${esc(nota)}</div>` : ''}
        </div>`

export function puntualidadComoHtml(r, copy, base, idioma = 'es') {
  const c = copy.puntualidad
  return `<div class="relative z-[2] mx-auto max-w-[900px] px-6"><div class="mx-auto max-w-[720px] pt-[26px] pb-[80px]">
    <a href="${esc(base)}" class="mb-8 inline-flex items-center gap-2 font-display text-[21px] font-bold text-blue">← IsItLate?</a>
    <div class="rounded-card bg-card p-7 shadow-soft md:p-10">
      <h1 class="mt-0 mb-2 font-display text-[30px] leading-[1.15] font-bold">${esc(c.titulo(r.vuelo, r.ruta))}</h1>
      ${r.ruta ? `<p class="mt-0 mb-5 font-display text-[20px] font-bold text-ink">${esc(r.ruta)}</p>` : ''}
      <p class="mt-0 mb-7 text-[14.5px] leading-[1.6] text-ink-dim">${esc(c.resumen(r))}</p>

      <div class="mb-6 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2">
        ${dato(c.sale, `${r.porcentajePuntual}%`, c.delLosDias)}
        ${dato(c.retrasoMedio, c.minutos(r.retrasoMedio), c.muestra(r.muestras))}
      </div>

      <p class="mt-0 mb-6 text-[13.5px] leading-[1.55] text-ink-dim">${esc(c.queEsPuntual)}</p>

      ${
        r.comparacion
          ? `<section class="mb-6">
        <h2 class="mt-0 mb-2.5 font-display text-[17px] font-bold">${esc(c.comparacionTitulo)}</h2>
        <p class="mt-0 mb-0 text-[14.5px] leading-[1.6] text-ink-dim">${esc(c.comparacion(r.comparacion))}</p>
      </section>`
          : ''
      }

      <p class="mt-0 mb-1 text-[12.5px] leading-[1.55] text-muted">${esc(c.honestidad)}</p>
      <p class="mt-0 mb-0 text-[12.5px] text-muted">${esc(c.actualizado)} ${esc(r.actualizado)}</p>

      <div class="mt-9 rounded-2xl border-2 border-[#bfe9d6] bg-green-dim px-6 py-6 text-center">
        <b class="mb-1.5 block font-display text-[18px]">${esc(c.ctaTitulo)}</b>
        <p class="mt-0 mb-4 text-[14px] leading-[1.55] text-ink-dim">${esc(c.ctaTexto)}</p>
        <a href="/?code=${esc(r.vuelo)}" class="inline-block rounded-[11px] bg-blue px-6 py-3 font-display text-[14.5px] font-semibold text-white no-underline">${esc(c.ctaBoton(r.vuelo))}</a>
      </div>
    </div>
    ${pieComoHtml(copy, idioma)}
  </div></div>`
}

export function indicePuntualidadComoHtml(filas, copy, base, idioma = 'es') {
  const c = copy.puntualidad
  return `<div class="relative z-[2] mx-auto max-w-[900px] px-6"><div class="mx-auto max-w-[720px] pt-[26px] pb-[80px]">
    <a href="/" class="mb-8 inline-flex items-center gap-2 font-display text-[21px] font-bold text-blue">← IsItLate?</a>
    <div class="rounded-card bg-card p-7 shadow-soft md:p-10">
      <h1 class="mt-0 mb-2 font-display text-[30px] leading-[1.15] font-bold">${esc(c.indiceTitulo)}</h1>
      <p class="mt-0 mb-8 text-[14.5px] leading-[1.6] text-ink-dim">${esc(c.indiceTexto)}</p>
      ${
        filas.length
          ? `<ul class="m-0 list-none p-0">${filas
              .map(
                (r) => `<li class="mb-4 border-b border-line pb-4">
        <a href="${esc(base)}/${esc(r.vuelo)}" class="font-display text-[17px] font-bold text-blue no-underline">${esc(r.vuelo)}${r.ruta ? ` · ${esc(r.ruta)}` : ''}</a>
        <p class="mt-1 mb-0 text-[14px] leading-[1.55] text-ink-dim">${esc(c.resumen(r))}</p>
      </li>`,
              )
              .join('')}</ul>`
          : `<p class="mt-0 mb-0 text-[14.5px] leading-[1.6] text-ink-dim">${esc(c.indiceVacio)}</p>`
      }
    </div>
    ${pieComoHtml(copy, idioma)}
  </div></div>`
}

/**
 * Datos estructurados: un conjunto de datos con su tamaño de muestra.
 *
 * El campo `license` lo pide Google y apunta al aviso legal, que es donde
 * se dice en qué condiciones se pueden usar estas cifras. No se pone una
 * licencia abierta de las de siempre (Creative Commons y parecidas) porque
 * sería faltar a la verdad: las medias son nuestras, pero salen de
 * historiales de un proveedor cuyas condiciones no permiten repartir sus
 * datos en bruto. Un enlace a nuestras condiciones dice exactamente lo que
 * hay, sin prometer de más.
 */
export function datosPuntualidad(r, url, idioma, copy) {
  const origen = (() => {
    try {
      return new URL(url).origin
    } catch {
      return ''
    }
  })()
  const legal = `${origen}${idioma === 'en' ? '/legal-notice' : '/aviso-legal'}`

  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: copy.puntualidad.titulo(r.vuelo),
    description: copy.puntualidad.resumen(r),
    inLanguage: idioma,
    url,
    license: legal,
    // Se consulta gratis y sin registrarse. Es verdad, y Google lo pide.
    isAccessibleForFree: true,
    dateModified: r.actualizado,
    creator: { '@type': 'Organization', name: 'IsItLate?', url: origen || undefined },
    variableMeasured: [
      { '@type': 'PropertyValue', name: 'on-time percentage', value: r.porcentajePuntual, unitText: 'PERCENT' },
      { '@type': 'PropertyValue', name: 'average delay', value: r.retrasoMedio, unitText: 'MIN' },
      { '@type': 'PropertyValue', name: 'sample size', value: r.muestras },
    ],
  }).replace(/</g, '\\u003c')
}
