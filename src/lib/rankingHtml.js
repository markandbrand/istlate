/**
 * Las clasificaciones, escritas en el HTML del servidor.
 *
 * Mismo motivo que las guías y la puntualidad: si solo lo pinta React, un
 * rastreador que no ejecute JavaScript ve una página vacía. Y estas páginas
 * existen justamente para que alguien las encuentre y las enlace.
 *
 * Cada fila enlaza a la página del vuelo. Eso no es decoración: es lo que
 * reparte por dentro la autoridad que llegue a la clasificación.
 */
import { pieComoHtml } from './pieHtml.js'

const esc = (t) =>
  String(t ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

/** El titular de una clasificación en el idioma que toque. */
export const tituloDe = (id, copy) => copy.clasificacion.titulos[id] ?? id

export function clasificacionComoHtml(lista, copy, base, basePuntualidad, idioma = 'es') {
  const c = copy.clasificacion
  const titulo = tituloDe(lista.id, copy)
  const entradilla = (c.entradillas[lista.sentido] ?? '').replace('{deCuantos}', lista.deCuantos)

  const filas = lista.filas
    .map(
      (r, i) => `      <tr class="border-b border-line/60">
        <td class="py-2.5 pr-3 text-[13px] text-muted">${i + 1}</td>
        <td class="py-2.5 pr-3"><a href="${basePuntualidad}/${esc(r.vuelo)}" class="font-display text-[14.5px] font-semibold text-blue no-underline">${esc(r.vuelo)}</a></td>
        <td class="py-2.5 pr-3 text-[13.5px] text-ink-dim">${esc(r.ruta ?? '')}</td>
        <td class="py-2.5 pr-3 text-[14.5px] font-semibold">${r.porcentajePuntual}%</td>
        <td class="py-2.5 pr-3 text-[13.5px] text-ink-dim">${r.retrasoMedio} min</td>
        <td class="py-2.5 text-[12.5px] text-muted">${esc(c.vuelosCortos(r.muestras))}</td>
      </tr>`,
    )
    .join('\n')

  const h = c.cabeceras
  return `<div class="relative z-[2] mx-auto max-w-[900px] px-6"><div class="mx-auto max-w-[760px] pt-[26px] pb-[80px]">
    <a href="/" class="mb-8 inline-flex items-center gap-2 font-display text-[21px] font-bold text-blue">← IsItLate?</a>
    <div class="rounded-card bg-card p-7 shadow-soft md:p-10">
      <h1 class="mt-0 mb-2 font-display text-[30px] leading-[1.15] font-bold">${esc(titulo)}</h1>
      <p class="mt-0 mb-6 text-[15px] leading-[1.6] text-ink-dim">${esc(entradilla)}</p>
      <div class="overflow-x-auto">
        <table class="w-full border-collapse text-left">
          <thead><tr class="border-b-2 border-line">
            <th class="pb-2 pr-3 text-[12px] font-semibold text-muted">${esc(h.puesto)}</th>
            <th class="pb-2 pr-3 text-[12px] font-semibold text-muted">${esc(h.vuelo)}</th>
            <th class="pb-2 pr-3 text-[12px] font-semibold text-muted">${esc(h.ruta)}</th>
            <th class="pb-2 pr-3 text-[12px] font-semibold text-muted">${esc(h.puntual)}</th>
            <th class="pb-2 pr-3 text-[12px] font-semibold text-muted">${esc(h.retraso)}</th>
            <th class="pb-2 text-[12px] font-semibold text-muted">${esc(h.medido)}</th>
          </tr></thead>
          <tbody>
${filas}
          </tbody>
        </table>
      </div>
      <p class="mt-5 mb-2 text-[13px] leading-[1.5] text-ink-dim">${esc(c.deCuantos(lista))}</p>
      <p class="mt-0 mb-0 text-[12.5px] leading-[1.5] text-muted">${esc(c.honestidad)}</p>
      <div class="mt-9 rounded-2xl border-2 border-[#bfe9d6] bg-green-dim px-6 py-6 text-center">
        <b class="mb-1.5 block font-display text-[18px]">${esc(c.ctaTitulo)}</b>
        <p class="mt-0 mb-4 text-[14px] leading-[1.55] text-ink-dim">${esc(c.ctaTexto)}</p>
        <a href="/" class="inline-block rounded-[11px] bg-blue px-6 py-3 font-display text-[14.5px] font-semibold text-white no-underline">${esc(c.ctaBoton)}</a>
      </div>
    </div>
    ${pieComoHtml(copy, idioma)}
  </div></div>`
}

/** El índice de clasificaciones. */
export function indiceClasificacionesComoHtml(disponibles, copy, base, idioma = 'es') {
  const c = copy.clasificacion
  return `<div class="relative z-[2] mx-auto max-w-[900px] px-6"><div class="mx-auto max-w-[720px] pt-[26px] pb-[80px]">
    <a href="/" class="mb-8 inline-flex items-center gap-2 font-display text-[21px] font-bold text-blue">← IsItLate?</a>
    <div class="rounded-card bg-card p-7 shadow-soft md:p-10">
      <h1 class="mt-0 mb-2 font-display text-[30px] leading-[1.15] font-bold">${esc(c.indiceTitulo)}</h1>
      <p class="mt-0 mb-8 text-[14.5px] leading-[1.6] text-ink-dim">${esc(c.indiceTexto)}</p>
      ${
        disponibles.length
          ? `<ul class="m-0 list-none p-0">${disponibles
              .map(
                (d) => `<li class="mb-3"><a href="${base}/${esc(d.slug)}" class="font-display text-[16px] font-semibold text-blue no-underline">${esc(d.titulo ?? tituloDe(d.id, copy))}</a></li>`,
              )
              .join('')}</ul>`
          : `<p class="mt-0 mb-0 text-[14.5px] leading-[1.6] text-ink-dim">${esc(c.indiceVacio)}</p>`
      }
    </div>
    ${pieComoHtml(copy, idioma)}
  </div></div>`
}

/** Datos estructurados: una lista ordenada que enlaza a cada vuelo. */
export function datosClasificacion(lista, url, idioma, copy, basePuntualidad, sitio) {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: tituloDe(lista.id, copy),
    description: copy.clasificacion.resumen(lista, tituloDe(lista.id, copy)),
    inLanguage: idioma,
    url,
    numberOfItems: lista.filas.length,
    itemListOrder: 'https://schema.org/ItemListOrderDescending',
    itemListElement: lista.filas.map((r, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: `${r.vuelo}${r.ruta ? ` (${r.ruta})` : ''}`,
      url: `${sitio}${basePuntualidad}/${r.vuelo}`,
    })),
  }).replace(/</g, '\\u003c')
}

