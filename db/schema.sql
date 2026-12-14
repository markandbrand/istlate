-- Base de datos de IsItLate (Cloudflare D1).
--
-- Tres tablas, tres propósitos:
--
--   predicciones → medir si acertamos más que la aerolínea. CADUCAN A LOS
--                  7 DÍAS: las condiciones del proveedor no permiten
--                  conservar sus datos en bruto más tiempo
--   estadisticas → el resultado de esas mediciones, ya en forma de número
--                  propio. Esto sí se conserva, y es de lo que saldrán las
--                  páginas de puntualidad
--   gasto        → llevar la cuenta de unidades del proveedor de verdad,
--                  compartida entre todas las instancias del servidor
--
-- No se guarda NINGÚN dato personal: ni IP, ni identificador de usuario, ni
-- nada que permita saber quién buscó qué. Solo datos del vuelo, que son
-- públicos. Por eso esta base de datos no entra en el RGPD.
--
-- Para crearla:
--   npx wrangler d1 execute isitlate --remote --file=db/schema.sql

-- ───────────────────────────────────────────────────────────────────────
-- PREDICCIONES
--
-- Una fila por vuelo y día. Se escribe al consultarlo por primera vez, con
-- lo que decía cada uno, y se completa más tarde con la hora real.
--
-- Las predicciones CADUCAN: la de hoy no se puede recuperar mañana. Por eso
-- se guardan desde el primer día, aunque todavía no sepamos completarlas.
-- ───────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS predicciones (
  vuelo               TEXT NOT NULL,   -- "IB1082", sin espacios
  fecha               TEXT NOT NULL,   -- día del vuelo, AAAA-MM-DD
  consultado_en       TEXT NOT NULL,   -- cuándo lo vimos, ISO en UTC

  origen              TEXT,            -- IATA
  destino             TEXT,            -- IATA
  estado              TEXT,            -- estado en el momento de la consulta

  salida_programada   TEXT,            -- "hh:mm"
  salida_aerolinea    TEXT,            -- la revisada por la aerolínea
  llegada_programada  TEXT,
  llegada_aerolinea   TEXT,            -- lo que promete la aerolínea
  llegada_prediccion  TEXT,            -- lo que predice el proveedor

  -- Se rellenan después, cuando el vuelo ya ha ocurrido.
  salida_real         TEXT,
  llegada_real        TEXT,
  cerrado_en          TEXT,

  PRIMARY KEY (vuelo, fecha)
);

-- Para encontrar rápido lo que falta por cerrar y lo que toca borrar.
CREATE INDEX IF NOT EXISTS idx_predicciones_abiertas
  ON predicciones (cerrado_en, fecha);

-- ───────────────────────────────────────────────────────────────────────
-- ESTADÍSTICAS
--
-- Lo que queda cuando una predicción se cierra y se borra: números nuestros,
-- no datos del proveedor.
--
-- Existe por dos motivos que resultaron ser el mismo:
--
--   1. AeroDataBox cambió sus condiciones en septiembre de 2026 y no permite
--      conservar sus datos en bruto más de 7 días.
--   2. Para las páginas que queremos posicionar en Google —"el IB1082 sale
--      puntual el 71% de los días"— no hacen falta sus horas, hace falta
--      este recuento.
--
-- O sea que cumplir la norma y preparar el contenido son la misma tarea.
--
-- La tabla la crea sola `src/lib/registro.js`; esto es documentación.
-- ───────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS estadisticas (
  vuelo            TEXT PRIMARY KEY,   -- "IB1082", sin espacios
  muestras         INTEGER NOT NULL DEFAULT 0,  -- vuelos observados y cerrados
  puntuales        INTEGER NOT NULL DEFAULT 0,  -- llegaron con menos de 15 min
  suma_retraso     INTEGER NOT NULL DEFAULT 0,  -- minutos de retraso acumulados
  -- Para poder decir algún día quién acierta más, si la aerolínea o nosotros.
  comparables      INTEGER NOT NULL DEFAULT 0,  -- muestras con las dos previsiones
  error_aerolinea  INTEGER NOT NULL DEFAULT 0,  -- minutos de desvío acumulados
  error_nuestro    INTEGER NOT NULL DEFAULT 0,
  actualizado      TEXT
);

-- ───────────────────────────────────────────────────────────────────────
-- GASTO
--
-- El contador de unidades del proveedor, por día. Vive aquí y no en memoria
-- porque Cloudflare levanta varias instancias del servidor y cada una tenía
-- su propia cuenta: el tope diario frenaba una avalancha pero no la cortaba.
-- ───────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS gasto (
  dia       TEXT PRIMARY KEY,          -- AAAA-MM-DD en UTC
  unidades  INTEGER NOT NULL DEFAULT 0,
  avisado   INTEGER NOT NULL DEFAULT 0 -- 1 cuando ya se avisó al dueño
);

-- ---------------------------------------------------------------------------
-- Lista de correo.
--
-- La crea sola `src/lib/suscriptores.js` la primera vez que alguien se
-- apunta, así que esto es documentación: para saber qué hay dentro sin tener
-- que leer código, y para montar la base desde cero si hiciera falta.
--
-- Los dos consentimientos van separados porque el RGPD los exige específicos
-- por finalidad: avisar del lanzamiento y mandar recomendaciones no son lo
-- mismo. No se guarda ninguna IP.
CREATE TABLE IF NOT EXISTS suscriptores (
  email            TEXT PRIMARY KEY,
  acepta_marketing INTEGER NOT NULL DEFAULT 0,  -- 0 solo avisos, 1 además recomendaciones
  idioma           TEXT,                        -- en el que navegaba al apuntarse
  alta_en          TEXT NOT NULL,               -- ISO, prueba del consentimiento
  baja_en          TEXT,                        -- NULL mientras siga de alta
  token            TEXT NOT NULL                -- para el enlace de baja de los correos
);
