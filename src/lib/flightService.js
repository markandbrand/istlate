/**
 * Lógica de servidor, sin depender de Netlify ni de Cloudflare.
 * Los handlers de cada host (netlify/functions/ y functions/api/) son
 * envoltorios de tres líneas sobre `handleFlightRequest`.
 *
 * Responsabilidades, en orden de importancia:
 *   1. Guardar la API key fuera del navegador.
 *   2. No pagar dos veces por la misma pregunta (caché).
 *   3. Que nadie te funda la cuota mensual (rate limit + validación).
 */
import { normalizeStatus, toInternal } from './adapter.js'
// Estáticos a propósito. Con `await import()` el empaquetador de
// Cloudflare Functions deja estos módulos en un archivo aparte que no se
// sube, y la primera búsqueda real tumbaba la función con un 502 del que
// no quedaba ni rastro en las cabeceras. 28/11/2026.
import { FIXTURES, DEMO_CODE } from '../data/fixtures.es.js'
import { fixtureForCode } from '../data/flightApi.js'
import { necesitaHistorial } from './verdict.js'
import {
  completarReales,
  consolidarYCaducar,
  guardarPrediccion,
  hayBaseDeDatos,
  devolverGasto,
  marcarAvisado,
  sumarGasto,
} from './registro.js'

/** Formato de número de vuelo: 2-3 caracteres de aerolínea + 1-4 dígitos. */
const FLIGHT_CODE = /^[A-Z0-9]{2,3}\d{1,4}$/

/**
 * Caché adaptativa.
 *
 * Medido con un vuelo real: consultado a las 15:44 UTC, su `lastUpdatedUtc`
 * marcaba las 10:24 UTC. Cinco horas sin que el proveedor tocara la ficha,
 * porque nada del vuelo había cambiado. Cachear 90 s un vuelo que sale dentro
 * de horas es, por tanto, tirar unidades del plan gratuito a la basura.
 *
 * Cerca de la salida sí conviene refrescar: es cuando aparecen avión, puerta y
 * retrasos.
 */
const CACHE_TTL_LEJOS_MS = 15 * 60_000 // a más de 3 h de la salida
const CACHE_TTL_CERCA_MS = 90_000 // en la recta final
/** El historial del número de vuelo cambia una vez al día: cachearlo 12 h. */
const CACHE_TTL_HISTORIAL_MS = 12 * 3600_000
/** Días de histórico que alimentan la tira de puntualidad. */
const DIAS_HISTORIAL = 7
// 6 por IP y minuto. Estaba en 20, que era un agujero: una búsqueda gasta
// entre 4 y 10 unidades del proveedor, así que 20 por minuto desde una sola
// IP podían vaciar el tope del día en tres minutos. Para una persona de
// verdad, 6 sobran: se busca un vuelo, se recarga un par de veces y ya.
// El tope diario sigue siendo la red de seguridad de debajo.
const RATE_LIMIT = { max: 6, windowMs: 60_000 }

/**
 * Ritmo al que el proveedor nos deja llamar.
 *
 * Una búsqueda nuestra encadena hasta tres llamadas (vuelo, rotación e
 * historial). Al dispararlas seguidas, el proveedor devolvía 429 a la segunda
 * y la búsqueda fallaba entera, de forma aparentemente aleatoria: unas veces
 * iba y otras no, según cuántas llamadas necesitara ese vuelo.
 *
 * El plan Basic admitía UNA por segundo y había que esperar 1150 ms entre
 * cada una. El plan Pro admite DOS por segundo (30/11/2026), así que la
 * espera baja a la mitad: una búsqueda con las tres llamadas se ahorra más
 * de un segundo entero, que se nota.
 *
 * Se espera un poco más del medio segundo exacto para dar margen al reloj.
 */
const MIN_ENTRE_LLAMADAS_MS = 550
const pausa = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Caché y contadores en memoria del proceso.
 *
 * LIMITACIÓN CONOCIDA: en serverless esto vive por instancia y se pierde en
 * los arranques en frío, así que protege de ráfagas pero no es un límite
 * global. Cuando el tráfico lo justifique, cámbialo por Netlify Blobs o
 * Cloudflare KV — la interfaz de `cache` es a propósito la mínima para que
 * sustituirla sea trivial.
 */
const cache = new Map()
const hits = new Map()

