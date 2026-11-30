/**
 * Escenarios de ejemplo para España, uno por estado, en la forma interna.
 *
 * Las etiquetas de la rotación son estructuradas (`{ kind, ... }`) y las pinta
 * el idioma activo, no el fixture: así el mismo escenario sirve en cualquier
 * lengua y el adaptador podrá construirlas igual con datos reales.
 *
 * `status` usa el enum FlightStatus de AeroDataBox.
 */
const leg = (airport, iata, state, tag) => ({ airport, iata, state, tag })

export const DEMO_CODE = 'FR1234'

export const FIXTURES = {
  boarding: {
    code: 'IB 1082', status: 'gateClosed', airline: 'Iberia',
    route: { from: { city: 'Valencia', iata: 'VLC', pais: 'ES' }, to: { city: 'Madrid', iata: 'MAD', pais: 'ES' } },
    departure: { scheduled: '17:40', revised: '17:40', terminal: '1', gate: '14,13' },
    arrival: { scheduled: '18:50', revised: '18:35', predicted: '18:59', terminal: '4' },
    aircraft: { reg: null, modeS: null, model: 'Bombardier CRJ1000', ageYears: null },
    delayMin: 0, turnaroundMin: null, estimate: null, rotation: [],
    // Datos reales, no inventados: consulta a AeroDataBox del 22/09/2026.
    measuredAt: '22/09/2026 a las 17:50',
  },

  late: {
    code: 'FR1234', status: 'delayed', airline: 'Ryanair',
    route: { from: { city: 'Valencia', iata: 'VLC', pais: 'ES' }, to: { city: 'Londres', iata: 'LON', pais: 'GB' } },
    departure: { scheduled: '20:30', revised: '21:00', terminal: 'N1', gate: null },
    arrival: { scheduled: '22:55', revised: '23:20', predicted: '23:35', terminal: '2' },
    aircraft: { reg: 'EI-HAT', model: 'Boeing 737 MAX 8-200', ageYears: 3.2 },
    delayMin: 36, turnaroundMin: 25, estimate: { from: '20:55', to: '21:15' },
    rotation: [
      leg('Dublín', 'DUB', 'done', { kind: 'tookOff', time: '14:46' }),
      leg('Mallorca', 'PMI', 'active', { kind: 'inFlight' }),
      leg('Valencia', 'VLC', 'pending', { kind: 'pending' }),
      leg('Londres', 'LON', 'final', { kind: 'yourFlight' }),
    ],
  },

  parked: {
    code: 'IB3200', status: 'expected', airline: 'Iberia',
    route: { from: { city: 'Madrid', iata: 'MAD', pais: 'ES' }, to: { city: 'Barcelona', iata: 'BCN', pais: 'ES' } },
    departure: { scheduled: '21:00', revised: null, terminal: 'T4', gate: 'K52' },
    arrival: { scheduled: '22:20', revised: null, predicted: '22:25', terminal: 'T1' },
    aircraft: { reg: 'EC-MXV', model: 'Airbus A320neo', ageYears: 5.1 },
    delayMin: 0, turnaroundMin: 115, minTurnaroundMin: 40, parkedSince: '19:05', estimate: null,
    rotation: [
      leg('Palma', 'PMI', 'done', { kind: 'tookOff', time: '17:35' }),
      leg('Madrid', 'MAD', 'done', { kind: 'landed', time: '19:05' }),
      leg('Barcelona', 'BCN', 'final', { kind: 'yourFlight' }),
    ],
  },

  overnight: {
    code: 'VY1802', status: 'expected', airline: 'Vueling',
    route: { from: { city: 'Barcelona', iata: 'BCN', pais: 'ES' }, to: { city: 'Sevilla', iata: 'SVQ', pais: 'ES' } },
    departure: { scheduled: '07:15', revised: null, terminal: 'T1', gate: 'B22' },
    arrival: { scheduled: '08:45', revised: null, predicted: '08:47', terminal: 'T2' },
    aircraft: { reg: 'EC-NIX', model: 'Airbus A320', ageYears: 6.8 },
    delayMin: 0, turnaroundMin: null, lastFlewAt: 'ayer a las 22:40', estimate: null,
    rotation: [
      leg('Barcelona', 'BCN', 'done', { kind: 'overnight' }),
      leg('Sevilla', 'SVQ', 'final', { kind: 'yourFlight' }),
    ],
  },

  onTime: {
    code: 'UX1094', status: 'expected', airline: 'Air Europa',
    route: { from: { city: 'Madrid', iata: 'MAD', pais: 'ES' }, to: { city: 'Mallorca', iata: 'PMI', pais: 'ES' } },
    departure: { scheduled: '19:40', revised: null, terminal: 'T2', gate: 'D14' },
    arrival: { scheduled: '20:55', revised: null, predicted: '20:58', terminal: null },
    aircraft: { reg: 'EC-NCJ', model: 'Boeing 737-800', ageYears: 9.4 },
    delayMin: 5, turnaroundMin: 50, minTurnaroundMin: 25, estimate: null,
    rotation: [
      leg('Valencia', 'VLC', 'active', { kind: 'inFlightEta', time: '18:45' }),
      leg('Madrid', 'MAD', 'pending', { kind: 'layover', min: 50 }),
      leg('Mallorca', 'PMI', 'final', { kind: 'yourFlight' }),
    ],
  },

  risk: {
    code: 'FR5423', status: 'expected', airline: 'Ryanair',
    route: { from: { city: 'Málaga', iata: 'AGP', pais: 'ES' }, to: { city: 'Londres', iata: 'STN' } },
    departure: { scheduled: '18:20', revised: null, terminal: 'T3', gate: null },
    arrival: { scheduled: '21:20', revised: null, predicted: '21:38', terminal: null },
    aircraft: { reg: 'EI-DYG', model: 'Boeing 737-800', ageYears: 14.6 },
    delayMin: 22, turnaroundMin: 30, minTurnaroundMin: 25, tippingPoint: '17:50',
    estimate: { from: '18:25', to: '18:50' },
    rotation: [
      leg('Bérgamo', 'BGY', 'done', { kind: 'tookOff', time: '13:10', delay: 22 }),
      leg('Málaga', 'AGP', 'active', { kind: 'inFlightEta', time: '17:50' }),
      leg('Londres', 'STN', 'final', { kind: 'yourFlight' }),
    ],
  },

  canceled: {
    code: 'VY6501', status: 'canceled', airline: 'Vueling',
    route: { from: { city: 'Barcelona', iata: 'BCN', pais: 'ES' }, to: { city: 'París', iata: 'ORY', pais: 'FR' } },
    departure: { scheduled: '16:45', revised: null, terminal: 'T1', gate: null },
    arrival: { scheduled: '18:35', revised: null, predicted: null, terminal: null },
    aircraft: null, delayMin: 0, turnaroundMin: null, distanceKm: 830, estimate: null, rotation: [],
  },

  canceledUncertain: {
    code: 'TO3456', status: 'canceledUncertain', airline: 'Transavia',
    route: { from: { city: 'Sevilla', iata: 'SVQ', pais: 'ES' }, to: { city: 'Ámsterdam', iata: 'AMS', pais: 'NL' } },
    departure: { scheduled: '13:05', revised: null, terminal: null, gate: null },
    arrival: { scheduled: '16:15', revised: null, predicted: null, terminal: null },
    aircraft: null, delayMin: 0, turnaroundMin: null, lastCheckedMin: 2, estimate: null, rotation: [],
  },

  diverted: {
    code: 'IB0512', status: 'diverted', airline: 'Iberia',
    route: { from: { city: 'Bilbao', iata: 'BIO', pais: 'ES' }, to: { city: 'Madrid', iata: 'MAD', pais: 'ES' } },
    departure: { scheduled: '20:10', revised: '22:30', terminal: 'T4', gate: null },
    arrival: { scheduled: '21:20', revised: '23:40', predicted: '23:55', terminal: 'T4' },
    aircraft: { reg: 'EC-MER', model: 'Airbus A320', ageYears: 11.2 },
    delayMin: 140, turnaroundMin: null, extraKm: 320, estimate: null,
    rotation: [
      leg('Madrid', 'MAD', 'done', { kind: 'tookOff', time: '18:15' }),
      leg('Zaragoza', 'ZAZ', 'active', { kind: 'divertedHere', why: 'niebla en Bilbao' }),
      leg('Bilbao', 'BIO', 'pending', { kind: 'pending' }),
      leg('Madrid', 'MAD', 'final', { kind: 'yourFlight' }),
    ],
  },

  unassigned: {
    code: 'FR9876', status: 'unknown', airline: 'Ryanair',
    route: { from: { city: 'Alicante', iata: 'ALC', pais: 'ES' }, to: { city: 'Dublín', iata: 'DUB', pais: 'IE' } },
    departure: { scheduled: '11:25', revised: null, terminal: null, gate: null },
    arrival: { scheduled: '14:30', revised: null, predicted: '14:38', terminal: 'T2' },
    aircraft: null, delayMin: 0, turnaroundMin: null, knownBy: '08:30', estimate: null, rotation: [],
    // Cómo se ha portado este número de vuelo los últimos 7 días. Es lo que
    // podemos contar cuando todavía no hay avión asignado, y sirve igual el
    // día antes que tres meses antes, al reservar.
    history: [
      { date: '2026-09-15', delayMin: 0 }, { date: '2026-09-16', delayMin: 0 },
      { date: '2026-09-17', delayMin: 9 }, { date: '2026-09-18', delayMin: 8 },
      { date: '2026-09-19', delayMin: 17 }, { date: '2026-09-20', delayMin: 10 },
      { date: '2026-09-21', delayMin: 28 },
    ],
  },

  gone: {
    code: 'IB3101', status: 'enRoute', airline: 'Iberia',
    route: { from: { city: 'Barcelona', iata: 'BCN', pais: 'ES' }, to: { city: 'Madrid', iata: 'MAD', pais: 'ES' } },
    departure: { scheduled: '21:00', revised: '21:12', terminal: 'T1', gate: 'A08' },
    aircraft: { reg: 'EC-JFH', model: 'Airbus A321', ageYears: 18.3 },
    delayMin: 12, turnaroundMin: null, hasCheckedBags: false, progressPct: 62,
    arrival: { scheduled: '22:30', revised: null, predicted: '22:35', terminal: null },
    estimate: { from: '22:35', to: '22:45' },
    rotation: [
      leg('Madrid', 'MAD', 'done', { kind: 'tookOff', time: '19:20' }),
      leg('Barcelona', 'BCN', 'done', { kind: 'landed', time: '20:31' }),
      leg('Madrid', 'MAD', 'final', { kind: 'yourFlightAirborne' }),
    ],
  },
}
