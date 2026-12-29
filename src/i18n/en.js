import { FORMATTERS } from './format.js'
import { LEGAL, LEGAL_COMPLETO, LISTA_ESPERA_ACTIVA } from '../data/legal.js'

const f = FORMATTERS.en

export default {
  code: 'en',
  htmlLang: 'en',
  documentTitle: "IsItLate? — How's your flight looking?",
  label: 'English',

  privacy: {
    title: 'Privacy policy',
    updated: 'Last updated:',
    draftTitle: 'Unfinished draft',
    draftBody:
      'The data controller details are missing from src/data/legal.js. This page should not go live like this: an incomplete policy looks like compliance without being it.',
    sections: [
      {
        h: 'Who handles your data',
        body: [
          `Controller: ${LEGAL.titular || '[TO BE COMPLETED: name or company]'} (tax ID ${LEGAL.nif || '[TO BE COMPLETED]'}), registered at ${LEGAL.direccion || '[TO BE COMPLETED]'}.`,
          `Write to ${LEGAL.email || '[TO BE COMPLETED: contact email]'} about anything to do with your data.`,
        ],
      },
      {
        h: 'What we collect',
        body: LISTA_ESPERA_ACTIVA
          ? ['Only what you type into the form, and nothing else:']
          : [
              'Right now, nothing that identifies you. No sign-up, no accounts, no forms: you arrive, you type a flight number, you leave.',
              'If we ever add a mailing list, this page will say so before you can join it.',
            ],
        list: LISTA_ESPERA_ACTIVA
          ? [
              'Your email address.',
              'Whether you also agreed to receive tips and recommendations.',
              'The date and time you agreed, and the language you were browsing in.',
            ]
          : null,
      },
      {
        h: 'What happens when you look up a flight',
        body: [
          'Your IP address is used for a few seconds to stop anyone hammering the site with automated searches. It is not stored in any database and is never linked to what you searched for.',
          'The flight number travels to our aviation data provider so we can look it up. They receive absolutely nothing about you: we ask them about aircraft, not about people.',
          'We store that flight\u2019s times in our own database so we can measure whether we beat the airline. Those are public facts about the flight \u2014 when it left, when it landed \u2014 and they are not attached to any person: there is no way to tell who looked it up.',
        ],
      },
      {
        h: 'What we do NOT do',
        body: [
          'We use no cookies. No tracking, no analytics, no social media pixels. That is why you will never see a banner asking your permission for anything: there is nothing to permit.',
          'We do not know who you are when you arrive, and we do not follow you around other websites.',
          'We do count how many visits the site gets, using Cloudflare Web Analytics. It sets no cookies, stores no IP address and builds no profile of you: it just adds up page views. It is the only way we have of knowing whether any of this is useful to anyone.',
          'We keep the language you picked in your own browser so we do not have to ask again. It never leaves your device, identifies nobody, and therefore needs no consent.',
        ],
      },
      {
        h: 'Where the site is hosted',
        body: [
          'On Cloudflare, a United States company with servers around the world, acting as our processor. Transfers outside the European Economic Area rely on the standard contractual clauses approved by the European Commission.',
          'Cloudflare sees connections to the site, as any host would. We give them no personal data about you or us beyond that.',
        ],
      },
      {
        h: 'How long we keep things',
        body: LISTA_ESPERA_ACTIVA
          ? [
              'Your email, until you unsubscribe or ask us to delete it. If the project does not go ahead, we delete it and tell you first.',
              'Flight data does not expire, but it identifies nobody either.',
            ]
          : [
              'Of yours, nothing, because we keep nothing of yours.',
              'Flight data is kept so we can measure how often we are right, and it identifies nobody.',
            ],
      },
      {
        h: 'Who we share them with',
        body: LISTA_ESPERA_ACTIVA
          ? LEGAL.proveedorEmail
            ? [
                `With our email provider, ${LEGAL.proveedorEmail}, who handles them on our behalf and only to send you the emails you agreed to.`,
                'With nobody else. We do not sell or hand over data to third parties.',
                'The flight data provider receives nothing about you.',
              ]
            : [
                'With nobody. Your email sits in our own database and has not left it.',
                'We have not yet contracted any email sending service. The day we do, this page will name it BEFORE you receive anything.',
                'We do not sell or hand over data to third parties.',
              ]
          : [
              'With nobody. We do not sell or hand over data, not least because we have none to sell.',
            ],
      },
      {
        h: 'Your rights',
        body: [
          'You can ask us to access, correct, delete, object to, restrict or port your data. Just write to the address above.',
          'If you ever join our emails, every one of them will carry a one-click unsubscribe link.',
          'And if you think we have got it wrong, you can complain to the Spanish Data Protection Agency (aepd.es).',
        ],
      },
    ],
  },

  /** Legal notice and terms of use. See the Spanish file for the reasoning. */
  terms: {
    title: 'Legal notice and terms of use',
    updated: 'Last updated:',
    draftTitle: 'Unfinished draft',
    draftBody:
      'The owner details are missing from src/data/legal.js. This page should not be published like this.',
    sections: [
      {
        h: 'Who is behind this site',
        body: [
          `This site, isitlate.app, is run by ${LEGAL.titular || '[TO BE COMPLETED]'}, tax ID ${LEGAL.nif || '[TO BE COMPLETED]'}, registered at ${LEGAL.direccion || '[TO BE COMPLETED]'}.`,
          `For anything at all: ${LEGAL.email || '[TO BE COMPLETED]'}.`,
        ],
      },
      {
        h: 'What IsItLate? is, and above all what it is not',
        body: [
          'It is a free service that reads public flight data and tells you about it in plain language, with our own estimate of when things will actually happen.',
          'It is NOT an official source. The official information about your flight belongs to your airline and your airport, and theirs is the one that counts.',
          'Our predictions are calculations. Sometimes we beat the airline, which is rather the point, and sometimes we are wrong.',
        ],
      },
      {
        h: 'This matters: do not rely on us alone',
        body: [
          'Do not decide when to leave home, or anything else that could cost you a flight, on the basis of what you read here alone.',
          'Always confirm with your airline before you travel. If the airline and we disagree, believe the airline.',
        ],
      },
      {
        h: 'Where the data comes from',
        body: [
          'Flight data comes from AeroDataBox. We do not control its accuracy, its availability or how often it updates, and there may be errors, gaps or delays in it.',
          'The times we suggest for leaving home or heading to the airport are indicative and based on averages, not on your airport, your day or your particular security queue.',
        ],
      },
      {
        h: 'Liability',
        body: [
          'The service is free and provided as is, with no guarantee that it will always work, always be available, or always be right.',
          'We are not liable for loss or damage arising from decisions taken on the basis of information on this site, nor for service interruptions or failures of the data provider.',
          'None of this limits liability that the law does not allow to be limited, nor any rights you have as a consumer.',
        ],
      },
      {
        h: 'Links to other sites and commissions',
        body: [
          'This site may link to third-party services (delay compensation claims, hotels, data SIMs and the like). Where it does, some of those links may be affiliate links: if you buy something through them we earn a commission and you pay no more than you otherwise would.',
          'We say so because we must and because it is fair: that commission changes nothing about what we tell you regarding your flight. If your flight is fine, we will say it is fine, even though we earn nothing.',
          'We are not responsible for what is on those third-party sites, which have their own terms.',
        ],
      },
      {
        h: 'Intellectual property',
        body: [
          'The text, design and code of this site belong to its owner. Flight data belongs to its source.',
          'Share the links freely, of course: that is what they are for.',
        'The on-time statistics are ours: we measure them flight by flight and the maths is our own. You may read them and quote them, naming the source and linking to the page. What you may not do is copy them wholesale to build another service, because behind them sit flight histories from a provider whose terms do not let us pass them on.',
        ],
      },
      {
        h: 'Governing law',
        body: ['These terms are governed by Spanish law.'],
      },
    ],
  },

    /** EU compensation. See the Spanish file for why the wording is careful. */
    compensacion: {
      titulo: '⚖️ You may be owed money',
      porRetraso:
        'This flight is arriving three hours late or more. When that happens, EU rules usually entitle you to compensation, and it is money on top of your ticket: nothing gets deducted.',
      porCancelacion:
        'This flight is cancelled. EU rules usually entitle you to compensation, on top of a refund or a replacement flight.',
      reducida:
        'It is €300 rather than €600 because the delay stays under four hours: on long flights outside the European Union the amount is halved.',
      puedesSolo:
        'You can claim it yourself, for free, by writing to the airline. In Spain you have up to five years to do it, so there is less rush than it feels like.',
      tambienSolo:
        'You can also claim it yourself, for free, by writing to the airline. Anyone who handles it for you keeps a percentage of what they recover, in exchange for sparing you the paperwork.',
      boton: (quien) => `Claim with ${quien}`,
      aviso:
        'Indicative. Nothing is payable if the cause was an extraordinary circumstance — storms, air traffic control strikes, airspace closures — nor, for cancellations, if you were told more than 14 days in advance.',
    },

    /** Data eSIM. Low-key on purpose: useful, not news. */
    datos: {
      titulo: (ciudad) => `📶 Your phone won't roam free in ${ciudad || 'your destination'}`,
      texto:
        "Outside the European Union your plan stops working the way it does at home, and your carrier's roaming usually costs a fortune. An eSIM activates from your phone in five minutes, with nothing physical to swap.",
      enlace: (quien) => `See data plans on ${quien} →`,
    },

    /** Airport transfer on arrival. The copy also says when you do NOT need it. */
    traslado: {
      titulo: (ciudad) => `🚕 And from the airport to ${ciudad || 'your destination'}?`,
      texto:
        'If you land at night, with luggage, or there are several of you, booking ahead saves you the taxi queue at an awkward hour and you know the price up front. Travelling light with a train or metro at the other end? You probably do not need it.',
      enlace: (quien) => `See transfers on ${quien} →`,
    },

    /** Wrapper copy for the guides. The guides live in src/content/. */
    guias: {
      updated: 'Last updated:',
      indiceTitulo: 'Guides',
      indiceTexto:
        'What you are actually owed when a flight goes wrong, explained the way a friend who knows would tell you. No small print, and we say when you are owed nothing too.',
      reclamaTitulo: '⚖️ And if it happened to you?',
      ctaTitulo: 'And how is your flight today?',
      ctaTexto:
        'Type your flight number and we will tell you, in plain language, whether it leaves on time, when it really lands, and if you are owed money.',
      ctaBoton: 'Check my flight',
    },

    /** Punctuality pages. The copy ALWAYS states the sample size. */
    puntualidad: {
      titulo: (v, ruta) => (ruta ? `On-time performance for flight ${v} (${ruta})` : `On-time performance for flight ${v}`),
      resumen: (r) =>
        `Flight ${r.vuelo} lands on time ${r.porcentajePuntual}% of days, with an average delay of ${r.retrasoMedio} minutes. Measured over ${r.muestras} flights.`,
      sale: 'Lands on time',
      delLosDias: 'of days',
      retrasoMedio: 'Average delay',
      minutos: (n) => `${n} min`,
      muestra: (n) => `Measured over ${n} observed flights`,
      queEsPuntual:
        'We count on time as landing less than 15 minutes late, which is the industry standard.',
      comparacionTitulo: 'Who gets it right more often, the airline or us?',
      comparacion: (c) =>
        `Across ${c.muestras} flights, the time the airline announced was off by an average of ${c.aerolinea} minutes. Our prediction was off by ${c.nuestro}.`,
      honestidad:
        'These numbers come from flights we have measured ourselves, not from a bought database. The more days pass, the more reliable they get.',
      actualizado: 'Last measured:',
      ctaTitulo: 'And how is it doing today?',
      ctaTexto: 'The figures above are the usual behaviour. To see what is happening with this flight today, check it live.',
      ctaBoton: (v) => `See ${v} now`,
      indiceTitulo: 'On-time performance by flight',
      indiceTexto:
        'Flights we have been measuring for a while. Each one shows how often it lands on time, the average delay, and how many flights that is based on.',
      indiceVacio: 'We have not measured enough flights to publish anything yet. It takes several days of data per flight for the number to mean something.',
    },

    /** Las clasificaciones, en inglés. */
    clasificacion: {
      indiceTitulo: 'On-time rankings',
      indiceTexto:
        'Which flights keep their word and which do not, measured by us one arrival at a time. Not what the airline says: what actually happened.',
      indiceVacio:
        'Not enough measurements yet to publish any ranking. They will appear on their own once there are.',
      titulos: {
        'peores-baleares': 'The least punctual flights in the Balearics',
        'mejores-baleares': 'The most punctual flights in the Balearics',
        'peores-canarias': 'The least punctual flights in the Canary Islands',
        'mejores-canarias': 'The most punctual flights in the Canary Islands',
      },
      entradillas: {
        peores:
          'These are the ones that arrive late most often, out of the {deCuantos} flights we track in the area. If you are on one, leave home early.',
        mejores:
          'These are the ones that keep to their schedule, out of the {deCuantos} flights we track in the area. With these you can trust the timetable.',
      },
      resumen: (l, titulo) =>
        `${titulo}: ${l.filas[0].vuelo} tops the list with ${l.filas[0].porcentajePuntual}% on-time arrivals. Chosen from ${l.deCuantos} flights and ${l.vuelosMedidos} measured arrivals.`,
      cabeceras: { puesto: '#', vuelo: 'Flight', ruta: 'Route', puntual: 'On time', retraso: 'Average delay', medido: 'Measured over' },
      vuelosCortos: (n) => `${n} flights`,
      honestidad:
        'How we measure: on time means arriving less than 15 minutes late, the standard the industry uses. A cancelled or diverted flight counts as not on time. Only flights with enough measured arrivals are listed, and each one says how many. Arriving early counts as zero, it does not subtract.',
      deCuantos: (l) => `Chosen from ${l.deCuantos} flights in the area, over ${l.vuelosMedidos} measured arrivals.`,
      ctaTitulo: 'And your flight today?',
      ctaTexto: 'This is the track record. To see what your flight is doing today, look it up.',
      ctaBoton: 'Check my flight',
      verVuelo: (v) => `See ${v}`,
    },

    /**
     * Airline ranking. Real companies are named here, so every line says
     * what it was measured on and what is left out.
     */
    aerolineas: {
      titulos: {
        'aerolineas-baleares': 'Which airline arrives on time most often in the Balearics',
        'aerolineas-canarias': 'Which airline arrives on time most often in the Canaries',
      },
      entradilla:
        'Ranked by the share of arrivals less than 15 minutes late, across {llegadas} arrivals we measured ourselves.',
      cabeceras: {
        puesto: '#',
        aerolinea: 'Airline',
        puntualidad: 'On time',
        retraso: 'Average delay',
        vuelos: 'Flights measured',
      },
      minutos: (n) => (n === 1 ? '1 min' : `${n} min`),
      vuelosYllegadas: (v, l) =>
        `${v} ${v === 1 ? 'flight' : 'flights'} · ${l} ${l === 1 ? 'arrival' : 'arrivals'}`,
      honestidad:
        'Only airlines with at least 3 different flights and 30 measured arrivals are included: with fewer, one bad weekend would reorder the whole table. On time means arriving less than 15 minutes late, the industry standard. A cancelled or diverted flight counts as not on time.',
      sinAtribuir: (n) =>
        n === 1
          ? 'There is 1 measured flight missing here because we are not certain which airline operates it.'
          : `There are ${n} measured flights missing here because we are not certain which airlines operate them.`,
      alcance:
        'This measures flights between the islands and the rest of Spain, not each airline as a whole.',
      ctaTitulo: 'And your flight today?',
      ctaTexto: 'Averages are fine, but you are flying on one particular day.',
      ctaBoton: 'Check my flight',
    },

  ui: {
    progressLabel: (pct, arrival, ciudad) =>
      `${pct}% of the way through · lands around ${arrival}${ciudad ? `, ${ciudad} time` : ''}`,
    progressLanded: 'On the ground',
    realData: (when) => `Real data for this flight, pulled on ${when}`,
    eyebrow: '● demo mode · sample data',
    h1: [
      { text: "How's" },
      { br: true },
      { text: 'your flight', highlight: true },
      { text: ' looking?' },
    ],
    // Igual que en español: prometía decir dónde está el avión ahora mismo, y
    // eso no se puede saber antes del despegue. Se ajusta a lo que sí damos.
    sub: "Skip the airline fine print. We'll tell you what's actually going to happen with your flight, the way a friend who works the ramp would.",
    searchLabel: 'Flight number',
    searchButton: 'Fill me in',
    hint: "Try any flight number — it's a demo.",
    hintAction: (code) => `Use ${code}`,
    switcherTitle: 'Demo mode · tap to see each situation',
    switcherBlurb:
      "Without live data there's no way to make a cancellation or a diversion happen, so here are the ten situations this thing knows how to explain.",
    metaScheduled: 'Scheduled',
    metaDuration: 'Flight time',
    horaDe: (ciudad) => (ciudad ? `${ciudad} time` : 'local time'),
    metaTerminal: 'Terminal',
    metaGate: 'Gate',
    metaDelay: "Delay so far",
    noDelay: 'None',
    rotationTitle: "🧭 Where your plane's been today",
    loading: 'Looking up your flight…',
    errorTitle: 'We got lost',
    errorRetry: 'Try again',
    waitlistTitle: 'Want this for your next flight?',
    waitlistText:
      "Leave us your email and we'll write when there is something worth saying: new features and useful alerts. No spam, no weekly newsletter.",
    waitlistPlaceholder: 'you@email.com',
    waitlistButton: 'Notify me',
    waitlistEmailLabel: 'Your email',
    waitlistSending: 'Signing you up…',
    waitlistError: "We couldn't sign you up. Try again in a moment.",
    waitlistThanks: "You're in! We'll write when there is news 🎉",
    waitlistPurpose: "We'll only email you about news from the project.",
    waitlistMarketing: 'Also send me flight tips and the occasional recommendation.',
    waitlistLegalBefore: 'Unsubscribe anytime. More in our ',
    waitlistLegalLink: 'privacy policy',
    waitlistLegalAfter: '.',
    shareButton: 'Share this flight',
    shareCopied: 'Link copied',
    shareText: (code, from, to) => `See how ${code} is doing: ${from} → ${to}`,
    planTitle: "What's your part in this?",
    planBlurb: "Two questions and we'll tell you exactly when to leave home.",
    planFlying: "I'm flying",
    planPicking: "I'm picking someone up",
    planBack: '← Back',
    /**
     * Error messages, by key.
     *
     * Golden rule: never mention quotas, plans or providers to the user. Not
     * being able to look up a flight is our problem, not theirs. Tell them
     * what happened and what they can do, nothing else.
     */
    errors: {
      invalid_code: "That doesn't look like a flight number. Try something like AA1732.",
      not_found: (code) =>
        `We couldn't find flight ${code ?? ''} for today. Check the number, or it may not be flying today.`.replace('  ', ' '),
      rate_limited: "You're going too fast. Wait a minute and try again.",
      provider_error: "We can't look up flights right now. Please try again later.",
      network: "We couldn't connect. Check your connection and try again.",
    },
    footer: 'IsItLate? — demo on sample data · not wired up to a live flight provider yet',
    footerLive: 'IsItLate? · Flight data by AeroDataBox',
    footerPrivacy: 'Privacy policy',
    footerGuias: 'Guides',
    footerPuntualidad: 'On-time records',
    footerClasificacion: 'Rankings',
    footerTerms: 'Legal notice',
    years: (n) => `${n.toLocaleString('en-US')} yrs`,
  },

  /**
   * "I'm flying" mode. The other side of pick-up mode: same question, seen
   * from whoever has to catch the plane.
   */
  departure: {
    title: 'When should I leave home?',
    blurb: 'So you get there in time, without the sprint.',
    travelLabel: 'How long does it take you to reach the airport?',
    travelUnit: 'minutes',
    travelHelp: 'A rough guess is fine. Your door to the terminal door.',
    bagsLabel: 'Checking a bag?',
    bagsYes: "Yes, I'm checking",
    bagsNo: 'Carry-on only',
    airportLabel: 'At the airport by',
    submit: 'Tell me when',
    again: 'Change the details',
    answer: (hora) => `Leave at ${f.time(hora)}`,
    answerNow: 'Leave right now',
    answerLate: (min) => `You're running late: you should have left ${f.duration(min)} ago`,
    margin: (min) => `You have ${f.duration(min)} before you need to go.`,
    explain: (x) =>
      `Your flight leaves at ${f.time(x.salida)}. ${x.conMaleta ? 'With a bag to check, best' : 'Best'} to be at the airport by ${f.time(x.enElAeropuerto)}, which is ${f.duration(x.antelacion)} ahead. And you're ${f.duration(x.trayectoMin)} away.`,
    moved: (programada, nueva) =>
      `👀 Heads up: your flight was at ${f.time(programada)} and the airline moved it to ${f.time(nueva)}. This time already accounts for the delay, so no need to get up early for nothing.`,
    estimateNote:
      'Airport timings are deliberately cautious: missing a flight costs far more than twenty minutes at the gate.',
  },

  /**
   * Pick-up mode. The feature that sets us apart from flight apps: they talk
   * to the passenger, this talks to whoever is waiting for them.
   */
  pickup: {
    cta: "I'm picking someone up",
    title: 'When should I leave?',
    blurb: 'Two questions and we\'ll tell you exactly when to get in the car.',
    travelLabel: 'How long does it take you to reach the airport?',
    travelUnit: 'minutes',
    travelHelp: 'A rough guess is fine. Your door to the arrivals door.',
    bagsLabel: 'Any checked bags?',
    bagsYes: 'Yes, checked',
    bagsNo: 'Carry-on only',
    submit: 'Tell me when',
    again: 'Change the details',
    answer: (hora) => `Leave at ${f.time(hora)}`,
    answerNow: 'Leave right now',
    answerLate: (min) => `You're running late: you should have left ${f.duration(min)} ago`,
    explain: (x) =>
      `Their plane lands around ${f.time(x.aterriza)}. Between taxiing, walking${x.conMaleta ? ' and baggage claim' : ''}, they'll come through arrivals around ${f.time(x.salePorLlegadas)}. And you're ${f.duration(x.trayectoMin)} away.`,
    gap: (min, prometida, prevista) =>
      `👀 Heads up: the airline says ${f.time(prometida)}, but the flight data points to ${f.time(prevista)}. That's ${f.duration(min)} you'd have spent standing in arrivals.`,
    margin: (min) => `You have ${f.duration(min)} before you need to go.`,
    terminalLabel: 'Time inside the terminal',
    estimateNote:
      'Airport timings are deliberately cautious: better you wait five minutes than the person landing does.',
    unavailable: "We don't have an arrival time for this flight yet, so we can't work it out.",
  },

  tag: {
    tookOff: (t, delay) => `Took off · ${f.time(t)}${delay ? ` (+${delay} min)` : ''}`,
    landed: (t) => `🛬 Landed · ${f.time(t)}`,
    inFlight: () => '✈️ In the air right now',
    inFlightEta: (t) => `✈️ In the air, lands around ${f.time(t)}`,
    pending: () => 'Still to come',
    layover: (min) => `${min} min on the ground`,
    overnight: () => '🌙 Sat here overnight',
    divertedHere: (why) => `↩️ Diverted here — ${why}`,
    yourFlight: () => '🎯 Your flight',
    yourFlightAirborne: () => '✈️ Your flight, in the air',
  },

  scenarios: {
    boarding: 'Boarding',
    late: 'Running late',
    risk: 'Could go sideways',
    onTime: "You're good",
    parked: 'Already here',
    overnight: 'Slept here',
    gone: 'Already left',
    unassigned: 'No plane yet',
    diverted: 'Diverted',
    canceledUncertain: 'Unconfirmed cancellation',
    canceled: 'Canceled',
  },

  verdict: {
    boarding: (fl, x) => ({
      badge: x.phase === 'gateClosed' ? 'Gate closed' : 'Boarding',
      emoji: x.phase === 'gateClosed' ? '🚪' : '🧳',
      title:
        x.phase === 'gateClosed'
          ? "Gate's closed — your plane is about to push back"
          : 'They’re boarding now',
      text:
        x.predictedDelayMin >= 15
          ? `You're leaving right about on time, but keep an eye on the arrival: the airline says one thing and the flight data says ${f.duration(x.predictedDelayMin)} later.`
          : 'Everything lines up, no surprises in sight. Have a good flight.',
      advice:
        fl.departure.gate && x.phase !== 'gateClosed'
          ? `Gate ${fl.departure.gate}. Don't dawdle.`
          : null,
    }),
    // Two different situations, and the card shows the aircraft model right
    // below: saying "no aircraft assigned" next to "Airbus A330" contradicts
    // itself. Knowing the model is not knowing which tail number.
    unassigned: (fl) => ({
      badge: 'Not known yet',
      emoji: '🕐',
      title: fl.aircraft?.model
        ? "We know the aircraft type, just not which one"
        : "Nobody knows which plane you're getting yet",
      text: fl.aircraft?.model
        ? `You'll be flying an ${fl.aircraft.model}, but the airline hasn't published the tail number yet — and that's what we'd need to trace that specific plane and see where it is right now. What we can tell you is how this flight usually behaves.`
        : "The airline hasn't assigned an aircraft to this flight yet, so we can't trace its day. You're not leaving empty-handed though: below is how this flight normally behaves.",
      advice: LEGAL_COMPLETO
        ? "Leave your email and we'll ping you the second there's a plane on it."
        : 'Check back closer to departure: that\'s when the gate, the terminal and any real delays show up.',
    }),

    canceled: (fl) => ({
      badge: 'Canceled',
      emoji: null,
      title: 'Your flight is canceled',
      text: `${fl.airline} canceled the ${f.time(fl.departure.scheduled)} ${fl.code}. Get on the phone or the app to rebook — they have to either put you on another flight or give you your money back.`,
      advice: 'Screenshot your boarding pass and keep every email from the airline. That is the first thing they ask for.',
    }),

    canceledUncertain: (fl) => ({
      badge: 'Might be canceled',
      emoji: null,
      title: "We're seeing a cancellation, but it isn't official",
      text: `Something is telling us ${fl.code} got canceled, but the airline hasn't confirmed it. We're not going to scare you over nothing, and we're not going to let you get stranded either.`,
      advice: 'Call the airline before you head to the airport.',
    }),

    diverted: (fl, x) => ({
      badge: 'Plane diverted',
      emoji: '↩️',
      title: 'Your plane got diverted on the way here',
      text: `The aircraft that's supposed to fly you ended up at a different airport, and it still has to get here first. That means a long delay: it's ${f.duration(fl.delayMin)} behind already.`,
      advice: `The airline moved your departure to ${f.time(x.departure)}. Confirm it before you leave.`,
    }),

    gone: (fl, x) => ({
      badge: x.landed ? 'Already landed' : 'Already left',
      emoji: x.landed ? '🛬' : '✈️',
      title: x.landed ? 'This flight is already on the ground' : 'This flight has already left',
      text: x.landed
        ? `${fl.code} is on the ground. If you're picking somebody up, go ahead and head down to arrivals.`
        : `It pushed back at ${f.time(x.departure)}${fl.delayMin > 0 ? `, ${f.duration(fl.delayMin)} late` : ''}. ${fl.estimate ? `Lands around ${f.time(fl.estimate.from)}` : "It's in the air"}.`,
      advice: null,
    }),

    overnight: (fl, x) => ({
      badge: "You're good",
      emoji: '😴',
      title: 'Your plane slept here',
      text: "This is the aircraft's first flight of the day, so it isn't inheriting anybody else's bad morning. That's about as close to a guarantee as aviation gets.",
      advice: `Leave on your normal schedule — that ${f.time(x.departure)} departure is solid.`,
    }),

    parked: (fl, x) => ({
      badge: "You're good",
      emoji: '🛬',
      title: 'Your plane is already here, parked',
      text: `It's on the ground in ${fl.route.from.city} with time to spare before it leaves with you. Nothing upstream can mess this up — all that's left is cleaning and boarding.`,
      advice: `Head to the airport on your usual schedule for the ${f.time(x.departure)} departure.`,
    }),

    late: (fl, x) => ({
      badge: 'Probably, yeah',
      emoji: '✈️',
      title: "Heads up: this one's likely running late",
      text: `Your plane still has ${f.duration(x.pending, 'leg', 'legs')} to fly before it comes to get you, and it's already ${f.plural(fl.delayMin)} behind for the day.`,
      advice: fl.estimate
        ? `Our call is you'll actually push back between ${f.time(fl.estimate.from)} and ${f.time(fl.estimate.to)}. No need to be at the airport before ${f.time(x.leaveBy)}.`
        : null,
    }),

    risk: (fl, x) => ({
      badge: 'Could go sideways',
      emoji: '🤔',
      title: "Fine so far, but I'd keep an eye on it",
      text: `Your plane is inbound and ${
        x.tightTurnaround
          ? `the turn here is only ${f.duration(fl.turnaroundMin)}, which doesn't leave much room`
          : `it's carrying ${f.duration(fl.delayMin)} of delay`
      }. Nothing dramatic yet, but this is the kind that goes sideways at the last minute.`,
      advice: `Check back before you leave the house, around ${f.time(x.checkBackAt)}.`,
    }),

    onTime: (fl, x) => ({
      badge: "You're good",
      emoji: '👌',
      title: "Everything says you're leaving on time",
      text: `Your plane is on its way in${x.inboundFrom ? ` from ${x.inboundFrom}` : ''} with nothing dragging behind it.${
        fl.turnaroundMin != null
          ? ` It gets ${f.duration(fl.turnaroundMin)} on the ground here, plenty to turn it around.`
          : ''
      }`,
      advice: `Leave on your usual schedule for the ${f.time(x.departure)} departure.`,
    }),
  },

  panel: {
    boarding: (fl, x) => ({
      label: '🔮 Our call',
      cards: [
        { k: 'Airline says you land at', v: f.time(fl.arrival.revised ?? fl.arrival.scheduled) },
        { k: 'We say', v: f.time(fl.arrival.predicted), accent: true },
      ],
      note:
        x.predictedDelayMin >= 15
          ? `The airline hasn't moved its number yet, but the flight data says ${f.duration(x.predictedDelayMin)} later. If somebody's picking you up, give them a heads up.`
          : 'Airline and flight data agree. Nothing to watch here.',
    }),
    parked: (fl, x) => ({
      label: '☕ In the meantime',
      cards: [
        { k: 'Parked since', v: f.time(fl.parkedSince) },
        { k: "Waiting on you for", v: f.duration(x.waitingMin), accent: true },
      ],
      note: "Your plane is taking a nap at the gate. That's the best news we know how to give.",
    }),

    overnight: (fl) => ({
      label: "🌙 Yesterday's baggage",
      cards: [
        { k: 'Last time it flew', v: fl.lastFlewAt },
        { k: "Delay it's inheriting", v: 'None', accent: true },
      ],
      note: "Whatever went wrong yesterday stayed in yesterday. Your plane starts the day fresh, and it starts it with you.",
    }),

    onTime: (fl) => ({
      label: '⏱️ How much room it has',
      cards: [
        { k: 'Needs to turn around', v: f.duration(fl.minTurnaroundMin) },
        { k: 'Actually gets', v: f.duration(fl.turnaroundMin), accent: true },
      ],
      note: `That's ${fl.turnaroundMin - fl.minTurnaroundMin} minutes to spare — enough to clean the cabin, fuel up, and let the captain grab a coffee.`,
    }),

    risk: (fl, x) => ({
      label: '👀 The number to watch',
      cards: [
        { k: 'If it lands before', v: f.time(fl.tippingPoint) },
        { k: 'You leave on time', v: f.time(x.departure), accent: true },
      ],
      note: "That's the exact moment your evening gets decided. We'll watch it so you don't have to.",
    }),

    late: (fl, x) => ({
      label: '🔮 Our call',
      cards: [
        { k: 'Airline says', v: f.time(x.departure) },
        { k: 'We say', v: `${f.time(fl.estimate.from)} – ${f.time(fl.estimate.to)}`, accent: true },
      ],
      note: null,
    }),

    diverted: (fl, x) => ({
      label: '🗺️ The detour it took',
      cards: [
        { k: 'Extra miles flown', v: f.distance(fl.extraKm) },
        { k: 'New departure', v: f.time(x.departure), accent: true },
      ],
      note: 'Your plane went sightseeing without you. Nobody else was going to tell you that straight.',
    }),

    unassigned: (fl, x) => ({
      label: '📊 How this flight usually behaves',
      cards: [
        { k: 'Leaves on time', v: `${x.punctuality}% of days`, accent: true },
        { k: 'Average delay', v: x.avgDelay > 0 ? `+${x.avgDelay} min` : 'None' },
      ],
      strip: {
        caption: 'Last 7 days',
        days: x.days,
        legend: { onTime: 'On time (under 15 min)', late: 'Delayed' },
      },
      note: "We don't know which plane you're getting yet, but we do know how this flight normally behaves. Once the airline assigns an aircraft, we'll walk you through its whole day.",
    }),

    canceledUncertain: (fl) => ({
      label: '📡 How fresh this is',
      cards: [
        { k: 'Last checked', v: `${fl.lastCheckedMin} min ago` },
        { k: 'Official status', v: 'Unconfirmed', accent: true },
      ],
      note: "We'd rather tell you we're not sure than scare you over nothing or strand you at the airport.",
    }),

    /**
     * Estados Unidos NO tiene equivalente al 261/2004: no hay compensación por
     * cancelar. Lo que sí hay desde 2024 es la norma del DOT que obliga al
     * reembolso automático en efectivo, sea cual sea el motivo. Traducir el
     * panel europeo aquí sería prometer un dinero que no existe.
     */
    canceled: () => ({
      label: "⚖️ What you're owed",
      cards: [
        { k: 'Cash refund', v: 'Automatic', accent: true },
        { k: 'Card refunds within', v: '7 business days' },
      ],
      note: "Federal rules say a canceled flight means an automatic refund to your original payment method — cash, not a voucher — no forms and no phone calls, whatever the reason for the cancellation. Heads up: unlike Europe, the US has no payout on top of that. You get your money back, not a check for your trouble.",
    }),

    gone: (fl, x) => ({
      label: "🚪 If you're picking someone up",
      cards: [
        { k: 'Lands around', v: f.time(fl.estimate.from) },
        { k: 'Out the doors by', v: f.time(x.gateOutAt), accent: true },
      ],
      note: `Landing isn't getting out. There's taxi time, deplaning, and the hike through the terminal. Add ${f.duration(x.bagsMin)} if they checked a bag. Picking them up? We'll tell you when to leave, just below.`,
    }),
  },
}