function cacheGet(key) {
  const entry = cache.get(key)
  if (!entry) return null
  if (Date.now() > entry.expires) {
    cache.delete(key)
    return null
  }
  return entry.value
}

function cacheSet(key, value, ttl) {
  cache.set(key, { value, expires: Date.now() + ttl })
  if (cache.size > 500) cache.delete(cache.keys().next().value)
}

/** Cuánto cachear según lo lejos que esté la salida. */
function ttlFor(flight) {
  const salida = flight.departure?.scheduledTime?.utc
  if (!salida) return CACHE_TTL_CERCA_MS
  const faltan = new Date(salida.replace(' ', 'T')) - Date.now()
  return faltan > 3 * 3600_000 ? CACHE_TTL_LEJOS_MS : CACHE_TTL_CERCA_MS
}

function rateLimited(ip) {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_LIMIT.windowMs)
  recent.push(now)
  hits.set(ip, recent)
  if (hits.size > 5000) hits.clear()
  return recent.length > RATE_LIMIT.max
}

const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...headers },
  })

/** Fecha de hoy en formato YYYY-MM-DD, que es lo que espera AeroDataBox. */
const today = () => new Date().toISOString().slice(0, 10)

/**
 * Qué día le pedimos al proveedor.
 *
 * `today()` se calcula en hora de Greenwich, y España va una o dos horas por
 * delante. Entre las 00:00 y la 01:00 de la madrugada (las 02:00 en verano)
 * le estaríamos preguntando por el día anterior: justo la franja en la que
 * alguien espera en llegadas un vuelo de madrugada.
 *
 * La solución es que el navegador diga su propia fecha local, que es la que
 * tiene en la cabeza quien busca. Se valida y se acota a ±2 días: sin ese
 * tope, cualquiera podría ir pidiendo fechas una tras otra y vaciarnos la
 * cuota del mes en un rato.
 */
export function fechaPedida(cruda, hoyUtc = today()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(cruda ?? '')) return hoyUtc
  const dias = Math.abs(Date.parse(`${cruda}T12:00:00Z`) - Date.parse(`${hoyUtc}T12:00:00Z`)) / 86400_000
  return Number.isFinite(dias) && dias <= 2 ? cruda : hoyUtc
}

/** Fecha de hace n días, en el mismo formato. */
const daysAgo = (n) => new Date(Date.now() - n * 86400_000).toISOString().slice(0, 10)

/**
 * De entre los vuelos que devuelve el proveedor, el que sale en la fecha
 * pedida.
 *
 * El endpoint se llama "Flight status (nearest day)" y su documentación dice
 * que devuelve el vuelo que sale **o llega** en la fecha consultada. Eso
 * significa que un Valencia-Estambul que sale a las 18:25 y aterriza a las
 * 00:10 del día siguiente aparece DOS veces al preguntar por hoy: la
 * instancia de ayer (que llegó esta madrugada) y la de hoy (que aún no ha
 * salido).
 *
 * El código cogía el primero de la lista a ciegas, y el primero es el de
 * ayer. Resultado visto en producción el 23/11: el TK1314 de hoy, que salía
 * a las 18:25, se enseñaba como "ya ha salido y ha aterrizado", con los
 * datos del día anterior.
 *
 * Afecta a todos los vuelos que aterrizan pasada la medianoche, que son los
 * de larga distancia y los de última hora: justo los que más importan.
 */
export function elQueSaleHoy(flights, fecha) {
  if (!flights?.length) return null
  const deHoy = flights.filter((f) =>
    String(f.departure?.scheduledTime?.local ?? f.departure?.scheduledTime?.utc ?? '').startsWith(fecha),
  )
  // Si ninguno declara fecha de salida reconocible, mejor el primero que nada.
  return deHoy[0] ?? flights[0]
}

/**
 * Parámetros opcionales, copiados de la consola de RapidAPI.
 *
 * Las imágenes de avión y el plan de vuelo engordan la respuesta y no los
 * usamos todavía. `withLocation` daría la posición en vivo del avión, que sí
 * nos interesará el día que queramos pintar "tu avión está sobre los
 * Pirineos": activarlo entonces y comprobar si cambia el coste en unidades.
 */
const OPCIONES = new URLSearchParams({
  withAircraftImage: 'false',
  withLocation: 'false',
  withFlightPlan: 'false',
  dateLocalRole: 'Both',
})

