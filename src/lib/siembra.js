/**
 * Siembra de estadísticas: darle un pasado a las páginas de puntualidad.
 *
 * El problema del huevo y la gallina: /puntualidad/XXXX solo existe cuando
 * hemos medido ese vuelo varios días, y solo medimos los vuelos que alguien
 * busca. Sin visitas no hay datos, y sin datos no hay páginas que traigan
 * visitas.
 *
 * Esto lo rompe por una vez: se le pide al proveedor el historial de una
 * lista de vuelos y se guarda el RESULTADO (llegó 14 minutos tarde), no sus
 * horas. Eso respeta el límite de 7 días de sus condiciones y de paso nos
 * deja páginas publicables desde el primer día.
 *
 * CUESTA DINERO: cada vuelo son 6 unidades de las 5.000 del mes. Por eso
 * todo aquí es a petición, por lotes pequeños y con dos frenos: el tope
 * diario de siempre y un máximo por llamada.
 */
import {
  UNIDADES,
  pedirAlProveedorSinTocar,
  esperarEntreLlamadas,
} from './flightService.js'
import { asegurarEstadisticas, apuntarAerolineas } from './registro.js'

const PUNTUAL_MIN = 15
const DIAS = 7

/**
 * Las islas viven en src/data/islas.js porque las comparten la siembra y
 * las clasificaciones públicas.
 *
 * POR QUÉ LAS ISLAS Y NO TODO: ahí el avión no tiene alternativa. Si se
 * cancela un Madrid–Barcelona coges el AVE y no pasa nada; si se cancela un
 * Palma–Madrid te quedas tirado. Eso significa cancelaciones de verdad en
 * temporales y en verano, gente buscando a la desesperada, y compensaciones
 * que se reclaman. Las rutas peninsulares con tren rápido no nos
 * diferencian en nada y nos costarían lo mismo.
 */
export { BALEARES, CANARIAS } from '../data/islas.js'
import { esIsla } from '../data/islas.js'

/** Aeropuertos peninsulares con tráfico real hacia las islas. */
export const PENINSULA = new Set([
  'VLC', 'BCN', 'MAD', 'ALC', 'AGP', 'SVQ', 'BIO', 'ZAZ', 'VLL', 'LEI', 'RMU', 'SCQ', 'OVD', 'GRX',
])

/**
 * ¿Nos interesa este vuelo?
 *
 * El corredor Baleares–península es el que pidió el dueño, y tiene sentido:
 * son rutas con cancelaciones de verdad en temporales y en verano, mucha
 * gente buscándolas, y poca competencia en Google. Un Valencia–Londres no
 * nos diferencia en nada.
 */
export function esDelCorredor(v) {
  if (!v?.destino) return false
  const a = v.origen
  const b = v.destino
  // Tiene que tocar una isla, y el otro extremo estar en España. Un
  // Palma–Londres no entra: ahí ya competimos con media Europa.
  if (esIsla(a) && (PENINSULA.has(b) || esIsla(b))) return true
  if (PENINSULA.has(a) && esIsla(b)) return true
  return false
}

/**
 * De dónde se descubren vuelos por defecto.
 *
 * Se sale desde las islas a propósito: así una sola llamada trae decenas de
 * vuelos que ya cumplen el filtro. Saliendo de Madrid habría que pagar el
 * descubrimiento entero para quedarnos con cuatro.
 */
export const AEROPUERTOS = ['PMI', 'IBZ', 'MAH', 'LPA', 'TFN', 'TFS', 'ACE', 'FUE']

const iso = (d) => d.toISOString().slice(0, 10)
const hace = (n) => iso(new Date(Date.now() - n * 86400000))

/** Minutos entre dos instantes, o null si falta alguno. */
function minutos(desde, hasta) {
  if (!desde || !hasta) return null
  const a = Date.parse(desde)
  const b = Date.parse(hasta)
  return Number.isFinite(a) && Number.isFinite(b) ? Math.round((b - a) / 60000) : null
}

const instante = (t) => t?.utc?.replace(' ', 'T') ?? null

/**
 * Qué vuelos salen hoy de un aeropuerto. Una llamada, muchos números.
 *
 * Es la forma barata de conseguir una lista REAL: inventarse números de
 * vuelo sale carísimo, porque cada fallo son 6 unidades tiradas.
 */
