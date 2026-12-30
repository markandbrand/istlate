/**
 * Comprobaciones que se ejecutan en cada cambio, antes de publicar.
 *
 * No son pruebas de laboratorio: cada una nació de un fallo real que llegó a
 * estar en el código y que solo se vio al mirar la pantalla. Están aquí para
 * que no vuelvan.
 *
 *   npm run check
 */
import { toInternal, buildEstimate, estadoSegunElReloj, instante } from '../src/lib/adapter.js'
import { deriveVerdict, necesitaHistorial, diferenciaConSigno, minutesBetween, duracionDelVuelo, flightProgress, cruzaHusos } from '../src/lib/verdict.js'
import { planDeRecogida, sePuedeRecoger } from '../src/lib/pickup.js'
import { planDeSalida, sePuedeVolar } from '../src/lib/salida.js'
import { antelacionEn } from '../src/data/airports.js'
import { FORMATTERS } from '../src/i18n/format.js'
import { elQueSaleHoy, fechaPedida, handleFlightRequest } from '../src/lib/flightService.js'
import { guardarPrediccion, completarReales, sumarGasto, resumenDe, consolidarYCaducar } from '../src/lib/registro.js'
import { codigoDeLaRuta, idiomaDeLaRuta, rutaDeVuelo } from '../src/lib/rutas.js'
import { darDeAlta, darDeBaja, emailValido, normalizarEmail } from '../src/lib/suscriptores.js'
import { derechoACompensacion, aerolineaDe } from '../src/lib/compensacion.js'
import { afiliado } from '../src/data/afiliados.js'
import { GUIAS as GUIAS_ES } from '../src/content/guias.es.js'
import { GUIAS as GUIAS_EN } from '../src/content/guias.en.js'
import { reescribirMeta } from '../src/lib/vistaPrevia.js'
import {
  CLASIFICACIONES, construirLista, clasificacionPorSlug, MIN_EN_LISTA,
  CLASIFICACIONES_AEROLINEA, construirListaAerolineas, clasificacionAerolineaPorSlug,
  MIN_VUELOS_POR_AEROLINEA, MIN_LLEGADAS_POR_AEROLINEA, MIN_AEROLINEAS,
} from '../src/lib/rankings.js'
import {
  clasificacionComoHtml, datosClasificacion, tituloDe,
  clasificacionAerolineasComoHtml, datosAerolineas, tituloAerolineaDe,
} from '../src/lib/rankingHtml.js'
import { guiaComoHtml, indiceComoHtml, datosEstructurados } from '../src/lib/guiaHtml.js'
import { resumenPublicable, codigoLimpio, MIN_MUESTRAS } from '../src/lib/puntualidad.js'
import { esDelCorredor } from '../src/lib/siembra.js'
import { puntualidadComoHtml, datosPuntualidad } from '../src/lib/puntualidadHtml.js'
import { necesitaDatos, necesitaTraslado } from '../src/lib/datos.js'
import { esDeLaUE } from '../src/data/paises.js'
import { esperaEnTerminal } from '../src/data/airports.js'
import es from '../src/i18n/es.js'
import en from '../src/i18n/en.js'
import { FIXTURES as FIXTURES_ES } from '../src/data/fixtures.es.js'
import { FIXTURES as FIXTURES_EN } from '../src/data/fixtures.en.js'

let fallos = 0
let pruebas = 0

function comprobar(nombre, condicion, detalle = '') {
  pruebas++
  if (condicion) {
    console.log(`  ✅ ${nombre}`)
  } else {
    fallos++
    console.log(`  ❌ ${nombre}${detalle ? ` — ${detalle}` : ''}`)
  }
}

function bloque(titulo) {
  console.log(`\n${titulo}`)
}

/** Una hora de AeroDataBox, que viene como objeto { local, utc }. */
const hora = (hhmm) => ({ local: `2026-11-17 ${hhmm}+01:00`, utc: `2026-11-17 ${hhmm}Z` })

// ---------------------------------------------------------------------------
bloque('Nuestra estimación (estuvo a null con un TODO y dejaba paneles vacíos)')

const sinRevisar = buildEstimate(
  { departure: { scheduledTime: hora('17:40') }, arrival: { scheduledTime: hora('18:50'), predictedTime: hora('18:59') } },
  'expected',
)
comprobar('un vuelo en tierra devuelve franja de salida', sinRevisar?.from === '17:35' && sinRevisar?.to === '17:55',
  JSON.stringify(sinRevisar))

const volando = buildEstimate(
  { departure: { scheduledTime: hora('21:00') }, arrival: { scheduledTime: hora('22:30'), predictedTime: hora('22:35') } },
  'enRoute',
)
comprobar('un vuelo en el aire devuelve franja de llegada', volando?.from === '22:35' && volando?.to === '22:45',
  JSON.stringify(volando))

const conPrediccionPeor = buildEstimate(
  { departure: { scheduledTime: hora('10:00') }, arrival: { scheduledTime: hora('12:00'), predictedTime: hora('12:40') } },
  'expected',
)
comprobar('la predicción del proveedor estira la franja cuando la aerolínea calla',
  conPrediccionPeor?.to === '10:40', JSON.stringify(conPrediccionPeor))

const medianoche = buildEstimate(
  { departure: { scheduledTime: hora('23:50') }, arrival: { scheduledTime: hora('01:30') } },
  'expected',
)
comprobar('cruzar la medianoche no rompe la franja', medianoche?.to === '00:05', JSON.stringify(medianoche))

comprobar('sin horas no se inventa nada', buildEstimate({ departure: {}, arrival: {} }, 'expected') === null)

// ---------------------------------------------------------------------------
bloque('Retraso publicado (salía "sin retraso" con una hora de retraso real)')

const retrasado = toInternal({
  number: 'IB1082', status: 'Delayed',
  departure: { scheduledTime: hora('17:40'), revisedTime: hora('18:35'), airport: { iata: 'MAD' } },
  arrival: { scheduledTime: hora('18:50'), airport: { iata: 'LHR' } },
})
comprobar('el retraso del propio vuelo cuenta aunque no haya rotación', retrasado.delayMin === 55,
  `delayMin=${retrasado.delayMin}`)

// ---------------------------------------------------------------------------
bloque('Todos los estados pintan su panel con datos reales (fallaban 3 de 6)')

const historial = ['10', '11', '12', '13', '14', '15', '16'].map((d, i) => ({
  departure: {
    scheduledTime: { local: `2026-11-${d} 17:40+01:00` },
    revisedTime: { local: `2026-11-${d} ${['17:43', '18:01', '17:40', '18:28', '17:47', '17:52', '17:42'][i]}+01:00` },
  },
}))

const crudo = (status, extra = {}) => ({
  number: 'IB1082', status,
  airline: { name: 'Iberia' },
  aircraft: extra.aircraft ?? null,
  greatCircleDistance: { km: 1250 },
  departure: { scheduledTime: hora('17:40'), terminal: '4', airport: { municipalityName: 'Madrid', iata: 'MAD' }, ...extra.departure },
  arrival: { scheduledTime: hora('18:50'), revisedTime: hora('18:35'), predictedTime: hora('18:59'), airport: { municipalityName: 'Londres', iata: 'LHR' }, ...extra.arrival },
})

for (const [nombre, raw] of [
  ['vuelo normal sin matrícula', crudo('Expected')],
  ['embarcando', crudo('Boarding')],
  ['ya ha despegado', crudo('EnRoute')],
  ['aterrizado', crudo('Arrived')],
  ['cancelado', crudo('Canceled')],
  ['retraso grande', crudo('Delayed', { aircraft: { reg: 'EC-MXV', model: 'A320' }, departure: { revisedTime: hora('18:35') } })],
]) {
  const vuelo = toInternal(raw, [], null, historial)
  const v = deriveVerdict(vuelo, es)
  comprobar(`${nombre} → ${v.key}`, Boolean(v.panel), 'se quedaría sin panel')
}

// ---------------------------------------------------------------------------
bloque('Elegir el vuelo correcto (enseñaba el de ayer)')

// El proveedor devuelve también la instancia del día anterior cuando su
// LLEGADA cae en la fecha pedida. Caso real del 23/11 con el TK1314.
const ayerYHoy = [
  { number: 'TK1314', departure: { scheduledTime: { local: '2026-11-22 18:25+01:00' } }, status: 'EnRoute' },
  { number: 'TK1314', departure: { scheduledTime: { local: '2026-11-23 18:25+01:00' } }, status: 'Expected' },
]
comprobar('elige el que sale HOY, no el de ayer',
  elQueSaleHoy(ayerYHoy, '2026-11-23')?.status === 'Expected',
  JSON.stringify(elQueSaleHoy(ayerYHoy, '2026-11-23')?.departure))

comprobar('con el de ayer primero en la lista, sigue eligiendo bien',
  elQueSaleHoy([...ayerYHoy].reverse(), '2026-11-23')?.status === 'Expected')

comprobar('con un solo vuelo, lo devuelve',
  elQueSaleHoy([ayerYHoy[1]], '2026-11-23')?.status === 'Expected')

comprobar('sin vuelos, devuelve null', elQueSaleHoy([], '2026-11-23') === null)

comprobar('si ninguno trae fecha reconocible, no se queda sin respuesta',
  elQueSaleHoy([{ number: 'X', departure: {} }], '2026-11-23') !== null)

// ---------------------------------------------------------------------------
bloque('Qué día le pedimos al proveedor (Greenwich iba un día por detrás)')

const HOY = '2026-11-23'
comprobar('usa la fecha local del navegador', fechaPedida('2026-11-23', HOY) === '2026-11-23')
comprobar('acepta el día siguiente (madrugada en España)', fechaPedida('2026-11-24', HOY) === '2026-11-24')
comprobar('sin fecha, cae a la de Greenwich', fechaPedida(null, HOY) === HOY)
comprobar('rechaza basura', fechaPedida('ayer por la tarde', HOY) === HOY)
comprobar('rechaza un formato casi válido', fechaPedida('2026-13-99x', HOY) === HOY)
// Sin este tope, alguien podría ir pidiendo fechas una tras otra y vaciar la cuota.
comprobar('rechaza fechas lejanas (protege la cuota)', fechaPedida('2024-01-15', HOY) === HOY)
comprobar('rechaza el futuro lejano', fechaPedida('2027-06-01', HOY) === HOY)

// ---------------------------------------------------------------------------
bloque('Direcciones por vuelo (antes compartir el enlace no servía de nada)')

comprobar('lee /vuelo/TK1314', codigoDeLaRuta('/vuelo/TK1314') === 'TK1314')
comprobar('lee /flight/TK1314', codigoDeLaRuta('/flight/TK1314') === 'TK1314')
comprobar('acepta minúsculas', codigoDeLaRuta('/vuelo/tk1314') === 'TK1314')
comprobar('tolera la barra final', codigoDeLaRuta('/vuelo/TK1314/') === 'TK1314')
comprobar('rechaza una ruta sin código', codigoDeLaRuta('/vuelo/') === null)
comprobar('rechaza basura en la URL', codigoDeLaRuta('/vuelo/<script>') === null)
comprobar('no confunde la política de privacidad', codigoDeLaRuta('/privacidad') === null)
comprobar('la portada no es un vuelo', codigoDeLaRuta('/') === null)