/**
 * Llama a AeroDataBox.
 *
 * Ruta verificada en la consola de RapidAPI:
 *   GET /flights/number/{numeroDeVuelo}/{fecha}
 * donde el segmento tras /flights/ admite number, reg, callSign o icao24
 * (enum FlightSearchByEnum de su esquema).
 */
/* ═══════════════════════════════════════════════════════════════════════
   PRESUPUESTO DIARIO
   ═══════════════════════════════════════════════════════════════════════ */

/**
 * Lo que cuesta cada consulta, en unidades del proveedor.
 *
 * Según su tabla de precios: Tier 1 = 1, Tier 2 = 2, Tier 3 = 6. El endpoint
 * del vuelo está marcado como Tier 2 en su consola. El del historial no está
 * confirmado y se asume el peor caso, que es lo prudente cuando el riesgo es
 * quedarse sin servicio a mitad de mes.
 */
export const UNIDADES = { vuelo: 2, rotacion: 2, historial: 6 }

/**
 * Tope de gasto por día.
 *
 * El plan Pro da 5.000 unidades al MES (30/11/2026; antes eran 600). Sin un
 * tope diario, una tarde en la que el enlace circule por un grupo de WhatsApp
 * lo funde entero y la web se queda sin datos hasta el mes siguiente. Eso es
 * exactamente lo que pasó con el plan gratuito.
 *
 * 150 al día son 4.500 al mes: deja margen antes del tope duro del proveedor,
 * y un día malo cuesta un 3% del mes en vez de dejarnos tirados.
 *
 * Se puede cambiar sin tocar código con la variable PRESUPUESTO_DIARIO.
 *
 * La cuenta la lleva Cloudflare D1 de forma atómica (ver registro.js), así
 * que el tope es de verdad y no por instancia. El contador en memoria de
 * abajo es solo el respaldo para cuando no hay base de datos.
 */
const PRESUPUESTO_POR_DEFECTO = 150

// Lo que puede gastar la siembra en un día, aparte del tráfico. Da para unos
// 100 vuelos a 6 unidades, que es el corredor entero de Baleares de una vez.
// Es gasto a petición y bajo llave, no puede dispararlo una visita.
const SIEMBRA_POR_DEFECTO = 650
/** A partir de aquí conviene avisar al dueño, antes de quedarse sin nada. */
const AVISAR_AL = 0.7

const gasto = { dia: null, unidades: 0, avisado: false }

/** Error propio: hemos decidido no gastar más hoy. */
class BudgetError extends Error {
  constructor(gastadas, tope) {
    super(`Presupuesto diario agotado (${gastadas}/${tope} unidades)`)
    this.status = 'presupuesto'
  }
}

/**
 * Tope de la siembra, aparte del tráfico.
 *
 * La siembra es un gasto decidido a mano y acotado, no una avalancha de
 * visitas. Si compartiera tope con el tráfico, sembrar dejaría la web sin
 * búsquedas el resto del día, que es justo lo que no queremos.
 */
function topeSiembra(env) {
  const puesto = Number(env?.PRESUPUESTO_SIEMBRA)
  return Number.isFinite(puesto) && puesto > 0 ? puesto : SIEMBRA_POR_DEFECTO
}

function topeDiario(env) {
  const puesto = Number(env?.PRESUPUESTO_DIARIO)
  return Number.isFinite(puesto) && puesto > 0 ? puesto : PRESUPUESTO_POR_DEFECTO
}

/**
 * Reserva unidades antes de llamar. Lanza si ya no quedan.
 *
 * Con base de datos, la cuenta es global y de verdad: la suma es atómica, así
 * que varias instancias atendiendo a la vez no se pisan. Sin ella, se cae al
 * contador en memoria de cada instancia, que frena pero no corta.
 */