export async function descubrir(env, iata, horas = 12, crudo = false) {
  const ahora = new Date()
  const hasta = new Date(ahora.getTime() + horas * 3600000)
  const marca = (d) => d.toISOString().slice(0, 16)
  const params = new URLSearchParams({
    direction: 'Departure',
    withLeg: 'true',
    withCancelled: 'true',
    withCodeshared: 'false',
    withCargo: 'false',
    withPrivate: 'false',
    withLocation: 'false',
  })
  const datos = await pedirAlProveedorSinTocar(
    `/flights/airports/iata/${iata}/${marca(ahora)}/${marca(hasta)}?${params}`,
    env,
    UNIDADES.historial,
  )

  const lista = datos?.departures ?? datos?.flights ?? (Array.isArray(datos) ? datos : [])
  // Diagnóstico: el proveedor ha cambiado de forma más de una vez y el
  // destino venía vacío. Devolver un vuelo tal cual ahorra adivinar.
  if (crudo) return { crudo: lista[0] ?? datos }
  const vistos = new Map()
  for (const v of lista) {
    const numero = String(v?.number ?? '').replace(/\s+/g, '').toUpperCase()
    if (!/^[A-Z0-9]{2,3}\d{1,4}$/.test(numero)) continue
    if (vistos.has(numero)) continue
    vistos.set(numero, {
      vuelo: numero,
      origen: iata,
      // Con withLeg el proveedor manda el tramo entero (departure/arrival).
      // Sin él manda un único "movement". Se aceptan las dos formas porque
      // ya ha cambiado de una a otra sin avisar.
      destino: v?.arrival?.airport?.iata ?? v?.movement?.airport?.iata ?? null,
      aerolinea: v?.airline?.name ?? null,
    })
  }
  return [...vistos.values()]
}

/** El historial de un vuelo, convertido en lo que guardamos de él. */
export async function medirHistorial(env, numero, crudo = false) {
  const datos = await pedirAlProveedorSinTocar(
    `/flights/number/${numero}/${hace(DIAS)}/${hace(1)}?withAircraftImage=false&withLocation=false`,
    env,
    UNIDADES.historial,
  )
  const vuelos = Array.isArray(datos) ? datos : (datos?.flights ?? [])
  if (crudo) {
    // Resumen de TODO el historial, no de un vuelo: lo que hay que saber es
    // si la hora revisada se mueve alguna vez respecto a la prevista. Si no
    // se moviera nunca, todos saldrían puntuales y el dato sería mentira.
    return {
      vuelo: numero,
      registros: vuelos.map((v) => ({
        fecha: v?.arrival?.scheduledTime?.utc ?? null,
        estado: v?.status ?? null,
        calidad: (v?.arrival?.quality ?? []).join('+'),
        prevista: v?.arrival?.scheduledTime?.utc ?? null,
        revisada: v?.arrival?.revisedTime?.utc ?? null,
        pista: v?.arrival?.runwayTime?.utc ?? null,
      })),
    }
  }

  let muestras = 0
  let puntuales = 0
  let sumaRetraso = 0
  let origen = null
  let destino = null

  for (const v of vuelos) {
    const llegada = v?.arrival
    const estado = String(v?.status ?? '')

    // Un vuelo cancelado o desviado NO llegó a su hora, ni a ninguna. Entra
    // en la cuenta como "no puntual", pero no suma minutos a la media: un
    // desvío contado como "20 minutos tarde" suaviza un marrón enorme, y
    // dejarlo fuera del todo haría parecer mejores las rutas que más se
    // cancelan, que es exactamente al revés de lo que le interesa saber a
    // quien mira esta página.
    if (/cancel|divert/i.test(estado)) {
      muestras += 1
      destino ??= llegada?.airport?.iata ?? null
      origen ??= v?.departure?.airport?.iata ?? null
      continue
    }

    const programada = instante(llegada?.scheduledTime)
    // El proveedor no manda "actualTime": la hora de verdad de un vuelo ya
    // aterrizado es runwayTime, la toma de pista. Cuando no la tiene, vale
    // revisedTime, que es la última hora que publicó la aerolínea. No es lo
    // mismo, pero para un vuelo pasado es lo más cerca que hay del dato real.
    const real = instante(llegada?.runwayTime) ?? instante(llegada?.revisedTime)
    const retraso = minutos(programada, real)
    if (retraso == null) continue

    muestras += 1
    // Llegar antes de hora no es retraso negativo: es cero. Si no, un vuelo
    // que un día llega media hora antes "compensa" otro que llegó tarde y la
    // media deja de significar nada.
    sumaRetraso += Math.max(0, retraso)
    if (retraso < PUNTUAL_MIN) puntuales += 1
    origen ??= v?.departure?.airport?.iata ?? null
    destino ??= llegada?.airport?.iata ?? null
  }

  return muestras ? { vuelo: numero, origen, destino, muestras, puntuales, sumaRetraso } : null
}