// El proveedor devuelve "TK 1314" con espacio: sin limpiarlo, compartir
// funcionaría con los datos de ejemplo y fallaría con los reales.
comprobar('limpia el espacio del código real', rutaDeVuelo('TK 1314', 'es') === '/vuelo/TK1314')
comprobar('ruta en inglés', rutaDeVuelo('TK 1314', 'en') === '/flight/TK1314')
comprobar('conserva la query (?demo=1)',
  rutaDeVuelo('FR1234', 'es', '?demo=1') === '/vuelo/FR1234?demo=1')
comprobar('no construye rutas con basura', rutaDeVuelo('no soy un vuelo') === null)
comprobar('el idioma lo manda el enlace', idiomaDeLaRuta('/flight/TK1314') === 'en')

// ---------------------------------------------------------------------------
bloque('El historial solo se pide cuando se va a enseñar')

// Es la consulta más cara del proveedor (6 unidades de las 8 que cuesta una
// búsqueda). Esta comprobación vigila que la decisión de pedirlo y el estado
// que lo usa no se desincronicen: si mañana otro estado necesitara el
// historial y no se actualizara la condición, aquí saltaría.
const ESTADOS = [
  'Expected', 'Unknown', 'CheckIn', 'Boarding', 'GateClosed',
  'Departed', 'EnRoute', 'Approaching', 'Arrived', 'Canceled', 'Delayed',
]

let desincronizados = []
for (const estadoCrudo of ESTADOS) {
  for (const traceable of [true, false]) {
    const raw = crudo(estadoCrudo, traceable ? { aircraft: { reg: 'EC-TEST', model: 'A320' } } : {})
    const vuelo = toInternal(raw, [], null, historial)
    const clave = deriveVerdict(vuelo, es).key
    const pedido = necesitaHistorial(vuelo.status, traceable)
    // Si el veredicto es "sin avión aún", el historial TIENE que pedirse.
    if (clave === 'unassigned' && !pedido) desincronizados.push(`${estadoCrudo}/${traceable}: lo usa y no se pide`)
    // Y si se pide, es porque ese estado lo usa.
    if (pedido && clave !== 'unassigned') desincronizados.push(`${estadoCrudo}/${traceable}: se pide y no lo usa`)
  }
}
comprobar(`los ${ESTADOS.length * 2} casos cuadran`, desincronizados.length === 0,
  desincronizados.join(' · '))

comprobar('un vuelo embarcando no gasta el historial', !necesitaHistorial('boarding', false))
comprobar('un vuelo en el aire tampoco', !necesitaHistorial('enRoute', true))
comprobar('uno cancelado tampoco', !necesitaHistorial('canceled', false))
comprobar('pero uno sin avión asignado sí', necesitaHistorial('expected', false))

// ---------------------------------------------------------------------------
bloque('Tope de gasto diario (que nadie funda el mes en una tarde)')

// Se simula el proveedor para no gastar cuota de verdad. El vuelo va
// cancelado y sin avión, de modo que cada búsqueda hace UNA sola llamada
// (2 unidades) y no arrastra pausas de ritmo.
// Esta prueba provoca a propósito un error, y el código lo registra en
// consola. Se silencia mientras dura, para que la salida siga siendo legible.
const fetchDeVerdad = globalThis.fetch
const avisoDeVerdad = console.warn
const errorDeVerdad = console.error
console.warn = () => {}
console.error = () => {}
let llamadasAlProveedor = 0
globalThis.fetch = async () => {
  llamadasAlProveedor++
  return new Response(
    JSON.stringify([
      {
        number: 'XX1', status: 'Canceled', aircraft: null,
        departure: { scheduledTime: hora('10:00'), airport: { iata: 'VLC', municipalityName: 'Valencia' } },
        arrival: { scheduledTime: hora('12:00'), airport: { iata: 'BCN', municipalityName: 'Barcelona' } },
      },
    ]),
    { status: 200, headers: { 'content-type': 'application/json' } },
  )
}

const entorno = { AERODATABOX_KEY: 'de-mentira', PRESUPUESTO_DIARIO: '4' }
const buscar = (code, ip) =>
  handleFlightRequest(new Request(`https://x/api/flight?code=${code}`), entorno, ip)

const r1 = await buscar('AA101', 'ip-a')
const r2 = await buscar('AA102', 'ip-b')
const r3 = await buscar('AA103', 'ip-c')

comprobar('la primera búsqueda pasa', r1.status === 200, `HTTP ${r1.status}`)
comprobar('la segunda agota el tope de 4 unidades', r2.status === 200, `HTTP ${r2.status}`)
comprobar('la tercera se corta sola', r3.status === 503, `HTTP ${r3.status}`)
comprobar('y no llegó a llamar al proveedor', llamadasAlProveedor === 2,
  `${llamadasAlProveedor} llamadas`)

const cuerpo = await r3.json()
comprobar('el usuario no ve nada de cuotas ni presupuestos',
  cuerpo.error === 'provider_error' && !('message' in cuerpo),
  JSON.stringify(cuerpo))

// La caché evita volver a gastar por el mismo vuelo.
const repetida = await buscar('AA101', 'ip-d')
comprobar('repetir un vuelo ya consultado no gasta',
  repetida.status === 200 && llamadasAlProveedor === 2, `${llamadasAlProveedor} llamadas`)

globalThis.fetch = fetchDeVerdad
console.warn = avisoDeVerdad
console.error = errorDeVerdad

// ---------------------------------------------------------------------------
bloque('Registro de predicciones (el dato que sostiene el argumento)')

/** Base de datos de mentira: apunta qué se ejecutó y con qué parámetros. */
function baseFalsa() {
  const ejecutado = []
  const filas = new Map()
  return {
    ejecutado,
    DB: {
      prepare(sql) {
        let params = []
        return {
          bind(...p) { params = p; return this },
          async run() { ejecutado.push({ sql, params }); return { success: true } },
          async first() {
            ejecutado.push({ sql, params })
            if (!/INSERT INTO gasto/.test(sql)) return null
            const [dia, unidades] = params
            const antes = filas.get(dia) ?? 0
            filas.set(dia, antes + unidades)
            return { unidades: antes + unidades, avisado: 0 }
          },
        }
      },
    },
  }
}

const enTierra = {
  code: 'IB 1082', status: 'expected',
  route: { from: { iata: 'VLC' }, to: { iata: 'MAD' } },
  departure: { scheduled: '17:40', revised: '17:45' },
  arrival: { scheduled: '18:50', revised: '18:35', predicted: '18:59' },
}

const base1 = baseFalsa()
await guardarPrediccion(base1, enTierra, '2026-11-24')
const inserts = base1.ejecutado.filter((e) => /INSERT INTO predicciones/.test(e.sql))
comprobar('guarda la predicción de un vuelo que aún no ha salido', inserts.length === 1)
comprobar('sin espacios en el número', inserts[0]?.params[0] === 'IB1082', inserts[0]?.params[0])
comprobar('guarda lo que dice la aerolínea y lo que predice el proveedor',
  inserts[0]?.params.includes('18:35') && inserts[0]?.params.includes('18:59'))
comprobar('NO guarda nada que identifique a nadie',
  !JSON.stringify(inserts[0]?.params).match(/\d+\.\d+\.\d+\.\d+/))

// Lo importante: no apuntar como "predicción" algo que ya ha ocurrido.
for (const estado of ['departed', 'enRoute', 'approaching', 'arrived']) {
  const b = baseFalsa()
  await guardarPrediccion(b, { ...enTierra, status: estado }, '2026-11-24')
  comprobar(`no apunta hindsight con el vuelo en estado "${estado}"`,
    b.ejecutado.filter((e) => /INSERT INTO predicciones/.test(e.sql)).length === 0)
}

const base2 = baseFalsa()
await completarReales(base2, { ...enTierra, status: 'arrived' }, '2026-11-24')
comprobar('cierra la fila cuando el vuelo ya aterrizó',
  base2.ejecutado.some((e) => /UPDATE predicciones/.test(e.sql)))

const base3 = baseFalsa()
await completarReales(base3, enTierra, '2026-11-24')
comprobar('no la cierra si todavía no ha aterrizado',
  !base3.ejecutado.some((e) => /UPDATE predicciones/.test(e.sql)))

// El contador de gasto, ahora compartido de verdad.
const base4 = baseFalsa()
const g1 = await sumarGasto(base4, 2)
const g2 = await sumarGasto(base4, 6)
comprobar('el gasto se acumula entre llamadas', g1.unidades === 2 && g2.unidades === 8,
  `${g1?.unidades} luego ${g2?.unidades}`)
comprobar('sin base de datos devuelve null (y se usa el contador en memoria)',
  (await sumarGasto({}, 2)) === null)

// ---------------------------------------------------------------------------
bloque('Modo recoger')

const vueloRecogida = {
  status: 'enRoute',
  route: { to: { iata: 'MAD' } },
  arrival: { scheduled: '18:50', revised: '18:35', predicted: '18:59' },
}

comprobar('se ofrece cuando hay hora de llegada', sePuedeRecoger(vueloRecogida))
comprobar('no se ofrece en un vuelo cancelado', !sePuedeRecoger({ ...vueloRecogida, status: 'canceled' }))
comprobar('no se ofrece sin hora de llegada', !sePuedeRecoger({ status: 'enRoute', route: { to: {} }, arrival: {} }))

const plan = planDeRecogida(vueloRecogida, 25, true, '17:00')
comprobar('usa la predicción, no la hora de la aerolínea', plan.aterriza === '18:59', plan.aterriza)
comprobar('la hora de salir de casa sale bien', plan.salDeCasa === '19:34', plan.salDeCasa)
comprobar('avisa del desfase con la aerolínea', plan.desfaseMin === 24, String(plan.desfaseMin))

const yaTarde = planDeRecogida(vueloRecogida, 25, true, '19:40')
comprobar('detecta que ya tendría que haber salido', yaTarde.margenMin < 0 && yaTarde.salYa,
  `margen=${yaTarde.margenMin}`)

// La tarjeta del vuelo y el modo recoger llegaron a enseñar horas distintas
// para lo mismo. Las dos tienen que salir de la misma función.
comprobar('la espera en terminal es una sola cuenta',
  esperaEnTerminal('MAD', true) === plan.esperaEnTerminal,
  `${esperaEnTerminal('MAD', true)} vs ${plan.esperaEnTerminal}`)

// ---------------------------------------------------------------------------
bloque('Modo "Es mi vuelo"')

const miVuelo = (revisada = '18:25') => ({
  status: 'expected',
  route: { from: { iata: 'VLC' } },
  departure: { scheduled: '18:25', revised: revisada },
})

comprobar('se ofrece en un vuelo que aún no ha salido', sePuedeVolar(miVuelo()))
comprobar('NO se ofrece si ya despegó', !sePuedeVolar({ ...miVuelo(), status: 'enRoute' }))
comprobar('NO se ofrece si está cancelado', !sePuedeVolar({ ...miVuelo(), status: 'canceled' }))

const sinMaleta = planDeSalida(miVuelo(), 45, false, '12:00')
comprobar('sin maleta sale más tarde de casa', sinMaleta.salDeCasa === '16:50', sinMaleta.salDeCasa)

const conMaleta = planDeSalida(miVuelo(), 45, true, '12:00')
comprobar('facturar maleta adelanta la salida', conMaleta.salDeCasa === '16:25', conMaleta.salDeCasa)
comprobar('la antelación sale de la tabla del aeropuerto',
  conMaleta.antelacion === antelacionEn('VLC', true))

