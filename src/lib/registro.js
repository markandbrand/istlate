/**
 * Lo que guardamos en la base de datos (Cloudflare D1).
 *
 * Dos cosas, y las dos hacen falta por el mismo motivo: en serverless no hay
 * una memoria compartida. Cada instancia del servidor tenía su propia cuenta
 * de gasto y su propia caché, así que el tope diario frenaba una avalancha
 * pero no la cortaba, y las predicciones se perdían al reciclarse el proceso.
 *
 *   1. Las predicciones, para poder medir algún día si acertamos más que la
 *      aerolínea. Es la única forma de saberlo, y los datos CADUCAN: la
 *      predicción de hoy no se puede recuperar mañana.
 *   2. El gasto de unidades del proveedor, compartido de verdad.
 *
 * Sin base de datos configurada, todo esto no hace nada y la web funciona
 * igual que antes. Así se puede desplegar hoy y enchufar D1 cuando toque.
 *
 * NO se guarda ningún dato personal: ni IP, ni identificador, ni nada que
 * diga quién buscó qué. Solo datos del vuelo, que son públicos.
 */

import { diferenciaConSigno } from './verdict.js'

/** ¿Hay base de datos enchufada? */
export const hayBaseDeDatos = (env) => Boolean(env?.DB?.prepare)

/**
 * Apunta lo que cada uno predijo para este vuelo, una sola vez por día.
 *
 * Si ya hay fila, no se pisa: la primera predicción es la más valiosa, porque
 * es la que alguien tuvo delante cuando decidió a qué hora salir de casa.
 * Las posteriores ya saben más y compararlas sería hacer trampa.
 */
export async function guardarPrediccion(env, vuelo, fecha) {
  if (!hayBaseDeDatos(env) || !vuelo?.code) return
  // Solo se registra lo que todavía es una predicción. Si el vuelo ya se ha
  // movido, lo que vemos es el resultado, y apuntarlo como "lo que
  // predijimos" sería hacer trampa: mediríamos nuestra capacidad de adivinar
  // el pasado y saldríamos siempre ganando.
  if (['departed', 'enRoute', 'approaching', 'arrived'].includes(vuelo.status)) return
  const numero = vuelo.code.replace(/\s+/g, '').toUpperCase()
  try {
    await env.DB.prepare(
      `INSERT INTO predicciones (
         vuelo, fecha, consultado_en, origen, destino, estado,
         salida_programada, salida_aerolinea,
         llegada_programada, llegada_aerolinea, llegada_prediccion
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (vuelo, fecha) DO NOTHING`,
    )
      .bind(
        numero,
        fecha,
        new Date().toISOString(),
        vuelo.route?.from?.iata ?? null,
        vuelo.route?.to?.iata ?? null,
        vuelo.status ?? null,
        vuelo.departure?.scheduled ?? null,
        vuelo.departure?.revised ?? null,
        vuelo.arrival?.scheduled ?? null,
        vuelo.arrival?.revised ?? null,
        vuelo.arrival?.predicted ?? null,
      )
      .run()
  } catch (err) {
    // Que falle el registro no puede tumbar una búsqueda: esto es para
    // nosotros, el usuario viene a por su vuelo.
    console.warn('[isitlate] no se pudo guardar la predicción:', err.message)
  }
}

/**
 * Completa la hora real cuando el vuelo ya ha ocurrido.
 *
 * Es gratis: aprovecha que alguien ha buscado un vuelo ya aterrizado, cuya
 * respuesta trae las horas de verdad. No gasta ni una llamada extra al
 * proveedor. Cubre menos vuelos que un proceso programado, pero no cuesta
 * nada y empieza a dar datos desde hoy.
 */
