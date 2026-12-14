/** Guides, English. Same rules as the Spanish file: see guias.es.js. */

export const GUIAS = [
  {
    slug: 'cancelled-flight',
    titulo: 'Your flight was cancelled: what you are owed and what to do',
    breve: 'Cancelled flight',
    resumen:
      'What the airline must give you when it cancels, how much money you are entitled to, and the cases where you are owed nothing.',
    actualizado: '2026-12-14',
    secciones: [
      {
        h: 'First, in thirty seconds',
        body: [
          'Before reading up on your rights: photograph the screen showing the flight as cancelled, and keep every email and message from the airline. It is the first thing you will be asked for if you claim later, and it is what gets lost in the rush.',
          'Then head to the desk or open the app. The airline has to let you choose, and the choice is yours, not theirs.',
        ],
      },
      {
        h: 'You choose: your money back, or they get you there',
        body: ['There are two options and you pick:'],
        list: [
          'A full refund of your ticket, in money, within seven days. Not a voucher and not points: money, unless you agree to something else.',
          'Re-routing to your destination as soon as possible, on their flight or another airline, at no extra cost.',
          'Or re-routing at a later date of your choosing, if you are not in a hurry.',
        ],
      },
      {
        h: 'And they look after you while you wait',
        body: [
          'This is the least known part and the one that saves the most money on the day. If they leave you waiting, the airline has to pay for:',
        ],
        list: [
          'Food and drink in proportion to the wait.',
          'A hotel and transport to it, if you have to stay overnight.',
          'Two calls, emails or messages.',
        ],
      },
      {
        h: 'You get this even in a storm',
        body: [
          'Worth separating clearly, because this is where people give up too early: everything above — refund or re-routing, food, hotel — **is always owed**, whatever the cause. Including a storm, an air traffic control strike or a closed airspace.',
          'What does disappear in those cases is the cash compensation below. They are different things and the airline will not always spell that out.',
        ],
      },
      {
        h: 'Compensation: between €250 and €600',
        body: [
          'On top of the above, EU rules may entitle you to compensation for the disruption, based on the distance of the flight:',
        ],
        list: [
          'Up to 1,500 km: €250.',
          'Over 1,500 km within the European Union, and 1,500–3,500 km outside: €400.',
          'Over 3,500 km outside the European Union: €600.',
        ],
      },
      {
        h: 'When the EU rules apply',
        body: ['Not every flight is covered, and this explains a lot of rejected claims:'],
        list: [
          'If you depart from an airport in the European Union, with any airline in the world.',
          'If you arrive into the European Union from outside, only if the airline is a European one.',
          'The UK left the EU and now has its own near-identical rules (UK261), so a London–New York flight on a British airline falls under those instead.',
        ],
      },
      {
        h: 'When you are NOT owed compensation',
        body: ['Three situations, and it is better to know before losing an afternoon:'],
        list: [
          'If they told you more than 14 days in advance.',
          'If it was an "extraordinary circumstance": storms, air traffic control strikes, closed airspace, a medical emergency on board.',
          'If they told you less than 14 days ahead but offered re-routing at similar times, within limits that depend on how much notice they gave.',
        ],
      },
      {
        h: 'A detail about strikes that almost nobody knows',
        body: [
          'Not all strikes count the same. A strike by **the airline’s own crew or staff** normally does NOT count as an extraordinary circumstance: it is treated as part of running an airline, and compensation is payable.',
          'A strike by **air traffic controllers or airport staff**, on the other hand, is usually treated as outside the airline’s control, and then there is no compensation.',
        ],
      },
      {
        h: 'How long you have',
        body: [
          'In Spain you can claim for up to five years after the flight; other countries differ, and it is usually between two and six years. So there is less rush than it feels like.',
        ],
      },
      {
        h: 'How to claim without paying anyone',
        body: [
          'You can do it yourself, for free: write to the airline through its complaints form, attaching your boarding pass and the email telling you about the cancellation. If they do not reply within a month, or refuse without explaining, escalate to the national enforcement body (in Spain, AESA).',
          'There are also companies that handle it for you and keep a percentage of what they recover, usually 25% to 50%. Fair enough if you do not want the paperwork, but be clear: they do nothing you could not do yourself.',
        ],
      },
    ],
  },

  {
    slug: 'delayed-flight',
    titulo: 'Your flight is landing late: when you are owed money',
    breve: 'Delayed flight',
    resumen:
      'The three-hour rule, how much you get based on distance, and the mistake that makes people claim when they are not entitled.',
    actualizado: '2026-12-14',
    secciones: [
      {
        h: 'The three-hour rule',
        body: [
          'If you reach your destination **three hours late or more**, EU rules may entitle you to between €250 and €600. Not a voucher or a discount: money, on top of your ticket.',
          'This is not spelled out in the regulation itself: it comes from a Court of Justice ruling (the Sturgeon case, 2009) that treated a long delay like a cancellation. Which is why many airlines never mention it.',
        ],
      },
      {
        h: 'The mistake most people make',
        body: [
          'What counts is the **ARRIVAL** time, not the departure. Specifically, the moment the aircraft door opens at your destination.',
          'So if you leave two hours late but the pilot makes up time in the air and you land one hour late, you are owed nothing. And the reverse: you can depart almost on time and still end up four hours late after a diversion or waiting for a free gate.',
          'If your trip had a connection, what counts is arrival at the final destination, not at the connecting airport.',
        ],
      },
      {
        h: 'How much you get',
        body: ['Based on the great-circle distance of the flight:'],
        list: [
          'Up to 1,500 km: €250.',
          'Over 1,500 km within the European Union, and 1,500–3,500 km outside: €400.',
          'Over 3,500 km outside the European Union: €600.',
        ],
      },
      {
        h: 'The half-price rule almost nobody mentions',
        body: [
          'On flights over 3,500 km outside the European Union, if the delay stays **between three and four hours**, the airline can pay only half: €300 instead of €600.',
          'Which is why, on a long flight, it is worth noting the exact minute the door opened. Twenty minutes can be three hundred euros.',
        ],
      },
      {
        h: 'When the rules apply',
        body: ['Same as for cancellations:'],
        list: [
          'Departing from an airport in the European Union, with any airline.',
          'Arriving into the European Union from outside, only with a European airline.',
        ],
      },
      {
        h: 'When you are owed nothing',
        body: [
          'If the delay was caused by an extraordinary circumstance: a storm, an air traffic control strike, closed airspace, a medical emergency, or a security problem unrelated to the aircraft’s normal maintenance.',
          'A technical fault, on the other hand, **usually is payable**. The Court of Justice has repeatedly held that technical problems are part of running an airline, unless they stem from a hidden manufacturing defect or sabotage.',
        ],
      },
      {
        h: 'What you are owed even without compensation',
        body: [
          'From two hours of delay (three or four on longer flights), the airline has to look after you while you wait, whatever the cause, including a storm:',
        ],
        list: [
          'Food and drink in proportion to the wait.',
          'Hotel and transport, if you have to stay overnight.',
          'Two calls or messages.',
          'And if the delay passes five hours, you can abandon the trip and ask for your ticket back in full.',
        ],
      },
      {
        h: 'What to keep',
        body: [
          'Your boarding pass, the airline’s emails about the delay, and if you can, a photo of the airport board showing the time. If they give you food or a hotel, keep the receipts: they prove what time you were still there.',
        ],
      },
      {
        h: 'How to claim',
        body: [
          'The airline first, through its official form, for free. If they do not reply within a month or refuse without explaining, go to the national enforcement body. In Spain that is AESA, and you have five years.',
          'And if you would rather not deal with the paperwork, there are companies that handle it for a percentage. They get nothing you could not get yourself: what they sell is not having to do it.',
        ],
      },
    ],
  },
]
