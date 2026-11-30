/**
 * Mantiene al día la dirección «oficial» de la página que se está viendo.
 *
 * El <link rel="canonical"> que viene en el HTML apunta a la portada, porque
 * es lo único que puede saber un archivo estático. Pero esta web cambia de
 * dirección sin recargar (política de privacidad, páginas de vuelo), así que
 * sin esto le estaríamos diciendo a Google que la política de privacidad y la
 * portada son la misma página.
 *
 * Dos decisiones a propósito:
 *
 *   1. Si la construcción NO trae canonical, no se inventa uno. Eso pasa en
 *      la dirección provisional de Cloudflare, donde justamente no queremos
 *      señalar nada como oficial.
 *   2. El dominio sale del canonical que ya había, no de la barra de
 *      direcciones. Así la dirección oficial sigue siendo la buena aunque la
 *      misma web se sirva desde otro sitio.
 */
export function fijarCanonical(ruta) {
  if (typeof document === 'undefined') return
  const etiqueta = document.querySelector('link[rel="canonical"]')
  if (!etiqueta?.href) return
  try {
    const { origin } = new URL(etiqueta.href)
    // Sin la parte de "?...": dos direcciones que solo se diferencian en
    // eso son la misma página.
    const limpia = (ruta || '/').split('?')[0]
    etiqueta.href = `${origin}${limpia}`
  } catch {
    // Un canonical ilegible no merece tumbar nada.
  }
}