export async function completarReales(env, vuelo, fecha) {
  if (!hayBaseDeDatos(env) || !vuelo?.code) return
  if (vuelo.status !== 'arrived') return
  const numero = vuelo.code.replace(/\s+/g, '').toUpperCase()
  const salidaReal = vuelo.departure?.revised ?? vuelo.departure?.scheduled ?? null
  const llegadaReal = vuelo.arrival?.revised ?? vuelo.arrival?.scheduled ?? null
  if (!llegadaReal) return
  try {
    await env.DB.prepare(
      `UPDATE predicciones
          SET salida_real = ?, llegada_real = ?, cerrado_en = ?
        WHERE vuelo = ? AND fecha = ? AND cerrado_en IS NULL`,
    )
      .bind(salidaReal, llegadaReal, new Date().toISOString(), numero, fecha)
      .run()
  } catch (err) {
    console.warn('[isitlate] no se pudo cerrar la predicción:', err.message)
  }
}

/**
 * Suma unidades al gasto del día y devuelve el total, de forma atómica.
 *
 * Atómica importa: con varias instancias atendiendo a la vez, leer-sumar-
 * escribir se pisa y el tope deja de valer. El INSERT ... ON CONFLICT lo
 * resuelve en una sola operación.
 *
 * Devuelve null si no hay base de datos, para que quien llama sepa que tiene
 * que apañarse con el contador en memoria.
 */
let columnaSiembra = false

/**
 * La columna donde se apunta lo que gasta la siembra.
 *
 * Va aparte del gasto normal a propósito: el tope diario existe para que una
 * tarde de tráfico no funda el mes, y la siembra es un gasto decidido a mano,
 * puntual y con su propio tope. Mezclarlos tenía dos efectos malos: sembrar
 * dejaba a la web sin búsquedas el resto del día, y el tope del tráfico
 * frenaba una siembra que estaba haciendo justo lo que queríamos.
 */
async function asegurarColumnaSiembra(env) {
  if (columnaSiembra) return
  try {
    await env.DB.prepare('ALTER TABLE gasto ADD COLUMN sembrado INTEGER NOT NULL DEFAULT 0').run()
  } catch (err) {
    if (!/duplicate column/i.test(err.message ?? '')) throw err
  }
  columnaSiembra = true
}

export async function sumarGasto(env, unidades, deSiembra = false) {
  if (!hayBaseDeDatos(env)) return null
  const dia = new Date().toISOString().slice(0, 10)
  try {
    await asegurarColumnaSiembra(env)
    const campo = deSiembra ? 'sembrado' : 'unidades'
    const fila = await env.DB.prepare(
      `INSERT INTO gasto (dia, unidades, sembrado) VALUES (?, ?, ?)
       ON CONFLICT (dia) DO UPDATE SET ${campo} = ${campo} + ?
       RETURNING unidades, sembrado, avisado`,
    )
      .bind(dia, deSiembra ? 0 : unidades, deSiembra ? unidades : 0, unidades)
      .first()
    return fila
      ? {
          unidades: fila.unidades,
          sembrado: fila.sembrado ?? 0,
          avisado: Boolean(fila.avisado),
        }
      : null
  } catch (err) {
    console.warn('[isitlate] no se pudo contar el gasto:', err.message)
    return null
  }
}

/**
 * Devuelve al contador unas unidades que al final no se van a gastar.
 *
 * Hace falta porque el apunte es atómico y por tanto va ANTES de comprobar el
 * tope: cuando el tope se pasa, la llamada no se hace pero ya está sumada. Sin
 * esto, cada intento bloqueado seguía inflando el contador y dejaba de medir
 * gasto real (204 unidades apuntadas para un tope de 60, el 28/11/2026).
 *
 * No baja de cero: más vale un contador prudente que uno en negativo.
 */
export async function devolverGasto(env, unidades, deSiembra = false) {
  if (!hayBaseDeDatos(env)) return
  const dia = new Date().toISOString().slice(0, 10)
  const campo = deSiembra ? 'sembrado' : 'unidades'
  try {
    await env.DB.prepare(
      `UPDATE gasto SET ${campo} = MAX(0, ${campo} - ?) WHERE dia = ?`,
    )
      .bind(unidades, dia)
      .run()
  } catch (err) {
    console.warn('[isitlate] no se pudo devolver el gasto:', err.message)
  }
}

