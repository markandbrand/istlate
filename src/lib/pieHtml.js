/**
 * El pie de la web, escrito en el HTML del servidor.
 *
 * React ya pinta un pie igual, pero solo para quien ejecuta JavaScript. Y
 * estos enlaces son justo lo que evita que las guías y las páginas de
 * puntualidad sean huérfanas: estar en el sitemap no es lo mismo que que
 * alguien te enlace. Un rastreador que no ejecuta JavaScript tiene que
 * poder saltar de una página a otra.
 *
 * Cuando React arranca repinta el mismo pie encima, así que no se duplica.
 */
const esc = (t) =>
  String(t ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

export function pieComoHtml(copy, idioma = 'es') {
  const t = copy.ui ?? copy
  const en = idioma === 'en'
  const enlaces = [
    [en ? '/privacy' : '/privacidad', t.footerPrivacy],
    [en ? '/guides' : '/guias', t.footerGuias],
    [en ? '/punctuality' : '/puntualidad', t.footerPuntualidad],
    [en ? '/rankings' : '/clasificacion', t.footerClasificacion],
    [en ? '/legal-notice' : '/aviso-legal', t.footerTerms],
  ].filter(([, texto]) => texto)

  return `<footer class="mt-10 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 pb-8 text-center text-[12.5px] text-muted">
    <span>${esc(t.footerLive ?? 'IsItLate?')}</span>
    ${enlaces
      .map(
        ([href, texto]) =>
          `<span aria-hidden="true">·</span><a href="${href}" class="underline underline-offset-2 hover:text-blue">${esc(texto)}</a>`,
      )
      .join('\n    ')}
  </footer>`
}