async function reservar(coste, env, deSiembra = false) {
  const tope = deSiembra ? topeSiembra(env) : topeDiario(env)

  const enBase = await sumarGasto(env, coste, deSiembra)
  if (enBase) {
    const llevamos = deSiembra ? enBase.sembrado : enBase.unidades
    // La cabecera de diagnóstico sigue enseñando el total del tráfico.
    gasto.unidades = enBase.unidades
    gasto.dia = today()
    // Al pasarse hay que devolver lo apuntado: la llamada no se va a hacer.
    // Si no, cada intento bloqueado sigue sumando y el contador deja de medir
    // gasto real. Hoy marcaba 204 unidades con un tope de 60, y la mayoría
    // eran intentos que nunca llegaron al proveedor: imposible saber cuánto
    // se había gastado de verdad.
    if (llevamos > tope) {
      await devolverGasto(env, coste, deSiembra)
      throw new BudgetError(llevamos, tope)
    }
    // El aviso al dueño es para el tráfico normal: la siembra la lanza él.
    if (!deSiembra && !enBase.avisado && enBase.unidades >= tope * AVISAR_AL) {
      await marcarAvisado(env)
      await avisarAlDueno(enBase.unidades, tope, env)
    }
    return
  }

  const hoy = today()
  if (gasto.dia !== hoy) {
    gasto.dia = hoy
    gasto.unidades = 0
    gasto.avisado = false
  }
  if (gasto.unidades + coste > tope) throw new BudgetError(gasto.unidades, tope)
  gasto.unidades += coste

  if (!gasto.avisado && gasto.unidades >= tope * AVISAR_AL) {
    gasto.avisado = true
    await avisarAlDueno(gasto.unidades, tope, env)
  }
}

/**
 * Aviso al dueño cuando el gasto se acerca al tope.
 *
 * Al usuario NUNCA se le habla de esto: que no podamos consultar un vuelo es
 * problema nuestro. Pero conviene enterarse antes de que pase, no después.
 *
 * Por Telegram porque es gratis y porque es la misma tubería que hará falta
 * para los avisos del producto ("ha despegado", "ha aterrizado"). Sin las
 * variables configuradas, no hace nada y no estorba.
 */
async function avisarAlDueno(gastadas, tope, env) {
  const token = env?.TELEGRAM_BOT_TOKEN
  const chat = env?.TELEGRAM_CHAT_ID
  const texto = `🔔 IsItLate: ${gastadas} de ${tope} unidades gastadas hoy (${Math.round((gastadas / tope) * 100)}%).`
  console.warn('[isitlate]', texto)
  if (!token || !chat) return
  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: chat, text: texto }),
    })
  } catch (err) {
    // Que falle el aviso no puede tumbar una búsqueda.
    console.warn('[isitlate] no se pudo avisar:', err.message)
  }
}

/**
 * Error del proveedor que recuerda QUÉ respondió.
 *
 * Sin el código, "no hemos podido consultar el vuelo" tapa por igual una
 * cuota agotada, un permiso que falta y una petición mal formada, y desde
 * fuera no hay manera de distinguirlas.
 */
class ProviderError extends Error {
  constructor(status, path, motivo = '') {
    super(`Proveedor respondió ${status} en ${path}${motivo ? `: ${motivo}` : ''}`)
    this.status = status
    this.path = path
    // Lo que dice el proveedor, literal. Hace falta para distinguir un 429
    // por el límite de una llamada por segundo de un 429 por cuota del mes
    // agotada: el estado es el mismo y la decisión a tomar, muy distinta.
    this.motivo = motivo
  }
}

/**
 * Llama al proveedor devolviendo lo que conteste, tal cual.
 *
 * callProvider envuelve la respuesta pensando en listas de vuelos, y hay
 * endpoints (como el panel de salidas de un aeropuerto) que contestan un
 * objeto con varias listas dentro. Esta versión no toca nada, pero respeta
 * igual el tope de gasto y el ritmo entre llamadas: son las dos reglas que
 * no se pueden saltar por ningún camino.
 */
export async function pedirAlProveedorSinTocar(path, env, coste, deSiembra = true) {
  await reservar(coste, env, deSiembra)
  const host = env.AERODATABOX_HOST || 'aerodatabox.p.rapidapi.com'
  const res = await fetch(`https://${host}${path}`, {
    headers: {
      'X-RapidAPI-Key': env.AERODATABOX_KEY,
      'X-RapidAPI-Host': host,
      Accept: 'application/json',
    },
  })
  if (!res.ok) {
    const motivo = await res.text().catch(() => '')
    throw new ProviderError(res.status, path, motivo.slice(0, 300))
  }
  // Un 404 llega con el cuerpo vacío y res.json() revienta con un error que
  // no dice nada ("Unexpected end of JSON input"). Vacío es "no hay datos".
  const texto = await res.text()
  return texto ? JSON.parse(texto) : null
}

export const esperarEntreLlamadas = () => pausa(MIN_ENTRE_LLAMADAS_MS)

