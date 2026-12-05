/* Phuket Run: every fact the app shows. Times are Thailand time (UTC+7, no daylight saving).
   Flight facts are from the Thai Airways e-ticket receipt of 20 Nov 2026. Ride prices and rules were
   researched on 3 Dec 2026 (sources listed on the Ride tab); the booking reference is NOT in this file. */
(function (root) {
  "use strict";
  function T(s) { return new Date(s + ":00+07:00"); }
  function plus(d, m) { return new Date(d.getTime() + m * 60000); }
  function floor5(d) { return new Date(Math.floor(d.getTime() / 300000) * 300000); }

  var TRIP = {
    built: "5 Dec 2026",
    defaults: { driveHome: 150, driveHotel: 20 },
    flights: [
      { id: "TG003", no: "TG 003", airline: "Thai Airways", from: "UTH", to: "BKK", fromName: "Udon Thani", toName: "Bangkok Suvarnabhumi", dep: "2026-12-04T08:30:00+07:00", arr: "2026-12-04T09:35:00+07:00", dur: "1 h 05 m", aircraft: "A320", seat: "12J", cabin: "Business", bag: "1 pc · 32 kg", after: "1 h 55 m connection at Suvarnabhumi" },
      { id: "TG207", no: "TG 207", airline: "Thai Airways", from: "BKK", to: "HKT", fromName: "Bangkok Suvarnabhumi", toName: "Phuket, domestic terminal", dep: "2026-12-04T11:30:00+07:00", arr: "2026-12-04T13:00:00+07:00", dur: "1 h 30 m", aircraft: "A320", seat: "12K", cabin: "Business", bag: "1 pc · 32 kg", after: "1 night at Mai Khao · return on a new ticket" },
      { id: "TG202", no: "TG 202", airline: "Thai Airways", from: "HKT", to: "BKK", fromName: "Phuket, domestic terminal", toName: "Bangkok Suvarnabhumi", dep: "2026-12-05T09:50:00+07:00", arr: "2026-12-05T11:20:00+07:00", dur: "1 h 30 m", aircraft: "A320", seat: "at check-in", cabin: "Business", bag: "1 pc · 32 kg", after: "1 h 10 m connection at Suvarnabhumi · tight" },
      { id: "TG004", no: "TG 004", airline: "Thai Airways", from: "BKK", to: "UTH", fromName: "Bangkok Suvarnabhumi", toName: "Udon Thani", dep: "2026-12-05T12:30:00+07:00", arr: "2026-12-05T13:40:00+07:00", dur: "1 h 10 m", aircraft: "A320", seat: "at check-in", cabin: "Business", bag: "1 pc · 32 kg" }
    ],
    flightFacts: [
      { c: "good", t: "<b>Plans changed on 4 Dec: you fly home today, Sat 5 Dec.</b> A new e-ticket was issued for TG 202 Phuket 09:50 to Bangkok 11:20, then TG 004 Bangkok 12:30 to Udon Thani 13:40. Both <b>confirmed</b>, Airbus A320, Royal Silk (business, class J), 14,380 baht." },
      { c: "warn", t: "<b>No seats are assigned on the new ticket.</b> Pick them at online check-in or ask at the counter: a window on the left (A) or right (K) of row 11 or 12 is what you had before." },
      { c: "warn", t: "<b>The Bangkok connection is only 1 h 10 m.</b> It is one ticket, so Thai tags the bag through and must rebook you if the first flight runs late, but do not plan on the lounge: go to the next gate first." },
      "Bag: <b>1 piece up to 32 kg</b>, 158 cm total. Ask for it to be tagged to <b>UTH</b> and for both boarding passes at Phuket.",
      "Counters close <b>40 minutes</b> before departure (09:10 at Phuket) and gates close <b>10 minutes</b> before. Passport at check-in.",
      "<b>Gates are not on the ticket.</b> They are printed on the boarding pass and shown on the airport screens on the day; the live status buttons below show them once Thai posts them.",
      "The new ticket has its <b>own booking reference</b>. Type the new one below so it is on the phone for check-in.",
      { c: "warn", t: "<b>The first ticket's return (TG 228 and TG 004 on Tue 8 Dec) is no longer the plan.</b> If it has not been cancelled, call Thai Airways on +66 2 356 1111 after you land: an unused business sector may be worth a refund or a credit under the fare rules." }
    ],
    links: { checkin: "https://www.thaiairways.com/en-th/content/check-in/", manage: "https://www.thaiairways.com/", tgTel: "+6623561111" },

    hotel: {
      name: "Villa 3133 · your parents' villa at the JW Marriott Phuket",
      villa: "3133",
      club: "Marriott's Phuket Beach Club, inside the JW Marriott Phuket Resort & Spa",
      address: "231 Moo 3, Mai Khao, Thalang, Phuket 83110 (northwest corner of the island, on Mai Khao beach)",
      phone: "+66 76 338 000", tel: "+6676338000",
      checkIn: "None for you. You are not a registered guest: your parents hold the villa and meet you at the building.",
      checkOut: "You leave about 07:55 today, Sat 5 Dec, for the 09:50 flight.",
      booking: "Your parents' timeshare week at Marriott's Phuket Beach Club. Nothing is in your name, so skip the front desk.",
      th: { name: "เจดับบลิว แมริออท ภูเก็ต รีสอร์ท แอนด์ สปา", address: "231 หมู่ 3 ตำบลไม้ขาว อำเภอถลาง จังหวัดภูเก็ต 83110" },
      gmaps: "https://www.google.com/maps/search/?api=1&query=JW+Marriott+Phuket+Resort+%26+Spa",
      gmapsDir: "https://www.google.com/maps/dir/?api=1&destination=8.1638115,98.2957882&travelmode=driving",
      amaps: "https://maps.apple.com/?q=JW+Marriott+Phuket+Resort+%26+Spa&ll=8.1687,98.2985",
      pin: { lat: 8.1638115, lon: 98.2957882, coords: "8.16381, 98.29579",
        dad: "https://maps.app.goo.gl/LWxHj3gUaFFgPaZWA",
        gmaps: "https://www.google.com/maps/search/?api=1&query=8.1638115,98.2957882",
        amaps: "https://maps.apple.com/?ll=8.1638115,98.2957882&q=Villa%20drop-off" },
      arrival: [
        { c: "good", t: "<b>Tell the driver JW Marriott Phuket, Mai Khao.</b> Every driver and every app knows it, and the fare is the same." },
        "<b>When the car passes the JW's main entrance, call Dad.</b> They walk down and wait for you.",
        { c: "warn", t: "<b>Do not turn in at the main entrance.</b> Carry on past it and take the <b>last turn on the right</b>. There is a movable barrier there." },
        "<b>Drive to the pin. It is the first building: Villa 3133.</b> They meet you outside the building, so you do not have to find the door. The pin is about 550 m further down the road than the main entrance, so the lobby is the wrong place to get out with a bag.",
        "If the guard at the barrier asks, you are visiting your parents, who are Marriott's Phuket Beach Club owners in that building. The Thai card for the barrier says it."
      ],
      dadSaid: "Carry on past the main hotel entrance and take the last turn on your right. There is a movable barrier there and drive to the pin. We are in that first building. Call when you are past the main entrance and we will be down there waiting. Call anytime with any questions.",
      timeshare: [
        "<b>Marriott's Phuket Beach Club</b> (230, 232 Moo 3, Mai Khao) is the older of the two Vacation Club properties and sits inside the JW Marriott resort: same grounds, pools, restaurants and beach.",
        "You are a guest of your parents, not of the hotel. Ask them to add you at the front desk if you want to sign for anything or need your own key.",
        "Hotel and club switchboard: +66 76 338 000. A resort shuttle links the villas, the JW lobby and Turtle Village.",
        { c: "warn", t: "<b>Not yours:</b> Marriott's Mai Khao Beach is a different, newer club up the road by Turtle Village. If a driver or an app offers it, say JW Marriott." }
      ],
      nearby: [
        "<b>Turtle Village</b>: open-air shops, restaurants and a 7-Eleven, about 5 minutes on foot from the JW lobby. The cheap place for water, snacks and a SIM top-up.",
        "<b>Mai Khao beach</b>: 11 km of empty sand inside Sirinat National Park. The surf and currents can be rough; swim only where the resort flags allow.",
        "<b>Turtle season</b> runs November to February. The Mai Khao Marine Turtle Foundation is based at the JW.",
        "<b>Plane spotting</b> at the runway end of Mai Khao beach, by the airport fence: too far to walk from the JW, take a taxi to the signposted car park just past the airport, then 500 m on foot.",
        "The <b>Phuket King's Cup Regatta</b> runs 5 to 12 Dec off Kata, in the far south. No effect on Mai Khao.",
        { c: "warn", t: "Splash Jungle water park next door is reported closed for works since June 2026 (one source)." }
      ]
    },

    geo: {
      pin: [8.1638115, 98.2957882], airport: [8.10834, 98.30668], turnoff: [8.16856, 98.30038], entrance: [8.16842, 98.29505], lastTurn: [8.16396, 98.29615],
      entranceToPinM: 550, routeKm: 14.6, routeMin: 21,
      lastKm: [
        "<b>Left off Thepkasattri Road</b> (the main north-south road) onto the Mai Khao beach road. About 1.2 km to go.",
        "About 600 m on, <b>Turtle Village</b> is on your right and the road bends left, to the south. The <b>JW Marriott main entrance</b> with its gate is at that bend.",
        "<b>Do not turn in. Call Dad now.</b> Carry straight on south for about 550 m, the hotel on your right.",
        "<b>Take the last turn on the right.</b> There is a movable barrier.",
        "<b>First building, about 40 m in: Villa 3133.</b> They are waiting outside."
      ]
    },

    ride: {
      checked: "3 Dec 2026", distanceKm: 15, driveMin: 20,
      intro: "The hotel is only about 15 km north of the terminal, 15 to 20 minutes. That short hop is where visitors get overcharged, because touts quote Patong prices. A fair price is <b>300 to 500 baht for the whole car</b>. Anything from the hotel itself is about 1,800. You are going to your parents' villa building (Villa 3133), about 550 m past the hotel's main entrance, not to the lobby.",
      meter: { flag: 50, flagKm: 2, rate1: 12, rate1To: 15, rate2: 10, airportFee: 100 },
      meterNote: "Official Phuket tariff: 50 baht for the first 2 km, 12 baht per km up to 15 km, 10 baht per km after that, plus the 100 baht airport pickup fee. Nothing else is legitimate: no bag fee, no night fee, no tolls on this route.",
      options: [
        { id: "grab", name: "Grab", best: true, price: "300 to 450", typical: "380", time: "5 to 10 min wait",
          facts: [
            { c: "good", t: "<b>Price is fixed in the app before you book</b>, card or cash, the route is tracked, and it is the only app with an official pickup zone at the airport." },
            "Where: ground floor, <b>outside Exit 1</b> of the domestic terminal, Grab booth slightly to the right. One source says the departures level instead, so follow the pickup pin the app shows.",
            "Set the destination to <b>JW Marriott Phuket Resort & Spa</b>. Once in the car, show the Thai card <b>Past the entrance</b>: you are going about 550 m beyond the main entrance, to the villa building (Villa 3133). Check the plate before getting in.",
            "If the price has surged past about 500 or no car is found in 10 minutes, walk back in and take the counter fare."
          ],
          confirm: ["The plate matches the app", "The driver confirms the app price, nothing extra in cash"],
          say: { th: "ไปตามแอป Grab นะครับ ราคาตามแอป", en: "As per the Grab app, please. The price in the app." } },
        { id: "counter", name: "Official taxi counter, fixed fare", tag: "simple", tagTone: "blue", price: "about 500", typical: "500", time: "no wait",
          facts: [
            "Where: the <b>counters just outside baggage claim, inside the terminal</b>. Mai Khao and Nai Yang are Zone 1, the cheapest zone: about 500 baht per car (guides give 250 to 600; the board at the counter is the authority).",
            { c: "good", t: "You pay at the counter and get a <b>slip</b> with the destination and the price. Hand the slip to the driver. No negotiation, no meter argument." },
            "Say the exact resort, not just Mai Khao: the beach is 11 km long and the quote must be for the right end.",
            { c: "warn", t: "The same counters also sell shared minivan seats. You want a <b>private taxi or limousine, per car</b>." }
          ],
          confirm: ["The slip names the JW Marriott and shows the price", "Per car, not per person"],
          say: { th: "แท็กซี่ไป เจดับบลิว แมริออท ไม้ขาว ราคาต่อคันเท่าไหร่ครับ", en: "A taxi to the JW Marriott Mai Khao: how much per car?" } },
        { id: "meter", name: "Metered taxi stand", tag: "cheapest on paper", price: "310 to 350", typical: "330", time: "short queue",
          facts: [
            "Where: the metered taxi stand <b>just outside the domestic terminal</b> (the exact door is not confirmed; follow the Taxi Meter signs). It runs until the last flight.",
            "By the official tariff the meter should reach about 210 to 250 baht, plus the <b>legitimate 100 baht airport fee</b>.",
            { c: "warn", t: "Drivers often refuse the meter on this short run and quote a flat 500 to 600. If so, it is no better than the counter. Agree the total before the bag goes in the boot, or walk back to the counter." }
          ],
          confirm: ["The meter is switched on and starts at 50", "The 100 baht airport fee is the only extra"],
          say: { th: "กรุณาเปิดมิเตอร์ด้วยครับ", en: "Please turn on the meter." } },
        { id: "prebook", name: "Pre-booked private car", tag: "book ahead", price: "about 900", typical: "900", time: "driver waits with a sign",
          facts: [
            "Booked online in advance (Klook, phuket-aero and similar). The driver waits in arrivals with a name sign and tracks the flight.",
            "Twice the price of Grab for the same 20 minutes. Only worth it if you want zero decisions on landing."
          ],
          confirm: ["The sign shows your name and the driver knows the hotel"] },
        { id: "hotel", name: "Hotel or Vacation Club car", tag: "priciest", tagTone: "orange", price: "1,700 to 1,800", typical: "1800", time: "must be reserved",
          facts: [
            "JW Marriott limousine (Mercedes): <b>1,800 one way</b>, 3,500 round trip. Vacation Club car or van: 1,700 per vehicle. Reservation required through the hotel, +66 76 338 000.",
            "About four times the Grab fare. Your parents may be able to add it to the room; otherwise skip it."
          ],
          confirm: ["The price was confirmed by the hotel when booking"] }
      ],
      confirm: [
        "The driver has seen the hotel name <b>in Thai</b> and nodded",
        "The driver knows it is <b>past the main entrance, last right turn</b>, not the lobby (Thai card: Past the entrance)",
        "The total is agreed <b>for the whole car</b>, not per person",
        "The 100 baht airport fee is <b>included</b> in that total",
        "<b>No stops</b>: straight to the hotel, no tour desk, no shop",
        "Photo of the plate or the driver card, sent to a parent"
      ],
      avoid: [
        "<b>Anyone who walks up to you</b> before the counters or says taxi, taxi. They sell private cars at 50% to 80% over the official rate. Keep walking to the counter or to Exit 1.",
        "<b>Per person pricing.</b> Every fair price on this page is for the whole car.",
        "<b>A stop at a tour or travel agency</b> on the way. It is rare now; refuse and say straight to the hotel.",
        "<b>Shared minibus (180 to 200 per person) and the Smart Bus (100).</b> Both run south to Patong and Rawai. Neither goes to Mai Khao.",
        "<b>Bolt and inDrive:</b> no curbside pickup at the airport and few drivers this far north. Use Grab.",
        "<b>Heading south.</b> The hotel is north of the airport. If the car turns toward Phuket Town or Patong, the driver has the wrong Marriott (there are several): show the Thai card again."
      ],
      back: [
        "<b>TG 202 leaves at 09:50 today, Sat 5 Dec.</b> Bag drop closes 09:10, the gate closes 09:40.",
        "<b>Leave the villa by 07:55</b>: 15 to 20 minutes on the road, at the domestic terminal by 08:20. Today is a public holiday at the start of a long weekend, so the terminal is busy even if the road is not. 08:10 is the latest sensible departure.",
        "<b>Book the car now.</b> Open Grab and set the destination to Phuket International Airport, Domestic Terminal: 300 to 400 baht, no airport fee in this direction. A resort car (1,700 to 1,800) has to be called by your parents.",
        "<b>Pickup point:</b> drop the Grab pin on the villa building and message the driver: past the main entrance, last right turn, at the barrier, Villa 3133. If no driver takes it within 5 minutes, walk or cart to the JW main lobby and rebook from there, or have your parents call the bell desk for a taxi.",
        "Say <b>domestic terminal, Thai Airways</b>. Phuket has an international and a domestic terminal a short walk apart.",
        "Lounge: THAI <b>Royal Orchid Lounge</b>, domestic terminal, airside, 2nd floor across from gate 5. With an 08:20 arrival you have about 45 minutes before boarding at 09:20."
      ],
      sources: "Sources: Phuket101 (updated 1 Dec 2026), Phuket Expat Guide, The Phuket News on the meter tariff, Grab Thailand, Marriott and Marriott Vacation Club pages, Thai Airways check-in rules, AOT Phuket. Fares are guides, not quotes."
    },

    cards: {
      hotel: { tab: "To the hotel", th: "กรุณาไปส่งที่\nโรงแรม เจดับบลิว แมริออท ภูเก็ต\nหาดไม้ขาว", th2: "231 หมู่ 3 ตำบลไม้ขาว อำเภอถลาง ภูเก็ต\n(ไปทางเหนือของสนามบิน ไม่ใช่ป่าตอง)", tel: "076-338-000", en: "Please take me to the JW Marriott Phuket hotel, Mai Khao beach. 231 Moo 3, Mai Khao, Thalang, Phuket. (North of the airport, not Patong.)" },
      villa: { tab: "Past the entrance", th: "เลยทางเข้าหลักของโรงแรมไปก่อน\nแล้วเลี้ยวขวาที่ทางเข้าสุดท้าย", th2: "มีไม้กั้นทางเข้า · ส่งที่ตึกแรกครับ\nไม่ต้องเข้าล็อบบี้\n(วิลล่า 3133 · แมริออท ภูเก็ต บีช คลับ)", en: "Please go past the hotel's main entrance first, then turn right at the last entrance. There is a barrier gate. Drop me at the first building. No need to go to the lobby. (Villa 3133, Marriott's Phuket Beach Club.)" },
      gate: { tab: "At the barrier", th: "มาหาพ่อแม่ครับ\nพักอยู่วิลล่า 3133", th2: "แขกของ แมริออท ภูเก็ต บีช คลับ\nพ่อแม่รออยู่หน้าตึกครับ", en: "I am here to see my parents, who are staying in Villa 3133. Guests of Marriott's Phuket Beach Club. They are waiting outside the building." },
      fare: { tab: "Fare agreed", th: "ตกลงราคา {fare} บาท\nต่อคัน รวมทุกอย่างแล้ว", th2: "รวมค่าธรรมเนียมสนามบิน 100 บาทแล้ว\nไม่แวะที่ไหน ไปโรงแรมเลยนะครับ", en: "Agreed: {fare} baht for the whole car, everything included, the 100 baht airport fee included. No stops, straight to the hotel." },
      price: { tab: "How much?", th: "ไปโรงแรมนี้\nราคาเท่าไหร่ครับ", th2: "ราคาต่อคัน รวมค่าธรรมเนียมสนามบินแล้วใช่ไหมครับ", en: "How much to this hotel? Is that per car, with the airport fee included?" },
      meter: { tab: "Meter", th: "กรุณาเปิดมิเตอร์\nด้วยครับ", th2: "มิเตอร์ + ค่าธรรมเนียมสนามบิน 100 บาท", en: "Please turn on the meter. Meter plus the 100 baht airport fee." },
      nostop: { tab: "No stops", th: "ไม่แวะที่ไหนนะครับ\nไปโรงแรมเลย", th2: "ไม่ไปบริษัททัวร์ ไม่ไปร้านค้า", en: "No stops, please. Straight to the hotel. No tour office, no shops." },
      airport: { tab: "To the airport", th: "ไปสนามบินภูเก็ต\nอาคารผู้โดยสารภายในประเทศ", th2: "สายการบินไทย (การบินไทย)\nเครื่องออก 09:50 น.", en: "To Phuket airport, domestic terminal. Thai Airways. The flight leaves at 09:50." },
      receipt: { tab: "Receipt", th: "ขอใบเสร็จด้วยครับ", en: "A receipt, please." }
    },

    contacts: [
      { who: "Hotel", show: "+66 76 338 000", tel: "+6676338000", note: "JW Marriott and both Vacation Club desks" },
      { who: "Thai Airways", show: "+66 2 356 1111", tel: "+6623561111", note: "24 h contact centre, the number on the e-ticket" },
      { who: "Tourist police", show: "1155", tel: "1155", note: "English spoken; taxi disputes go here" },
      { who: "Ambulance", show: "1669", tel: "1669" },
      { who: "Police", show: "191", tel: "191" },
      { who: "Phuket airport", show: "+66 76 351 111", tel: "+6676351111", note: "AOT switchboard; not verified this week" }
    ],
    goodToKnow: [
      "<b>Sat 5 Dec</b> is a public holiday (the late King's birthday, National Day, Father's Day) and <b>Mon 7 Dec</b> is the substitute day off: a long weekend, so the resort and the flights are busy. Banks are closed both days.",
      "5 Dec is <b>not</b> a dry day. Alcohol is sold 11:00 to midnight; the afternoon sales ban was abolished in May 2026.",
      "Weather norm for early December: about 32 °C by day, 24 °C at night, sea 28 °C, short showers on roughly one day in four.",
      "<b>Udon Thani airport parking:</b> the airport lots A, B and C are covered, guarded and a few minutes from the terminal. 20 baht an hour, flat 200 baht per 24 hours: about 400 baht for this trip now that you are back on Saturday (two 24-hour blocks). Carry cash; the payment method is not confirmed. Photograph the bay and keep the ticket with the passport.",
      "<b>Udon Thani lounge:</b> the only one is The Coral Executive Lounge, 2nd floor airside. Whether a Thai business ticket gets you in is not confirmed; ask at check-in.",
      "<b>Bangkok, both directions:</b> THAI Royal Silk Lounge (domestic), Concourse A, level 2, opposite gate A2. Thai domestic flights use concourses A and B. Whether you stay airside between the two flights is not confirmed: follow the domestic transfer signs and ask at the Udon Thani counter."
    ],

    buildSteps: function (set) {
      var dH = set.driveHome, dP = set.driveHotel, s = [];
      var parkBy = T("2026-12-04T07:00"), leaveHome = floor5(plus(parkBy, -dH));
      var leaveHotel = floor5(plus(T("2026-12-05T09:50"), -(95 + dP)));
      function add(o) { s.push(o); }
      add({ id: "o0", kind: "prepare", at: T("2026-12-04T00:00"), until: leaveHome, title: "Before you leave: check in online, pack, sleep", sub: "Alarm for " + fmtHM(plus(leaveHome, -40)),
        body: ["Online check-in for TG003 and TG207 if it lets you, then screenshot both boarding passes.", "Passport, phone cable and cash for the airport parking (about 1,000 baht) by the car keys.", "You are staying in your parents' villa at the JW Marriott. <b>Save Dad's number on the Hotel tab</b> so the Call Dad button works when the taxi passes the main entrance."],
        checks: ["Checked in online, boarding passes saved", "Passport in the bag", "Bag under 32 kg", "Fuel in the car", "Alarm set"] });
      add({ id: "o1", kind: "drive", alert: "lead", cal: true, at: leaveHome, until: plus(leaveHome, dH + 15), title: "Leave home for Udon Thani airport", sub: (dH >= 60 ? Math.floor(dH / 60) + " h " + (dH % 60 ? (dH % 60) + " m" : "") : dH + " min") + " drive · car parked by 07:00",
        body: ["<b>143 km, about 2 h 10 m on clear roads</b> (routed 4 Dec): Route 222, then 2280, then Highway 22 west into Udon Thani. The plan allows 2 h 30 m for the dark, trucks and a fuel stop.", "The counter closes at 07:50, so the real cushion past 07:00 is about 45 minutes. Do not spend it before you start.", "Airport car parks A, B or C: covered, guarded, 200 baht per 24 hours.", "Photograph the bay number. Keep the parking ticket with the passport: you pay on the way out on Tuesday."],
        checks: ["Passport", "Phone, cable, power bank", "Cash for parking", "Car locked, bay photographed"], link: { href: "https://www.google.com/maps/dir/?api=1&destination=Udon+Thani+International+Airport&travelmode=driving", label: "Drive to UTH" } });
      add({ id: "o2", kind: "airport", alert: true, at: T("2026-12-04T07:05"), until: T("2026-12-04T07:50"), title: "Udon Thani: check in and drop the bag", sub: "Thai counter closes 07:50",
        body: ["Ask for the bag to be <b>tagged through to Phuket (HKT)</b> and for <b>both boarding passes</b>.", "Ask whether you stay airside in Bangkok and which lounge you can use here and there.", "TG003: seat 12J. TG207: seat 12K."],
        checks: ["Bag tagged to HKT", "Two boarding passes in hand"] });
      add({ id: "o3", kind: "boarding", alert: true, at: T("2026-12-04T08:00"), until: T("2026-12-04T08:20"), title: "Boarding TG 003 · seat 12J", sub: "Gate closes 08:20", body: ["The Coral Executive Lounge is the only lounge at UTH (2nd floor, airside)."] });
      add({ id: "o4", kind: "flight", cal: true, calEnd: T("2026-12-04T09:35"), at: T("2026-12-04T08:30"), until: T("2026-12-04T09:35"), title: "TG 003 departs for Bangkok", sub: "1 h 05 m · lands Suvarnabhumi 09:35", link: { href: "https://www.google.com/search?q=TG3+flight+status", label: "Live status" } });
      add({ id: "o5", kind: "connect", at: T("2026-12-04T09:35"), until: T("2026-12-04T11:00"), title: "Bangkok: 1 h 55 m connection", sub: "Domestic to domestic · next gate on the screens",
        body: ["Follow the <b>domestic transfer</b> signs. Thai domestic flights use concourses A and B.", "THAI Royal Silk Lounge (domestic): Concourse A, level 2, opposite gate A2.", "Be at the TG207 gate by 11:00. The bag goes on by itself if it was tagged to HKT.", "Good moment to open Grab and check that the app and the card work."] });
      add({ id: "o6", kind: "boarding", alert: true, at: T("2026-12-04T11:00"), until: T("2026-12-04T11:20"), title: "Boarding TG 207 · seat 12K", sub: "Gate closes 11:20", body: ["Seat K is the right-hand window."] });
      add({ id: "o7", kind: "flight", cal: true, calEnd: T("2026-12-04T13:00"), at: T("2026-12-04T11:30"), until: T("2026-12-04T13:00"), title: "TG 207 departs for Phuket", sub: "1 h 30 m · lands 13:00, domestic terminal", link: { href: "https://www.google.com/search?q=TG207+flight+status", label: "Live status" } });
      add({ id: "o8", kind: "arrive", alert: true, at: T("2026-12-04T13:00"), until: T("2026-12-04T13:35"), title: "Phuket: collect the bag, then pick the ride", sub: "Do not talk to anyone before the counters", view: "ride", viewLabel: "Open the ride chooser",
        body: ["Domestic arrival: no immigration. Bag belt, then the counters are just outside baggage claim.", "Best pick: <b>Grab from Exit 1</b>, 300 to 450 baht. Fallback: the fixed-fare counter, about 500.", "Open Grab while waiting at the belt so the price is on screen before anyone quotes you one."],
        checks: ["Bag collected", "Ride chosen, price known"] });
      add({ id: "o9", kind: "ride", callParent: true, at: T("2026-12-04T13:35"), until: plus(T("2026-12-04T13:35"), dP + 10), title: "Ride to Villa 3133 at the JW Marriott, Mai Khao", sub: "15 km north · " + dP + " min · call Dad at the main entrance", view: "map", viewLabel: "Open the live map",
        body: ["North on Thepkasattri Road (402), then west to Mai Khao beach. No tolls.", "<b>Call Dad as the car passes the JW's main entrance.</b> They come down to meet you.", "<b>Do not turn in at the main entrance.</b> Carry on, take the <b>last turn on the right</b>, through the movable barrier, to the <b>first building</b>."],
        checks: ["Driver shown: past the entrance, last right turn", "Called Dad at the main entrance"], link: { href: "https://www.google.com/maps/dir/?api=1&destination=8.1638115,98.2957882&travelmode=driving", label: "Map to Dad's pin" } });
      add({ id: "o10", kind: "arrive", callParent: true, at: plus(T("2026-12-04T13:35"), dP + 10), until: T("2026-12-04T16:00"), title: "Arrive: Villa 3133, the first building after the barrier", sub: "Past the main entrance · last right turn · they meet you outside", view: "map", viewLabel: "Open the live map",
        body: ["No front desk and no check-in: you are staying with your parents, not registered with the hotel.", "Pay the driver the agreed fare, take the receipt if you want one, and check the seat for the phone before the car leaves."],
        checks: ["Bag out of the boot, phone in hand", "Met at the building"] });
      add({ id: "q0", kind: "now", alert: true, at: T("2026-12-05T06:45"), until: leaveHotel, title: "Book the car, check in online, pack", sub: "Car for " + fmtHM(leaveHotel) + " · TG 202 at 09:50",
        body: ["<b>Grab, right now:</b> destination Phuket International Airport, Domestic Terminal. Pickup pin on the villa building; message the driver: past the main entrance, last right turn, barrier, Villa 3133. 300 to 400 baht.", "<b>Online check-in</b> for TG 202 and TG 004 with the <b>new</b> booking reference, and choose seats: none are assigned on this ticket.", "If Grab finds no car in 5 minutes, your parents call the bell desk for a resort car or taxi, or you go to the JW main lobby and book from there."],
        checks: ["Car booked for " + fmtHM(leaveHotel), "Checked in online, seats chosen", "Passport, phone, charger, parking ticket for Udon Thani", "Bag closed, goodbyes said"] });
      add({ id: "q1", kind: "ride", alert: "lead", cal: true, at: leaveHotel, until: plus(leaveHotel, dP + 5), title: "Leave the villa for Phuket airport", sub: dP + " min · domestic terminal, Thai Airways", view: "ride", viewLabel: "Thai card: the airport",
        body: ["Latest sensible departure is " + fmtHM(plus(leaveHotel, 15)) + ": the counter closes at 09:10.", "Out through the barrier, left onto the resort road, north past the main entrance, then right onto Thepkasattri Road, south to the airport. No airport fee in this direction.", "Tell the driver: domestic terminal, Thai Airways."] });
      add({ id: "q2", kind: "airport", alert: true, at: plus(leaveHotel, dP + 5), until: T("2026-12-05T09:10"), title: "Phuket domestic terminal: bag drop and security", sub: "Thai counter closes 09:10",
        body: ["Thai Airways counters, business (Royal Silk) lane. Bag tagged through to <b>Udon Thani (UTH)</b>, <b>both</b> boarding passes.", "Ask for seats on both flights if online check-in did not give them, and say the Bangkok connection is 1 h 10 m so the bag gets a short-connection tag.", "Royal Orchid Lounge: 2nd floor airside, across from gate 5. Leave it by 09:15."],
        checks: ["Bag tagged to UTH", "Two boarding passes, seats on both", "Gate for TG 202 noted from the screen"] });
      add({ id: "q3", kind: "boarding", alert: true, at: T("2026-12-05T09:20"), until: T("2026-12-05T09:40"), title: "Boarding TG 202 to Bangkok", sub: "Gate closes 09:40 · gate on the boarding pass and screens" });
      add({ id: "q4", kind: "flight", cal: true, calEnd: T("2026-12-05T11:20"), at: T("2026-12-05T09:50"), until: T("2026-12-05T11:20"), title: "TG 202 departs for Bangkok", sub: "1 h 30 m · lands Suvarnabhumi 11:20", body: ["If the flight leaves late, tell the crew before landing that you connect to TG 004 at 12:30."], link: { href: "https://www.google.com/search?q=TG202+flight+status", label: "Live status" } });
      add({ id: "q5", kind: "connect", alert: true, at: T("2026-12-05T11:20"), until: T("2026-12-05T12:00"), title: "Bangkok: 1 h 10 m, straight to the next gate", sub: "TG 004 boards 12:00 · gate closes 12:20",
        body: ["<b>Gate first, lounge only if the gate is close.</b> Follow the domestic transfer signs; Thai domestic flights use concourses A and B. Check the TG 004 gate on the first screen you pass.", "The bag transfers by itself if it was tagged to UTH.", "If TG 202 lands after about 11:50, go to the Thai transfer desk or the TG 004 gate at once: on one ticket Thai must put you on the next Udon Thani flight if you miss this one.", "Royal Silk Lounge (domestic), Concourse A, level 2, opposite gate A2: ten minutes at most."],
        checks: ["TG 004 gate found"] });
      add({ id: "q6", kind: "boarding", alert: true, at: T("2026-12-05T12:00"), until: T("2026-12-05T12:20"), title: "Boarding TG 004 to Udon Thani", sub: "Gate closes 12:20" });
      add({ id: "q7", kind: "flight", cal: true, calEnd: T("2026-12-05T13:40"), at: T("2026-12-05T12:30"), until: T("2026-12-05T13:40"), title: "TG 004 departs for Udon Thani", sub: "1 h 10 m · lands 13:40", link: { href: "https://www.google.com/search?q=TG4+flight+status", label: "Live status" } });
      add({ id: "q8", kind: "home", at: T("2026-12-05T13:40"), until: plus(T("2026-12-05T14:10"), dH), title: "Udon Thani: bag, pay the parking, drive home", sub: "About 400 baht parking · home around " + fmtHM(plus(T("2026-12-05T14:10"), dH)),
        body: ["Parking since Friday about 07:00 is two 24-hour blocks at 200 baht. Cash ready, ticket with the passport.", "143 km home: Highway 22 east, then 2280 and 222. About 2 h 10 m on clear roads; it is a holiday Saturday, so allow 2 h 30 m.", "If a bag did not make the short Bangkok connection, report it at the Thai desk in arrivals before leaving: they deliver it."],
        checks: ["Bag collected", "Parking paid"], link: { href: "https://www.google.com/maps/dir/?api=1&origin=Udon+Thani+International+Airport&travelmode=driving", label: "Drive home" } });
      return s;
    }
  };
  function fmtHM(d) { return new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Bangkok", hour: "2-digit", minute: "2-digit", hour12: false }).format(d); }
  root.TRIP = TRIP;
})(typeof window !== "undefined" ? window : globalThis);
