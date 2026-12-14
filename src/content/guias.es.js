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
]
