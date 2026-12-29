import { FORMATTERS } from './format.js'
import { LEGAL, LEGAL_COMPLETO, LISTA_ESPERA_ACTIVA } from '../data/legal.js'

const f = FORMATTERS.es

export default {
  code: 'es',
  htmlLang: 'es',
  documentTitle: 'IsItLate? — ¿Cómo va tu vuelo?',
  label: 'Español',

  privacy: {
    title: 'Política de privacidad',
    updated: 'Última actualización:',
    draftTitle: 'Borrador sin completar',
    draftBody:
      'Faltan los datos del responsable del tratamiento en src/data/legal.js. Esta página no debe publicarse así: una política incompleta aparenta cumplimiento sin cumplir.',
    sections: [
      {
        h: 'Quién trata tus datos',
        body: [
          `Responsable: ${LEGAL.titular || '[COMPLETAR: nombre o razón social]'} (NIF ${LEGAL.nif || '[COMPLETAR]'}), con domicilio en ${LEGAL.direccion || '[COMPLETAR]'}.`,
          `Puedes escribirnos a ${LEGAL.email || '[COMPLETAR: email de contacto]'} para cualquier cosa relacionada con tus datos.`,
        ],
      },
      {
        h: 'Qué recogemos',
        body: LISTA_ESPERA_ACTIVA
          ? ['Solo lo que nos dejas en el formulario, y nada más:']
          : [
              'Ahora mismo, nada que te identifique. No hay registro, no hay cuentas y no hay formularios: entras, escribes un número de vuelo y te vas.',
              'Si algún día añadimos una lista de correo, esta página lo dirá antes de que puedas apuntarte.',
            ],
        list: LISTA_ESPERA_ACTIVA
          ? [
              'Tu dirección de email.',
              'Si aceptaste recibir además consejos y recomendaciones, o no.',
              'La fecha y hora en que lo aceptaste, y el idioma en que navegabas.',
            ]
          : null,
      },
      {
        h: 'Qué pasa cuando buscas un vuelo',
        body: [
          'Tu dirección IP se usa durante unos segundos para evitar que alguien machaque la web con búsquedas automáticas. No se guarda en ninguna base de datos ni se asocia a lo que buscaste.',
          'El número de vuelo viaja a nuestro proveedor de datos aeronáuticos para poder consultarlo. Él no recibe absolutamente nada sobre ti: le preguntamos por aviones, no por personas.',
          'Guardamos las horas de ese vuelo en nuestra base de datos para poder medir si acertamos más que la aerolínea. Son datos públicos del vuelo —a qué hora salió, a qué hora llegó— y no van unidos a ninguna persona: es imposible saber quién lo consultó.',
        ],
      },
      {
        h: 'Lo que NO hacemos',
        body: [
          'No usamos cookies. Ni de seguimiento, ni de analítica, ni pixeles de redes sociales. Por eso no verás ningún cartel pidiéndote permiso para nada: no hay nada que permitir.',
          'No sabemos quién eres cuando entras y no te seguimos por otras webs.',
          'Sí contamos cuántas visitas recibe la web, con Cloudflare Web Analytics. No pone cookies, no guarda tu dirección IP y no construye ningún perfil tuyo: solo suma páginas vistas. Es la única forma que tenemos de saber si esto le sirve a alguien.',
          'Guardamos en tu navegador el idioma que elegiste, para no volver a preguntártelo. Eso no sale de tu dispositivo, no identifica a nadie y por eso no necesita consentimiento.',
        ],
      },
      {
        h: 'Dónde está alojada la web',
        body: [
          'En Cloudflare, una empresa estadounidense con servidores repartidos por el mundo, que actúa como encargada del tratamiento. Las transferencias fuera del Espacio Económico Europeo se amparan en las cláusulas contractuales tipo aprobadas por la Comisión Europea.',
          'Cloudflare ve las conexiones a la web, como cualquier alojamiento. No le damos ningún dato personal nuestro ni tuyo más allá de eso.',
        ],
      },
      {
        h: 'Cuánto tiempo guardamos las cosas',
        body: LISTA_ESPERA_ACTIVA
          ? [
              'Tu email, hasta que te des de baja o nos pidas que lo borremos. Si el proyecto no sale adelante, lo eliminamos y te lo comunicamos antes.',
              'Los datos de vuelos no caducan, pero tampoco identifican a nadie.',
            ]
          : [
              'De ti, nada, porque no guardamos nada tuyo.',
              'Los datos de vuelos se conservan para medir nuestro acierto, y no identifican a nadie.',
            ],
      },
      {
        h: 'Con quién los compartimos',
        body: LISTA_ESPERA_ACTIVA
          ? LEGAL.proveedorEmail
            ? [
                `Con nuestro proveedor de correo, ${LEGAL.proveedorEmail}, que los trata por cuenta nuestra y solo para enviarte los emails que aceptaste.`,
                'Con nadie más. No vendemos ni cedemos datos a terceros.',
                'El proveedor de datos de vuelo no recibe ningún dato tuyo.',
              ]
            : [
                'Con nadie. Tu email está en nuestra propia base de datos y no ha salido de ahí.',
                'Todavía no hemos contratado ningún servicio de envío de correos. El día que lo hagamos, esta página lo dirá con su nombre ANTES de que recibas nada.',
                'No vendemos ni cedemos datos a terceros.',
              ]
          : [
              'Con nadie. No vendemos ni cedemos datos, entre otras cosas porque no tenemos ninguno que vender.',
            ],
      },
      {
        h: 'Tus derechos',
        body: [
          'Puedes pedirnos acceder a tus datos, rectificarlos, suprimirlos, oponerte al tratamiento, limitarlo o llevártelos a otro sitio. Basta con escribirnos al email de arriba.',
          'Si algún día te apuntas a nuestros correos, todos llevarán un enlace para darte de baja en un clic.',
          'Y si crees que no lo hemos hecho bien, puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es).',
        ],
      },
    ],
  },

  /**
   * Aviso legal y condiciones de uso.
   *
   * Lo exige la LSSI en cuanto una web tiene actividad económica, y esta va a
   * tenerla por afiliación. Pero la sección que de verdad importa es la de
   * responsabilidad: esta web da ESTIMACIONES sobre vuelos, y alguien puede
   * perder uno. Decir con todas las letras que la fuente oficial es la
   * aerolínea no es letra pequeña para escaquearse: es exactamente lo que
   * hay que decirle a la gente para que no se fíe más de la cuenta.
   */
  terms: {
    title: 'Aviso legal y condiciones de uso',
    updated: 'Última actualización:',
    draftTitle: 'Borrador sin completar',
    draftBody:
      'Faltan los datos del titular en src/data/legal.js. Esta página no debe publicarse así.',
    sections: [
      {
        h: 'Quién está detrás de esta web',
        body: [
          `Esta web, isitlate.app, es responsabilidad de ${LEGAL.titular || '[COMPLETAR]'}, con NIF ${LEGAL.nif || '[COMPLETAR]'} y domicilio en ${LEGAL.direccion || '[COMPLETAR]'}.`,
          `Para cualquier cosa: ${LEGAL.email || '[COMPLETAR]'}.`,
        ],
      },
      {
        h: 'Qué es IsItLate? y, sobre todo, qué no es',
        body: [
          'Es un servicio gratuito que lee datos públicos de vuelos y te los cuenta en lenguaje normal, con una estimación propia de a qué hora va a pasar lo que tenga que pasar.',
          'NO es una fuente oficial. La información oficial de tu vuelo la tienen tu aerolínea y tu aeropuerto, y es la que manda siempre.',
          'Nuestras predicciones son cálculos. A veces acertamos más que la aerolínea, que es justo la gracia, y a veces nos equivocamos.',
        ],
      },
      {
        h: 'Esto es importante: no te quedes solo con lo que te digamos',
        body: [
          'No tomes la decisión de a qué hora salir de casa, ni ninguna otra que te pueda costar un vuelo, basándote únicamente en lo que leas aquí.',
          'Confirma siempre con tu aerolínea antes de moverte. Si lo que dice la aerolínea y lo que decimos nosotros no coinciden, haz caso a la aerolínea.',
        ],
      },
      {
        h: 'De dónde salen los datos',
        body: [
          'Los datos de vuelo proceden de AeroDataBox. No controlamos su exactitud, su disponibilidad ni cuándo se actualizan, y puede haber errores, huecos o retrasos en la información.',
          'Las horas de ir al aeropuerto o salir de casa que sugerimos son orientativas y están calculadas con medias, no con tu aeropuerto, tu día ni tu cola de seguridad concreta.',
        ],
      },
      {
        h: 'Responsabilidad',
        body: [
          'El servicio se ofrece gratis y tal como está, sin garantía de que funcione siempre, de que esté disponible ni de que acierte.',
          'No respondemos de los daños o perjuicios derivados de decisiones tomadas a partir de la información de esta web, ni de interrupciones del servicio o fallos del proveedor de datos.',
          'Esto no limita las responsabilidades que la ley no permite limitar, ni los derechos que te correspondan como consumidor.',
        ],
      },
      {
        h: 'Enlaces a otras webs y comisiones',
        body: [
          'Esta web puede incluir enlaces a servicios de terceros (reclamaciones de compensación, alojamiento, tarjetas de datos y similares). Cuando sea así, algunos de esos enlaces pueden ser de afiliación: si contratas algo a través de ellos, nosotros cobramos una comisión y tú no pagas de más.',
          'Lo decimos porque hay que decirlo y porque es lo justo: esa comisión no cambia ni una coma de lo que te contamos sobre tu vuelo. Si tu vuelo va bien, te diremos que va bien aunque no cobremos nada.',
          'No respondemos de lo que haya en esas webs de terceros, que tienen sus propias condiciones.',
        ],
      },
      {
        h: 'Propiedad intelectual',
        body: [
          'Los textos, el diseño y el código de esta web son de su titular. Los datos de vuelo pertenecen a su fuente.',
          'Puedes compartir los enlaces libremente, faltaría más: están hechos para eso.',
        'Las estadísticas de puntualidad son cosa nuestra: las medimos vuelo a vuelo y el cálculo es propio. Puedes consultarlas y citarlas nombrando la fuente y enlazando a la página. Lo que no puedes es copiarlas en bloque para montar otro servicio, porque detrás hay historiales de un proveedor cuyas condiciones no nos dejan repartirlos.',
        ],
      },
      {
        h: 'Ley aplicable',
        body: [
          'Estas condiciones se rigen por la legislación española.',
        ],
      },
    ],
  },

    /**
     * Compensación europea. El texto más delicado de la web: habla de dinero.
     *
     * Nunca dice «te deben». Dice «suele dar derecho», porque no podemos
     * saber si hubo circunstancias extraordinarias, que es lo que exime a la
     * aerolínea. Prometer de más aquí le cuesta a alguien una tarde.
     */
    compensacion: {
      titulo: '⚖️ Puede que te deban dinero',
      porRetraso:
        'Este vuelo llega con tres horas o más de retraso. En ese caso el reglamento europeo suele dar derecho a una compensación, y es dinero aparte del billete: no te lo descuentan de nada.',
      porCancelacion:
        'Este vuelo está cancelado. El reglamento europeo suele dar derecho a una compensación, además de la devolución del billete o de un vuelo alternativo.',
      reducida:
        'Son 300 € y no 600 porque el retraso se queda por debajo de las cuatro horas: en vuelos largos fuera de la Unión Europea la cantidad se reduce a la mitad.',
      puedesSolo:
        'Puedes reclamarlo tú mismo y gratis, escribiendo a la aerolínea. Tienes hasta cinco años para hacerlo en España, así que no corre tanta prisa como parece.',
      tambienSolo:
        'También puedes reclamarlo tú mismo y gratis escribiendo a la aerolínea. Quien lo lleva por ti se queda un porcentaje de lo que consiga, a cambio de que no te comas el papeleo.',
      boton: (quien) => `Reclamar con ${quien}`,
      aviso:
        'Orientativo. No se cobra si la causa fue una circunstancia extraordinaria —temporal, huelga de controladores, cierre del espacio aéreo— ni, en cancelaciones, si te avisaron con más de 14 días de antelación.',
    },

    /**
     * Tarjeta de datos. Tono bajo a propósito: es un apaño útil, no una
     * noticia. Y se dice que es de pago, que no cueste trabajo entenderlo.
     */
    datos: {
      titulo: (ciudad) => `📶 En ${ciudad || 'tu destino'} tu móvil no navega gratis`,
      texto:
        'Fuera de la Unión Europea tu tarifa deja de funcionar como en casa, y el roaming de tu operadora suele costar un disparate. Una tarjeta eSIM se activa desde el móvil en cinco minutos y no hay que cambiar nada físico.',
      enlace: (quien) => `Ver tarifas de datos en ${quien} →`,
    },

    /**
     * Traslado al llegar. El texto dice también cuándo NO hace falta, que es
     * lo que lo separa de un anuncio.
     */
    traslado: {
      titulo: (ciudad) => `🚕 ¿Y del aeropuerto a ${ciudad || 'tu destino'}?`,
      texto:
        'Si llegas de noche, con maletas o sois varios, dejarlo reservado antes te ahorra la cola de taxis a horas raras y sabes el precio de antemano. Si viajas ligero y hay tren o metro, probablemente no te haga falta.',
      enlace: (quien) => `Ver traslados en ${quien} →`,
    },

    /** Textos del contenedor de guías. Las guías están en src/content/. */
    guias: {
      updated: 'Última actualización:',
      indiceTitulo: 'Guías',
      indiceTexto:
        'Lo que de verdad te corresponde cuando un vuelo se tuerce, explicado como te lo contaría un amigo que se lo sabe. Sin letra pequeña y diciendo también cuándo no te deben nada.',
      reclamaTitulo: '⚖️ ¿Y si te ha pasado a ti?',
      ctaTitulo: '¿Y tu vuelo de hoy, cómo va?',
      ctaTexto:
        'Pon tu número de vuelo y te decimos en lenguaje normal si sale a su hora, cuándo aterriza de verdad y si te deben dinero.',
      ctaBoton: 'Mirar mi vuelo',
    },

    /**
     * Páginas de puntualidad. Los textos dicen SIEMPRE sobre cuántos vuelos
     * se ha medido: un porcentaje sin muestra es un número sin sentido.
     */
    puntualidad: {
      titulo: (v, ruta) => (ruta ? `Puntualidad del vuelo ${v} (${ruta})` : `Puntualidad del vuelo ${v}`),
      resumen: (r) =>
        `El ${r.vuelo} llega puntual el ${r.porcentajePuntual}% de los días, con ${r.retrasoMedio} minutos de retraso medio. Medido sobre ${r.muestras} vuelos.`,
      sale: 'Llega puntual',
      delLosDias: 'de los días',
      retrasoMedio: 'Retraso medio',
      minutos: (n) => `${n} min`,
      muestra: (n) => `Medido sobre ${n} vuelos observados`,
      queEsPuntual:
        'Contamos como puntual llegar con menos de 15 minutos de retraso, que es el criterio que usa el sector.',
      comparacionTitulo: '¿Quién acierta más, la aerolínea o nosotros?',
      comparacion: (c) =>
        `En ${c.muestras} vuelos, la hora que anunciaba la aerolínea se desvió de media ${c.aerolinea} minutos de la real. Nuestra predicción se desvió ${c.nuestro}.`,
      honestidad:
        'Estos números salen de los vuelos que hemos ido midiendo nosotros, no de una base de datos comprada. Cuantos más días pasan, más fiables son.',
      actualizado: 'Última medición:',
      ctaTitulo: '¿Y hoy cómo va?',
      ctaTexto: 'Lo de arriba es el comportamiento habitual. Para saber qué pasa hoy con este vuelo, míralo en directo.',
      ctaBoton: (v) => `Ver el ${v} ahora`,
      indiceTitulo: 'Puntualidad por vuelo',
      indiceTexto:
        'Vuelos que llevamos tiempo midiendo. Cada ficha dice con qué frecuencia llega puntual y cuánto se retrasa de media, y sobre cuántos vuelos está medido.',
      indiceVacio: 'Todavía no hemos medido suficientes vuelos como para publicar nada. Hacen falta varios días de datos por vuelo para que el número signifique algo.',
    },

    /**
     * Las clasificaciones. El titular dice siempre entre cuántos vuelos se
     * ha elegido y sobre cuántas mediciones: un «top 10» sin eso es una
     * acusación, no un dato.
     */
    clasificacion: {
      indiceTitulo: 'Clasificaciones de puntualidad',
      indiceTexto:
        'Qué vuelos cumplen y cuáles no, medido por nosotros vuelo a vuelo. No es lo que dice la aerolínea: es lo que pasó.',
      indiceVacio:
        'Todavía no hay mediciones suficientes para publicar ninguna clasificación. Aparecerán solas cuando las haya.',
      titulos: {
        'peores-baleares': 'Los vuelos menos puntuales de Baleares',
        'mejores-baleares': 'Los vuelos más puntuales de Baleares',
        'peores-canarias': 'Los vuelos menos puntuales de Canarias',
        'mejores-canarias': 'Los vuelos más puntuales de Canarias',
      },
      entradillas: {
        peores:
          'Estos son los que más veces llegan tarde, de los {deCuantos} vuelos que llevamos midiendo en la zona. Si vuelas en alguno, sal de casa con margen.',
        mejores:
          'Estos son los que mejor cumplen, de los {deCuantos} vuelos que llevamos midiendo en la zona. Con estos puedes fiarte del horario.',
      },
      resumen: (l, titulo) =>
        `${titulo}: ${l.filas[0].vuelo} encabeza la lista con un ${l.filas[0].porcentajePuntual}% de llegadas puntuales. Elegidos entre ${l.deCuantos} vuelos y ${l.vuelosMedidos} llegadas medidas.`,
      cabeceras: { puesto: '#', vuelo: 'Vuelo', ruta: 'Ruta', puntual: 'Llega puntual', retraso: 'Retraso medio', medido: 'Medido sobre' },
      vuelosCortos: (n) => `${n} vuelos`,
      honestidad:
        'Cómo se mide: puntual es llegar con menos de 15 minutos de retraso, que es el criterio que usa el sector. Un vuelo cancelado o desviado cuenta como no puntual. Solo entran vuelos con suficientes llegadas medidas, y cada uno dice cuántas son. Llegar antes de hora cuenta como cero, no resta.',
      deCuantos: (l) => `Elegidos entre ${l.deCuantos} vuelos de la zona, sobre ${l.vuelosMedidos} llegadas medidas.`,
      ctaTitulo: '¿Y tu vuelo de hoy?',
      ctaTexto: 'Esto es el historial. Para saber qué hace tu vuelo hoy, búscalo.',
      ctaBoton: 'Buscar mi vuelo',
      verVuelo: (v) => `Ver el ${v}`,
    },

    /**
     * Clasificación por aerolínea. Aquí se nombra a empresas reales, así que
     * cada frase dice sobre qué se ha medido y qué queda fuera.
     */
    aerolineas: {
      titulos: {
        'aerolineas-baleares': 'Qué aerolínea llega más puntual a Baleares',
        'aerolineas-canarias': 'Qué aerolínea llega más puntual a Canarias',
      },
      entradilla:
        'Ordenadas por el porcentaje de llegadas con menos de 15 minutos de retraso, sobre {llegadas} llegadas medidas por nosotros.',
      cabeceras: {
        puesto: '#',
        aerolinea: 'Aerolínea',
        puntualidad: 'Llega puntual',
        retraso: 'Retraso medio',
        vuelos: 'Vuelos medidos',
      },
      minutos: (n) => (n === 1 ? '1 min' : `${n} min`),
      vuelosYllegadas: (v, l) =>
        `${v} ${v === 1 ? 'vuelo' : 'vuelos'} · ${l} ${l === 1 ? 'llegada' : 'llegadas'}`,
      honestidad:
        'Solo entran aerolíneas con al menos 3 vuelos distintos y 30 llegadas medidas: con menos, un mal fin de semana cambiaría el orden entero. Puntual quiere decir llegar con menos de 15 minutos de retraso, que es el criterio del sector. Un vuelo cancelado o desviado cuenta como no puntual.',
      sinAtribuir: (n) =>
        n === 1
          ? 'Hay 1 vuelo medido que no aparece aquí porque no sabemos con certeza de qué aerolínea es.'
          : `Hay ${n} vuelos medidos que no aparecen aquí porque no sabemos con certeza de qué aerolínea son.`,
      alcance:
        'Esto mide lo que vuela entre las islas y el resto de España, no toda la operación de cada aerolínea.',
      ctaTitulo: '¿Y tu vuelo de hoy?',
      ctaTexto: 'Las medias están muy bien, pero tú vuelas un día concreto.',
      ctaBoton: 'Mirar mi vuelo',
    },

  ui: {
    progressLabel: (pct, llegada, ciudad) =>
      `${pct}% del tiempo de vuelo · aterriza sobre las ${llegada}${ciudad ? `, hora de ${ciudad}` : ''}`,
    progressLanded: 'Ya en tierra',
    realData: (when) => `Datos reales de este vuelo, consultados el ${when}`,
    eyebrow: '● modo demo · datos de ejemplo',
    h1: [
      { text: '¿Cómo va' },
      { br: true },
      { text: 'tu vuelo', highlight: true },
      { text: '?' },
    ],
    // Antes prometía contar "dónde anda el avión que viene a por ti". Las
    // mediciones contra el proveedor demostraron que eso no se puede saber
    // hasta que el avión despega, así que la promesa se ajusta a lo que sí
    // cumplimos: contar lo que de verdad va a pasar con el vuelo.
    sub: 'No leas letra pequeña de aerolínea. Te contamos, como lo haría un colega, lo que de verdad va a pasar con tu vuelo.',
    searchLabel: 'Número de vuelo',
    searchButton: 'Cuéntamelo',
    hint: 'Prueba con cualquier número — es una demo.',
    hintAction: (code) => `Usar ${code}`,
    switcherTitle: 'Modo demo · pulsa para ver cada situación',
    switcherBlurb:
      'Sin datos reales no hay forma de provocar una cancelación o un desvío, así que aquí tienes los diez escenarios que el producto sabe contar.',
    metaScheduled: 'Salida oficial',
    metaDuration: 'Duración',
    /* De qué ciudad es la hora que se enseña. Solo sale cuando el vuelo
       cambia de huso, que es cuando confunde. */
    horaDe: (ciudad) => (ciudad ? `hora de ${ciudad}` : 'hora local'),
    metaTerminal: 'Terminal',
    metaGate: 'Puerta',
    metaDelay: 'Retraso acum.',
    noDelay: 'Ninguno',
    rotationTitle: '🧭 Antes de llegar a por ti',
    loading: 'Buscando tu vuelo…',
    errorTitle: 'Nos hemos perdido',
    errorRetry: 'Probar otra vez',
    waitlistTitle: '¿Te gustaría tenerlo para tu próximo vuelo?',
    waitlistText:
      'Déjanos tu email y te escribimos cuando haya algo que merezca la pena: funciones nuevas y avisos útiles. Ni spam ni un correo cada semana.',
    waitlistPlaceholder: 'tu@email.com',
    waitlistButton: 'Avísame',
    waitlistEmailLabel: 'Tu email',
    waitlistThanks: '¡Apuntado! Te escribiremos cuando haya novedades 🎉',
    waitlistSending: 'Apuntando…',
    waitlistError: 'No hemos podido apuntarte. Prueba otra vez en un momento.',
    waitlistPurpose: 'Te escribiremos solo para contarte novedades del proyecto.',
    waitlistMarketing: 'Quiero recibir además consejos de vuelo y alguna recomendación ocasional.',
    waitlistLegalBefore: 'Puedes darte de baja cuando quieras. Más detalles en la ',
    waitlistLegalLink: 'política de privacidad',
    waitlistLegalAfter: '.',
    shareButton: 'Compartir este vuelo',
    shareCopied: 'Enlace copiado',
    shareText: (code, desde, hasta) => `Mira cómo va el ${code}: ${desde} → ${hasta}`,
    planTitle: '¿Y tú qué haces hoy?',
    planBlurb: 'Dos preguntas y te decimos la hora exacta a la que salir de casa.',
    planFlying: 'Es mi vuelo',
    planPicking: 'Voy a recoger a alguien',
    planBack: '← Volver',
    /**
     * Mensajes de error, por clave.
     *
     * Regla de oro: al usuario NUNCA se le habla de cuotas, planes ni
     * proveedores. Que no podamos consultar un vuelo es problema nuestro, no
     * suyo. Se le dice qué pasa y qué puede hacer, y nada más.
     */
    errors: {
      invalid_code: 'Eso no parece un número de vuelo. Prueba con algo como FR1234.',
      not_found: (code) =>
        `No encontramos el vuelo ${code ?? ''} para hoy. Revisa el número, o puede que hoy no vuele.`.replace('  ', ' '),
      rate_limited: 'Vas muy rápido. Espera un minuto y vuelve a intentarlo.',
      provider_error: 'No podemos consultar vuelos en este momento. Inténtalo más tarde.',
      network: 'No hemos podido conectar. Revisa tu conexión y vuelve a intentarlo.',
    },
    footer: 'IsItLate? — demo con datos de ejemplo · sin conexión a proveedores de vuelo reales todavía',
    footerLive: 'IsItLate? · Datos de vuelo de AeroDataBox',
    footerPrivacy: 'Política de privacidad',
    footerGuias: 'Guías',
    footerPuntualidad: 'Puntualidad',
    footerClasificacion: 'Clasificaciones',
    footerTerms: 'Aviso legal',
    years: (n) => `${n.toLocaleString('es-ES')} años`,
  },

  /**
   * Modo "Es mi vuelo". La otra cara del modo recoger: la misma pregunta,
   * vista desde quien tiene que coger el avión.
   */
  departure: {
    title: '¿A qué hora salgo de casa?',
    blurb: 'Para llegar con tiempo y sin carreras.',
    travelLabel: '¿Cuánto tardas en llegar al aeropuerto?',
    travelUnit: 'minutos',
    travelHelp: 'A ojo vale. Puerta de tu casa a puerta de la terminal.',
    bagsLabel: '¿Vas a facturar maleta?',
    bagsYes: 'Sí, facturo',
    bagsNo: 'Solo de mano',
    airportLabel: 'En el aeropuerto a las',
    submit: 'Dime la hora',
    again: 'Cambiar los datos',
    answer: (hora) => `Sal de casa a las ${f.time(hora)}`,
    answerNow: 'Sal ya, ahora mismo',
    answerLate: (min) => `Vas tarde: tendrías que haber salido hace ${f.duration(min)}`,
    margin: (min) => `Te quedan ${f.duration(min)} antes de salir.`,
    explain: (x) =>
      `Tu vuelo sale a las ${f.time(x.salida)}. ${x.conMaleta ? 'Facturando maleta conviene' : 'Conviene'} estar en el aeropuerto a las ${f.time(x.enElAeropuerto)}, que son ${f.duration(x.antelacion)} antes. Y desde tu casa son ${f.duration(x.trayectoMin)}.`,
    moved: (programada, nueva) =>
      `👀 Ojo: tu vuelo salía a las ${f.time(programada)} y la aerolínea lo ha movido a las ${f.time(nueva)}. Esta hora ya cuenta con el retraso, así que no madrugues de más.`,
    estimateNote:
      'Los tiempos de aeropuerto son estimaciones prudentes: perder un vuelo cuesta mucho más que esperar veinte minutos en la puerta de embarque.',
  },

  /**
   * Modo "Voy a recoger". La función que nos separa de las apps de vuelos:
   * ellas hablan con el pasajero, esto habla con quien le espera.
   */
  pickup: {
    cta: 'Voy a recoger a alguien',
    title: '¿A qué hora salgo de casa?',
    blurb: 'Dos preguntas y te decimos la hora exacta a la que coger el coche.',
    travelLabel: '¿Cuánto tardas en llegar al aeropuerto?',
    travelUnit: 'minutos',
    travelHelp: 'A ojo vale. Puerta de tu casa a puerta de llegadas.',
    bagsLabel: '¿Lleva maleta facturada?',
    bagsYes: 'Sí, factura',
    bagsNo: 'Solo de mano',
    submit: 'Dime la hora',
    again: 'Cambiar los datos',
    answer: (hora) => `Sal de casa a las ${f.time(hora)}`,
    answerNow: 'Sal ya, ahora mismo',
    answerLate: (min) => `Vas tarde: tendrías que haber salido hace ${f.duration(min)}`,
    explain: (x) =>
      `Su avión aterriza sobre las ${f.time(x.aterriza)}. Entre rodaje, pasillos${x.conMaleta ? ' y cinta de maletas' : ''}, saldrá por llegadas hacia las ${f.time(x.salePorLlegadas)}. Y desde tu casa son ${f.duration(x.trayectoMin)}.`,
    gap: (min, prometida, prevista) =>
      `👀 Ojo: la aerolínea dice que aterriza a las ${f.time(prometida)}, pero los datos de vuelo apuntan a las ${f.time(prevista)}. Son ${f.duration(min)} que te habrías comido de pie en llegadas.`,
    // En horas y minutos: "te quedan 488 minutos" no lo dice nadie.
    margin: (min) => `Te quedan ${f.duration(min)} antes de salir.`,
    terminalLabel: 'Espera en la terminal',
    estimateNote:
      'Los tiempos de aeropuerto son estimaciones prudentes: prefiere que esperes tú cinco minutos a que espere quien llega.',
    unavailable: 'De este vuelo todavía no tenemos hora de llegada, así que no podemos calcularlo.',
  },

  /** Etiquetas de los tramos de la rotación. */
  tag: {
    tookOff: (t, delay) => `Despegó · ${f.time(t)}${delay ? ` (+${delay} min)` : ''}`,
    landed: (t) => `🛬 Aterrizó · ${f.time(t)}`,
    inFlight: () => '✈️ En vuelo ahora mismo',
    inFlightEta: (t) => `✈️ En vuelo, aterriza sobre las ${f.time(t)}`,
    pending: () => 'Pendiente',
    layover: (min) => `Escala de ${min} min`,
    overnight: () => '🌙 Ha pasado la noche aquí',
    divertedHere: (why) => `↩️ Desviado aquí por ${why}`,
    yourFlight: () => '🎯 Tu vuelo',
    yourFlightAirborne: () => '✈️ Tu vuelo, en el aire',
  },

  scenarios: {
    boarding: 'Embarcando · real',
    late: 'Va tarde',
    risk: 'Riesgo',
    onTime: 'En hora',
    parked: 'Ya está aquí',
    overnight: 'Durmió aquí',
    gone: 'Ya salió',
    unassigned: 'Sin avión aún',
    diverted: 'Desviado',
    canceledUncertain: 'Cancelación sin confirmar',
    canceled: 'Cancelado',
  },

  verdict: {
    boarding: (fl, x) => ({
      badge: x.phase === 'gateClosed' ? 'Puerta cerrada' : 'Embarcando',
      emoji: x.phase === 'gateClosed' ? '🚪' : '🧳',
      title:
        x.phase === 'gateClosed'
          ? 'Puerta cerrada, tu avión está a punto de salir'
          : 'Ya están embarcando',
      text:
        x.predictedDelayMin >= 15
          ? `Sales prácticamente a tu hora, pero ojo con la llegada: la aerolínea dice una cosa y los datos de vuelo apuntan a ${f.duration(x.predictedDelayMin)} más tarde.`
          : 'Todo en orden y sin sorpresas a la vista. Buen vuelo.',
      advice:
        fl.departure.gate && x.phase !== 'gateClosed'
          ? `Puerta ${fl.departure.gate}. No te entretengas.`
          : null,
    }),
    // Hay dos situaciones distintas y conviene no mezclarlas, porque la
    // tarjeta enseña el modelo de avión justo debajo: decir "no han asignado
    // avión" mientras al lado pone "Airbus A330" es contradecirse solo.
    //   · sabemos el MODELO pero no la matrícula → sí hay avión, no sabemos cuál;
    //   · no sabemos ni el modelo → ahí sí, no hay nada.
    unassigned: (fl) => ({
      badge: 'Todavía no se sabe',
      emoji: '🕐',
      title: fl.aircraft?.model
        ? 'Sabemos el modelo, pero no qué avión en concreto'
        : 'Aún no sabemos qué avión te toca',
      text: fl.aircraft?.model
        ? `Vas a volar en un ${fl.aircraft.model}, pero la aerolínea todavía no ha publicado la matrícula, que es lo que haría falta para seguirle la pista a ese avión y ver dónde anda ahora. Lo que sí te podemos contar es cómo se porta este vuelo habitualmente.`
        : 'La aerolínea todavía no ha asignado avión a este vuelo, así que aún no podemos seguirle la pista a la rotación. Pero no te vas de vacío: abajo te contamos cómo se porta este vuelo habitualmente.',
      // Prometer el aviso por email solo cuando el formulario está en pantalla.
      advice: LEGAL_COMPLETO
        ? 'Te avisamos en cuanto se sepa qué avión te toca, si nos dejas tu email.'
        : 'Vuelve a mirarlo cerca de la salida: es cuando aparecen la puerta, la terminal y los retrasos de verdad.',
    }),

    canceled: (fl) => ({
      badge: 'Cancelado',
      emoji: null,
      title: 'Tu vuelo está cancelado',
      text: `La aerolínea ha cancelado el ${fl.code} de las ${f.time(fl.departure.scheduled)}. Contacta con ellos para que te reubiquen: tienen que ofrecerte transporte alternativo o el reembolso.`,
      advice: 'Guarda la tarjeta de embarque y los emails de la aerolínea: es lo primero que te piden si reclamas.',
    }),

    canceledUncertain: (fl) => ({
      badge: 'Podría estar cancelado',
      emoji: null,
      title: 'Nos consta como cancelado, pero sin confirmar',
      text: `Tenemos señales de que el ${fl.code} se ha cancelado, pero la aerolínea aún no lo ha confirmado oficialmente. No queremos darte un susto en falso ni dejarte tirado.`,
      advice: 'Llama a la aerolínea antes de salir hacia el aeropuerto.',
    }),

    diverted: (fl, x) => ({
      badge: 'Avión desviado',
      emoji: '↩️',
      title: 'Tu avión se ha desviado por el camino',
      text: `El avión que tiene que operar tu vuelo ha acabado en otro aeropuerto y todavía tiene que llegar hasta aquí. Esto se traduce en un retraso largo: ya lleva ${f.duration(fl.delayMin)} acumulados.`,
      advice: `La aerolínea ha revisado la salida a las ${f.time(x.departure)}. Confírmalo antes de ir.`,
    }),

    gone: (fl, x) => ({
      badge: x.landed ? 'Ya aterrizó' : 'Ya ha salido',
      emoji: x.landed ? '🛬' : '✈️',
      title: x.landed ? 'Este vuelo ya ha aterrizado' : 'Este vuelo ya ha salido',
      text: x.landed
        ? `El ${fl.code} ya está en tierra. Si vienes a recoger a alguien, ya puedes ir bajando.`
        : `Salió a las ${f.time(x.departure)}${fl.delayMin > 0 ? ` (${f.duration(fl.delayMin)} tarde)` : ''}. ${fl.estimate ? `Aterriza sobre las ${f.time(fl.estimate.from)}` : 'Ya está en el aire'}.`,
      advice: null,
    }),

    overnight: (fl, x) => ({
      badge: 'En hora',
      emoji: '😴',
      title: 'Tu avión ha dormido aquí',
      text: 'Es el primer vuelo del día de este avión, así que no arrastra retrasos de nadie. Es lo más parecido a una garantía que existe en aviación.',
      advice: `Sal de casa con el tiempo de siempre: la salida de las ${f.time(x.departure)} va a misa.`,
    }),

    parked: (fl, x) => ({
      badge: 'En hora',
      emoji: '🛬',
      title: 'Tu avión ya está aquí, aparcado',
      text: `Ya ha llegado a ${fl.route.from.city} y le sobra tiempo antes de salir contigo. No depende de ningún vuelo anterior: lo único que falta es que lo preparen.`,
      advice: `Puedes ir al aeropuerto con tu rutina normal para la salida de las ${f.time(x.departure)}.`,
    }),

    late: (fl, x) => ({
      badge: 'Probablemente sí',
      emoji: '✈️',
      title: 'Spoiler: puede que vaya con retraso',
      text: `Tu avión todavía tiene ${f.duration(x.pending, 'tramo', 'tramos')} por delante antes de venir a por ti, y ya lleva ${f.plural(fl.delayMin)} de retraso acumulado hoy.`,
      advice: fl.estimate
        ? `Nuestra estimación es que saldrás entre las ${f.time(fl.estimate.from)} y las ${f.time(fl.estimate.to)}. No hace falta que estés en el aeropuerto antes de las ${f.time(x.leaveBy)}.`
        : null,
    }),

    risk: (fl, x) => ({
      badge: 'Puede torcerse',
      emoji: '🤔',
      title: 'De momento bien, pero yo lo vigilaría',
      text: `Tu avión viene de camino y ${
        x.tightTurnaround
          ? `la escala aquí es de solo ${f.duration(fl.turnaroundMin)}, que da muy poco margen`
          : `arrastra ${f.duration(fl.delayMin)} de retraso`
      }. Nada dramático todavía, pero es de esos que se tuercen en el último momento.`,
      advice: `Vuelve a mirarlo antes de salir de casa hacia las ${f.time(x.checkBackAt)}.`,
    }),

    onTime: (fl, x) => ({
      badge: 'En hora',
      emoji: '👌',
      title: 'Todo apunta a que sales a tu hora',
      text: `Tu avión viene${x.inboundFrom ? ` de ${x.inboundFrom}` : ''} sin retrasos que arrastrar.${
        fl.turnaroundMin != null
          ? ` Le quedan ${f.duration(fl.turnaroundMin)} de escala aquí, de sobra para dar la vuelta.`
          : ''
      }`,
      advice: `Sal de casa con tu rutina de siempre para la salida de las ${f.time(x.departure)}.`,
    }),
  },

  panel: {
    boarding: (fl, x) => ({
      label: '🔮 Nuestra previsión',
      cards: [
        { k: 'Llegada según la aerolínea', v: f.time(fl.arrival.revised ?? fl.arrival.scheduled) },
        { k: 'Nuestra estimación', v: f.time(fl.arrival.predicted), accent: true },
      ],
      note:
        x.predictedDelayMin >= 15
          ? `La aerolínea aún no ha movido su hora, pero los datos de vuelo dicen ${f.duration(x.predictedDelayMin)} más. Si alguien viene a recogerte, avísale.`
          : 'Aerolínea y datos de vuelo coinciden. Nada que vigilar.',
    }),
    parked: (fl, x) => ({
      label: '☕ Mientras tanto',
      cards: [
        { k: 'Aparcado desde', v: f.time(fl.parkedSince) },
        { k: 'Lleva esperándote', v: f.duration(x.waitingMin), accent: true },
      ],
      note: 'Tu avión está echando la siesta en la puerta. Es la mejor noticia que te podemos dar.',
    }),

    overnight: (fl) => ({
      label: '🌙 Herencia del día anterior',
      cards: [
        { k: 'La última vez que voló', v: fl.lastFlewAt },
        { k: 'Retraso que hereda', v: 'Ninguno', accent: true },
      ],
      note: 'Todo el lío de ayer se quedó en ayer. Tu avión empieza el día de cero, y contigo.',
    }),

    onTime: (fl) => ({
      label: '⏱️ El margen que tiene',
      cards: [
        { k: 'Necesita para dar la vuelta', v: f.duration(fl.minTurnaroundMin) },
        { k: 'Tiene', v: f.duration(fl.turnaroundMin), accent: true },
      ],
      note: `Le sobran ${fl.turnaroundMin - fl.minTurnaroundMin} minutos. Da tiempo a limpiar la cabina, repostar y hasta a que el piloto se tome un café.`,
    }),

    risk: (fl, x) => ({
      label: '👀 El número a vigilar',
      cards: [
        { k: 'Si aterriza antes de', v: f.time(fl.tippingPoint) },
        { k: 'Sales a tu hora', v: f.time(x.departure), accent: true },
      ],
      note: 'Ese es el momento exacto en el que se decide tu tarde. Nosotros lo miramos por ti.',
    }),

    late: (fl, x) => ({
      label: '🔮 Nuestra previsión',
      cards: [
        { k: 'Dice la aerolínea', v: f.time(x.departure) },
        { k: 'Nuestra estimación', v: `${f.time(fl.estimate.from)} – ${f.time(fl.estimate.to)}`, accent: true },
      ],
      note: null,
    }),

    diverted: (fl, x) => ({
      label: '🗺️ La vuelta que ha dado',
      cards: [
        { k: 'Kilómetros de más', v: f.distance(fl.extraKm) },
        { k: 'Nueva salida', v: f.time(x.departure), accent: true },
      ],
      note: 'Tu avión ha hecho turismo sin ti. Nadie te lo iba a contar tan claro.',
    }),

    unassigned: (fl, x) => ({
      label: '📊 Cómo se porta este vuelo',
      cards: [
        { k: 'Sale puntual', v: `${x.punctuality}% de los días`, accent: true },
        { k: 'Retraso medio', v: x.avgDelay > 0 ? `+${x.avgDelay} min` : 'Ninguno' },
      ],
      strip: {
        caption: 'Últimos 7 días',
        days: x.days,
        legend: { onTime: 'Puntual (menos de 15 min)', late: 'Con retraso' },
      },
      note: 'Todavía no sabemos qué avión te tocará, pero sí sabemos cómo se comporta este vuelo normalmente. Cuando la aerolínea asigne avión, te contamos su rotación al detalle.',
    }),

    /**
     * Lo que te deben que NO es dinero.
     *
     * La compensación por cancelación tiene su propio bloque en pantalla
     * (`Compensacion.jsx`), que es donde va el importe. Aquí van los derechos
     * que casi nadie conoce y que no dependen de que la cancelación sea o no
     * culpa de la aerolínea: el reembolso o el vuelo alternativo se los deben
     * SIEMPRE, también en un temporal.
     */
    canceled: () => ({
      label: '⚖️ Lo que te deben, pase lo que pase',
      cards: [
        { k: 'Billete', v: 'Te lo devuelven o te recolocan', accent: true },
        { k: 'Mientras esperas', v: 'Comida y, si toca dormir, hotel' },
      ],
      note: 'Eliges tú entre que te devuelvan el dinero o que te lleven en otro vuelo lo antes posible: no lo elige la aerolínea. Y si la espera se alarga, tienen que darte de comer y, si hay que hacer noche, pagarte el hotel y el traslado. Esto te corresponde aunque la cancelación sea por un temporal y no haya compensación que reclamar.',
    }),

    canceledUncertain: (fl) => ({
      label: '📡 Cómo de fresco es esto',
      cards: [
        { k: 'Última comprobación', v: `hace ${fl.lastCheckedMin} min` },
        { k: 'Estado oficial', v: 'Sin confirmar', accent: true },
      ],
      note: 'Preferimos decirte que no lo sabemos seguro antes que darte un susto en falso o dejarte tirado en el aeropuerto.',
    }),


    gone: (fl, x) => ({
      label: '🚪 Si vienes a recoger a alguien',
      cards: [
        { k: 'Aterriza sobre las', v: f.time(fl.estimate.from) },
        { k: 'Sale por la puerta a las', v: f.time(x.gateOutAt), accent: true },
      ],
      note: `Aterrizar no es salir: hay que rodar, desembarcar y cruzar la terminal. Suma ${f.duration(x.bagsMin)} más si lleva maleta facturada. ¿Vienes a recogerle? Ahí abajo te decimos a qué hora salir de casa.`,
    }),
  },
}