/** Guarda lo medido. Suma a lo que ya hubiera, no lo pisa. */
export async function guardar(env, m) {
  // La tabla puede existir de antes sin las columnas de origen y destino:
  // esto las añade. Sin esta línea la siembra fallaba en cada escritura.
  await asegurarEstadisticas(env)
  await env.DB.prepare(
    `INSERT INTO estadisticas
       (vuelo, origen, destino, muestras, puntuales, suma_retraso,
        comparables, error_aerolinea, error_nuestro, actualizado)
     VALUES (?, ?, ?, ?, ?, ?, 0, 0, 0, ?)
     ON CONFLICT (vuelo) DO UPDATE SET
       origen       = COALESCE(excluded.origen, origen),
       destino      = COALESCE(excluded.destino, destino),
       muestras     = muestras + excluded.muestras,
       puntuales    = puntuales + excluded.puntuales,
       suma_retraso = suma_retraso + excluded.suma_retraso,
       actualizado  = excluded.actualizado`,
  )
    .bind(m.vuelo, m.origen, m.destino, m.muestras, m.puntuales, m.sumaRetraso, new Date().toISOString())
    .run()
}

/**
 * Los que ya se han mirado: no se vuelven a pagar.
 *
 * Incluye los que resultaron no tener historial aprovechable. Antes solo se
 * apuntaban los que sí lo tenían, así que los otros volvían a costar 6
 * unidades en cada ejecución, para nada.
 */
async function yaSembrados(env) {
  try {
    const r = await env.DB.prepare('SELECT vuelo FROM estadisticas').all()
    return new Set((r?.results ?? []).map((f) => f.vuelo))
  } catch {
    return new Set()
  }
}

/**
 * Un lote de siembra.
 *
 * `soloListar` descubre los vuelos y NO paga ni un historial: sirve para ver
 * la lista antes de decidir gastar.
 */
export async function sembrar(env, { aeropuertos = AEROPUERTOS, max = 10, soloListar = false, crudo = false, todos = false, crudoHistorial = false } = {}) {
  const descubiertos = []
  const errores = []

  for (const iata of aeropuertos) {
    try {
      const encontrado = await descubrir(env, iata, 12, crudo)
      if (crudo) return encontrado
      descubiertos.push(...encontrado)
    } catch (err) {
      errores.push(`${iata}: ${err.message}`)
    }
    await esperarEntreLlamadas()
  }

  const hechos = await yaSembrados(env)
  const delCorredor = todos ? descubiertos : descubiertos.filter(esDelCorredor)

  // El descubrimiento ya ha pagado: de paso apuntamos de quién es cada vuelo.
  // Se hace aquí, antes de filtrar los pendientes, para que también se
  // rellenen los que ya estaban medidos de tandas anteriores.
  const nombresApuntados = await apuntarAerolineas(env, delCorredor)
  const pendientes = delCorredor.filter((v) => !hechos.has(v.vuelo))

  if (soloListar) {
    return {
      modo: 'solo listar',
      gastado: `${aeropuertos.length * UNIDADES.historial} unidades (descubrimiento)`,
      encontrados: descubiertos.length,
      delCorredor: delCorredor.length,
      yaMedidos: delCorredor.length - pendientes.length,
      aerolineasApuntadas: nombresApuntados,
      costeDeSembrarlos: `${pendientes.length * UNIDADES.historial} unidades`,
      pendientes: pendientes.map((v) => `${v.vuelo} ${v.origen}→${v.destino ?? '?'}`),
      errores,
    }
  }

  const sembrados = []
  if (crudoHistorial && pendientes.length) {
    return await medirHistorial(env, pendientes[0].vuelo, true)
  }

  for (const v of pendientes.slice(0, max)) {
    try {
      const medido = await medirHistorial(env, v.vuelo)
      if (medido) {
        medido.origen ??= v.origen
        medido.destino ??= v.destino
        await guardar(env, medido)
        sembrados.push(`${medido.vuelo}: ${medido.muestras} vuelos, ${medido.puntuales} puntuales`)
      } else {
        // Se deja constancia con cero muestras: sin página (hace falta un
        // mínimo) pero sin volver a pagarlo la próxima vez.
        await guardar(env, { vuelo: v.vuelo, origen: v.origen, destino: v.destino, muestras: 0, puntuales: 0, sumaRetraso: 0 })
        sembrados.push(`${v.vuelo}: sin historial aprovechable`)
      }
    } catch (err) {
      errores.push(`${v.vuelo}: ${err.message}`)
      // Un fallo de presupuesto para la siembra entera: seguir sería tirar.
      if (/presupuesto|budget/i.test(err.message)) break
    }
    await esperarEntreLlamadas()
  }

  return {
    modo: 'siembra',
    encontrados: descubiertos.length,
    sembradosAhora: sembrados.length,
    quedanPendientes: Math.max(0, pendientes.length - sembrados.length),
    detalle: sembrados,
    errores,
  }
}