async function callProvider(path, env, reintentar = true, coste = UNIDADES.vuelo) {
  // Solo en el primer intento: un reintento tras un 429 no consume de nuevo.
  if (reintentar) await reservar(coste, env)
  const host = env.AERODATABOX_HOST || 'aerodatabox.p.rapidapi.com'
  const res = await fetch(`https://${host}${path}`, {
    headers: {
      'X-RapidAPI-Key': env.AERODATABOX_KEY,
      'X-RapidAPI-Host': host,
      Accept: 'application/json',
    },
  })
  if (res.status === 404) return []
  // Un 429 puede venir de otra persona buscando a la vez, no solo de
  // nosotros: espaciar nuestras llamadas no basta cuando hay concurrencia.
  // Un único reintento resuelve la colisión sin convertirse en un bucle.
  if (res.status === 429 && reintentar) {
    await pausa(MIN_ENTRE_LLAMADAS_MS)
    return callProvider(path, env, false, coste)
  }
  if (!res.ok) {
    const motivo = await res.text().catch(() => '')
    throw new ProviderError(res.status, path, motivo.slice(0, 200))
  }
  const data = await res.json()
  return Array.isArray(data) ? data : (data.flights ?? [data])
}

/**
 * @param {Request} request
 * @param {object} env  variables de entorno (process.env o el env de Cloudflare)
 * @param {string} ip   IP del cliente, para el rate limit
 */
/**
 * ¿Toca la limpieza de la base de datos?
 *
 * Una vez por hora y por instancia. No hay tareas programadas en Cloudflare
 * Pages, así que se aprovecha que alguien busca un vuelo. Va después de
 * responder, de modo que no le cuesta tiempo a nadie.
 *
 * LIMITACIÓN HONESTA: si no entra nadie en toda una semana, no se limpia
 * nada. Tampoco se añade nada nuevo, así que no crece el problema, pero la
 * primera búsqueda después de un parón es la que pone al día la caducidad.
 */
let ultimaLimpieza = 0
function tocaLimpiar() {
  const ahora = Date.now()
  if (ahora - ultimaLimpieza < 3600_000) return false
  ultimaLimpieza = ahora
  return true
}

