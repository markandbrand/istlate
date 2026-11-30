/**
 * La lista de correo, guardada en Cloudflare D1.
 *
 * Por qué aquí y no directamente en un proveedor de email marketing: porque
 * así la lista es TUYA. Está en tu base de datos, no depende de que sigas
 * pagando a nadie y nadie te la puede secuestrar. El día que se conecte un
 * proveedor para enviar, se le suben estos registros; si algún día se cambia
 * de proveedor, la lista sigue aquí.
 *
 * La tabla se crea sola la primera vez. Es a propósito: no hay que entrar en
 * ningún panel ni ejecutar nada a mano para que esto funcione.
 *
 * Lo que se guarda y por qué:
 *   - email: lo único que la persona nos da.
 *   - acepta_marketing: el RGPD exige consentimiento ESPECÍFICO por
 *     finalidad. Avisar del lanzamiento y mandar recomendaciones son dos
 *     cosas distintas y se guardan separadas.
 *   - alta_en e idioma: la prueba de cuándo y cómo consintió. Si alguien
 *     reclama, hay que poder demostrarlo.
 *   - token: para que el enlace de baja de los correos funcione sin pedirle
 *     a nadie que inicie sesión en nada.
 *
 * NO se guarda la IP. La política de privacidad dice que no guardamos IPs y
 * tiene que seguir siendo verdad.
 */

const hayBase = (env) => Boolean(env?.DB?.prepare)

let tablaLista = false

async function asegurarTabla(env) {
  if (tablaLista) return
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS suscriptores (
       email            TEXT PRIMARY KEY,
       acepta_marketing INTEGER NOT NULL DEFAULT 0,
       idioma           TEXT,
       alta_en          TEXT NOT NULL,
       baja_en          TEXT,
       token            TEXT NOT NULL
     )`,
  ).run()
  tablaLista = true
}

/** Un email con una pinta razonable. Ni más ni menos: validarlo del todo es imposible. */
export const emailValido = (email) =>
  typeof email === 'string' &&
  email.length <= 254 &&
  /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email.trim())

/** Siempre en minúsculas y sin espacios: si no, el mismo email entra dos veces. */
export const normalizarEmail = (email) => String(email ?? '').trim().toLowerCase()

/**
 * Da de alta, o actualiza si ya estaba.
 *
 * Volver a apuntarse después de haberse dado de baja la reactiva: si alguien
 * rellena el formulario otra vez, está pidiendo que le escribamos, y negárselo
 * sería tan raro como seguir escribiendo a quien se dio de baja.
 */
export async function darDeAlta(env, { email, marketing, idioma }) {
  if (!hayBase(env)) return { ok: false, motivo: 'sin_base' }
  await asegurarTabla(env)
  const token = crypto.randomUUID()
  await env.DB.prepare(
    `INSERT INTO suscriptores (email, acepta_marketing, idioma, alta_en, baja_en, token)
     VALUES (?, ?, ?, ?, NULL, ?)
     ON CONFLICT (email) DO UPDATE SET
       acepta_marketing = excluded.acepta_marketing,
       idioma           = excluded.idioma,
       baja_en          = NULL`,
  )
    .bind(normalizarEmail(email), marketing ? 1 : 0, idioma ?? null, new Date().toISOString(), token)
    .run()
  return { ok: true }
}

/**
 * Baja por token, que es lo que llevará el enlace de los correos.
 *
 * Se mira primero si el token existe, y no solo si el UPDATE ha cambiado
 * algo. Parece un rodeo y no lo es: con un token desconocido el UPDATE no
 * cambia nada, igual que con alguien que ya estaba de baja, y antes las dos
 * situaciones acababan enseñando «listo, te hemos dado de baja».
 *
 * A quien ya estaba de baja eso es verdad. A quien llega con un enlace roto
 * es mentira, y encima una cara: se va convencido de que no le vamos a
 * escribir más, y le seguimos escribiendo.
 */
export async function darDeBaja(env, token) {
  if (!hayBase(env) || !token) return { ok: false, encontrado: false }
  await asegurarTabla(env)
  const fila = await env.DB.prepare('SELECT email FROM suscriptores WHERE token = ?')
    .bind(String(token))
    .first()
  if (!fila) return { ok: false, encontrado: false }
  await env.DB.prepare('UPDATE suscriptores SET baja_en = ? WHERE token = ? AND baja_en IS NULL')
    .bind(new Date().toISOString(), String(token))
    .run()
  return { ok: true, encontrado: true }
}
