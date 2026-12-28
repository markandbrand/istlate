/** Guides, English. Same rules as the Spanish file: see guias.es.js. */

export const GUIAS = [
  {
    slug: 'cancelled-flight',
    reclamacion: true,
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
    reclamacion: true,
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

  {
    slug: 'airport-arrival-time',
    titulo: 'What time you actually need to be at the airport',
    breve: 'Airport arrival time',
    resumen:
      'How much time you really need, airport by airport, and the two deadlines that matter more than your departure time.',
    actualizado: '2026-12-14',
    secciones: [
      {
        h: 'The two deadlines that actually matter',
        body: [
          'Almost everyone watches the departure time, and that is the least important one. The two that leave you behind are these:',
        ],
        list: [
          'Check-in desk closing: usually 45 to 60 minutes before departure on international flights, 30 to 45 on domestic ones.',
          'Gate closing: 15 to 30 minutes before. Once that gate shuts, it stays shut, however fast you run.',
        ],
      },
      {
        h: 'How long each airport takes',
        body: [
          'Not every airport needs the same head start. Madrid, with its satellite terminal and internal train, is nothing like Valencia, where you walk from the car park to the gate.',
          'These are the figures IsItLate? calculates with, in minutes before departure, counting security only:',
        ],
        list: [
          'Madrid: 85 minutes. Barcelona: 75.',
          'Malaga and Palma: 60.',
          'Alicante: 55. Valencia, Seville and Bilbao: 50.',
          'London Heathrow and Paris Charles de Gaulle: 90.',
          'Anywhere else: 60 as a general rule.',
        ],
      },
      {
        h: 'Checking a bag? Add more',
        body: [
          'Between 25 and 40 minutes on top, depending on the airport: 35 in Madrid and Barcelona, 25 at the small ones. That is the desk queue, which is the hardest part to predict because it depends on which other flights leave at the same time as yours.',
          'Checking in online the night before and using the bag drop saves you most of that queue.',
        ],
      },
      {
        h: 'Being honest about these numbers',
        body: [
          'They are estimates, not measurements. They come from what each airport usually takes, and they err on the cautious side: we would rather you waited fifteen minutes than missed a flight by cutting it fine.',
          'What is exact is your flight time. If the airline moves it, the calculation moves with it, which is what the site does when you give it your flight number.',
        ],
      },
      {
        h: 'Days when you should add more',
        body: ['Some dates send security queues through the roof. Add a good half hour:'],
        list: [
          'Friday afternoons and Sunday afternoons.',
          'The day before a long weekend, Christmas and Easter.',
          'The first days of the summer holidays, especially in Palma, Alicante and Malaga.',
          'Any announced strike, even one that is not your airline\u2019s.',
        ],
      },
      {
        h: 'What happens if you are late and it is your fault',
        body: [
          'None of our other guides covers you: EU compensation is for when the airline fails, not when you do. Missing a flight because you arrived late usually means buying another ticket.',
          'Some airlines have a "no-show change" fare if you call before departure, and it is normally cheaper than a new ticket. Worth a phone call before you buy anything.',
        ],
      },
    ],
  },

  {
    slug: 'airline-strike',
    reclamacion: true,
    titulo: 'Strikes and your flight: when you get paid and when you do not',
    breve: 'Strikes',
    resumen:
      'Not all strikes are equal. Your airline\u2019s own crew walking out usually means compensation; air traffic control does not.',
    actualizado: '2026-12-14',
    secciones: [
      {
        h: 'The distinction that decides everything',
        body: [
          'When a strike kills your flight, the first thing to check is not how late you are: it is **who** is on strike.',
          'EU rules excuse the airline from paying compensation when the cause is an "extraordinary circumstance", something outside its control. That is where strikes split in two.',
        ],
      },
      {
        h: 'Your own airline on strike: usually YES, you get paid',
        body: [
          'If the people walking out are the pilots, cabin crew or ground staff of your own airline, the Court of Justice of the European Union has held that this is **not** an extraordinary circumstance: it is part of the normal risk of running an airline, and negotiating with your own staff is your own business.',
          'So a cabin crew strike at your airline, with three hours or more of arrival delay or a cancellation, usually means the usual €250, €400 or €600.',
          'Airlines tend to reject these claims out of hand citing force majeure. It is worth pushing back.',
        ],
      },
      {
        h: 'Air traffic control or airport staff: usually NO',
        body: [
          'If the people walking out are air traffic controllers, airport ground handlers or security staff, that counts as outside the airline\u2019s control. No compensation.',
          'Same for a national general strike, or a strike at another company the flight depends on.',
        ],
      },
      {
        h: 'But they always owe you care',
        body: [
          'This is what most people leave on the table. Even with no compensation at all, if the strike strands you the airline must:',
        ],
        list: [
          'Let you choose between a refund and re-routing as soon as possible.',
          'Feed you while you wait.',
          'Pay for a hotel and transport if you have to stay overnight.',
        ],
      },
      {
        h: 'Announced in advance: your best moment',
        body: [
          'Aviation strikes are called days or weeks ahead. That works in your favour if you catch it in time.',
          'If the airline moves your flight more than 14 days ahead there is no compensation, but you can ask to be re-routed at a time that suits you rather than accepting whatever they assign. And if nothing suits, you can take the full refund and make your own arrangements.',
        ],
      },
      {
        h: 'What to keep if it catches you',
        body: [
          'The email where the airline tells you about the cancellation or change, because it usually states the reason. If it says "a strike by our staff", you have just won half the argument.',
          'And receipts for anything you spend on food or a hotel: that is claimed separately and paid even when there is no compensation.',
        ],
      },
    ],
  },

  {
    slug: 'denied-boarding',
    reclamacion: true,
    titulo: 'Overbooking: bumped off a flight you paid for',
    breve: 'Overbooking',
    resumen:
      'What you are owed when you are denied boarding because the flight was oversold, and why this case almost always pays out.',
    actualizado: '2026-12-14',
    secciones: [
      {
        h: 'Why it happens',
        body: [
          'Airlines sell more seats than the aircraft has, counting on some people not turning up. When everybody turns up, there are passengers to spare and somebody has to stay behind. That is denied boarding.',
        ],
      },
      {
        h: 'This is the case that pays best',
        body: [
          'For one specific reason: overbooking is **never** an extraordinary circumstance. It is a commercial decision by the airline, so it cannot hide behind a storm or anything else.',
          'The amounts are the usual ones by distance: €250, €400 or €600.',
        ],
      },
      {
        h: 'They have to ask for volunteers first',
        body: [
          'The airline must look for someone willing to give up their seat in exchange for something before bumping anyone against their will.',
          'If they offer a voucher and you are in no hurry, it can be worth it. But be careful: **volunteering waives your legal compensation**. Compare what they offer with the €250, €400 or €600 you would get if bumped involuntarily, and do not take a €150 voucher when €600 in cash was on the table.',
        ],
      },
      {
        h: 'If you are bumped and did not volunteer',
        body: ['You are owed all of this at once:'],
        list: [
          'Compensation of €250, €400 or €600, in cash.',
          'A refund or re-routing, your choice.',
          'Food, drink and, if needed, a hotel and transport.',
        ],
      },
      {
        h: 'The half-price rule, and how to avoid it',
        body: [
          'If the airline re-routes you onto a flight arriving soon after the original, it can pay half. The limits are:',
        ],
        list: [
          'Up to 1,500 km: arriving less than 2 hours later.',
          'Over 1,500 km within the EU, and 1,500–3,500 km outside: less than 3 hours.',
          'Over 3,500 km outside the EU: less than 4 hours.',
        ],
      },
      {
        h: 'Who gets left behind',
        body: [
          'It is not random, even if it looks like it. Airlines usually work to an internal order, and knowing it helps you not be the one:',
        ],
        list: [
          'The last to check in, almost always. Checking in online the moment it opens is your best defence.',
          'The cheapest fares with no assigned seat.',
          'Passengers with no frequent flyer status with that airline.',
          'Solo travellers before families with small children or passengers with reduced mobility, who by law go last on the list.',
        ],
      },
      {
        h: 'Careful: not everything that looks like overbooking is',
        body: [
          'Some denied boardings carry no rights at all, because the fault is not the airline\u2019s. If you are refused for any of these, there is no compensation:',
        ],
        list: [
          'Wrong or expired documents, or no visa for your destination.',
          'Arriving at the desk or the gate after the deadline.',
          'Safety or health grounds, or behaviour the captain considers a risk.',
        ],
      },
      {
        h: 'A case many people let slide',
        body: [
          'If they downgrade you \u2014 you paid for business and get seated in economy \u2014 that is not overbooking, but it is still claimable: you are entitled to between 30% and 75% of the price of that leg back, depending on distance.',
          'It does not work the other way round: if they upgrade you, they cannot charge you for it.',
        ],
      },
      {
        h: 'What to do at the desk',
        body: [
          'Ask for the written denied boarding notice: they are obliged to give it to you and it is the document that settles everything afterwards.',
          'And do not leave without a confirmed alternative flight or refund. Accepting "we will call you" is the fastest way to make it complicated.',
        ],
      },
    ],
  },

  {
    slug: 'lost-luggage',
    titulo: 'Your bag never came out: what to do and what you are owed',
    breve: 'Lost, damaged or delayed. What to do before you leave the airport, and how far the airline has to answer.',
    resumen:
      'If your bag does not turn up, what you do in the first twenty minutes decides whether you get paid. Here is the form you must fill in without leaving the airport, the real deadlines, and how far the airline is liable.',
    actualizado: '28/12/2026',
    secciones: [
      {
        h: 'First, and before you leave the airport',
        body: [
          'There is a form called a PIR, a property irregularity report. You ask for it at the airline desk in the baggage hall itself, and it is the only thing that proves your bag did not arrive.',
          'If you leave the airport without one, the airline can claim the bag came through fine and the problem happened later. Fighting that afterwards is an uphill battle.',
          'Keep your boarding pass and the barcoded baggage sticker too. Those are the two things they always ask for.',
        ],
      },
      {
        h: 'Delayed bag: buy the essentials and keep the receipts',
        body: [
          'While they have not returned it, you can buy what you need to get by and bill the airline: underwear, toiletries, a shirt.',
          'The key word is reasonable. Nobody is going to pay for a designer coat because your bag was a day late, but the basics so you are not stranded, yes.',
          'Pay by card where you can and keep every receipt. No receipt, no refund.',
        ],
      },
      {
        h: 'When it counts as properly lost',
        body: [
          'After 21 days without turning up, baggage goes from delayed to lost. At that point you are no longer claiming what you spent during those days: you are claiming the value of the bag and what was inside it.',
          'So it helps to have any receipts for what was in there, especially if you were carrying something expensive.',
        ],
      },
      {
        h: 'The deadlines, which are short and unforgiving',
        list: [
          'Damaged bag: 7 days from when they hand it to you.',
          'Delayed bag: 21 days from when they return it.',
          'Lost bag: 21 days from when it should have arrived.',
          'And in every case, two years at most to take it to court.',
        ],
        body: [
          'These come from the Montreal Convention and apply almost worldwide, not just in Europe. Once they pass, the airline has no obligation to answer you.',
        ],
      },
      {
        h: 'How much they are liable for',
        body: [
          'The cap sits at around 1,700 euros per passenger, and it is a maximum, not a figure they will hand you. They pay what you can prove you lost, not what you say.',
          'If you were carrying something valuable there is a thing called a special declaration of interest, made at check-in for an extra fee. Almost nobody uses it, but it is the only way to be covered above that cap.',
        ],
      },
      {
        h: 'What this is NOT',
        body: [
          'Watch out for a very common mix-up: money for a lost bag and compensation for a delayed or cancelled flight are different things, under different rules, claimed separately.',
          'If both happened on the same trip, you can ask for both. One is not deducted from the other.',
        ],
      },
    ],
  },
  {
    slug: 'missed-connection',
    reclamacion: true,
    titulo: 'You missed your connection: when you are owed money and when you are not',
    breve: 'It all hangs on whether both flights were on the same booking. The difference is hundreds of euros.',
    resumen:
      'Missing a connection because the first flight was late can entitle you to compensation, but only if both flights were on one ticket. Here is how to tell, and what you can ask for.',
    actualizado: '28/12/2026',
    secciones: [
      {
        h: 'The question that decides everything',
        body: [
          'Look at your booking. If both flights share the same reference, that six-character code, they are on one booking and the airline answers for the whole journey.',
          'If you bought the flights separately, even on the same day with the same airline, they are legally two different trips. And there is nothing to claim: the second airline did its job, you were the one who turned up late.',
          'It is harsh, but that is how it works, and it is worth knowing before you book rather than after.',
        ],
      },
      {
        h: 'If they were on one booking',
        body: [
          'Then what counts is not how late the first flight was, but what time you finally reach your final destination.',
          'If you arrive three hours or more behind schedule, EU rules usually give you a right to compensation, even if the flight that went wrong was only twenty minutes late. What matters is the outcome.',
          'The amount goes by the total distance of the journey, not by the leg that failed.',
        ],
      },
      {
        h: 'What the airline has to do for you',
        list: [
          'Put you on the next available flight to your destination, at no extra cost.',
          'Feed you while you wait.',
          'Pay for a hotel and transfers if you have to stay the night.',
          'Or refund the whole ticket if getting there is no longer any use to you.',
        ],
        body: [
          'You are owed this whenever the booking was a single one, even when there is no compensation because the cause was extraordinary.',
        ],
      },
      {
        h: 'When you are not owed compensation',
        body: [
          'If the delay came from a storm, an air traffic control strike or airspace closing, there is no compensation. You still have the right to be rerouted and looked after.',
          'Nor is there any if you missed check-in for the first flight yourself: there the one who failed was you.',
        ],
      },
      {
        h: 'If it is close, get the reason in writing',
        body: [
          'At the desk, ask them to give you the reason for the delay in writing or by email. Airlines change their version over time, and that paper is what holds a claim together.',
          'Photograph the boards with the real times. It sounds excessive until you need it.',
        ],
      },
      {
        h: 'One tip for next time',
        body: [
          'When you build a trip with a connection yourself, leave at least three hours between flights if you change airport or terminal, and never less than two.',
          'And if you can, buy both legs on one booking even if it costs a few euros more. Those euros are exactly the insurance that somebody answers when something goes wrong.',
        ],
      },
    ],
  },
  {
    slug: 'right-to-care',
    titulo: 'Stuck at the airport: the meals and the hotel are on them',
    breve: 'Even when there is no compensation. This is owed during storms and strikes too, and almost nobody asks for it.',
    resumen:
      'The right to be fed and put up in a hotel does not depend on whose fault the delay was. It is the one thing you are always owed, and the one thing least often claimed.',
    actualizado: '28/12/2026',
    secciones: [
      {
        h: 'This is not compensation, and that matters',
        body: [
          'People mix up two things. One is compensation, that 250, 400 or 600 euros, which is only paid when the airline was at fault. The other is the right to care: food, drink and a hotel while you wait.',
          'The second is owed whatever happens. In a storm, in an air traffic control strike, with the airport closed by fog. No excuse covers it.',
          'It is the most forgotten right of all, and airlines rarely offer it: you have to ask.',
        ],
      },
      {
        h: 'How long you have to wait first',
        list: [
          'Two hours, on flights up to 1,500 km.',
          'Three hours, within Europe on longer flights, and elsewhere up to 3,500 km.',
          'Four hours, on the longest flights.',
        ],
        body: [
          'Past that you are entitled to food and drink in a reasonable amount for how long you have been waiting, and to make two calls or send two emails.',
        ],
      },
      {
        h: 'If the wait runs overnight',
        body: [
          'If departure slips to the next day, you are owed a hotel and the transfers to and from the airport. Not just any room you find yourself: they have to provide it.',
          'And here is what almost nobody knows: this has no limit in days or in money. During the Icelandic volcano crisis passengers were put up for a week and the European courts said the airline had to pay all the same.',
        ],
      },
      {
        h: 'If they give you nothing, pay and keep the receipts',
        body: [
          'On a day of chaos the desk will usually be swamped and nobody will hand you a voucher. Do not go without dinner waiting for someone to show up.',
          'Pay yourself, keep every receipt and claim afterwards. The word that decides whether you get it back is reasonable: a normal dinner yes, an expensive bottle of wine no.',
          'Same with the hotel: find something ordinary near the airport, not the nice one downtown.',
        ],
      },
      {
        h: 'What is NOT covered',
        body: [
          'It does not cover what you lose by arriving late: the hotel you had already paid for at the other end, the concert, the day of work. This rule does not reach that far.',
          'Nor does it apply if the delay is shorter than the thresholds above, however uncomfortable it is.',
        ],
      },
      {
        h: 'How to ask without an argument',
        body: [
          'At the desk, ask straight out for meal vouchers. That is the term they use and they understand it immediately.',
          'If they say no, ask them to put that in writing. That sentence changes a lot of conversations, and if they still refuse, you have the proof to claim later.',
        ],
      },
    ],
  },
]