/** Deja constancia de que ya se avisó, para no repetir el aviso cada búsqueda. */
export async function marcarAvisado(env) {
  if (!hayBaseDeDatos(env)) return
  const dia = new Date().toISOString().slice(0, 10)
  try {
    await env.DB.prepare('UPDATE gasto SET avisado = 1 WHERE dia = ?').bind(dia).run()
  } catch (err) {
    console.warn('[isitlate] no se pudo marcar el aviso:', err.message)
  }
}

// ───────────────────────────────────────────────────────────────────────
// CADUCIDAD Y ESTADÍSTICAS
//
// AeroDataBox cambió sus condiciones en septiembre de 2026: no se pueden
// conservar sus datos en bruto más de 7 días. Nuestra tabla de predicciones
// los guardaba para siempre.
//
// La solución resultó ser también lo que hacía falta para el contenido: de
// cada vuelo cerrado se saca el RESULTADO —llegó 14 minutos tarde, acertamos
// nosotros por 3— y se tira la hora original. El número es nuestro, no suyo,
// y es justo lo que necesita una página que diga "el IB1082 sale puntual el
// 71% de los días".
//
// Cumplir la norma y preparar el SEO eran la misma tarea.
// ───────────────────────────────────────────────────────────────────────

/** Un vuelo se considera puntual si llega con menos de esto de retraso. */
const PUNTUAL_MIN = 15

/** Días que se pueden conservar los datos en bruto del proveedor. */
const DIAS_MAXIMO = 7

let tablaEstadisticas = false

