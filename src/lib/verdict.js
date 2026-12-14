import { derechoACompensacion, aerolineaDe } from './compensacion.js'
/**
 * El veredicto es la respuesta a "¿va a llegar tarde tu avión?".
 *
 * Este archivo decide QUÉ estado aplica y calcula los números; los textos
 * viven en src/i18n/<idioma>.js. Así la lógica se escribe una vez y añadir un
 * idioma es solo escribir copy, sin tocar reglas de negocio.
 *
 * Regla de tono del producto: el humor es inversamente proporcional a la
 * gravedad. Se bromea cuando todo va bien, se es plano cuando va mal, y se es
 * útil de verdad cuando hay una cancelación.
 */
import { esperaEnTerminal, tiemposDe } from '../data/airports.js'

/** Minutos por debajo de los cuales un retraso es ruido y no merece alarmar. */
const RUIDO_MIN = 15
/** A partir de aquí el retraso te cambia los planes. */
const GRAVE_MIN = 45
/** Escala por debajo de la cual el avión no tiene margen para recuperar. */
const ESCALA_JUSTA_MIN = 35
/** Antelación con la que recomendamos plantarse en el aeropuerto. */
const ANTELACION_MIN = 75
/** Cuánto antes de salir de casa conviene volver a mirar un vuelo en riesgo. */
const REVISION_MIN = 150
// Del aterrizaje a cruzar la puerta de llegadas: lo decide la tabla por
// aeropuerto de src/data/airports.js, compartida con el modo recoger para que
// las dos partes de la pantalla no digan horas distintas.

export const TONE_BY_KEY = {
  parked: 'green',
  overnight: 'green',
  onTime: 'green',
  risk: 'amber',
  diverted: 'amber',
  late: 'coral',
  canceled: 'alert',
  canceledUncertain: 'alert',
  unassigned: 'blue',
  gone: 'slate',
  boarding: 'blue',
}

/** Resta minutos a una hora "hh:mm" y la devuelve en el mismo formato. */
export function minusMinutes(hhmm, minutes) {
  if (!hhmm) return null
  const [h, m] = hhmm.split(':').map(Number)
  const total = (h * 60 + m - minutes + 24 * 60) % (24 * 60)
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

export const plusMinutes = (hhmm, minutes) => minusMinutes(hhmm, -minutes)

/** Minutos entre dos horas "hh:mm", cruzando medianoche si hace falta. */
export function minutesBetween(from, to) {
  if (!from || !to) return null
  const toMin = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5))
  let diff = toMin(to) - toMin(from)
  if (diff < 0) diff += 1440
  return diff
}

/**
 * Minutos de retraso en la LLEGADA, que es el que cuenta para cobrar.
 *
 * El reglamento europeo mira la hora a la que pisas el destino, no la de
 * salida. Salir dos horas tarde y recuperarlas en vuelo no da derecho a nada,
 * y es la confusión más habitual.
 *
 * Se usan los instantes en UTC cuando están, porque un vuelo largo puede
 * cruzar la medianoche y comparar "23:50" con "01:30" a pelo da cualquier
 * cosa. Si no están, se cae a la diferencia con signo entre horas sueltas.
 */
export function retrasoDeLlegada(flight) {
  const a = flight.arrival ?? {}
  if (a.scheduledUtc && a.revisedUtc) {
    return Math.round((new Date(a.revisedUtc) - new Date(a.scheduledUtc)) / 60_000)
  }
  return diferenciaConSigno(a.scheduled, a.revised ?? a.predicted)
}

/** ¿Le deben dinero por este vuelo? Las reglas, en compensacion.js. */
export function compensacionDe(flight) {
  return derechoACompensacion({
    paisSalida: flight.route?.from?.pais,
    paisLlegada: flight.route?.to?.pais,
    aerolinea: aerolineaDe(flight.code),
    distanciaKm: flight.distanceKm,
    cancelado: flight.status === 'canceled',
    retrasoLlegadaMin: retrasoDeLlegada(flight),
  })
}

/**
 * Diferencia CON SIGNO entre dos horas "hh:mm", en minutos.
 *
 * Cuándo usar cuál, porque confundirlas ya ha costado un fallo en producción:
 *
 *   - `minutesBetween` para una DURACIÓN, donde cruzar la medianoche es
 *     normal y el resultado nunca puede ser negativo (lo que dura un vuelo,
 *     cuánto lleva volando).
 *   - `diferenciaConSigno` para comparar DOS MOMENTOS, donde "antes" es una
 *     respuesta posible y hay que poder decirlo.
 *
 * Una diferencia de más de 12 horas es, en realidad, el pasado.
 *
 * El fallo: el 30/11/2026 el IB325 a Nueva York tenía llegada prevista 53
 * minutos ANTES de la hora de la aerolínea, y la web decía que llegaba
 * "1387 minutos más tarde" (1440 - 53). Estaba escrita dos veces en otros
 * archivos y aquí, que es donde hacía falta, no estaba.
 */
