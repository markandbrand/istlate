import { useEffect, useRef, useState } from 'react'
import Sky from './components/Sky.jsx'
import SiteHeader from './components/SiteHeader.jsx'
import Hero from './components/Hero.jsx'
import FlightResult from './components/FlightResult.jsx'
import { LoadingCard, ErrorCard } from './components/StatusCard.jsx'
import ScenarioSwitcher from './components/ScenarioSwitcher.jsx'
import Waitlist from './components/Waitlist.jsx'
import PlanDelDia from './components/PlanDelDia.jsx'
import SiteFooter from './components/SiteFooter.jsx'
import { lookupFlight } from './data/flightApi.js'
import { useI18n } from './i18n/index.jsx'
import { isDemoRequested } from './lib/mode.js'
import LegalPage from './components/LegalPage.jsx'
import GuiaPage from './components/GuiaPage.jsx'
import PuntualidadPage from './components/PuntualidadPage.jsx'
import ClasificacionPage from './components/ClasificacionPage.jsx'
import { LEGAL_COMPLETO, LISTA_ESPERA_ACTIVA } from './data/legal.js'
import {
  codigoDeLaRuta,
  idiomaDeLaRuta as idiomaDeRutaDeVuelo,
  rutaDeVuelo,
} from './lib/rutas.js'
import { fijarCanonical } from './lib/canonical.js'

/**
 * Páginas legales: qué documento y en qué idioma sirve cada ruta.
 *
 * La URL manda sobre el idioma porque es el enlace que alguien te ha pasado:
 * quien abre /privacy espera leerla en inglés aunque navegue en español.
 */
/**
 * Las guías: /guias (índice) y /guias/lo-que-sea (una guía), con su gemelo
 * en inglés. A diferencia de las legales no se pueden listar una a una,
 * porque el final de la dirección sale del contenido.
 */
const GUIAS_BASE = { '/guias': 'es', '/guides': 'en' }
/** Páginas de puntualidad, con la misma forma: índice y ficha por vuelo. */
const PUNTUALIDAD_BASE = { '/puntualidad': 'es', '/punctuality': 'en' }
/** El código que venga en ?code=, limpio, o cadena vacía. */
function codigoDeLaDireccion() {
  if (typeof window === 'undefined') return ''
  const bruto = new URLSearchParams(window.location.search).get('code') ?? ''
  const limpio = bruto.replace(/\s+/g, '').toUpperCase()
  return /^[A-Z0-9]{2,3}\d{1,4}$/.test(limpio) ? limpio : ''
}

const CLASIFICACION_BASE = { '/clasificacion': 'es', '/rankings': 'en' }

function clasificacionDeLaRuta(ruta) {
  for (const [base, locale] of Object.entries(CLASIFICACION_BASE)) {
    if (ruta === base || ruta === `${base}/` || ruta.startsWith(`${base}/`)) return { locale }
  }
  return null
}

function puntualidadDeLaRuta(ruta) {
  for (const [base, locale] of Object.entries(PUNTUALIDAD_BASE)) {
    if (ruta === base || ruta === `${base}/` || ruta.startsWith(`${base}/`)) return { locale }
  }
  return null
}

function guiaDeLaRuta(ruta) {
  for (const [base, locale] of Object.entries(GUIAS_BASE)) {
    if (ruta === base || ruta === `${base}/`) return { locale, slug: null }
    if (ruta.startsWith(`${base}/`)) {
      return { locale, slug: ruta.slice(base.length + 1).replace(/\/$/, '') }
    }
  }
  return null
}

const RUTAS_LEGALES = {
  '/privacidad': { locale: 'es', doc: 'privacy' },
  '/privacy': { locale: 'en', doc: 'privacy' },
  '/aviso-legal': { locale: 'es', doc: 'terms' },
  '/legal-notice': { locale: 'en', doc: 'terms' },
}

