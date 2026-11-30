/**
 * Alta en la lista de correo.
 *
 * Recuerda la norma de CLAUDE.md: aquí NUNCA se devuelve un 502, porque
 * Cloudflare destruye el cuerpo de esas respuestas y el navegador se queda
 * sin saber qué ha pasado.
 */
import { darDeAlta, emailValido, normalizarEmail } from '../../src/lib/suscriptores.js'

// Tres altas por IP y hora. Nadie se apunta cuatro veces de buena fe, y esto
// evita que un robot llene la tabla de basura.
const LIMITE = { max: 3, ventanaMs: 60 * 60_000 }
const vistas = new Map()

function demasiadas(ip) {
  const ahora = Date.now()
  const previas = (vistas.get(ip) ?? []).filter((t) => ahora - t < LIMITE.ventanaMs)
  previas.push(ahora)
  vistas.set(ip, previas)
  if (vistas.size > 5000) vistas.clear()
  return previas.length > LIMITE.max
}

const json = (datos, status = 200) =>
  new Response(JSON.stringify(datos), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  })

export const onRequestPost = async ({ request, env }) => {
  try {
    const ip = request.headers.get('CF-Connecting-IP') ?? 'anon'
    if (demasiadas(ip)) return json({ error: 'rate_limited' }, 429)

    const cuerpo = await request.json().catch(() => null)
    const email = normalizarEmail(cuerpo?.email)
    if (!emailValido(email)) return json({ error: 'email_invalido' }, 400)

    const idioma = cuerpo?.idioma === 'en' ? 'en' : 'es'
    const r = await darDeAlta(env, { email, marketing: Boolean(cuerpo?.marketing), idioma })
    if (!r.ok) {
      // Sin base de datos no se guarda nada, y decir "gracias" sería mentir.
      console.error('[isitlate] alta no guardada:', r.motivo)
      return json({ error: 'no_disponible' }, 503)
    }
    return json({ ok: true })
  } catch (err) {
    console.error('[isitlate] fallo en el alta:', err)
    return json({ error: 'no_disponible' }, 503)
  }
}