export async function asegurarEstadisticas(env) {
  if (tablaEstadisticas) return
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS estadisticas (
       vuelo            TEXT PRIMARY KEY,
       origen           TEXT,
       destino          TEXT,
       muestras         INTEGER NOT NULL DEFAULT 0,
       puntuales        INTEGER NOT NULL DEFAULT 0,
       suma_retraso     INTEGER NOT NULL DEFAULT 0,
       comparables      INTEGER NOT NULL DEFAULT 0,
       error_aerolinea  INTEGER NOT NULL DEFAULT 0,
       error_nuestro    INTEGER NOT NULL DEFAULT 0,
       actualizado      TEXT
     )`,
  ).run()

  // Si la tabla ya existía de antes, CREATE TABLE IF NOT EXISTS no le añade
  // las columnas nuevas: hay que pedirlas una a una. SQLite protesta cuando
  // la columna ya está, y eso es exactamente lo normal, así que se ignora.
  for (const columna of ['origen TEXT', 'destino TEXT', 'aerolinea TEXT']) {
    try {
      await env.DB.prepare(`ALTER TABLE estadisticas ADD COLUMN ${columna}`).run()
    } catch (err) {
      if (!/duplicate column/i.test(err.message ?? '')) throw err
    }
  }
  tablaEstadisticas = true
}

/** Lo que aporta un vuelo cerrado a las estadísticas de su número. */
export function resumenDe(fila) {
  const real = fila?.llegada_real
  const programada = fila?.llegada_programada
  if (!real || !programada) return null

  const retraso = diferenciaConSigno(programada, real)
  if (retraso == null) return null

  const prometida = fila.llegada_aerolinea ?? programada
  const nuestra = fila.llegada_prediccion
  const errorAerolinea = Math.abs(diferenciaConSigno(prometida, real) ?? 0)
  const errorNuestro = nuestra == null ? null : Math.abs(diferenciaConSigno(nuestra, real) ?? 0)

  return {
    puntual: retraso < PUNTUAL_MIN ? 1 : 0,
    // Un vuelo que llega antes de hora no resta retraso a la media.
    retraso: Math.max(0, retraso),
    comparable: errorNuestro == null ? 0 : 1,
    errorAerolinea: errorNuestro == null ? 0 : errorAerolinea,
    errorNuestro: errorNuestro ?? 0,
  }
}

/**
 * Convierte en estadística lo que ya se puede, y borra lo que ha caducado.
 *
 * Va en segundo plano, después de responder, así que no le cuesta un segundo
 * a nadie. Y no gasta ni una unidad del proveedor: todo sale de lo que ya
 * teníamos guardado.
 */
/**
 * Apunta de quién es cada vuelo, con el nombre que da el proveedor.
 *
 * POR QUÉ ASÍ Y NO ADIVINANDO EL PREFIJO: de «NT» se puede deducir Binter
 * mirando una tabla, pero de «ZN», «WT» o «RS» no sin arriesgarse a
 * equivocarse, y una web que dice «Iberia llega tarde» cuando era otra
 * aerolínea no es un fallo pequeño: es señalar a una empresa por algo que
 * no ha hecho. Así que solo se publica el nombre que manda el proveedor.
 *
 * No cuesta nada: el descubrimiento de la siembra ya trae el nombre en la
 * misma respuesta que usamos para ver qué vuelos hay.
 */
export async function apuntarAerolineas(env, vuelos) {
  const conNombre = vuelos.filter((v) => v.vuelo && v.aerolinea)
  if (!conNombre.length) return 0
  try {
    await asegurarEstadisticas(env)
    await env.DB.batch(
      conNombre.map((v) =>
        env.DB.prepare(
          'UPDATE estadisticas SET aerolinea = ? WHERE vuelo = ? AND (aerolinea IS NULL OR aerolinea != ?)',
        ).bind(v.aerolinea, v.vuelo, v.aerolinea),
      ),
    )
    return conNombre.length
  } catch (err) {
    // Que no se pueda apuntar el nombre no puede tumbar una siembra.
    console.warn('[isitlate] no se pudieron apuntar aerolíneas:', err.message)
    return 0
  }
}

export async function consolidarYCaducar(env, hoy = new Date()) {
  if (!hayBaseDeDatos(env)) return { consolidadas: 0, borradas: 0 }
  try {
    await asegurarEstadisticas(env)

    // 1) Los vuelos ya cerrados pasan a ser números y se consumen.
    const cerradas = await env.DB.prepare(
      `SELECT vuelo, fecha, origen, destino, llegada_programada,
              llegada_aerolinea, llegada_prediccion, llegada_real
         FROM predicciones WHERE cerrado_en IS NOT NULL LIMIT 200`,
    ).all()

    const ordenes = []
    for (const fila of cerradas?.results ?? []) {
      const r = resumenDe(fila)
      if (r) {
        ordenes.push(
          env.DB.prepare(
            `INSERT INTO estadisticas
               (vuelo, origen, destino, muestras, puntuales, suma_retraso,
                comparables, error_aerolinea, error_nuestro, actualizado)
             VALUES (?, ?, ?, 1, ?, ?, ?, ?, ?, ?)
             ON CONFLICT (vuelo) DO UPDATE SET
               origen          = COALESCE(excluded.origen, origen),
               destino         = COALESCE(excluded.destino, destino),
               muestras        = muestras + 1,
               puntuales       = puntuales + excluded.puntuales,
               suma_retraso    = suma_retraso + excluded.suma_retraso,
               comparables     = comparables + excluded.comparables,
               error_aerolinea = error_aerolinea + excluded.error_aerolinea,
               error_nuestro   = error_nuestro + excluded.error_nuestro,
               actualizado     = excluded.actualizado`,
          ).bind(fila.vuelo, fila.origen ?? null, fila.destino ?? null,
                 r.puntual, r.retraso, r.comparable,
                 r.errorAerolinea, r.errorNuestro, hoy.toISOString()),
        )
      }
      ordenes.push(
        env.DB.prepare('DELETE FROM predicciones WHERE vuelo = ? AND fecha = ?')
          .bind(fila.vuelo, fila.fecha),
      )
    }
    if (ordenes.length) await env.DB.batch(ordenes)

    // 2) Lo que nunca llegó a cerrarse y ya ha caducado, fuera igualmente.
    //    La norma no distingue: son datos del proveedor y han pasado 7 días.
    const limite = new Date(hoy.getTime() - DIAS_MAXIMO * 86400000)
      .toISOString()
      .slice(0, 10)
    const borrado = await env.DB.prepare('DELETE FROM predicciones WHERE fecha < ?')
      .bind(limite)
      .run()

    return {
      consolidadas: (cerradas?.results ?? []).length,
      borradas: borrado?.meta?.changes ?? 0,
    }
  } catch (err) {
    console.warn('[isitlate] no se pudo consolidar:', err.message)
    return { consolidadas: 0, borradas: 0 }
  }
}