export function diferenciaConSigno(desde, hasta) {
  if (!desde || !hasta) return null
  const aMin = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5))
  let diff = aMin(hasta) - aMin(desde)
  if (diff > 720) diff -= 1440
  if (diff < -720) diff += 1440
  return diff
}

/** Salida efectiva: la revisada por la aerolínea si existe, si no la programada. */
export const effectiveDeparture = (flight) =>
  flight.departure.revised ?? flight.departure.scheduled

/**
 * Porcentaje del vuelo recorrido, medido en tiempo.
 *
 * Se apoya en dos datos que ya teníamos: la hora real de despegue y la
 * predicción de llegada. Los fixtures pueden fijarlo a mano porque sus horas
 * no llevan fecha y compararlas con el reloj real daría cualquier cosa.
 */
/**
 * Desfase en minutos entre la hora local y la UTC de un mismo momento.
 * O sea, en qué huso horario está ese aeropuerto en ese instante.
 */
function desfase(localHHMM, utcIso) {
  if (!localHHMM || !utcIso) return null
  const [h, m] = localHHMM.split(':').map(Number)
  const d = new Date(utcIso)
  if (Number.isNaN(d.getTime())) return null
  let diff = h * 60 + m - (d.getUTCHours() * 60 + d.getUTCMinutes())
  if (diff > 720) diff -= 1440
  if (diff < -720) diff += 1440
  return diff
}

/**
 * ¿Este vuelo cambia de huso horario?
 *
 * Importa para no engañar a nadie. En el IB325 Madrid - Nueva York se leía
 * "sale 16:56, aterriza 19:03" y cualquiera calcula dos horas de vuelo. Son
 * ocho horas y siete minutos: las dos horas aparentes son el cambio de hora.
 *
 * Cuando esto es cierto, la ficha dice de qué ciudad es cada hora y enseña
 * la duración, que es lo que mata la confusión de raíz.
 */
export function cruzaHusos(flight) {
  const salida = desfase(flight?.departure?.scheduled, flight?.departure?.scheduledUtc)
  const llegada = desfase(flight?.arrival?.scheduled, flight?.arrival?.scheduledUtc)
  if (salida == null || llegada == null) return false
  return salida !== llegada
}

export function duracionDelVuelo(flight) {
  const salida = flight.departure?.revisedUtc ?? flight.departure?.scheduledUtc
  const llegada = flight.arrival?.predictedUtc ?? flight.arrival?.revisedUtc ?? flight.arrival?.scheduledUtc
  if (!salida || !llegada) return null
  const min = Math.round((new Date(llegada) - new Date(salida)) / 60_000)
  return min > 0 ? min : null
}

export function flightProgress(flight, now = new Date()) {
  if (flight.progressPct != null) return flight.progressPct

  // Con los instantes en UTC se mide de verdad, aunque el vuelo cruce husos
  // horarios. Sin esto, un Madrid - Nueva York que sale a las 16:56 y
  // aterriza a las 19:03 HORA DE ALLÍ parecía durar 127 minutos en vez de
  // 487, y la barra marcaba un 28% cuando el avión llevaba un 7% de camino.
  // Visto en pantalla el 30/11/2026.
  const salidaUtc = flight.departure?.revisedUtc ?? flight.departure?.scheduledUtc
  const totalUtc = duracionDelVuelo(flight)
  if (salidaUtc && totalUtc) {
    const transcurridoUtc = (now - new Date(salidaUtc)) / 60_000
    return Math.min(100, Math.max(0, Math.round((transcurridoUtc / totalUtc) * 100)))
  }

  // Sin instantes (los escenarios de ejemplo), se compara hora con hora. Vale
  // porque esos vuelos no cambian de huso.
  const salida = flight.departure?.revised ?? flight.departure?.scheduled
  const llegada = flight.arrival?.predicted ?? flight.arrival?.revised ?? flight.arrival?.scheduled
  const total = minutesBetween(salida, llegada)
  if (!total) return null
  const ahora = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  const transcurrido = minutesBetween(salida, ahora)
  if (transcurrido == null) return null
  return Math.min(100, Math.max(0, Math.round((transcurrido / total) * 100)))
}

