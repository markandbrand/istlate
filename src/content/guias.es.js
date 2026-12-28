/**
 * Guías: el contenido que trae gente desde Google.
 *
 * Por qué existen, en orden de importancia:
 *
 *   1. Son útiles de verdad. Casi nadie sabe que un retraso de tres horas se
 *      paga, ni que la hora que cuenta es la de LLEGADA.
 *   2. Es lo que busca la gente cuando tiene el problema, y es el momento en
 *      que una reclamación tiene sentido.
 *   3. Las marcas de afiliación que mejor pagan (Booking, DiscoverCars) nos
 *      han rechazado por "no tener suficiente contenido de viajes". O sea
 *      que esto no es solo SEO: es lo que desbloquea los ingresos.
 *
 * REGLA AL ESCRIBIR AQUÍ: lo mismo que en el resto de la web. No se exagera,
 * no se promete lo que no es, y se dice también cuándo NO te deben nada.
 * Una guía que solo cuenta la parte buena manda a la gente a perder el
 * tiempo reclamando, y entonces no volverán.
 *
 * Añadir una guía nueva es añadir un objeto a este array y su gemelo en
 * `guias.en.js`. Se enlaza sola desde el índice y entra sola en el sitemap.
 */

export const GUIAS = [
  {
    slug: 'vuelo-cancelado',
    reclamacion: true,
    titulo: 'Te han cancelado el vuelo: qué te deben y qué hacer',
    breve: 'Vuelo cancelado',
    resumen:
      'Lo que la aerolínea tiene obligación de darte cuando cancela, cuánto dinero te corresponde y en qué casos no te deben nada.',
    actualizado: '2026-12-14',
    secciones: [
      {
        h: 'Lo primero, en treinta segundos',
        body: [
          'Antes de ponerte a leer derechos: haz una foto de la pantalla donde pone que el vuelo está cancelado, y guarda todos los correos y mensajes de la aerolínea. Es lo primero que te van a pedir si después reclamas, y es lo que más se pierde con las prisas.',
          'Después, ve al mostrador o abre la app. La aerolínea tiene que darte a elegir, y esa elección es tuya, no suya.',
        ],
      },
      {
        h: 'Eliges tú: te devuelven el dinero o te llevan',
        body: [
          'Son las dos únicas opciones y decides tú cuál quieres:',
        ],
        list: [
          'Que te devuelvan el billete entero, en dinero, en un plazo de siete días. No un vale ni puntos: dinero, salvo que tú aceptes otra cosa.',
          'Que te lleven a tu destino lo antes posible, en otro vuelo suyo o de otra compañía, sin pagar nada más.',
          'O que te lleven más adelante, en la fecha que tú quieras, si no tienes prisa.',
        ],
      },
      {
        h: 'Y mientras esperas, te mantienen',
        body: [
          'Esto se conoce poco y es lo que más dinero ahorra en el momento. Si te dejan esperando, la aerolínea tiene que pagarte:',
        ],
        list: [
          'Comida y bebida en proporción a la espera.',
          'Hotel y el traslado al hotel, si hay que hacer noche.',
          'Dos llamadas, correos o mensajes.',
        ],
      },
      {
        h: 'Esto te lo deben aunque haya temporal',
        body: [
          'Conviene separarlo bien, porque es donde más gente se rinde antes de tiempo: lo de arriba —reembolso o vuelo alternativo, comida, hotel— **te corresponde siempre**, pase lo que pase. También si la cancelación fue por un temporal, por una huelga de controladores o por un cierre del espacio aéreo.',
          'Lo que sí desaparece en esos casos es la compensación en dinero de la que hablamos ahora. Son cosas distintas y la aerolínea no siempre te lo aclara.',
        ],
      },
      {
        h: 'La compensación: entre 250 y 600 euros',
        body: [
          'Además de lo anterior, el reglamento europeo puede darte una indemnización por las molestias. Depende de la distancia del vuelo:',
        ],
        list: [
          'Hasta 1.500 km: 250 €.',
          'Más de 1.500 km dentro de la Unión Europea, y entre 1.500 y 3.500 km fuera: 400 €.',
          'Más de 3.500 km fuera de la Unión Europea: 600 €.',
        ],
      },
      {
        h: 'Cuándo aplica el reglamento europeo',
        body: [
          'No todos los vuelos entran, y esto explica muchas reclamaciones denegadas:',
        ],
        list: [
          'Si sales de un aeropuerto de la Unión Europea, con cualquier aerolínea del mundo.',
          'Si llegas a la Unión Europea desde fuera, solo si la aerolínea es europea.',
        ],
      },
      {
        h: 'Cuándo NO te deben compensación',
        body: [
          'Hay tres situaciones en las que no hay nada que reclamar, y es mejor saberlo antes de perder una tarde:',
        ],
        list: [
          'Si te avisaron con más de 14 días de antelación.',
          'Si fue una "circunstancia extraordinaria": temporal, huelga de controladores, cierre del espacio aéreo, una emergencia médica a bordo.',
          'Si te avisaron con menos de 14 días pero te ofrecieron un vuelo alternativo con horarios parecidos, dentro de unos márgenes que dependen de con cuánta antelación avisaron.',
        ],
      },
      {
        h: 'Un matiz sobre las huelgas que casi nadie conoce',
        body: [
          'No todas las huelgas valen lo mismo. Una huelga de **la propia tripulación o del personal de la aerolínea** normalmente NO cuenta como circunstancia extraordinaria: se considera parte de su negocio, y la compensación se paga.',
          'En cambio, una huelga **de controladores aéreos o del personal del aeropuerto** sí suele considerarse ajena a la aerolínea, y entonces no hay compensación.',
        ],
      },
      {
        h: 'Cuánto tiempo tienes',
        body: [
          'En España puedes reclamar hasta cinco años después del vuelo. O sea que no corre tanta prisa como parece y no pasa nada por hacerlo con calma.',
        ],
      },
      {
        h: 'Cómo reclamar sin pagar a nadie',
        body: [
          'Lo puedes hacer tú, gratis: se escribe a la aerolínea por su formulario de reclamaciones, adjuntando la tarjeta de embarque y el correo donde te comunican la cancelación. Si no contestan en un mes o te dicen que no sin motivo, se reclama ante la Agencia Estatal de Seguridad Aérea (AESA).',
          'También hay empresas que lo llevan por ti y se quedan un porcentaje de lo que consigan, normalmente entre el 25% y el 50%. Tiene sentido si no quieres el papeleo, pero que quede claro: no hacen nada que no puedas hacer tú.',
        ],
      },
    ],
  },

  {
    slug: 'vuelo-retrasado',
    reclamacion: true,
    titulo: 'Tu vuelo llega tarde: cuándo te deben dinero',
    breve: 'Vuelo retrasado',
    resumen:
      'La regla de las tres horas, cuánto te corresponde según la distancia y el error que hace que mucha gente reclame cuando no le toca.',
    actualizado: '2026-12-14',
    secciones: [
      {
        h: 'La regla de las tres horas',
        body: [
          'Si llegas a tu destino con **tres horas o más de retraso**, el reglamento europeo puede darte entre 250 y 600 euros. No es un vale ni un descuento: es dinero, aparte del billete.',
          'Esto no está escrito como tal en el reglamento: sale de una sentencia del Tribunal de Justicia de la Unión Europea (el caso Sturgeon, de 2009), que equiparó un retraso largo a una cancelación. Por eso muchas aerolíneas no te lo cuentan.',
        ],
      },
      {
        h: 'El error que más gente comete',
        body: [
          'Cuenta la hora de **LLEGADA**, no la de salida. Y concretamente, la hora a la que se abre la puerta del avión en tu destino.',
          'O sea que si sales dos horas tarde pero el piloto recupera tiempo en vuelo y aterrizas con una hora de retraso, no te deben nada. Y al revés: puedes salir casi a tu hora y acabar con cuatro horas de retraso por un desvío o por esperar a que haya una puerta libre.',
          'Si tu vuelo tenía escala, lo que cuenta es la hora de llegada al destino final, no a la escala.',
        ],
      },
      {
        h: 'Cuánto te corresponde',
        body: ['Según la distancia del vuelo en línea recta:'],
        list: [
          'Hasta 1.500 km: 250 €.',
          'Más de 1.500 km dentro de la Unión Europea, y entre 1.500 y 3.500 km fuera: 400 €.',
          'Más de 3.500 km fuera de la Unión Europea: 600 €.',
        ],
      },
      {
        h: 'La rebaja a la mitad que casi nadie menciona',
        body: [
          'En los vuelos de más de 3.500 km fuera de la Unión Europea, si el retraso se queda **entre tres y cuatro horas**, la aerolínea puede pagar solo la mitad: 300 € en vez de 600.',
          'Por eso en un vuelo largo merece la pena anotar la hora exacta a la que se abrió la puerta. Veinte minutos pueden ser trescientos euros.',
        ],
      },
      {
        h: 'Cuándo aplica el reglamento',
        body: ['Igual que en las cancelaciones:'],
        list: [
          'Saliendo de un aeropuerto de la Unión Europea, con cualquier aerolínea.',
          'Llegando a la Unión Europea desde fuera, solo con aerolínea europea.',
        ],
      },
      {
        h: 'Cuándo no te deben nada',
        body: [
          'Si el retraso lo causó una circunstancia extraordinaria: temporal, huelga de controladores, cierre del espacio aéreo, una emergencia médica o un problema de seguridad ajeno al mantenimiento normal del avión.',
          'Una avería del avión, en cambio, **normalmente sí se paga**. El Tribunal de Justicia europeo ha dicho varias veces que los fallos técnicos son parte del negocio de una aerolínea, salvo que vengan de un defecto de fábrica oculto o de un sabotaje.',
        ],
      },
      {
        h: 'Lo que te deben aunque no haya compensación',
        body: [
          'A partir de dos horas de retraso (tres o cuatro en vuelos más largos), la aerolínea tiene que atenderte mientras esperas, pase lo que pase y aunque el motivo sea un temporal:',
        ],
        list: [
          'Comida y bebida en proporción a la espera.',
          'Hotel y traslado, si hay que hacer noche.',
          'Dos llamadas o mensajes.',
          'Y si el retraso pasa de cinco horas, puedes renunciar al viaje y pedir que te devuelvan el billete entero.',
        ],
      },
      {
        h: 'Qué guardar',
        body: [
          'La tarjeta de embarque, los correos de la aerolínea avisando del retraso, y si puedes, una foto del panel del aeropuerto con la hora. Si te dan comida o alojamiento, guarda también los tiques: son prueba de la hora a la que seguías allí.',
        ],
      },
      {
        h: 'Cómo reclamar',
        body: [
          'Primero a la aerolínea, por su formulario oficial, gratis. Si no contestan en un mes o te lo deniegan sin explicarlo, ante la Agencia Estatal de Seguridad Aérea (AESA). Tienes cinco años de plazo en España.',
          'Y si prefieres no pelearte con el papeleo, hay empresas que lo gestionan a cambio de un porcentaje. No consiguen nada que no puedas conseguir tú: lo que venden es no tener que hacerlo.',
        ],
      },
    ],
  },

  {
    slug: 'hora-llegar-aeropuerto',
    titulo: 'A qué hora tienes que llegar al aeropuerto',
    breve: 'Hora de llegar al aeropuerto',
    resumen:
      'Cuánta antelación hace falta de verdad según el aeropuerto y si facturas, y a qué hora cierran de verdad el mostrador y la puerta.',
    actualizado: '2026-12-14',
    secciones: [
      {
        h: 'Las dos horas que de verdad importan',
        body: [
          'Casi todo el mundo mira la hora de salida del vuelo, y esa es la que menos manda. Las que te dejan en tierra son otras dos:',
        ],
        list: [
          'El cierre del mostrador de facturación: normalmente entre 45 y 60 minutos antes de la salida en vuelos internacionales, y entre 30 y 45 en nacionales.',
          'El cierre de la puerta de embarque: entre 15 y 30 minutos antes. Cuando esa puerta se cierra, se cierra, aunque te vean corriendo.',
        ],
      },
      {
        h: 'Lo que tarda cada aeropuerto',
        body: [
          'No todos piden la misma antelación: no es lo mismo Barajas, con su terminal satélite y su tren interno, que Valencia, donde del aparcamiento a la puerta se va andando.',
          'Estas son las referencias con las que calcula IsItLate?, en minutos antes de la salida y contando solo el control de seguridad:',
        ],
        list: [
          'Madrid: 85 minutos. Barcelona: 75.',
          'Málaga y Palma: 60.',
          'Alicante: 55. Valencia, Sevilla y Bilbao: 50.',
          'Londres Heathrow y París Charles de Gaulle: 90.',
          'Cualquier otro: 60 como norma general.',
        ],
      },
      {
        h: 'Y si facturas maleta, suma',
        body: [
          'Entre 25 y 40 minutos más, según el aeropuerto: 35 en Madrid y Barcelona, 25 en los pequeños. Es el tiempo de la cola del mostrador, que es la que peor se predice porque depende de qué vuelos salgan a la vez que el tuyo.',
          'Si puedes facturar en línea la noche antes y dejar la maleta en el mostrador rápido, te ahorras casi toda esa cola.',
        ],
      },
      {
        h: 'Honestidad sobre estos números',
        body: [
          'Son estimaciones, no mediciones. Salen de la experiencia habitual en cada aeropuerto, y por eso van del lado prudente: preferimos que llegues con quince minutos de sobra a que te quedes en tierra por apurar.',
          'Lo que sí es exacto es la hora de tu vuelo. Si la aerolínea la mueve, el cálculo se mueve con ella, y eso es justo lo que hace la web cuando le pones tu número de vuelo.',
        ],
      },
      {
        h: 'Días en los que hay que sumar más',
        body: [
          'Hay fechas en las que el control de seguridad se dispara y conviene añadir media hora larga a cualquier cálculo:',
        ],
        list: [
          'Los viernes por la tarde y los domingos por la tarde.',
          'Vísperas de puentes, Navidad y Semana Santa.',
          'Los primeros días de las vacaciones de verano, sobre todo en Palma, Alicante y Málaga.',
          'Si hay huelga anunciada, aunque no sea de tu aerolínea.',
        ],
      },
      {
        h: 'Lo que pasa si llegas tarde por tu culpa',
        body: [
          'Nada de lo que cuentan nuestras otras guías te cubre: la compensación europea es para cuando la aerolínea falla, no para cuando fallas tú. Perder el vuelo por llegar tarde normalmente significa comprar otro billete.',
          'Algunas aerolíneas tienen tarifa de "cambio por no presentarse" si avisas antes de la salida, y suele salir más barato que un billete nuevo. Merece la pena llamar antes de comprar nada.',
        ],
      },
    ],
  },

  {
    slug: 'huelga-aerolinea',
    reclamacion: true,
    titulo: 'Huelga y tu vuelo: cuándo te pagan y cuándo no',
    breve: 'Huelgas',
    resumen:
      'No todas las huelgas valen lo mismo. La de la tripulación de tu aerolínea suele dar derecho a compensación; la de controladores, no.',
    actualizado: '2026-12-14',
    secciones: [
      {
        h: 'La diferencia que lo decide todo',
        body: [
          'Cuando una huelga te tumba el vuelo, lo primero que hay que mirar no es cuánto te retrasas: es **quién** está de huelga.',
          'El reglamento europeo exime a la aerolínea de pagar compensación cuando la culpa es de una "circunstancia extraordinaria", algo fuera de su control. Y ahí es donde las huelgas se parten en dos.',
        ],
      },
      {
        h: 'Huelga de la propia aerolínea: normalmente SÍ se paga',
        body: [
          'Si quienes paran son los pilotos, la tripulación de cabina o el personal de tierra de tu propia compañía, el Tribunal de Justicia de la Unión Europea ha dicho que eso **no** es una circunstancia extraordinaria: forma parte del riesgo normal de gestionar una aerolínea, y negociar con su plantilla es asunto suyo.',
          'O sea que una huelga de tripulación de tu compañía, con tres horas o más de retraso en la llegada o con cancelación, suele dar derecho a los 250, 400 o 600 euros de siempre.',
          'Las aerolíneas suelen denegar estas reclamaciones de entrada alegando fuerza mayor. Merece la pena insistir.',
        ],
      },
      {
        h: 'Huelga de controladores o del aeropuerto: normalmente NO',
        body: [
          'Si quienes paran son los controladores aéreos, el personal de tierra del aeropuerto o los de seguridad, eso sí se considera ajeno a la aerolínea. No hay compensación.',
          'Lo mismo con una huelga general del país, o con una huelga de otra empresa de la que dependa el vuelo.',
        ],
      },
      {
        h: 'Pero la asistencia te la deben SIEMPRE',
        body: [
          'Esto es lo que más gente se deja por el camino. Aunque no haya un euro de compensación, si la huelga te deja tirado la aerolínea tiene que:',
        ],
        list: [
          'Darte a elegir entre que te devuelvan el billete o que te lleven en otro vuelo lo antes posible.',
          'Darte de comer y beber mientras esperas.',
          'Pagarte hotel y traslado si hay que hacer noche.',
        ],
      },
      {
        h: 'Avisadas con antelación: tu mejor momento',
        body: [
          'Las huelgas de aviación se convocan con días o semanas de antelación. Eso juega a tu favor si te enteras a tiempo:',
          'Si la aerolínea te cambia el vuelo con más de 14 días de antelación, no hay compensación, pero sí puedes pedir que te recoloquen en el horario que mejor te venga en vez de aceptar el que te pongan. Y si el cambio no te sirve, puedes pedir el reembolso completo y buscarte la vida.',
        ],
      },
      {
        h: 'Qué guardar si te pilla',
        body: [
          'El correo donde la aerolínea te comunica la cancelación o el cambio, porque ahí suele decir el motivo. Si dice "huelga de nuestro personal", te acabas de ahorrar la mitad de la discusión.',
          'Y los tiques de lo que gastes en comida o en hotel si tienes que pagarlo tú: se reclama aparte y se cobra aunque no haya compensación.',
        ],
      },
    ],
  },

  {
    slug: 'overbooking',
    reclamacion: true,
    titulo: 'Overbooking: te han dejado en tierra con billete',
    breve: 'Overbooking',
    resumen:
      'Qué te corresponde cuando te deniegan el embarque por exceso de reservas, y por qué este caso se paga casi siempre.',
    actualizado: '2026-12-14',
    secciones: [
      {
        h: 'Por qué pasa',
        body: [
          'Las aerolíneas venden más plazas de las que tiene el avión, contando con que siempre falta gente. Cuando no falla nadie, sobran pasajeros, y a alguien le toca quedarse. A eso se le llama denegación de embarque.',
        ],
      },
      {
        h: 'Este es el caso que mejor se paga',
        body: [
          'Y por un motivo muy concreto: el overbooking **nunca** es una circunstancia extraordinaria. Es una decisión comercial de la aerolínea, así que no puede escudarse en el temporal ni en nada parecido.',
          'Las cantidades son las mismas de siempre según la distancia: 250, 400 o 600 euros.',
        ],
      },
      {
        h: 'Primero piden voluntarios',
        body: [
          'La aerolínea tiene obligación de buscar gente que ceda su plaza a cambio de algo antes de dejar a nadie en tierra por la fuerza.',
          'Si te ofrecen un vale y tú no tienes prisa, puede compensarte. Pero ojo: **al aceptar voluntariamente renuncias a la compensación legal**. Compara lo que te ofrecen con los 250, 400 o 600 euros que te corresponderían si te dejan en tierra en contra de tu voluntad, y no aceptes un vale de 150 € si te tocaban 600 en dinero.',
        ],
      },
      {
        h: 'Si te dejan en tierra sin ser voluntario',
        body: ['Te corresponde todo esto a la vez:'],
        list: [
          'La compensación de 250, 400 o 600 euros, en dinero.',
          'Que te devuelvan el billete o que te lleven en otro vuelo, a tu elección.',
          'Comida, bebida y, si hace falta, hotel y traslado.',
        ],
      },
      {
        h: 'La rebaja a la mitad, y cómo evitarla',
        body: [
          'Si la aerolínea te recoloca en un vuelo que llega poco después del original, puede pagar la mitad. Los márgenes son:',
        ],
        list: [
          'Hasta 1.500 km: si llegas con menos de 2 horas de diferencia.',
          'Más de 1.500 km dentro de la UE, y entre 1.500 y 3.500 fuera: menos de 3 horas.',
          'Más de 3.500 km fuera de la UE: menos de 4 horas.',
        ],
      },
      {
        h: 'Quién se queda en tierra',
        body: [
          'No es al azar, aunque lo parezca. Las aerolíneas suelen tener un orden interno, y conocerlo ayuda a no ser el elegido:',
        ],
        list: [
          'Los últimos en facturar, casi siempre. Facturar en línea en cuanto se abre es la mejor defensa.',
          'Los de tarifa más barata y sin asiento asignado.',
          'Los que no tienen tarjeta de fidelización de la compañía.',
          'Los que viajan solos antes que las familias con niños pequeños o personas con movilidad reducida, que por ley van los últimos en la lista.',
        ],
      },
      {
        h: 'Ojo: no todo lo que parece overbooking lo es',
        body: [
          'Hay denegaciones de embarque que NO dan derecho a nada, porque la culpa no es de la aerolínea. Si te dejan en tierra por alguno de estos motivos, no hay compensación:',
        ],
        list: [
          'Documentación incorrecta o caducada, o falta de visado para el destino.',
          'Llegar al mostrador o a la puerta fuera de hora.',
          'Motivos de seguridad o de salud, o un comportamiento que el comandante considere un riesgo.',
        ],
      },
      {
        h: 'Un caso que mucha gente deja pasar',
        body: [
          'Si te bajan de clase —habías pagado business y te sientan en turista—, no es overbooking, pero también se reclama: tienes derecho a que te devuelvan entre el 30% y el 75% del precio de ese trayecto, según la distancia.',
          'Y al revés no funciona: si te suben de clase, no te pueden cobrar nada por ello.',
        ],
      },
      {
        h: 'Qué hacer en el mostrador',
        body: [
          'Pide por escrito el documento de denegación de embarque: están obligados a dártelo y es la prueba que lo resuelve todo después.',
          'Y no te vayas sin que te confirmen el vuelo alternativo o el reembolso. Aceptar "ya le llamaremos" es la forma más rápida de complicarlo.',
        ],
      },
    ],
  },

  {
    slug: 'equipaje-perdido',
    titulo: 'Tu maleta no ha salido en la cinta: qué hacer y qué te deben',
    breve: 'Perdida, rota o con retraso. Lo que hay que hacer antes de salir del aeropuerto y hasta cuánto responde la aerolínea.',
    resumen:
      'Si tu maleta no aparece, lo que hagas en los primeros veinte minutos decide si cobras o no. Te contamos el parte que hay que rellenar sin salir del aeropuerto, los plazos reales y hasta dónde responde la aerolínea.',
    actualizado: '28/12/2026',
    secciones: [
      {
        h: 'Lo primero, y antes de salir del aeropuerto',
        body: [
          'Hay un papel que se llama PIR, parte de irregularidad de equipaje. Se pide en el mostrador de la compañía que hay en la misma sala de recogida, y es lo único que demuestra que tu maleta no llegó.',
          'Si sales del aeropuerto sin él, la aerolínea puede decir que la maleta salió bien y que el problema vino después. Pelearlo luego es muy cuesta arriba.',
          'Guarda también la tarjeta de embarque y la pegatina con el código de barras del equipaje. Son las dos cosas que te van a pedir siempre.',
        ],
      },
      {
        h: 'Maleta retrasada: compra lo imprescindible y guarda los tickets',
        body: [
          'Mientras no te la devuelven, puedes comprar lo necesario para salir del paso y pasarle la cuenta a la aerolínea: ropa interior, algo de aseo, una camiseta.',
          'La palabra clave es razonable. Nadie te va a pagar un abrigo de marca porque te hayan perdido la maleta un día, pero sí lo básico para no estar tirado.',
          'Paga con tarjeta siempre que puedas y guarda todos los tickets. Sin justificante no hay reembolso.',
        ],
      },
      {
        h: 'Cuándo se considera perdida de verdad',
        body: [
          'A los 21 días sin aparecer, el equipaje pasa de retrasado a perdido. Ahí ya no se reclama lo que gastaste esos días: se reclama el valor de la maleta y de lo que llevaba dentro.',
          'Por eso conviene tener a mano cualquier factura de lo que iba dentro, sobre todo si llevabas algo caro.',
        ],
      },
      {
        h: 'Los plazos, que son cortos y no perdonan',
        list: [
          'Maleta dañada: 7 días desde que te la entregan.',
          'Maleta con retraso: 21 días desde que te la devuelven.',
          'Maleta perdida: 21 días desde que debería haber llegado.',
          'Y en todos los casos, dos años como máximo para ir a juicio.',
        ],
        body: [
          'Son plazos del Convenio de Montreal y se aplican casi en todo el mundo, no solo en Europa. Pasados, la aerolínea no tiene obligación de contestarte.',
        ],
      },
      {
        h: 'Hasta cuánto responden',
        body: [
          'El tope está alrededor de los 1.700 euros por pasajero, y es un máximo, no una cifra que te vayan a dar. Se paga lo que demuestres que perdiste, no lo que digas.',
          'Si llevabas algo de mucho valor hay una figura llamada declaración especial de interés, que se hace al facturar y pagando un extra. Casi nadie la usa, pero es la única forma de cubrir por encima de ese tope.',
        ],
      },
      {
        h: 'Lo que esto NO es',
        body: [
          'Ojo con una confusión muy común: el dinero por maleta perdida y la compensación por vuelo retrasado o cancelado son cosas distintas, de normas distintas, y se reclaman por separado.',
          'Si te pasaron las dos cosas en el mismo viaje, puedes pedir las dos. No se descuenta una de la otra.',
        ],
      },
    ],
  },
  {
    slug: 'perder-conexion',
    reclamacion: true,
    titulo: 'Has perdido la conexión: cuándo te deben dinero y cuándo no',
    breve: 'Todo depende de si los dos vuelos iban en la misma reserva. La diferencia son cientos de euros.',
    resumen:
      'Perder un enlace por culpa del primer vuelo puede dar derecho a compensación, pero solo si los dos vuelos iban en el mismo billete. Te explicamos cómo saberlo y qué puedes pedir.',
    actualizado: '28/12/2026',
    secciones: [
      {
        h: 'La pregunta que lo decide todo',
        body: [
          'Mira tu reserva. Si los dos vuelos tienen el mismo localizador, ese código de seis letras y números, van en la misma reserva y la aerolínea responde del viaje entero.',
          'Si compraste los vuelos por separado, aunque fuera el mismo día y la misma compañía, legalmente son dos viajes distintos. Y ahí no hay nada que reclamar: la segunda aerolínea cumplió, saliste tú tarde.',
          'Es duro, pero es así, y conviene saberlo antes de comprar, no después.',
        ],
      },
      {
        h: 'Si iban en la misma reserva',
        body: [
          'Entonces lo que cuenta no es el retraso del primer vuelo, sino a qué hora acabas llegando a tu destino final.',
          'Si llegas tres horas o más tarde de lo previsto, el reglamento europeo suele dar derecho a compensación, aunque el vuelo que se retrasó fuera solo veinte minutos. Lo que importa es el resultado.',
          'La cantidad va por distancia total del viaje, no por el tramo que falló.',
        ],
      },
      {
        h: 'Lo que la aerolínea tiene que hacer contigo',
        list: [
          'Sentarte en el siguiente vuelo disponible hasta tu destino, sin cobrarte nada.',
          'Darte de comer mientras esperas.',
          'Pagarte el hotel y el transporte si tienes que dormir allí.',
          'O devolverte el billete entero si ya no te sirve de nada llegar.',
        ],
        body: [
          'Esto te lo deben siempre que la reserva fuera única, incluso cuando no hay compensación porque la causa fue extraordinaria.',
        ],
      },
      {
        h: 'Cuándo no te deben la compensación',
        body: [
          'Si el retraso vino de un temporal, de una huelga de controladores o del cierre del espacio aéreo, no hay compensación. Sí sigue habiendo derecho a que te recoloquen y te atiendan.',
          'Tampoco la hay si llegaste tarde a la facturación del primer vuelo por tu cuenta: ahí el que falló fuiste tú.',
        ],
      },
      {
        h: 'Si te lo estás jugando, pide que te lo pongan por escrito',
        body: [
          'En el mostrador, pide que te den el motivo del retraso por escrito o en un correo. Las aerolíneas cambian la versión con el tiempo, y ese papel es lo que sostiene la reclamación.',
          'Haz fotos de los paneles con las horas reales. Suena exagerado hasta que lo necesitas.',
        ],
      },
      {
        h: 'Un consejo para la próxima',
        body: [
          'Cuando montes un viaje con escala por tu cuenta, deja al menos tres horas entre vuelos si cambias de aeropuerto o de terminal, y nunca menos de dos.',
          'Y si puedes, compra los dos tramos en la misma reserva aunque salga unos euros más caro. Esos euros son exactamente el seguro de que alguien responda si algo falla.',
        ],
      },
    ],
  },
  {
    slug: 'derecho-atencion',
    titulo: 'Esperando en el aeropuerto: la comida y el hotel te los deben',
    breve: 'Aunque no haya compensación. Esto se cobra incluso con temporal o huelga, y casi nadie lo pide.',
    resumen:
      'El derecho a que te den de comer y te paguen el hotel no depende de quién tuviera la culpa del retraso. Es lo único que te deben siempre, y es justo lo que menos se reclama.',
    actualizado: '28/12/2026',
    secciones: [
      {
        h: 'Esto es distinto de la compensación, y es importante',
        body: [
          'Hay dos cosas que la gente mezcla. Una es la compensación, ese dinero de 250, 400 o 600 euros, que solo se paga si la culpa fue de la aerolínea. La otra es el derecho a atención: comida, bebida y hotel mientras esperas.',
          'La segunda te la deben pase lo que pase. Con temporal, con huelga de controladores, con el aeropuerto cerrado por niebla. No hay excusa que valga.',
          'Es el derecho más olvidado de todos, y la aerolínea no suele ofrecerlo: hay que pedirlo.',
        ],
      },
      {
        h: 'A partir de cuánto esperar',
        list: [
          'Dos horas, en vuelos de hasta 1.500 km.',
          'Tres horas, dentro de Europa en vuelos más largos, y en el resto hasta 3.500 km.',
          'Cuatro horas, en los vuelos más largos.',
        ],
        body: [
          'A partir de ahí tienes derecho a comida y bebida en cantidad razonable para el tiempo que llevas esperando, y a hacer dos llamadas o mandar dos correos.',
        ],
      },
      {
        h: 'Si la espera pasa de la noche',
        body: [
          'Si la salida se va al día siguiente, te deben hotel y los traslados del aeropuerto al hotel y vuelta. No una habitación cualquiera que tú te busques: te la tienen que dar ellos.',
          'Y aquí viene lo que casi nadie sabe: esto no tiene límite de días ni de dinero. En la crisis del volcán islandés hubo pasajeros alojados una semana y la justicia europea dijo que la aerolínea tenía que pagarlo igual.',
        ],
      },
      {
        h: 'Si no te dan nada, paga tú y guarda los tickets',
        body: [
          'Lo normal es que en un día de caos el mostrador esté desbordado y no te den ni un vale. No te quedes sin cenar esperando a que aparezca alguien.',
          'Paga tú, guarda todos los recibos y reclama después. La palabra que decide si te lo devuelven es razonable: una cena normal sí, una botella de vino caro no.',
          'Con el hotel igual: busca algo normal cerca del aeropuerto, no el hotel bueno del centro.',
        ],
      },
      {
        h: 'Lo que NO entra',
        body: [
          'No entran los gastos de lo que te pierdes por llegar tarde: el hotel que ya tenías pagado en destino, el concierto, el día de trabajo. Eso no lo cubre esta norma.',
          'Tampoco entra si el retraso es menor que los límites de arriba, por incómodo que sea.',
        ],
      },
      {
        h: 'Cómo pedirlo sin discutir',
        body: [
          'En el mostrador, pide directamente los vales de comida. Esa es la palabra que usan ellos y la entienden a la primera.',
          'Si te dicen que no, pide que te lo digan por escrito. Esa frase cambia muchas conversaciones, y si aun así se niegan, tienes la prueba para reclamar después.',
        ],
      },
    ],
  },
]