// Si la aerolínea retrasa el vuelo, madrugar de más no tiene sentido.
const conRetrasoDeAerolinea = planDeSalida(miVuelo('20:00'), 45, true, '12:00')
comprobar('un retraso de la aerolínea retrasa la hora de salir', conRetrasoDeAerolinea.salDeCasa === '18:00',
  conRetrasoDeAerolinea.salDeCasa)
comprobar('y se avisa de que la hora ha cambiado', conRetrasoDeAerolinea.retrasada === true)
comprobar('sin retraso no se avisa de nada', sinMaleta.retrasada === false)

const salidaTarde = planDeSalida(miVuelo(), 45, true, '17:50')
comprobar('detecta que ya tendría que haber salido', salidaTarde.margenMin < 0 && salidaTarde.salYa,
  `margen=${salidaTarde.margenMin}`)

// ---------------------------------------------------------------------------
bloque('Datos de ejemplo completos (faltaba la llegada en 9 de 11)')

for (const [idioma, fixtures] of [['es', FIXTURES_ES], ['en', FIXTURES_EN]]) {
  const sinLlegada = Object.entries(fixtures).filter(([, f]) => !f.arrival?.scheduled)
  comprobar(`${idioma}: los ${Object.keys(fixtures).length} escenarios traen hora de llegada`,
    sinLlegada.length === 0, sinLlegada.map(([k]) => k).join(', '))
}

// ---------------------------------------------------------------------------
bloque('Textos: ninguna clave puede faltar en un idioma')

const clavesDe = (obj, prefijo = '') =>
  Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === 'object' && !Array.isArray(v) && typeof v !== 'function'
      ? clavesDe(v, `${prefijo}${k}.`)
      : [`${prefijo}${k}`],
  )

const soloEs = clavesDe(es).filter((k) => !clavesDe(en).includes(k))
const soloEn = clavesDe(en).filter((k) => !clavesDe(es).includes(k))
comprobar('el inglés no se deja ninguna clave', soloEs.length === 0, soloEs.join(', '))
comprobar('el español no se deja ninguna clave', soloEn.length === 0, soloEn.join(', '))

// ---------------------------------------------------------------------------
bloque('El servidor no puede caerse sin dejar rastro (incidencia del 28/11/2026)')

const { readFileSync } = await import('node:fs')
const leer = (ruta) => readFileSync(new URL(`../${ruta}`, import.meta.url), 'utf8')

const servicio = leer('src/lib/flightService.js')
const funcion = leer('functions/api/flight.js')
const clienteApi = leer('src/data/flightApi.js')