/** Cuánto se desvía la predicción de llegada respecto a lo que dice la aerolínea. */
function predictedDelay(flight) {
  const { revised, scheduled, predicted } = flight.arrival ?? {}
  const referencia = revised ?? scheduled
  if (!referencia || !predicted) return 0
  // Con signo: si predecimos que llega ANTES que la aerolínea, eso no es un
  // retraso de 1387 minutos, es llegar pronto. Se queda en 0.
  return Math.max(0, diferenciaConSigno(referencia, predicted) ?? 0)
}

/** Tramos que el avión aún tiene que volar antes de venir a por ti. */
const legsBefore = (rotation) =>
  rotation.filter((l) => l.state === 'active' || l.state === 'pending').length

/** ¿El avión ya está aparcado en tu aeropuerto? */
function isParked(flight) {
  const before = flight.rotation.filter((l) => l.state !== 'final')
  const last = before[before.length - 1]
  return Boolean(last && last.state === 'done' && last.iata === flight.route.from.iata)
}

/**
 * Resumen del historial del número de vuelo.
 *
 * Dos niveles y no tres a propósito: el validador de paletas demuestra que
 * ámbar y coral son indistinguibles para un daltónico (ΔE 2,4), y además
 * coincide con la regla del producto: por debajo de RUIDO_MIN el retraso no
 * merece alarmar. Cada día lleva además su cifra, así que el color nunca es
 * la única señal.
 */
function trackRecord(history) {
  if (!history?.length) return {}
  const enHora = history.filter((d) => d.delayMin < RUIDO_MIN).length
  const total = history.reduce((sum, d) => sum + d.delayMin, 0)
  return {
    punctuality: Math.round((enHora / history.length) * 100),
    avgDelay: Math.round(total / history.length),
    days: history.map((d) => ({ ...d, onTime: d.delayMin < RUIDO_MIN })),
  }
}

/**
 * ¿Va a hacer falta el historial de días anteriores?
 *
 * Solo lo usa el estado "sin avión aún": es lo único que podemos contar
 * cuando no se sabe qué avión toca. En los demás estados se pedía igual y se
 * tiraba a la basura, y esa consulta es la más cara del proveedor (seis
 * unidades de las ocho que cuesta una búsqueda).
 *
 * Vive aquí, junto a la lógica que decide el estado, para que no se
 * desincronice: si mañana otro estado necesita el historial, se cambia en un
 * solo sitio. Una comprobación automática vigila que las dos cosas cuadren.
 */
export function necesitaHistorial(status, traceable) {
  if (status === 'canceled') return false
  if (['checkIn', 'boarding', 'gateClosed'].includes(status)) return false
  if (['departed', 'enRoute', 'approaching', 'arrived'].includes(status)) return false
  return status === 'unknown' || !traceable
}