export async function handleFlightRequest(request, env, ip = 'anon', waitUntil = null) {
  const url = new URL(request.url)
  const code = (url.searchParams.get('code') || '').trim().toUpperCase()
  const fecha = fechaPedida(url.searchParams.get('date'))

  if (!FLIGHT_CODE.test(code)) {
    // El texto lo pone el navegador a partir del código: así sale en el
    // idioma de quien busca. Antes el servidor mandaba la frase en español
    // fija y un usuario inglés se encontraba un mensaje que no entendía.
    return json({ error: 'invalid_code' }, 400)
  }

  if (rateLimited(ip)) {
    return json({ error: 'rate_limited' }, 429, { 'retry-after': '60' })
  }

  // Sin key configurada seguimos en modo demo: la web despliega y funciona.
  if (!env.AERODATABOX_KEY) {
    return json({ ...fixtureForCode(code, FIXTURES, DEMO_CODE), demo: true }, 200, { 'x-isitlate-mode': 'demo' })
  }

  const cacheKey = `${code}:${fecha}`
  const cached = cacheGet(cacheKey)
  if (cached) return json(cached, 200, { 'x-isitlate-cache': 'hit' })

  try {
    // 1) El vuelo del usuario → nos da la matrícula asignada.
    const candidatos = await callProvider(`/flights/number/${code}/${fecha}?${OPCIONES}`, env)
    const flight = elQueSaleHoy(candidatos, fecha)
    if (!flight) {
      return json({ error: 'not_found', code }, 404)
    }

    // 2) Los tramos de ese avión hoy → la rotación.
    //
    // Se busca por matrícula cuando la hay y, si no, por Mode-S: en respuestas
    // reales `reg` puede faltar mientras `modeS` sí viene, y ambos identifican
    // al mismo avión (enum FlightSearchByEnum: number, reg, callSign, icao24).
    const { reg, modeS } = flight.aircraft ?? {}
    const buscarPor = reg ? `reg/${encodeURIComponent(reg)}` : modeS ? `icao24/${encodeURIComponent(modeS)}` : null
    let aircraftFlights = []
    if (buscarPor) {
      await pausa(MIN_ENTRE_LLAMADAS_MS)
      aircraftFlights = await callProvider(
        `/flights/${buscarPor}/${fecha}?${OPCIONES}`, env, true, UNIDADES.rotacion,
      )
    }

    // 3) El historial del número de vuelo: cómo se porta habitualmente.
    //
    // Es lo único que podemos contar cuando no hay avión identificado, que
    // según las mediciones es casi siempre antes de despegar. Se cachea 12 h
    // porque solo cambia al cerrarse el día, y va aparte del vuelo del día
    // para no repetir una consulta de rango, que es de las caras en unidades.
    // Solo se pide si el estado del vuelo va a enseñarlo. Antes se pedía
    // siempre: para un vuelo embarcando, volando o cancelado gastábamos la
    // consulta más cara del proveedor y tirábamos la respuesta.
    const historyKey = `hist:${code}`
    let rangeFlights = cacheGet(historyKey) ?? []
    const haceFalta = necesitaHistorial(normalizeStatus(flight.status), Boolean(reg || modeS))
    if (haceFalta && !cacheGet(historyKey)) {
      await pausa(MIN_ENTRE_LLAMADAS_MS)
      rangeFlights = await callProvider(
        `/flights/number/${code}/${daysAgo(DIAS_HISTORIAL)}/${daysAgo(1)}?${OPCIONES}`,
        env, true, UNIDADES.historial,
      ).catch((err) => {
        // Un fallo aquí no debe tumbar la búsqueda: el historial es apoyo.
        console.warn('[isitlate] historial no disponible:', err.message)
        return []
      })
      cacheSet(historyKey, rangeFlights, CACHE_TTL_HISTORIAL_MS)
    }

    const result = toInternal(flight, aircraftFlights, null, rangeFlights)
    cacheSet(cacheKey, result, ttlFor(flight))

    // Apuntar la predicción y, si el vuelo ya aterrizó, cerrar la de aquel
    // día con la hora real. Ninguna de las dos cosas gasta proveedor, y van
    // en segundo plano para no hacer esperar a quien busca su vuelo.
    if (hayBaseDeDatos(env)) {
      const registrar = Promise.all([
        guardarPrediccion(env, result, fecha),
        completarReales(env, result, fecha),
        // Y de paso, la limpieza: los vuelos ya cerrados pasan a ser
        // estadística y se borran, y lo que ha pasado de 7 días se va. Las
        // condiciones del proveedor no dejan guardar sus datos más tiempo.
        // Como mucho una vez por hora, que no hace falta más.
        tocaLimpiar() ? consolidarYCaducar(env) : null,
      ])
      if (waitUntil) waitUntil(registrar)
      else await registrar
    }
    return json(result, 200, {
      'x-isitlate-cache': 'miss',
      'x-isitlate-gasto': `${gasto.unidades}/${topeDiario(env)}`,
    })
  } catch (err) {
    console.error('[isitlate] fallo consultando el proveedor:', err)
    // El mensaje al usuario no cambia; el código del proveedor viaja en una
    // cabecera para poder diagnosticar desde fuera sin enseñar tripas.
    // Al usuario le da igual si es una cuota agotada, un permiso o una
    // caída del proveedor: todo eso es problema nuestro. Ve un mensaje
    // neutro. El motivo real viaja en una cabecera, para diagnosticar.
    // 503 y no 502 a propósito, y no es un detalle: Cloudflare TIRA el cuerpo
    // de cualquier respuesta 502 que devuelva la función y la sustituye por su
    // propia página («error code: 502», texto plano, sin cabeceras). El
    // navegador no podía leerla, se iba por el camino del fallo y acabó
    // ensenando un vuelo de ejemplo como si fuera el buscado. Con 503 la
    // respuesta llega intacta. Comprobado en producción el 28/11/2026.
    return json({ error: 'provider_error' }, 503, {
      'x-isitlate-provider-status': String(err?.status ?? 'desconocido'),
      // El motivo del proveedor, limpio de lo que no sea texto imprimible.
      // Va en cabecera y no en el cuerpo: al usuario no le importa, a
      // nosotros nos ahorra una tarde de búsqueda a ciegas.
      'x-isitlate-provider-motivo': String(err?.motivo ?? '')
        .replace(/[^\x20-\x7e]/g, ' ')
        .slice(0, 160),
    })
  }
}
