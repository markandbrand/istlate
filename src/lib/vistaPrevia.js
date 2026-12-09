/**
 * Lo que se ve cuando alguien comparte un vuelo por WhatsApp.
 *
 * El problema: esta web se pinta con JavaScript, y los robots que generan la
 * vista previa de WhatsApp o Telegram no ejecutan JavaScript. Veían siempre
 * la misma tarjeta genérica de la portada, dijera lo que dijera el vuelo.
 *
 * Y eso importa más de lo que parece: un vuelo con retraso no afecta a una
 * persona, afecta a tres —el que vuela, el que recoge y el que pregunta por
 * el grupo—. El enlace ya se comparte; lo que faltaba es que se explicara
 * solo. Una vista previa que YA responde la pregunta se reenvía; una
 * genérica, no.
 *
 * De dónde salen los datos: de nuestra propia base de predicciones, NO del
 * proveedor. Quien comparte un enlace acaba de buscar ese vuelo, así que la
 * fila está ahí. Coste en cuota: cero.
 */

const escapar = (t) =>
  String(t ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

/** Hora "hh:mm" de un valor guardado, que puede venir con fecha o sin ella. */
const hora = (v) => {
  const m = String(v ?? '').match(/(\d{2}):(\d{2})/)
  return m ? `${m[1]}:${m[2]}` : null
}

/**
 * Construye título y descripción a partir de una fila de `predicciones`.
 * Devuelve null si no hay con qué: entonces se deja la tarjeta de siempre.
 */
export function vistaPrevia(fila, idioma = 'es') {
  if (!fila?.vuelo) return null
  const en = idioma === 'en'
  const ruta = fila.origen && fila.destino ? `${fila.origen} → ${fila.destino}` : null
  const titulo = [fila.vuelo, ruta].filter(Boolean).join(' · ')

  const dice = hora(fila.llegada_aerolinea) ?? hora(fila.llegada_programada)
  const nuestra = hora(fila.llegada_prediccion)
  const sale = hora(fila.salida_aerolinea) ?? hora(fila.salida_programada)

  let texto
  if (dice && nuestra && dice !== nuestra) {
    // El caso que da valor: cuando no coincidimos con la aerolínea.
    texto = en
      ? `The airline says it lands at ${dice}. The flight data points to ${nuestra}.`
      : `La aerolínea dice que aterriza a las ${dice}. Los datos de vuelo apuntan a las ${nuestra}.`
  } else if (sale) {
    texto = en
      ? `Departs at ${sale}. We tell you what is really going to happen, in plain language.`
      : `Sale a las ${sale}. Te contamos lo que de verdad va a pasar, en cristiano.`
  } else {
    return null
  }

  return { titulo: escapar(`${titulo} | IsItLate?`), texto: escapar(texto) }
}

/** Reescribe las etiquetas de vista previa del HTML. */
export function conVistaPrevia(html, previa) {
  if (!previa) return html
  return html
    .replace(/<title>[^<]*<\/title>/i, `<title>${previa.titulo}</title>`)
    .replace(
      /(<meta\s+property="og:title"\s+content=")[^"]*(")/i,
      `$1${previa.titulo}$2`,
    )
    .replace(
      /(<meta\s+property="og:description"\s+content=")[^"]*(")/i,
      `$1${previa.texto}$2`,
    )
    .replace(
      /(<meta\s+name="twitter:title"\s+content=")[^"]*(")/i,
      `$1${previa.titulo}$2`,
    )
    .replace(
      /(<meta\s+name="twitter:description"\s+content=")[^"]*(")/i,
      `$1${previa.texto}$2`,
    )
    .replace(
      /(<meta\s+name="description"\s+content=")[^"]*(")/i,
      `$1${previa.texto}$2`,
    )
}