/** Decide el estado y calcula los números que el texto necesita. */
function analyse(flight) {
  const departure = effectiveDeparture(flight)
  const pending = legsBefore(flight.rotation)
  const inbound = flight.rotation.find((l) => l.state === 'active')
  const base = { departure, pending, inboundFrom: inbound?.airport ?? null }

  const { status } = flight

  if (status === 'canceled') return { key: 'canceled', x: base }
  if (status === 'canceledUncertain') return { key: 'canceledUncertain', x: base }
  if (status === 'diverted') return { key: 'diverted', x: base }

  // La FASE del vuelo manda sobre todo lo demás. Un vuelo embarcando o ya en
  // el aire es eso, se pueda o no seguir el rastro del avión: verificado que
  // el proveedor no da matrícula ni Mode-S ni con la puerta ya cerrada, así
  // que preguntar antes por la trazabilidad mandaba estos vuelos al estado
  // "todavía no sabemos qué avión te toca", que es justo lo que no importa
  // cuando estás embarcando.
  // Facturando, embarcando o con la puerta cerrada: el vuelo está a punto de
  // salir. Verificado que ocurre de verdad (estado GateClosed en un vuelo real
  // a minutos de empujar), y hasta ahora caía en "no sabemos qué avión te
  // toca", que es la peor respuesta posible en ese momento.
  if (['checkIn', 'boarding', 'gateClosed'].includes(status)) {
    const desvio = predictedDelay(flight)
    return {
      key: 'boarding',
      x: { ...base, phase: status, predictedDelayMin: desvio, tone: desvio >= RUIDO_MIN ? 'amber' : 'green' },
    }
  }

  if (['departed', 'enRoute', 'approaching', 'arrived'].includes(status)) {
    const espera = esperaEnTerminal(flight.route?.to?.iata, flight.hasCheckedBags)
    return {
      key: 'gone',
      x: {
        ...base,
        landed: status === 'arrived',
        gateOutAt: plusMinutes(flight.estimate?.from, espera),
        // Los minutos que añade la maleta en ESE aeropuerto, para que el
        // texto no lleve un número a mano que se desalinee con la tabla.
        bagsMin: tiemposDe(flight.route?.to?.iata).maletaMin,
        progressPct: status === 'arrived' ? 100 : flightProgress(flight),
      },
    }
  }

  // Para un vuelo que aún no se ha movido, sí decide la trazabilidad: sin
  // matrícula ni Mode-S no hay rotación que reconstruir, y eso es lo que
  // devuelve el proveedor hasta que el avión despega. Saber el modelo no basta.
  // Saber el modelo no basta: sin matrícula ni Mode-S no hay rotación que
  // contar, y eso es exactamente lo que devuelve el proveedor a 8 h de la
  // salida. Por eso se pregunta por la trazabilidad, no por si hay avión.
  const traceable = Boolean(flight.aircraft?.reg || flight.aircraft?.modeS)
  if (status === 'unknown' || !traceable) {
    return { key: 'unassigned', x: { ...base, ...trackRecord(flight.history) } }
  }

  if (isParked(flight)) {
    const primeroDelDia = flight.rotation.length === 2 && flight.rotation[0].state === 'done'
    if (primeroDelDia) return { key: 'overnight', x: base }
    return { key: 'parked', x: { ...base, waitingMin: minutesBetween(flight.parkedSince, departure) } }
  }

  const escalaJusta = flight.turnaroundMin != null && flight.turnaroundMin < ESCALA_JUSTA_MIN

  if (flight.delayMin >= GRAVE_MIN || (pending >= 2 && flight.delayMin >= RUIDO_MIN)) {
    return { key: 'late', x: { ...base, leaveBy: minusMinutes(flight.estimate?.from, ANTELACION_MIN) } }
  }

  if (flight.delayMin >= RUIDO_MIN || escalaJusta) {
    return {
      key: 'risk',
      x: { ...base, tightTurnaround: escalaJusta, checkBackAt: minusMinutes(departure, REVISION_MIN) },
    }
  }

  return { key: 'onTime', x: base }
}

/**
 * Datos que necesita el panel de cada estado.
 *
 * Los fixtures los traen todos; una respuesta real, de momento, casi ninguno
 * (los vamos calculando). Sin esta comprobación, un campo ausente reventaba la
 * tarjeta entera en vez de limitarse a no pintar el panel.
 */
const PANEL_REQUIERE = {
  parked: (fl, x) => x.waitingMin != null,
  overnight: (fl) => Boolean(fl.lastFlewAt),
  onTime: (fl) => fl.minTurnaroundMin != null && fl.turnaroundMin != null,
  risk: (fl) => Boolean(fl.tippingPoint),
  late: (fl) => Boolean(fl.estimate),
  diverted: (fl) => fl.extraKm != null,
  unassigned: (fl, x) => Boolean(x.days?.length),
  canceledUncertain: (fl) => fl.lastCheckedMin != null,
  canceled: () => true,
  gone: (fl) => Boolean(fl.estimate),
  boarding: (fl) => Boolean(fl.arrival?.predicted),
}

/**
 * @param {object} flight  vuelo en la forma interna
 * @param {object} copy    diccionario del idioma activo (src/i18n/<lang>.js)
 */
export function deriveVerdict(flight, copy) {
  const { key, x } = analyse(flight)
  const words = copy.verdict[key](flight, x)
  // Algunos estados eligen su tono según los datos, no solo según el estado.
  const tone = x.tone ?? TONE_BY_KEY[key]
  return {
    key,
    tone,
    ...words,
    progress: x.progressPct ?? null,
    panel: buildPanelSafely(flight, x, key, copy),
    // Va fuera del panel a propósito: puede aparecer con el vuelo cancelado,
    // retrasado, en el aire o ya aterrizado, y en todos esos casos merece su
    // propio sitio en pantalla y no un rincón del panel de uno de ellos.
    compensacion: compensacionDe(flight),
  }
}

/**
 * El panel es información de apoyo: si le falta un dato, se calla. Nunca debe
 * tumbar la tarjeta, que es lo que el usuario ha venido a leer.
 */
function buildPanelSafely(flight, x, key, copy) {
  const build = copy.panel[key]
  const requisito = PANEL_REQUIERE[key]
  if (!build || (requisito && !requisito(flight, x))) return null
  try {
    return build(flight, x)
  } catch (err) {
    console.warn(`[isitlate] no se pudo construir el panel "${key}":`, err)
    return null
  }
}