// Un import() dinámico queda en un archivo aparte que el empaquetador de
// Cloudflare Functions no sube: la función reventaba al ejecutarlo, y encima
// estaba fuera del try, así que salía la página de Cloudflare sin cabeceras.
const sinComentarios = (texto) => texto.replace(/^\s*(\/\/|\*|\/\*).*$/gm, '')
comprobar('el servidor no usa import() dinámico',
  !/await\s+import\s*\(/.test(sinComentarios(servicio)),
  'vuelve a haber un import dinámico en flightService.js')

// Sin esto, cualquier caída se ve como «error code: 502» en texto plano: el
// navegador no lo puede leer y nos quedamos sin saber qué ha fallado.
comprobar('la función envuelve todo en try/catch y responde JSON',
  /try\s*{/.test(funcion) && /catch/.test(funcion) && /application\/json/.test(funcion),
  'functions/api/flight.js se ha quedado sin red de seguridad')

comprobar('una caída deja el motivo en una cabecera',
  /x-isitlate-crash/.test(funcion), 'falta la cabecera de diagnóstico')

// El fallo más grave de todos: un error del servidor enseñaba un vuelo de
// ejemplo con horas inventadas como si fuera el que el usuario había buscado.
// Cloudflare sustituye el cuerpo de CUALQUIER 502 por su propia página de
// texto plano, sin cabeceras. El navegador no la puede leer. Comprobado en
// producción: con 503 la respuesta llega intacta, con 502 desaparece.
comprobar('el servidor no usa nunca el estado 502',
  !/,\s*502\b/.test(sinComentarios(servicio)) && !/status:\s*502\b/.test(sinComentarios(funcion)),
  'ha vuelto un 502: Cloudflare se comerá la respuesta')

// La dirección provisional de Cloudflare no puede competir en Google con el
// dominio bueno. La etiqueta de index.html no sirve: desaparece al poner
// SITE_URL, y esa misma construcción es la que se sirve en pages.dev.
const cabeceras = leer('public/_headers')
// Google tiene que poder encontrar las páginas que sí queremos posicionar, y
// saber cuál es la dirección oficial de cada una.
const indexHtml = leer('index.html')
const config = leer('vite.config.js')
comprobar('la portada declara dirección oficial y og:url',
  /%CANONICAL%/.test(indexHtml) && /og:url.*%SITE_URL%/.test(indexHtml),
  'falta el canonical o el og:url en index.html')

comprobar('no se declara dirección oficial en una dirección provisional',
  /provisional \? '' :/.test(config),
  'el canonical saldría también en pages.dev')

comprobar('el sitemap no incluye las páginas de vuelo',
  !/\/vuelo\//.test(config.slice(config.indexOf('function sitemap'))),
  'una página de vuelo en el sitemap invita al robot a gastar consultas')

const canonicalJs = leer('src/lib/canonical.js')
comprobar('la dirección oficial se actualiza al navegar',
  /querySelector\('link\[rel="canonical"\]'\)/.test(canonicalJs) && /if \(!etiqueta\?\.href\) return/.test(canonicalJs),
  'falta el ajuste de canonical por ruta, o inventa uno donde no lo hay')

comprobar('pages.dev se sirve con noindex',
  /:project\.pages\.dev/.test(cabeceras) && /X-Robots-Tag:\s*noindex/i.test(cabeceras),
  'falta el noindex por dirección en public/_headers')

comprobar('los datos de ejemplo NO tapan fallos en producción',
  /OFFLINE_FALLBACK = Boolean\(import\.meta\.env\?\.DEV\)/.test(clienteApi),
  'OFFLINE_FALLBACK vuelve a estar activo en producción')

// ---------------------------------------------------------------------------
bloque('Llegar pronto no es llegar 1387 minutos tarde (IB325, 30/11/2026)')

const temprano = {
  code: 'IB325', status: 'boarding',
  route: { from: { iata: 'MAD' }, to: { iata: 'JFK' } },
  departure: { scheduled: '16:15', revised: '16:15' },
  arrival: { scheduled: '19:15', revised: null, predicted: '18:22' },
  rotation: [],
}
const vTemprano = deriveVerdict(temprano, es)
const minutos = JSON.stringify(vTemprano)
comprobar('una llegada anticipada no se cuenta como retraso',
  !/138[0-9]|139[0-9]|14[0-3][0-9]/.test(minutos),
  `sale un retraso absurdo: ${minutos.slice(0, 160)}`)

comprobar('la diferencia con signo da negativo cuando toca',
  diferenciaConSigno('19:15', '18:22') === -53,
  String(diferenciaConSigno('19:15', '18:22')))

comprobar('y sigue cruzando la medianoche bien',
  diferenciaConSigno('23:50', '00:10') === 20,
  String(diferenciaConSigno('23:50', '00:10')))

// minutesBetween sigue siendo la correcta para una duración.
comprobar('una duración que cruza medianoche sigue siendo positiva',
  minutesBetween('23:30', '01:00') === 90, String(minutesBetween('23:30', '01:00')))

const fuentes = ['src/lib/verdict.js', 'src/lib/pickup.js', 'src/lib/salida.js']
  .map((f) => leer(f))
  .join('\n')
comprobar('la diferencia con signo está definida UNA sola vez',
  (fuentes.match(/function diferenciaConSigno/g) ?? []).length === 1,
  'vuelve a estar duplicada: es lo que causó el fallo')

// ---------------------------------------------------------------------------
bloque('Las duraciones se leen en horas, no en "450 minutos"')

comprobar('125 minutos son 2 h 5 min', FORMATTERS.es.duration(125) === '2 h 5 min',
  FORMATTERS.es.duration(125))
comprobar('450 minutos son 7 h 30 min', FORMATTERS.es.duration(450) === '7 h 30 min',
  FORMATTERS.es.duration(450))
comprobar('120 minutos son 2 h, sin minutos sueltos', FORMATTERS.es.duration(120) === '2 h',
  FORMATTERS.es.duration(120))
comprobar('por debajo de una hora se dejan en minutos', FORMATTERS.es.duration(45) === '45 min',
  FORMATTERS.es.duration(45))
comprobar('en inglés igual', FORMATTERS.en.duration(125) === '2 hr 5 min',
  FORMATTERS.en.duration(125))

// Lo que destapó el fallo: textos que decían "125 minutos" en vez de "2 h 5 min".
for (const idioma of ['es', 'en']) {
  const textos = leer(`src/i18n/${idioma}.js`)
  comprobar(`${idioma}: ningún texto cuenta una duración en minutos sueltos`,
    !/plural\([^)]*'minutos?'|plural\([^)]*'minutes?'/.test(textos),
    'vuelve a haber un plural de minutos: usa f.duration')
}

// ---------------------------------------------------------------------------
bloque('Un avión aterrizando no puede salir como "todavía no se sabe" (IB114)')

// El caso real: Santiago de Chile a Madrid, 15 horas de vuelo. Sale a las
// 00:50 hora chilena y aterriza a las 17:30 hora española. El proveedor
// seguía diciendo "expected" con el avión sobre Barajas.
const ib114 = (ahoraIso) => ({
  departure: { scheduledTime: { local: '2026-11-30 00:50-03:00', utc: '2026-11-30 03:50Z' } },
  arrival: {
    scheduledTime: { local: '2026-11-30 17:30+01:00', utc: '2026-11-30 16:30Z' },
    revisedTime: { local: '2026-11-30 17:04+01:00', utc: '2026-11-30 16:04Z' },
  },
})

comprobar('con el avión ya en tierra, aterrizado',
  estadoSegunElReloj(ib114(), 'expected', new Date('2026-11-30T16:05:00Z')) === 'arrived',
  estadoSegunElReloj(ib114(), 'expected', new Date('2026-11-30T16:05:00Z')))

comprobar('a media travesía, volando',
  estadoSegunElReloj(ib114(), 'expected', new Date('2026-11-30T10:00:00Z')) === 'enRoute',
  estadoSegunElReloj(ib114(), 'expected', new Date('2026-11-30T10:00:00Z')))

comprobar('antes de salir, se respeta lo que diga la aerolínea',
  estadoSegunElReloj(ib114(), 'expected', new Date('2026-11-30T02:00:00Z')) === 'expected',
  estadoSegunElReloj(ib114(), 'expected', new Date('2026-11-30T02:00:00Z')))

// Cinco minutos pasado de hora NO es estar volando: sigue en puerta.
const recienPasado = {
  departure: { scheduledTime: { local: '2026-11-30 12:00+01:00', utc: '2026-11-30 11:00Z' } },
  arrival: { scheduledTime: { local: '2026-11-30 13:10+01:00', utc: '2026-11-30 12:10Z' } },
}
comprobar('cinco minutos tarde sigue embarcando, no volando',
  estadoSegunElReloj(recienPasado, 'boarding', new Date('2026-11-30T11:05:00Z')) === 'boarding',
  estadoSegunElReloj(recienPasado, 'boarding', new Date('2026-11-30T11:05:00Z')))

comprobar('un vuelo cancelado no lo descancela el reloj',
  estadoSegunElReloj(ib114(), 'canceled', new Date('2026-11-30T16:05:00Z')) === 'canceled',
  estadoSegunElReloj(ib114(), 'canceled', new Date('2026-11-30T16:05:00Z')))

comprobar('sin horas en UTC no se inventa nada',
  estadoSegunElReloj({}, 'expected', new Date()) === 'expected',
  estadoSegunElReloj({}, 'expected', new Date()))

comprobar('el instante se lee del campo utc del proveedor',
  instante({ local: '2026-11-30 00:50-03:00', utc: '2026-11-30 03:50Z' }) === '2026-11-30T03:50:00.000Z',
  String(instante({ local: '2026-11-30 00:50-03:00', utc: '2026-11-30 03:50Z' })))

// ---------------------------------------------------------------------------
bloque('La lista de correo guarda de verdad o lo dice')

for (const bueno of ['a@b.co', 'fernando.garces+vuelos@gmail.com']) {
  comprobar(`se acepta ${bueno}`, emailValido(bueno), 'rechazado')
}
for (const malo of ['', 'sin-arroba', 'a@b', 'a b@c.com', null, 'a@b.c']) {
  comprobar(`se rechaza ${JSON.stringify(malo)}`, !emailValido(malo), 'aceptado')
}

comprobar('el email se normaliza, para no entrar dos veces',
  normalizarEmail('  Fer@Gmail.COM ') === 'fer@gmail.com', normalizarEmail('  Fer@Gmail.COM '))

// Se reutiliza la base de mentira de más arriba: apunta qué SQL se ejecutó.
const fake = baseFalsa()
const alta = await darDeAlta(fake, { email: '  Fer@Gmail.COM ', marketing: true, idioma: 'es' })
comprobar('el alta responde que sí cuando guarda', alta.ok === true, JSON.stringify(alta))
const argumentos = fake.ejecutado.find((e) => /INSERT INTO suscriptores/.test(e.sql))?.params
comprobar('guarda el email normalizado', argumentos?.[0] === 'fer@gmail.com', String(argumentos?.[0]))
comprobar('guarda el consentimiento de marketing como 1', argumentos?.[1] === 1, String(argumentos?.[1]))
comprobar('guarda la fecha del consentimiento, que es la prueba',
  typeof argumentos?.[3] === 'string' && argumentos[3].includes('T'), String(argumentos?.[3]))
comprobar('guarda un token para el enlace de baja',
  typeof argumentos?.[4] === 'string' && argumentos[4].length > 20, String(argumentos?.[4]))
comprobar('crea la tabla sola, sin tocar ningún panel',
  fake.ejecutado.some((e) => /CREATE TABLE IF NOT EXISTS suscriptores/.test(e.sql)),
  'no crea la tabla')

const sinBase = await darDeAlta({}, { email: 'a@b.co', marketing: false, idioma: 'es' })
comprobar('sin base de datos NO dice que ha guardado', sinBase.ok === false, JSON.stringify(sinBase))

// La base de mentira no conoce ningún token, así que esto es el caso del
// enlace roto: NO se puede decir que hemos dado de baja a nadie.
const bajaRota = await darDeBaja(baseFalsa(), 'token-que-no-existe')
comprobar('un enlace de baja roto NO dice que te ha dado de baja',
  bajaRota.encontrado === false, JSON.stringify(bajaRota))
comprobar('sin token tampoco', (await darDeBaja(baseFalsa(), null)).encontrado === false, 'dice que sí')

const paginaBaja = leer('functions/baja.js')
comprobar('la página de baja se fía de si el token existía',
  /darDeBaja\(env, token\)\)\.encontrado/.test(paginaBaja),
  'vuelve a dar la baja por buena sin comprobar el token')

// El fallo que llevaba meses ahí: dar las gracias sin haber guardado nada.
const formulario = leer('src/components/Waitlist.jsx')
comprobar('solo se da las gracias si el servidor lo confirma',
  /res\.ok && cuerpo\.ok \? 'hecho' : 'error'/.test(formulario),
  'vuelve a dar las gracias sin comprobar')
comprobar('y hay un mensaje de error cuando falla',
  /waitlistError/.test(formulario), 'no avisa del fallo')

// Con la lista encendida, la política no puede quedar a medias.
for (const idioma of ['es', 'en']) {
  const textos = leer(`src/i18n/${idioma}.js`)
  comprobar(`${idioma}: la política no publica huecos sin rellenar`,
    !/\[COMPLETAR cuando se contrate\]|\[TO BE COMPLETED once contracted\]/.test(textos),
    'queda un hueco visible en la política de privacidad')
}

// ---------------------------------------------------------------------------
bloque('Compensación europea: antes callarse que prometer dinero que no es')

const comp = (extra) => derechoACompensacion({
  paisSalida: 'ES', paisLlegada: 'ES', aerolinea: 'IB',
  distanciaKm: 300, retrasoLlegadaMin: 200, ...extra,
})

comprobar('un retraso de 3h o más dentro de la UE da derecho',
  comp()?.euros === 250, JSON.stringify(comp()))
comprobar('un retraso de 2h no da derecho a nada',
  comp({ retrasoLlegadaMin: 120 }) === null, JSON.stringify(comp({ retrasoLlegadaMin: 120 })))
comprobar('una cancelación da derecho sin mirar el retraso',
  comp({ cancelado: true, retrasoLlegadaMin: null })?.motivo === 'cancelado',
  JSON.stringify(comp({ cancelado: true, retrasoLlegadaMin: null })))

// Lo que la versión anterior hacía mal: mirar solo la distancia.
comprobar('un vuelo entre dos ciudades de EE.UU. NO cobra en Europa',
  derechoACompensacion({ paisSalida: 'US', paisLlegada: 'US', aerolinea: 'DL', distanciaKm: 1200, cancelado: true }) === null,
  'prometía dinero europeo por un vuelo doméstico estadounidense')

// Saliendo de España con Delta: aplica igual. Con 4 h o más, los 600 enteros.
comprobar('saliendo de la UE aplica con cualquier aerolínea del mundo',
  comp({ paisLlegada: 'US', aerolinea: 'DL', distanciaKm: 6000, retrasoLlegadaMin: 260 })?.euros === 600,
  JSON.stringify(comp({ paisLlegada: 'US', aerolinea: 'DL', distanciaKm: 6000, retrasoLlegadaMin: 260 })))

comprobar('llegando a la UE SOLO si la aerolínea es europea',
  derechoACompensacion({ paisSalida: 'US', paisLlegada: 'ES', aerolinea: 'AA', distanciaKm: 6000, retrasoLlegadaMin: 200 }) === null,
  'promete dinero por una aerolínea no europea llegando a Europa')
comprobar('y con una europea, sí',
  derechoACompensacion({ paisSalida: 'US', paisLlegada: 'ES', aerolinea: 'IB', distanciaKm: 6000, retrasoLlegadaMin: 260 })?.euros === 600,
  'no lo reconoce con Iberia')

comprobar('más de 3.500 km fuera de la UE y menos de 4 h: la mitad',
  derechoACompensacion({ paisSalida: 'US', paisLlegada: 'ES', aerolinea: 'IB', distanciaKm: 6000, retrasoLlegadaMin: 200 })?.euros === 300,
  'no aplica la reducción a la mitad')

comprobar('los tramos de distancia dentro de la UE',
  comp({ distanciaKm: 2000, paisLlegada: 'DE' })?.euros === 400,
  JSON.stringify(comp({ distanciaKm: 2000, paisLlegada: 'DE' })))

comprobar('sin saber el país no se promete nada',
  comp({ paisSalida: null }) === null, 'promete sin saber de dónde sale')

// "FR1234" daba "FR1" y Ryanair se quedaba fuera de la lista de europeas.
for (const [entrada, esperado] of [['IB 114', 'IB'], ['FR1234', 'FR'], ['I2 3456', 'I2'],
                                   ['W6 777', 'W6'], ['EZY123', 'EZY'], ['', null]]) {
  comprobar(`el código de "${entrada}" es ${esperado}`, aerolineaDe(entrada) === esperado,
    String(aerolineaDe(entrada)))
}

// Un enlace de afiliado a medias es peor que ninguno: funciona igual y no
// cobramos, sin que salte nada. Así que o está entero, o no está.
const socio = afiliado('reclamaciones')
comprobar('el afiliado de reclamaciones está entero o no está',
  socio === null || (Boolean(socio.nombre) && socio.url.startsWith('https://')),
  JSON.stringify(socio))
comprobar('y su enlace lleva el identificador que nos paga',
  socio === null || /[?&]a_aid=/.test(socio.url),
  'falta a_aid: el enlace funcionaría pero no cobraríamos')
comprobar('sin hueco configurado no se inventa ningún enlace',
  afiliado('inventado') === null, 'devuelve algo para una clave que no existe')

const bloqueComp = leer('src/components/Compensacion.jsx')
comprobar('el enlace de afiliado, cuando lo haya, irá marcado como patrocinado',
  /rel="noopener nofollow sponsored"/.test(bloqueComp), 'falta el rel de afiliación')
comprobar('y el bloque se enseña aunque no haya afiliado',
  /socio \? c\.tambienSolo : c\.puedesSolo/.test(bloqueComp), 'el bloque depende del afiliado')

// ---------------------------------------------------------------------------
bloque('Un vuelo que cruza husos no dura dos horas (IB325 Madrid - Nueva York)')

// El caso visto en pantalla: sale 16:56 de Madrid, aterriza 19:03 hora de
// Nueva York. Restando las horas sueltas salían 127 minutos. Son 487.
const madJfk = {
  departure: { revised: '16:56', scheduled: '16:15', revisedUtc: '2026-11-30T15:56:00Z' },
  arrival: { predicted: '19:03', scheduled: '19:15', predictedUtc: '2026-12-01T00:03:00Z' },
  rotation: [],
}
comprobar('la duración real es de 8 h, no de 2',
  duracionDelVuelo(madJfk) === 487, `${duracionDelVuelo(madJfk)} min`)

// Con RELOJ FIJO, no con la hora real. La primera versión de esta prueba
// usaba new Date() y pasó el día que se escribió; dos días después el vuelo
// ya había aterrizado y marcaba 100%. Una prueba que caduca no comprueba
// nada: solo avisa de que ha pasado el tiempo.
const aLos34 = flightProgress(madJfk, new Date('2026-11-30T16:30:00Z'))
comprobar('a los 34 minutos de un vuelo de 8 h va por el 7%, no por el 28%',
  aLos34 === 7, `marca ${aLos34}%`)
comprobar('a mitad de travesía, por la mitad',
  flightProgress(madJfk, new Date('2026-11-30T20:00:00Z')) === 50,
  `marca ${flightProgress(madJfk, new Date('2026-11-30T20:00:00Z'))}%`)

comprobar('sin instantes no se inventa una duración',
  duracionDelVuelo({ departure: { scheduled: '10:00' }, arrival: { scheduled: '12:00' } }) === null,
  'calcula una duración sin saber los husos')

// ---------------------------------------------------------------------------
bloque('La eSIM solo donde hace falta de verdad')

const aDonde = (pais, status = 'expected') => ({ status, route: { to: { pais } } })

// Lo importante: dentro de Europa NO se ofrece. Con una tarifa española el
// roaming es gratis desde 2017, y cobrarle a alguien por un problema que no
// tiene es justo lo que el aviso legal promete que no hacemos.
for (const pais of ['IT', 'FR', 'DE', 'PT', 'ES', 'IS', 'NO', 'CH']) {
  comprobar(`volando a ${pais} no se ofrece eSIM`, !necesitaDatos(aDonde(pais)), 'la ofrece')
}
for (const pais of ['US', 'MA', 'GB', 'TR', 'CL', 'JP']) {
  comprobar(`volando a ${pais} sí se ofrece`, necesitaDatos(aDonde(pais)), 'no la ofrece')
}

comprobar('al Reino Unido sí, que ya no está en la UE', esDeLaUE('GB') === false, 'lo cuenta como UE')
comprobar('da igual mayúsculas o minúsculas', esDeLaUE('es') === true, 'no tolera minúsculas')

// Si ya aterrizó o no va a ir, no sirve de nada.
for (const estado of ['arrived', 'canceled', 'diverted', 'canceledUncertain']) {
  comprobar(`con el vuelo ${estado} no se ofrece`, !necesitaDatos(aDonde('US', estado)), 'la ofrece')
}
comprobar('sin saber el país de destino, no se ofrece',
  !necesitaDatos(aDonde(null)), 'la ofrece a ciegas')

// El traslado es para quien ATERRIZA en otro país, no para quien va a
// recoger: ese conduce él. Por eso vive en el plan de "es mi vuelo".
const entre = (de, a, status = 'expected') => ({ status, route: { from: { pais: de }, to: { pais: a } } })
comprobar('volando a otro país se ofrece traslado', necesitaTraslado(entre('ES', 'FR')), 'no lo ofrece')
comprobar('dentro del mismo país, no', !necesitaTraslado(entre('ES', 'ES')), 'lo ofrece')
comprobar('con el vuelo cancelado, no', !necesitaTraslado(entre('ES', 'FR', 'canceled')), 'lo ofrece')
comprobar('sin saber los países, no', !necesitaTraslado(entre('ES', null)), 'lo ofrece a ciegas')

// A París: traslado sí (otro país), eSIM no (sigue siendo la UE).
comprobar('a París: traslado sí, eSIM no',
  necesitaTraslado(entre('ES', 'FR')) && !necesitaDatos({ status: 'expected', route: { to: { pais: 'FR' } } }),
  'las dos reglas no se distinguen')

for (const clave of ['esim', 'traslado']) {
  const a = afiliado(clave)
  comprobar(`el afiliado "${clave}" está entero o no está`,
    a === null || (Boolean(a.nombre) && a.url.startsWith('https://')), JSON.stringify(a))
}

// ---------------------------------------------------------------------------
bloque('La vista previa al compartir cuenta el vuelo, no la web')

const { vistaPrevia, conVistaPrevia } = await import('../src/lib/vistaPrevia.js')

const filaIB = {
  vuelo: 'IB325', origen: 'MAD', destino: 'JFK',
  llegada_aerolinea: '19:15', llegada_prediccion: '18:22', salida_programada: '16:15',
}
const pIB = vistaPrevia(filaIB, 'es')
comprobar('el título lleva vuelo y ruta', pIB.titulo === 'IB325 · MAD → JFK | IsItLate?', pIB.titulo)
comprobar('y el texto, el desacuerdo con la aerolínea',
  /19:15/.test(pIB.texto) && /18:22/.test(pIB.texto), pIB.texto)

const sinPrediccion = vistaPrevia({ vuelo: 'IB1082', origen: 'VLC', destino: 'MAD', salida_programada: '17:55' }, 'es')
comprobar('sin predicción, al menos la hora de salida', /17:55/.test(sinPrediccion.texto), sinPrediccion.texto)

comprobar('sin datos no se inventa una tarjeta', vistaPrevia(null) === null, 'devuelve algo')
comprobar('sin horas tampoco', vistaPrevia({ vuelo: 'XX1' }) === null, 'devuelve algo')

// Que no se pueda colar HTML por el nombre de un aeropuerto.
const malicioso = vistaPrevia({ vuelo: 'XX1', origen: '"><script>', destino: 'MAD', salida_programada: '10:00' }, 'es')
comprobar('se escapan las comillas y los signos', !/<script>/.test(malicioso.titulo) && !/"/.test(malicioso.titulo),
  malicioso.titulo)

const htmlFalso = '<title>IsItLate?</title><meta property="og:title" content="viejo" /><meta property="og:description" content="viejo" />'
const reescrito = conVistaPrevia(htmlFalso, pIB)
comprobar('reescribe el título de la pestaña', /<title>IB325/.test(reescrito), reescrito.slice(0, 60))
comprobar('y la etiqueta que lee WhatsApp', /og:title" content="IB325/.test(reescrito), reescrito)
comprobar('sin tarjeta, el HTML se deja igual', conVistaPrevia(htmlFalso, null) === htmlFalso, 'lo toca')

const robots = leer('public/robots.txt')
comprobar('WhatsApp puede leer las páginas de vuelo', /User-agent: WhatsApp/.test(robots), 'no está permitido')
comprobar('y los buscadores siguen sin poder', /Disallow: \/vuelo\//.test(robots), 'se ha levantado el bloqueo')

// ---------------------------------------------------------------------------
bloque('Las tipografías son nuestras, no de Google')

// Pedirlas a fonts.googleapis.com mandaba la IP de cada visitante a Google
// sin que nadie se enterara, y eso contradice la política de privacidad, que
// está publicada con nombre, NIF y domicilio del titular. En Europa ha
// habido multas por esto. Se busca un enlace de verdad, no la palabra: el
// propio index.html la menciona en un comentario que avisa de no volver.
const htmlIndice = leer('index.html')
const cssPrincipal = leer('src/index.css')
const urlAGoogle = /(?:href|src)=["']https:\/\/fonts\.(googleapis|gstatic)|url\(["']?https:\/\/fonts\./

comprobar('el HTML no pide tipografías a Google',
  !urlAGoogle.test(htmlIndice), 'ha vuelto un enlace a fonts.googleapis.com')
comprobar('y el CSS tampoco',
  !urlAGoogle.test(cssPrincipal + leer('src/fonts.css')), 'hay una url a Google en el CSS')
comprobar('las tipografías se sirven desde nuestro dominio',
  /url\(\/fonts\/[a-z0-9-]+\.woff2\)/.test(leer('src/fonts.css')),
  'las rutas de las tipografías no son locales')

// ---------------------------------------------------------------------------
bloque('Decir de qué ciudad es cada hora cuando el vuelo cambia de huso')

const madJfk2 = {
  departure: { scheduled: '16:15', scheduledUtc: '2026-11-30T15:15:00Z' },
  arrival: { scheduled: '19:15', scheduledUtc: '2026-12-01T00:15:00Z' },
}
comprobar('Madrid - Nueva York cruza husos', cruzaHusos(madJfk2), 'dice que no')
comprobar('y dura 9 h, no 3', duracionDelVuelo(madJfk2) === 540, `${duracionDelVuelo(madJfk2)} min`)

comprobar('Valencia - Madrid no cruza husos',
  !cruzaHusos({
    departure: { scheduled: '17:55', scheduledUtc: '2026-11-30T16:55:00Z' },
    arrival: { scheduled: '19:00', scheduledUtc: '2026-11-30T18:00:00Z' },
  }), 'dice que sí')

// Canarias: mismo país, una hora menos. Tiene que detectarlo.
comprobar('Madrid - Canarias sí cruza husos',
  cruzaHusos({
    departure: { scheduled: '10:00', scheduledUtc: '2026-11-30T09:00:00Z' },
    arrival: { scheduled: '11:30', scheduledUtc: '2026-11-30T11:30:00Z' },
  }), 'no lo detecta')

comprobar('sin los instantes en UTC no se inventa nada',
  !cruzaHusos({ departure: { scheduled: '10:00' }, arrival: { scheduled: '12:00' } }),
  'dice que cruza sin saberlo')

// Que el texto del progreso sepa decir la ciudad, y sepa callarse.
comprobar('el progreso nombra la ciudad cuando hace falta',
  /hora de Nueva York/.test(es.ui.progressLabel(28, '19:03', 'Nueva York')),
  es.ui.progressLabel(28, '19:03', 'Nueva York'))
comprobar('y no la nombra cuando no cruza husos',
  !/hora de/.test(es.ui.progressLabel(28, '19:03', null)),
  es.ui.progressLabel(28, '19:03', null))

// ---------------------------------------------------------------------------
bloque('Los datos del proveedor caducan a los 7 días, el resultado se queda')

const res1 = resumenDe({ llegada_programada: '19:00', llegada_aerolinea: '19:00', llegada_prediccion: '19:14', llegada_real: '19:14' })
comprobar('se guarda cuánto se retrasó', res1.retraso === 14, String(res1.retraso))
comprobar('menos de 15 min cuenta como puntual', res1.puntual === 1, String(res1.puntual))
comprobar('y quién acertó: nosotros por 14 minutos',
  res1.errorNuestro === 0 && res1.errorAerolinea === 14, JSON.stringify(res1))

const res2 = resumenDe({ llegada_programada: '19:00', llegada_real: '19:50' })
comprobar('50 minutos tarde no es puntual', res2.puntual === 0, String(res2.puntual))
comprobar('sin predicción nuestra, no entra en la comparación', res2.comparable === 0, String(res2.comparable))

const res3 = resumenDe({ llegada_programada: '19:00', llegada_real: '18:45' })
comprobar('llegar antes de hora no resta retraso a la media', res3.retraso === 0, String(res3.retraso))

comprobar('sin hora real no se resume nada', resumenDe({ llegada_programada: '19:00' }) === null, 'resume igual')
comprobar('sin fila tampoco', resumenDe(null) === null, 'resume igual')

// Con la base de mentira: que de verdad borre.
const limpieza = baseFalsa()
limpieza.DB.prepare = ((original) => (sql) => {
  const stmt = original(sql)
  const conResultados = { ...stmt, all: async () => ({ results: [] }) }
  return Object.assign(stmt, { all: conResultados.all })
})(limpieza.DB.prepare.bind(limpieza.DB))
await consolidarYCaducar(limpieza, new Date('2026-12-14T10:00:00Z'))
const borrado = limpieza.ejecutado.find((e) => /DELETE FROM predicciones WHERE fecha </.test(e.sql))
comprobar('borra lo que ha pasado de 7 días', Boolean(borrado), 'no borra nada')
comprobar('y el límite son exactamente 7 días atrás',
  borrado?.params?.[0] === '2026-12-07', String(borrado?.params?.[0]))
comprobar('crea la tabla de estadísticas sola',
  limpieza.ejecutado.some((e) => /CREATE TABLE IF NOT EXISTS estadisticas/.test(e.sql)),
  'no la crea')

comprobar('sin base de datos no hace nada',
  JSON.stringify(await consolidarYCaducar({})) === '{"consolidadas":0,"borradas":0}', 'hace algo')

// ---------------------------------------------------------------------------
bloque('Las guías: el contenido que tiene que traer gente')

comprobar('hay guías en los dos idiomas', GUIAS_ES.length > 0 && GUIAS_ES.length === GUIAS_EN.length,
  `es: ${GUIAS_ES.length}, en: ${GUIAS_EN.length}`)

// El sitemap empareja las guías POR POSICIÓN, así que los dos archivos
// tienen que ir en el mismo orden o le diremos a Google que una guía de
// cancelaciones y otra de retrasos son la misma página.
GUIAS_ES.forEach((g, i) => {
  comprobar(`la guía ${i + 1} trata de lo mismo en los dos idiomas`,
    g.breve.toLowerCase().includes('cancel') === GUIAS_EN[i].breve.toLowerCase().includes('cancel'),
    `${g.breve} / ${GUIAS_EN[i].breve}`)
})

for (const [idioma, guias] of [['es', GUIAS_ES], ['en', GUIAS_EN]]) {
  const slugs = guias.map((g) => g.slug)
  comprobar(`${idioma}: no hay dos guías con la misma dirección`,
    new Set(slugs).size === slugs.length, slugs.join(', '))

  for (const g of guias) {
    comprobar(`${idioma}/${g.slug}: la dirección es limpia`,
      /^[a-z0-9-]+$/.test(g.slug), g.slug)
    comprobar(`${idioma}/${g.slug}: tiene título y resumen para Google`,
      Boolean(g.titulo) && Boolean(g.resumen) && g.resumen.length <= 220,
      `resumen de ${g.resumen?.length} caracteres`)

    // Contenido flojo es justo el motivo por el que Travelpayouts nos
    // rechazó Booking y DiscoverCars. Una guía de cuatro frases no sirve.
    const palabras = g.secciones
      .flatMap((x) => [...(x.body ?? []), ...(x.list ?? [])])
      .join(' ')
      .split(/\s+/).length
    comprobar(`${idioma}/${g.slug}: no es contenido de relleno`,
      g.secciones.length >= 5 && palabras >= 350,
      `${g.secciones.length} secciones, ${palabras} palabras`)
  }
}

// Una guía que acaba en un punto final es tráfico tirado a la basura.
const paginaGuia = leer('src/components/GuiaPage.jsx')
comprobar('toda guía termina mandando al buscador',
  /ctaBoton/.test(paginaGuia) && /href="\/"/.test(paginaGuia), 'falta la llamada a la acción')

// Cada página con su título, o para Google todas son la misma.
const html = '<title>x</title><meta name="description" content="x" /><link rel="canonical" href="x" />'
const rehecho = reescribirMeta(html, { titulo: 'Mi guía', descripcion: 'Resumen', canonical: 'https://isitlate.app/guias/x' })
comprobar('cada página puede llevar su propio título', /<title>Mi guía<\/title>/.test(rehecho), rehecho)
comprobar('su propia descripción', /content="Resumen"/.test(rehecho), rehecho)
comprobar('y su propia dirección oficial', /href="https:\/\/isitlate\.app\/guias\/x"/.test(rehecho), rehecho)
comprobar('sin datos no toca nada', reescribirMeta(html, {}) === html, 'lo toca igual')

comprobar('el sitemap saca las guías del propio contenido',
  /guias\.es\.js/.test(leer('vite.config.js')), 'las guías no entran solas en el sitemap')
comprobar('y los buscadores SÍ pueden leerlas',
  !/Disallow: \/guias/.test(leer('public/robots.txt')), 'las guías están bloqueadas a Google')

// ---------------------------------------------------------------------------
bloque('El texto va en el HTML, no solo en el JavaScript')

// Lo que estaba roto: servíamos <div id="root"></div> y nada más. Google
// ejecuta JavaScript y acababa viéndolo, pero tarda y a veces falla, y Bing
// y los rastreadores de las IA lo hacen peor. Una web que vive de que la
// encuentren por su contenido no puede servir una página vacía.
const htmlGuia = guiaComoHtml(GUIAS_ES[0], es, '/guias')
const palabrasHtml = htmlGuia.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length

comprobar('la guía llega escrita en el HTML', palabrasHtml > 400, `${palabrasHtml} palabras`)
comprobar('con su titular', /<h1[^>]*>/.test(htmlGuia), 'sin h1')
comprobar('y sus apartados', (htmlGuia.match(/<h2/g) ?? []).length >= 5,
  `${(htmlGuia.match(/<h2/g) ?? []).length} apartados`)
comprobar('y la llamada al buscador', /href="\/"/.test(htmlGuia), 'sin enlace al buscador')

const htmlDelIndice = indiceComoHtml(GUIAS_ES, es, '/guias')
comprobar('el índice enlaza todas las guías',
  GUIAS_ES.every((g) => htmlDelIndice.includes(`/guias/${g.slug}`)), 'falta alguna')

// Que no se pueda colar HTML desde el texto de una guía.
const sucia = { titulo: '<script>malo</script>', actualizado: '2026-01-01',
  secciones: [{ h: '"><b>', body: ['texto'] }] }
const htmlSucio = guiaComoHtml(sucia, es, '/guias')
comprobar('el texto de una guía no puede inyectar HTML',
  !/<script>malo/.test(htmlSucio) && !/"><b>/.test(htmlSucio), 'se cuela HTML')

const ld = JSON.parse(datosEstructurados(GUIAS_ES[0], 'https://isitlate.app/guias/x', 'es').replace(/\\u003c/g, '<'))
comprobar('se le dice a Google que es un artículo', ld[0]['@type'] === 'Article', JSON.stringify(ld[0]['@type']))
comprobar('y con qué preguntas responde', ld[1]['@type'] === 'FAQPage' && ld[1].mainEntity.length >= 3,
  `${ld[1].mainEntity?.length} preguntas`)

comprobar('la función mete el contenido dentro de #root',
  /<div id="root">\$\{cuerpo\}<\/div>/.test(leer('src/lib/servirGuia.js')),
  'no inyecta el contenido')

// ---------------------------------------------------------------------------
bloque('Puntualidad por vuelo: solo publicamos lo que podemos sostener')

// Una página a la que no enlaza nadie es una página huérfana: Google la
// visita poco y no le pasa autoridad. El sitemap no sustituye a un enlace.
const pie = leer('src/components/SiteFooter.jsx')
comprobar('se puede llegar a la puntualidad desde la web, no solo por el sitemap',
  /'\/punctuality' : '\/puntualidad'/.test(pie), 'páginas huérfanas')
comprobar('y a las guías también', /'\/guides' : '\/guias'/.test(pie), 'guías huérfanas')

// Y el pie tiene que estar también en el HTML del servidor: si solo lo
// pinta React, los rastreadores que no ejecutan JavaScript no ven ni un
// enlace y las páginas siguen siendo huérfanas para ellos.
{
  const htmlGuia = guiaComoHtml(GUIAS_ES[0], es, '/guias', 'es')
  for (const ruta of ['/puntualidad', '/guias', '/privacidad', '/aviso-legal']) {
    comprobar(`el HTML servido enlaza a ${ruta}`,
      htmlGuia.includes(`href="${ruta}"`), 'solo se enlaza con JavaScript')
  }
  const htmlEn = guiaComoHtml(GUIAS_EN[0], en, '/guides', 'en')
  comprobar('y en inglés apunta a las direcciones inglesas',
    htmlEn.includes('href="/punctuality"') && !htmlEn.includes('href="/puntualidad"'),
    'mezcla idiomas')
}

const filaBuena = {
  vuelo: 'IB1082', origen: 'VLC', destino: 'MAD',
  muestras: 14, puntuales: 10, suma_retraso: 168,
  comparables: 9, error_aerolinea: 171, error_nuestro: 45,
  actualizado: '2026-12-22T10:00:00Z',
}
const rp = resumenPublicable(filaBuena)
comprobar('el porcentaje de puntualidad sale bien', rp.porcentajePuntual === 71, String(rp.porcentajePuntual))
comprobar('el retraso medio también', rp.retrasoMedio === 12, String(rp.retrasoMedio))
comprobar('y la ruta se conserva', rp.ruta === 'VLC → MAD', String(rp.ruta))

// LA REGLA: con pocos datos no hay página. Un 100% sacado de dos vuelos es
// una casualidad con pinta de dato, y cientos de páginas así son ruido.
for (const n of [0, 1, 2, 4]) {
  comprobar(`con ${n} vuelos medidos NO se publica`,
    resumenPublicable({ ...filaBuena, muestras: n }) === null, 'publica igual')
}
comprobar(`con ${MIN_MUESTRAS} ya sí`,
  resumenPublicable({ ...filaBuena, muestras: MIN_MUESTRAS }) !== null, 'no publica')

comprobar('la comparación con la aerolínea necesita su propia muestra',
  resumenPublicable({ ...filaBuena, comparables: 2 }).comparacion === undefined,
  'compara con dos datos')

for (const [bruto, esperado] of [['IB 1082', 'IB1082'], ['ib1082', 'IB1082'], ['../etc', null], ['', null]]) {
  comprobar(`el código "${bruto}" se limpia a ${esperado}`, codigoLimpio(bruto) === esperado, String(codigoLimpio(bruto)))
}

// Honestidad: el número nunca va solo, siempre con su muestra.
const htmlP = puntualidadComoHtml(rp, es, '/puntualidad')
comprobar('el texto habla de LLEGAR puntual, que es lo que medimos',
  /llega puntual/.test(es.puntualidad.resumen(rp)) && !/sale puntual/.test(es.puntualidad.resumen(rp)),
  es.puntualidad.resumen(rp))
comprobar('la página dice sobre cuántos vuelos está medido',
  /14 vuelos/.test(htmlP), 'no dice la muestra')
comprobar('y explica qué cuenta como puntual', /15 minutos/.test(htmlP), 'no lo explica')
comprobar('y manda al vuelo en directo', /href="\/\?code=IB1082"/.test(htmlP), 'no enlaza al buscador')

const ldP = JSON.parse(datosPuntualidad(rp, 'https://isitlate.app/puntualidad/IB1082', 'es', es).replace(/\\u003c/g, '<'))
comprobar('se publica como conjunto de datos', ldP['@type'] === 'Dataset', ldP['@type'])
comprobar('con el tamaño de la muestra dentro',
  ldP.variableMeasured.some((v) => v.value === 14), JSON.stringify(ldP.variableMeasured))

// Sin datos suficientes, fuera de Google.
const servidor = leer('src/lib/servirPuntualidad.js')
comprobar('una página sin datos suficientes se marca noindex',
  /'x-robots-tag': 'noindex'/.test(servidor) && /if \(!r\) return pagina\(html, false\)/.test(servidor),
  'se indexaría una página vacía')

comprobar('las páginas de puntualidad tienen su propio sitemap',
  /sitemap-vuelos/.test(leer('vite.config.js')), 'no está en robots.txt')

// ---------------------------------------------------------------------------
bloque('La siembra no se puede disparar sola ni desde fuera')

const sembrador = leer('functions/api/sembrar.js')
comprobar('sin llave puesta en Cloudflare, no hace nada',
  /if \(!esperada\)/.test(sembrador) && /503/.test(sembrador), 'se puede llamar sin llave')
comprobar('y con llave equivocada tampoco',
  /dada !== esperada/.test(sembrador) && /403/.test(sembrador), 'no comprueba la llave')
comprobar('la llave NO está escrita en el código',
  !/CLAVE_SIEMBRA\s*=\s*['\"`]/.test(sembrador), 'hay una llave escrita en el código')

const siembra = leer('src/lib/siembra.js')
comprobar('cada lote tiene un máximo', /max = 10/.test(siembra), 'no hay tope por llamada')

// El corredor que se siembra: Baleares, que es donde hay cancelaciones de
// verdad y poca competencia. Un Valencia–Londres no nos diferencia en nada.
for (const [o, d, esperado] of [
  ['VLC', 'IBZ', true], ['IBZ', 'VLC', true], ['PMI', 'MAD', true],
  ['IBZ', 'PMI', true], ['VLC', 'LGW', false], ['VLC', 'MAD', false],
  // Canarias entra por el mismo motivo que Baleares: no hay alternativa al
  // avión. Lo que NO entra es una isla con el extranjero: ahí competimos
  // con media Europa y nos cuesta lo mismo.
  ['LPA', 'MAD', true], ['TFN', 'LPA', true], ['ACE', 'BCN', true],
  ['MAD', 'TFS', true], ['LPA', 'LGW', false], ['PMI', 'BER', false],
]) {
  comprobar(`${o}→${d} ${esperado ? 'entra' : 'no entra'} en la siembra`,
    esDelCorredor({ origen: o, destino: d }) === esperado, 'al revés')
}
comprobar('sin destino conocido no se siembra',
  esDelCorredor({ origen: 'VLC', destino: null }) === false, 'se sembraría a ciegas')
comprobar('un vuelo sin historial tampoco se vuelve a pagar',
  /SELECT vuelo FROM estadisticas'/.test(siembra) && /muestras: 0/.test(siembra),
  'se pagaría en cada ejecución')
comprobar('los vuelos ya medidos no se vuelven a pagar',
  /yaSembrados/.test(siembra) && /!hechos\.has/.test(siembra), 'se pagarían dos veces')
comprobar('se puede ver la lista sin gastar historiales',
  /soloListar/.test(siembra), 'no se puede mirar antes de gastar')
const servicioGasto = leer('src/lib/flightService.js')
comprobar('la siembra tiene su propio tope, aparte del tráfico',
  /function topeSiembra/.test(servicioGasto) && /PRESUPUESTO_SIEMBRA/.test(servicioGasto),
  'comparten tope')
comprobar('y el tope del tráfico normal sigue en 150',
  /const PRESUPUESTO_POR_DEFECTO = 150/.test(servicioGasto), 'se ha tocado el tope del tráfico')
comprobar('sembrar no puede dejar la web sin búsquedas',
  /const llevamos = deSiembra \? enBase\.sembrado : enBase\.unidades/.test(servicioGasto),
  'la siembra consume el tope del tráfico')
comprobar('lo que se bloquea se devuelve a su propia cuenta',
  /devolverGasto\(env, coste, deSiembra\)/.test(servicioGasto), 'el contador dejaría de medir')

comprobar('si se acaba el presupuesto, para',
  /presupuesto\|budget/.test(siembra), 'seguiría intentándolo')
comprobar('un vuelo cancelado o desviado cuenta como NO puntual',
  /cancel\|divert/.test(siembra) && /muestras \+= 1/.test(siembra),
  'los desvíos se ignorarían y la ruta parecería mejor de lo que es')
comprobar('llegar antes de hora no cuenta como retraso negativo',
  /Math\.max\(0, retraso\)/.test(siembra), 'las medias saldrían falseadas')

// Nada de esto puede engancharse al tráfico normal: la siembra se pide.
for (const f of ['src/lib/flightService.js', 'src/lib/servirPuntualidad.js']) {
  comprobar(`${f} no llama a la siembra por su cuenta`,
    !/from '\.\/siembra\.js'|siembra\.js/.test(leer(f)), 'la siembra se dispararía sola')
}

// ---------------------------------------------------------------------------
bloque('El botón de las páginas de puntualidad lleva a algún sitio')

{
  const app = leer('src/App.jsx')
  // El camino entero del invento: Google indexa la página de estadísticas,
  // la persona pulsa "ver mi vuelo ahora" y llega al buscador CON el número
  // puesto. Si la caja sale vacía, hay que escribirlo otra vez y se pierde.
  comprobar('la portada recoge el código de la dirección',
    /useState\(codigoDeLaDireccion\)/.test(app), 'el botón dejaría la caja vacía')
  comprobar('y solo acepta algo con forma de vuelo',
    /\^\[A-Z0-9\]\{2,3\}\\d\{1,4\}\$/.test(app), 'metería cualquier cosa en la caja')

  // Pero NO puede buscar solo: Google tiene casi cien de estas direcciones
  // rastreadas, y una búsqueda automática sería dinero en cada pasada.
  comprobar('pero no lanza la búsqueda sola, que costaría dinero en cada rastreo',
    !/codigoDeLaDireccion[\s\S]{0,400}buscar\(/.test(app), 'buscaría sola al cargar')

  // Y el botón tiene que seguir apuntando ahí, o lo de arriba no sirve.
  comprobar('el botón de la página de puntualidad apunta al buscador',
    leer('src/lib/puntualidadHtml.js').includes('href="/?code='), 'botón sin destino')
}

bloque('Los módulos del servidor cargan de verdad')

{
  // El 30/12 la siembra contestó 503 «apuntarAerolineas is not defined»: un
  // reemplazo de texto no encajó, nadie lo comprobó y el import se quedó
  // fuera. Nada de esto se ejecuta en las pruebas de arriba, así que basta
  // con importarlos: si falta un símbolo, el import revienta aquí y no en
  // producción.
  for (const modulo of [
    '../src/lib/siembra.js',
    '../src/lib/servirPuntualidad.js',
    '../src/lib/servirRanking.js',
    '../src/lib/servirGuia.js',
    '../src/lib/registro.js',
    '../src/lib/flightService.js',
    '../functions/api/sembrar.js',
    '../functions/sitemap-vuelos.js',
  ]) {
    let cargado = null
    try {
      cargado = await import(modulo)
    } catch (err) {
      cargado = { __error: err.message }
    }
    comprobar(`${modulo.split('/').pop()} carga sin romperse`,
      cargado && !cargado.__error, cargado?.__error ?? '')
  }
}

bloque('Pedir una columna nueva no puede tumbar toda una sección')

{
  // Pasó de verdad el 29/12: se añadió `aerolinea` al SELECT, la columna aún
  // no existía en la base en vivo, la consulta falló y se cayeron TAMBIÉN
  // las clasificaciones de vuelos, que llevaban días funcionando.
  const sp = leer('src/lib/servirPuntualidad.js')
  comprobar('la lista de vuelos asegura el esquema antes de leer',
    /vuelosPublicables[\s\S]{0,400}await asegurarEstadisticas\(env\)[\s\S]{0,200}SELECT/.test(sp),
    'lee sin migrar y se cae con cualquier columna nueva')
  comprobar('y la página de un vuelo suelto también',
    /await asegurarEstadisticas\(env\)[\s\S]{0,250}WHERE vuelo = \?/.test(sp),
    'lee sin migrar')
  comprobar('toda columna del SELECT está en la migración', (() => {
    const reg = leer('src/lib/registro.js')
    const sel = (sp.match(/const COLUMNAS = `([^`]+)`/) ?? [])[1] ?? ''
    const creadas = (reg.match(/CREATE TABLE IF NOT EXISTS estadisticas \(([\s\S]*?)\)/) ?? [])[1] ?? ''
    const migradas = (reg.match(/for \(const columna of \[([^\]]+)\]/) ?? [])[1] ?? ''
    return sel.split(',').map((c) => c.trim()).filter(Boolean)
      .every((c) => creadas.includes(c) || migradas.includes(`'${c} `))
  })(), 'hay una columna en el SELECT que nadie crea')
}

bloque('Nombrar a una aerolínea exige más pruebas que nombrar un vuelo')

{
  // Aquí se dice "Vueling llega tarde", con el nombre de una empresa real.
  // Si el dato no aguanta, no es un fallo de producto: es señalar a alguien
  // por algo que no ha hecho. De ahí que todo esto sea más estricto.
  const v = (n, aerolinea, pct, muestras) => ({
    vuelo: n, aerolinea, ruta: 'PMI → MAD', muestras,
    porcentajePuntual: pct, retrasoMedio: 100 - pct, actualizado: '2026-12-29',
  })
  const flota = (nombre, pct, cuantos = 4, muestras = 12) =>
    Array.from({ length: cuantos }, (_, i) => v(`${nombre[0]}${i}${pct}`, nombre, pct, muestras))

  const cuatro = [...flota('Binter', 90), ...flota('Vueling', 60), ...flota('Iberia', 75), ...flota('Ryanair', 50)]
  const baleares = clasificacionAerolineaPorSlug('aerolineas-mas-puntuales-baleares')
  const lista = construirListaAerolineas(baleares, cuatro)

  comprobar('con menos de cuatro aerolíneas no hay comparativa',
    construirListaAerolineas(baleares, [...flota('Binter', 90), ...flota('Vueling', 60), ...flota('Iberia', 75)]) === null,
    'publicaría una comparativa de tres')
  comprobar(`una aerolínea con menos de ${MIN_VUELOS_POR_AEROLINEA} vuelos no entra`,
    !construirListaAerolineas(baleares, [...cuatro, ...flota('Apenas', 100, MIN_VUELOS_POR_AEROLINEA - 1, 99)])
      .filas.some((f) => f.aerolinea === 'Apenas'),
    'ha entrado una aerolínea con dos vuelos')
  comprobar(`ni con menos de ${MIN_LLEGADAS_POR_AEROLINEA} llegadas`,
    !construirListaAerolineas(baleares, [...cuatro, ...flota('Poquito', 100, 5, 5)])
      .filas.some((f) => f.aerolinea === 'Poquito'),
    'ha entrado una aerolínea con muestra corta')
  comprobar('el primero es el más puntual, no el menos',
    lista.filas[0].aerolinea === 'Binter' && lista.filas.at(-1).aerolinea === 'Ryanair',
    lista.filas.map((f) => f.aerolinea).join(' > '))

  // Un vuelo sin nombre de aerolínea NO puede colarse en ninguna fila: antes
  // se contaba mal que atribuirlo a quien no es.
  const conAnonimos = construirListaAerolineas(baleares, [...cuatro, v('XX1', null, 5, 20), v('XX2', null, 5, 20)])
  comprobar('un vuelo sin aerolínea conocida no se atribuye a nadie',
    conAnonimos.filas.every((f) => f.aerolinea),
    'hay una fila sin nombre')
  comprobar('y la página dice cuántos quedan fuera por eso',
    conAnonimos.sinAtribuir === 2, String(conAnonimos.sinAtribuir))

  // El porcentaje pesa por llegadas: una ruta de 6 no vale lo que una de 60.
  const desigual = construirListaAerolineas(baleares, [
    ...cuatro,
    v('P1', 'Pesada', 100, 6), v('P2', 'Pesada', 0, 60), v('P3', 'Pesada', 0, 60),
  ]).filas.find((f) => f.aerolinea === 'Pesada')
  comprobar('el porcentaje pesa por llegadas, no promedia vuelos',
    desigual.porcentajePuntual < 10,
    `${desigual.porcentajePuntual}% (promediar daría 33%)`)

  for (const [idioma, copia] of [['es', es], ['en', en]]) {
    const html = clasificacionAerolineasComoHtml(conAnonimos, copia, idioma)
    comprobar(`${idioma}: la tabla dice sobre cuántas llegadas se ha medido cada una`,
      html.includes(copia.aerolineas.vuelosYllegadas(4, 48)), 'no dice la muestra')
    comprobar(`${idioma}: avisa de los vuelos que no sabe atribuir`,
      html.includes(copia.aerolineas.sinAtribuir(2)), 'se los calla')
    comprobar(`${idioma}: y deja claro que no mide toda la aerolínea`,
      html.includes(copia.aerolineas.alcance.slice(0, 40)), 'sin aviso de alcance')
    comprobar(`${idioma}: no inventa enlaces de aerolínea`,
      !/href="[^"]*aerolinea/i.test(html), 'enlaza a una página que no existe')
    comprobar(`${idioma}: hay titular para cada comparativa`,
      CLASIFICACIONES_AEROLINEA.every((c) => tituloAerolineaDe(c.id, copia) !== c.id), 'falta un titular')
  }

  // Las direcciones de las dos familias comparten carpeta: no pueden chocar.
  for (const idioma of ['es', 'en']) {
    const todas = [...CLASIFICACIONES, ...CLASIFICACIONES_AEROLINEA].map((c) => c.slug[idioma])
    comprobar(`${idioma}: ninguna dirección de clasificación se repite`,
      new Set(todas).size === todas.length, todas.join(', '))
  }

  const ld = JSON.parse(datosAerolineas(lista, 'https://isitlate.app/x', 'es', es).replace(/\\u003c/g, '<'))
  comprobar('los datos estructurados dicen que son aerolíneas',
    ld.itemListElement.every((x) => x.item['@type'] === 'Airline'), 'tipo equivocado')
}

bloque('Las clasificaciones no señalan a nadie sin datos suficientes')

{
  const falso = (i, pct) => ({
    vuelo: `VY${3000 + i}`, ruta: 'PMI → MAD', muestras: 6,
    porcentajePuntual: pct, retrasoMedio: 100 - pct, actualizado: '2026-12-28',
  })
  const doce = Array.from({ length: 12 }, (_, i) => falso(i, 100 - i * 7))

  // Llamar "el peor vuelo de Baleares" a uno entre cuatro candidatos es una
  // acusación con pinta de dato, y encima a una aerolínea con nombre.
  comprobar(`con menos de ${MIN_EN_LISTA} candidatos no hay clasificación`,
    construirLista(CLASIFICACIONES[0], doce.slice(0, MIN_EN_LISTA - 1)) === null,
    'publicaría una lista de cuatro filas')
  comprobar(`con ${MIN_EN_LISTA} justos sí`,
    construirLista(CLASIFICACIONES[0], doce.slice(0, MIN_EN_LISTA)) !== null, 'no publica')

  const peores = construirLista(clasificacionPorSlug('vuelos-menos-puntuales-baleares'), doce)
  const mejores = construirLista(clasificacionPorSlug('vuelos-mas-puntuales-baleares'), doce)
  comprobar('nunca más de diez en la lista', peores.filas.length === 10, `${peores.filas.length}`)
  comprobar('las peores empiezan por la que más falla',
    peores.filas[0].porcentajePuntual < peores.filas[1].porcentajePuntual, 'orden al revés')
  comprobar('las mejores empiezan por la que mejor cumple',
    mejores.filas[0].porcentajePuntual > mejores.filas[1].porcentajePuntual, 'orden al revés')
  comprobar('se dice entre cuántos se ha elegido, no solo los diez',
    peores.deCuantos === 12, `${peores.deCuantos}`)

  // Un vuelo de Canarias no puede salir en la lista de Baleares.
  const canario = { vuelo: 'NT1', ruta: 'LPA → TFN', muestras: 9, porcentajePuntual: 1, retrasoMedio: 99, actualizado: '2026-12-28' }
  const mezcla = construirLista(clasificacionPorSlug('vuelos-menos-puntuales-baleares'), [...doce, canario])
  comprobar('cada zona solo lista sus vuelos',
    !mezcla.filas.some((f) => f.vuelo === 'NT1'), 'se ha colado un canario en Baleares')

  for (const [idioma, copia] of [['es', es], ['en', en]]) {
    const html = clasificacionComoHtml(peores, copia, '/x', '/puntualidad', idioma)
    comprobar(`${idioma}: la página dice sobre cuántos vuelos se ha medido cada uno`,
      html.includes(copia.clasificacion.vuelosCortos(6)), 'no dice la muestra')
    comprobar(`${idioma}: y explica qué cuenta como puntual`,
      html.includes(copia.clasificacion.honestidad.slice(0, 40)), 'sin explicación del método')
    comprobar(`${idioma}: cada fila enlaza a la página del vuelo`,
      (html.match(/href="\/puntualidad\//g) ?? []).length === 10, 'filas sin enlace')
    comprobar(`${idioma}: hay titular para cada clasificación`,
      CLASIFICACIONES.every((c) => tituloDe(c.id, copia) !== c.id), 'falta algún titular')
    comprobar(`${idioma}: las direcciones no se repiten entre clasificaciones`,
      new Set(CLASIFICACIONES.map((c) => c.slug[idioma])).size === CLASIFICACIONES.length, 'slug repetido')
  }

  const ld = JSON.parse(datosClasificacion(peores, 'https://isitlate.app/x', 'es', es, '/puntualidad', 'https://isitlate.app').replace(/\\u003c/g, '<'))
  comprobar('los datos estructurados son una lista ordenada', ld['@type'] === 'ItemList', ld['@type'])
  comprobar('y cada elemento apunta a su vuelo',
    ld.itemListElement.every((x) => x.url.startsWith('https://isitlate.app/puntualidad/')), 'enlaces rotos')
}

bloque('Cada página dice cuál es su gemela en el otro idioma')

// Sin esto Google ve dos páginas casi iguales —en una de puntualidad casi
// todo son cifras y códigos idénticos— y se queda con una sola. El sitemap
// ya lo decía; el HTML no, y es la señal que más peso tiene.
{
  const conPar = reescribirMeta('<html><head><title>x</title></head></html>', {
    alternas: { es: 'https://isitlate.app/puntualidad/IB1', en: 'https://isitlate.app/punctuality/IB1' },
  })
  comprobar('la versión española se declara',
    conPar.includes('hreflang="es" href="https://isitlate.app/puntualidad/IB1"'), 'falta el es')
  comprobar('la inglesa también',
    conPar.includes('hreflang="en" href="https://isitlate.app/punctuality/IB1"'), 'falta el en')
  comprobar('y quien no hable ninguno va al español',
    conPar.includes('hreflang="x-default" href="https://isitlate.app/puntualidad/IB1"'), 'falta x-default')

  const sinPar = reescribirMeta('<html><head><title>x</title></head></html>', { titulo: 'x' })
  comprobar('sin pareja no se inventa ninguna', !sinPar.includes('hreflang'), 'hreflang fantasma')

  // Los dos servidores tienen que pedirlo, o lo de arriba no sirve de nada.
  comprobar('las páginas de puntualidad lo piden',
    /alternas: par\(/.test(leer('src/lib/servirPuntualidad.js')), 'no se emparejan')
  comprobar('las guías también',
    /alternas: /.test(leer('src/lib/servirGuia.js')), 'no se emparejan')
  comprobar('y el sitemap de vuelos empareja hasta las portadas',
    (leer('functions/sitemap-vuelos.js').match(/hreflang="en"/g) ?? []).length >= 3,
    'las portadas quedaron sueltas')
}

bloque('El enlace de reclamación solo donde de verdad puede haber dinero')

// Las guías cuyo asunto ES el dinero que te deben por la incidencia.
//
// Fuera quedan tres, y cada una por un motivo distinto:
// - la hora de llegar al aeropuerto: si pierdes el vuelo la culpa es tuya;
// - el equipaje perdido: se reclama por otra vía, el Convenio de Montreal,
//   y el enlace que tenemos es para compensaciones de vuelo;
// - el derecho a atención: ahí se habla de comida y hotel, no de dinero
//   que te deban por la incidencia.
const CON_DINERO = {
  es: ['vuelo-cancelado', 'vuelo-retrasado', 'huelga-aerolinea', 'overbooking', 'perder-conexion'],
  en: ['cancelled-flight', 'delayed-flight', 'airline-strike', 'denied-boarding', 'missed-connection'],
}
for (const [idioma, guias, copia] of [['es', GUIAS_ES, es], ['en', GUIAS_EN, en]]) {
  for (const g of guias) {
    const debe = CON_DINERO[idioma].includes(g.slug)
    const html = guiaComoHtml(g, copia, '/guias')
    const tiene = /rel="noopener nofollow sponsored"/.test(html)
    comprobar(`${idioma}/${g.slug} ${debe ? 'lleva' : 'NO lleva'} enlace de reclamación`,
      tiene === debe,
      debe ? 'falta el enlace donde sí hay derecho' : 'manda a reclamar algo que no se puede reclamar')
  }
}

// Si el enlace de afiliado no estuviera puesto, la información tiene que
// salir igual: que cobremos o no no cambia lo que se le cuenta a la gente.
comprobar('sin afiliado, la guía sigue diciendo que puede reclamar solo',
  /socio \? k\.tambienSolo : k\.puedesSolo/.test(leer('src/lib/guiaHtml.js')),
  'la información dependería de que cobremos')

// Google pide un campo `license` en los conjuntos de datos, y el aviso
// legal tiene que decir de verdad en qué condiciones se pueden usar estas
// cifras: si no, el enlace apunta a una página que no responde.
{
  const r = { vuelo: 'XX1', muestras: 9, porcentajePuntual: 70, retrasoMedio: 12, actualizado: '2026-12-24' }
  for (const [idioma, copia, esperado] of [['es', es, '/aviso-legal'], ['en', en, '/legal-notice']]) {
    const d = JSON.parse(datosPuntualidad(r, `https://isitlate.app/x`, idioma, copia).replace(/\\u003c/g, '<'))
    comprobar(`${idioma}: el conjunto de datos dice bajo qué condiciones se usa`,
      d.license === `https://isitlate.app${esperado}`, `license: ${d.license}`)
    comprobar(`${idioma}: y que se consulta gratis`, d.isAccessibleForFree === true, 'falta isAccessibleForFree')
  }
  for (const [idioma, copia] of [['es', es], ['en', en]]) {
    const propiedad = copia.terms.sections.find((x) => /Propiedad intelectual|Intellectual property/i.test(x.h))
    comprobar(`${idioma}: el aviso legal habla de las estadísticas de puntualidad`,
      propiedad?.body.some((t) => /puntualidad|on-time/i.test(t)),
      'el license apuntaría a una página que no dice nada de esto')
  }
}

comprobar('el enlace va marcado como patrocinado, como exige la ley',
  /rel="noopener nofollow sponsored"/.test(guiaComoHtml(GUIAS_ES[0], es, '/guias')),
  'enlace de pago sin marcar')

// ---------------------------------------------------------------------------
console.log(`\n${fallos === 0 ? '✅' : '❌'} ${pruebas - fallos}/${pruebas} comprobaciones correctas`)
process.exit(fallos === 0 ? 0 : 1)