/** El titular de una clasificación de aerolíneas. */
export const tituloAerolineaDe = (id, copy) => copy.aerolineas.titulos[id] ?? id

/**
 * La tabla de aerolíneas.
 *
 * Aquí no hay enlaces en las filas, al revés que en la de vuelos: no
 * tenemos página de aerolínea y un enlace que no lleva a ningún sitio es
 * peor que ninguno.
 */
export function clasificacionAerolineasComoHtml(lista, copy, idioma = 'es') {
  const c = copy.aerolineas
  const titulo = tituloAerolineaDe(lista.id, copy)
  const entradilla = c.entradilla.replace('{llegadas}', lista.vuelosMedidos)

  const filas = lista.filas
    .map(
      (r, i) => `      <tr class="border-b border-line/60">
        <td class="py-2.5 pr-3 text-[13px] text-muted">${i + 1}</td>
        <td class="py-2.5 pr-3 font-display text-[14.5px] font-semibold">${esc(r.aerolinea)}</td>
        <td class="py-2.5 pr-3 text-[14.5px] font-semibold">${r.porcentajePuntual}%</td>
        <td class="py-2.5 pr-3 text-[13.5px] text-ink-dim">${esc(c.minutos(r.retrasoMedio))}</td>
        <td class="py-2.5 text-[12.5px] text-muted">${esc(c.vuelosYllegadas(r.vuelos, r.llegadas))}</td>
      </tr>`,
    )
    .join('\n')

  const h = c.cabeceras
  return `<div class="relative z-[2] mx-auto max-w-[900px] px-6"><div class="mx-auto max-w-[760px] pt-[26px] pb-[80px]">
    <a href="/" class="mb-8 inline-flex items-center gap-2 font-display text-[21px] font-bold text-blue">← IsItLate?</a>
    <div class="rounded-card bg-card p-7 shadow-soft md:p-10">
      <h1 class="mt-0 mb-2 font-display text-[30px] leading-[1.15] font-bold">${esc(titulo)}</h1>
      <p class="mt-0 mb-6 text-[15px] leading-[1.6] text-ink-dim">${esc(entradilla)}</p>
      <div class="overflow-x-auto">
        <table class="w-full border-collapse text-left">
          <thead><tr class="border-b-2 border-line">
            <th class="pb-2 pr-3 text-[12px] font-semibold text-muted">${esc(h.puesto)}</th>
            <th class="pb-2 pr-3 text-[12px] font-semibold text-muted">${esc(h.aerolinea)}</th>
            <th class="pb-2 pr-3 text-[12px] font-semibold text-muted">${esc(h.puntualidad)}</th>
            <th class="pb-2 pr-3 text-[12px] font-semibold text-muted">${esc(h.retraso)}</th>
            <th class="pb-2 text-[12px] font-semibold text-muted">${esc(h.vuelos)}</th>
          </tr></thead>
          <tbody>
${filas}
          </tbody>
        </table>
      </div>
      <p class="mt-5 mb-2 text-[13px] leading-[1.5] text-ink-dim">${esc(c.alcance)}</p>
      ${lista.sinAtribuir ? `<p class="mt-0 mb-2 text-[13px] leading-[1.5] text-ink-dim">${esc(c.sinAtribuir(lista.sinAtribuir))}</p>` : ''}
      <p class="mt-0 mb-0 text-[12.5px] leading-[1.5] text-muted">${esc(c.honestidad)}</p>
      <div class="mt-9 rounded-2xl border-2 border-[#bfe9d6] bg-green-dim px-6 py-6 text-center">
        <b class="mb-1.5 block font-display text-[18px]">${esc(c.ctaTitulo)}</b>
        <p class="mt-0 mb-4 text-[14px] leading-[1.55] text-ink-dim">${esc(c.ctaTexto)}</p>
        <a href="/" class="inline-block rounded-[11px] bg-blue px-6 py-3 font-display text-[14.5px] font-semibold text-white no-underline">${esc(c.ctaBoton)}</a>
      </div>
    </div>
    ${pieComoHtml(copy, idioma)}
  </div></div>`
}

/** Datos estructurados de la tabla de aerolíneas. */
export function datosAerolineas(lista, url, idioma, copy) {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: tituloAerolineaDe(lista.id, copy),
    description: copy.aerolineas.entradilla.replace('{llegadas}', lista.vuelosMedidos),
    inLanguage: idioma,
    url,
    numberOfItems: lista.filas.length,
    itemListOrder: 'https://schema.org/ItemListOrderDescending',
    itemListElement: lista.filas.map((r, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      // La aerolínea como organización: es de quien habla la fila.
      item: { '@type': 'Airline', name: r.aerolinea },
    })),
  }).replace(/</g, '\\u003c')
}
