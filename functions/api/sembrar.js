/**
 * Siembra de estadísticas, a petición y bajo llave.
 *
 * GASTA DINERO DE VERDAD: cada vuelo sembrado son 6 unidades de las 5.000
 * del mes. Por eso esto no se ejecuta solo nunca, ni al desplegar, ni por
 * visitas: solo cuando alguien con la llave lo pide, y por lotes.
 *
 * LA LLAVE NO ESTÁ AQUÍ. Se pone a mano en Cloudflare como variable
 * CLAVE_SIEMBRA. Mientras no exista, este endpoint no hace nada: así no
 * queda abierta en internet una dirección que vacía la cuota del mes.
 *
 * Uso:
 *   ?listar=1                 solo mira qué vuelos hay (barato)
 *   ?max=10                   cuántos sembrar como mucho en esta llamada
 *   ?aeropuertos=VLC,IBZ      de dónde salen
 */
import { sembrar, AEROPUERTOS } from '../../src/lib/siembra.js'

const json = (cuerpo, status = 200) =>
  new Response(JSON.stringify(cuerpo, null, 2), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  })

export const onRequestGet = async ({ request, env }) => {
  const esperada = env?.CLAVE_SIEMBRA
  if (!esperada) {
    return json(
      { error: 'La siembra está apagada. Falta la variable CLAVE_SIEMBRA en Cloudflare.' },
      503,
    )
  }

  const url = new URL(request.url)
  const dada = request.headers.get('x-clave-siembra') ?? url.searchParams.get('clave') ?? ''
  if (dada !== esperada) return json({ error: 'Llave incorrecta.' }, 403)

  const soloListar = url.searchParams.get('listar') === '1'
  // Enseña un vuelo tal y como lo manda el proveedor, para ver qué campos trae.
  const crudo = url.searchParams.get('crudo') === '1'
  // Sin filtrar por el corredor Baleares–península. Por defecto se filtra.
  const todos = url.searchParams.get('todos') === '1'
  // Enseña un historial tal cual lo manda el proveedor.
  const crudoHistorial = url.searchParams.get('crudohist') === '1'
  const max = Math.min(Number(url.searchParams.get('max') ?? 10) || 10, 25)
  const aeropuertos = (url.searchParams.get('aeropuertos') ?? '')
    .split(',')
    .map((a) => a.trim().toUpperCase())
    .filter((a) => /^[A-Z]{3}$/.test(a))

  try {
    const resultado = await sembrar(env, {
      aeropuertos: aeropuertos.length ? aeropuertos : AEROPUERTOS,
      max,
      soloListar,
      crudo,
      todos,
      crudoHistorial,
    })
    return json(resultado)
  } catch (err) {
    return json({ error: err.message }, 503)
  }
}