export default function App() {
  const { locale, setLocale, fixtures, demoCode } = useI18n()
  // El buscador arranca con el código que venga en la dirección.
  //
  // De ahí salen los botones «Ver el UX4014 ahora» de las páginas de
  // puntualidad, que es el camino entero del invento: Google indexa la
  // página de estadísticas y desde ahí se llega al buscador. Hasta ahora
  // ese botón dejaba la caja VACÍA y había que escribir el número otra vez.
  //
  // Se rellena, pero NO se busca solo, y es a propósito: Google ya tiene
  // casi cien de estas direcciones rastreadas, y cada búsqueda automática
  // sería dinero gastado cada vez que pasa un robot. La persona le da al
  // botón; el robot no le da a nada y no cuesta nada.
  const [query, setQuery] = useState(codigoDeLaDireccion)
  const [flight, setFlight] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [scenario, setScenario] = useState(null)
  // En producción no se enseña el selector salvo que se pida con ?demo=1.
  // Si el backend responde sin key, vuelve a modo demo para no dejar la web
  // muerta: mejor enseñar escenarios de ejemplo que una página rota.
  const [isDemo, setIsDemo] = useState(isDemoRequested)
  // Cambia en cada búsqueda para remontar el resultado y repetir la animación.
  const [searchId, setSearchId] = useState(0)
  const resultRef = useRef(null)
  // Descarta respuestas de búsquedas que el usuario ya ha dejado atrás.
  const lastSearch = useRef(0)

  // Al cambiar de idioma cambian también los escenarios, así que se recarga
  // el equivalente en el idioma nuevo en vez de dejar un vuelo del anterior.
  useEffect(() => {
    if (!scenario) return
    const picked = fixtures[scenario]
    if (!picked) return
    setFlight({ ...picked, demo: true })
    setQuery(picked.code)
  }, [locale, scenario, fixtures])

  async function search(code = query) {
    const id = ++lastSearch.current
    setLoading(true)
    setError(null)
    setFlight(null)
    setScenario(null)
    setSearchId((n) => n + 1)
    try {
      const result = await lookupFlight(code, { fixtures, demoCode })
      if (id !== lastSearch.current) return
      setFlight(result)
      // La barra de direcciones pasa a apuntar a este vuelo, que es lo que
      // hace que el enlace compartido lleve al vuelo y no a la portada.
      // replaceState y no pushState: no queremos llenar el historial del
      // navegador de pasos atrás por cada búsqueda.
      const destino = rutaDeVuelo(result.code, locale, window.location.search)
      if (destino) {
        window.history.replaceState(null, '', destino)
        // La dirección oficial pasa a ser la de este vuelo, no la portada.
        fijarCanonical(destino)
      }
      setIsDemo(isDemoRequested() || Boolean(result.demo))
      setScenario(Object.keys(fixtures).find((k) => fixtures[k].code === result.code) ?? null)
    } catch (err) {
      if (id !== lastSearch.current) return
      setError({ clave: err.clave ?? 'provider_error', vuelo: err.vuelo })
    } finally {
      if (id === lastSearch.current) setLoading(false)
    }
  }

  function useDemo() {
    setQuery(demoCode)
    search(demoCode)
  }

  function pickScenario(key) {
    lastSearch.current++
    const picked = fixtures[key]
    setLoading(false)
    setError(null)
    setScenario(key)
    setQuery(picked.code)
    setFlight({ ...picked, demo: true })
    setSearchId((n) => n + 1)
  }

  // Abrir /vuelo/TK1314 busca ese vuelo solo. Sin esto, el enlace compartido
  // llevaría a la portada vacía, que es justo lo que pasaba antes.
  const arrancado = useRef(false)
  useEffect(() => {
    if (arrancado.current || typeof window === 'undefined') return
    arrancado.current = true
    const code = codigoDeLaRuta(window.location.pathname)
    if (!code) return
    // El idioma lo manda el enlace: un /vuelo/ compartido se abre en español
    // aunque quien lo reciba tenga el navegador en inglés.
    const idioma = idiomaDeRutaDeVuelo(window.location.pathname)
    if (idioma) setLocale(idioma)
    setQuery(code)
    search(code)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (searchId > 0) {
      resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [searchId])

  // Al abrir directamente la política de privacidad o una página de vuelo, la
  // dirección oficial es esa, no la portada que trae el HTML.
  useEffect(() => {
    fijarCanonical(window.location.pathname)
  }, [])

  const showing = loading || error || flight

  // Dos rutas no justifican una librería de enrutado: el .htaccess y los
  // redirects del SPA ya mandan cualquier ruta a index.html, y aquí se decide
  // qué pintar.
  const ruta = typeof window !== 'undefined' ? window.location.pathname : ''
  const clasificacion = clasificacionDeLaRuta(ruta)
  if (clasificacion) {
    return (
      <>
        <Sky />
        <div className="relative z-[2] mx-auto max-w-[900px] px-6">
          <ClasificacionPage forceLocale={clasificacion.locale} />
          <SiteFooter />
        </div>
      </>
    )
  }

  const puntualidad = puntualidadDeLaRuta(ruta)
  if (puntualidad) {
    return (
      <>
        <Sky />
        <div className="relative z-[2] mx-auto max-w-[900px] px-6">
          <PuntualidadPage forceLocale={puntualidad.locale} />
          <SiteFooter />
        </div>
      </>
    )
  }

  const guia = guiaDeLaRuta(ruta)
  if (guia) {
    return (
      <>
        <Sky />
        <div className="relative z-[2] mx-auto max-w-[900px] px-6">
          <GuiaPage forceLocale={guia.locale} slug={guia.slug} />
          <SiteFooter />
        </div>
      </>
    )
  }

  const paginaLegal = RUTAS_LEGALES[ruta] ?? null

  if (paginaLegal) {
    return (
      <>
        <Sky />
        <div className="relative z-[2] mx-auto max-w-[900px] px-6">
          <LegalPage forceLocale={paginaLegal.locale} doc={paginaLegal.doc} />
          <SiteFooter />
        </div>
      </>
    )
  }

  return (
    <>
      <Sky />

      <div className="relative z-[2] mx-auto max-w-[900px] px-6">
        <SiteHeader />

        <Hero value={query} onChange={setQuery} onSearch={() => search()} onUseDemo={useDemo} />

        {isDemo && <ScenarioSwitcher active={scenario} onPick={pickScenario} />}

        {showing && (
          <section ref={resultRef} className="pt-[10px] pb-[60px]">
            <div key={searchId} className="animate-rise">
              {loading && <LoadingCard />}
              {error && <ErrorCard error={error} onRetry={() => search()} />}
              {flight && !loading && !error && <FlightResult flight={flight} />}
              {/* Los dos modos van fuera de la tarjeta, como una pregunta
                  aparte: "¿y tú qué haces hoy?". Quien vuela y quien recoge
                  necesitan la misma cuenta vista desde lados opuestos. */}
              {flight && !loading && !error && <PlanDelDia flight={flight} />}
            </div>

            {/* La lista de espera solo aparece si la política de privacidad está
                completa. Pedir un email sin un responsable identificado no es
                legal, y es un fallo fácil de cometer al publicar con prisa: así
                el formulario se enciende solo el día que se rellena legal.js. */}
            {flight && !loading && !error && LEGAL_COMPLETO && LISTA_ESPERA_ACTIVA && <Waitlist />}
          </section>
        )}

        <SiteFooter />
      </div>
    </>
  )
}
