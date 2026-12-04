# 4 Dec 2026: Dad's arrival instructions and map pin (8.1638115, 98.2957882). Jack is not a registered guest;
# the taxi goes past the main entrance, last right turn, movable barrier, first building. Rewrites the affected blocks.
import io, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def sub(s, old, new, count=1):
    assert old in s, "anchor missing: " + old[:80]
    return s.replace(old, new, count)

def block(s, start, end, new):
    i = s.index(start); j = s.index(end, i)
    return s[:i] + new + s[j:]

# ---------------- data.js ----------------
p = os.path.join(ROOT, "data.js")
s = io.open(p, encoding="utf-8").read()

HOTEL = r'''    hotel: {
      name: "Your parents' villa at the JW Marriott Phuket",
      club: "Marriott's Phuket Beach Club, inside the JW Marriott Phuket Resort & Spa",
      address: "231 Moo 3, Mai Khao, Thalang, Phuket 83110 (northwest corner of the island, on Mai Khao beach)",
      phone: "+66 76 338 000", tel: "+6676338000",
      checkIn: "None for you. You are not a registered guest: your parents hold the villa and meet you at the building.",
      checkOut: "You leave about 07:05 on Tue 8 Dec. The villa's own check-out is 10:00.",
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
        "<b>Drive to the pin. It is the first building.</b> The pin sits about 600 m south of the main lobby, so the lobby is the wrong place to get out with a bag.",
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

'''
s = block(s, "    hotel: {\n", "    ride: {\n", HOTEL)

s = sub(s, "Set the destination to <b>JW Marriott Phuket Resort & Spa</b>: the Phuket Beach Club shares its entrance and lobby. Check the plate before getting in.",
           "Set the destination to <b>JW Marriott Phuket Resort & Spa</b>. Once in the car, show the Thai card <b>Past the entrance</b>: you are going about 600 m beyond the main entrance, to the villa building. Check the plate before getting in.")
s = sub(s, '"The driver has seen the hotel name <b>in Thai</b> and nodded",',
           '"The driver has seen the hotel name <b>in Thai</b> and nodded",\n        "The driver knows it is <b>past the main entrance, last right turn</b>, not the lobby (Thai card: Past the entrance)",')
s = sub(s, '"<b>Book the car the evening before</b> at the bell desk or the concierge. A hotel car is 1,700 to 1,800; a Grab should be 300 to 400 (no airport fee in this direction) and can be scheduled in the app the night before. Ask the bell desk to call a local taxi as the fallback and agree the fare first.",',
           '"<b>Sort the car the evening before.</b> Schedule a Grab in the app (300 to 400, no airport fee in this direction). You are not a registered guest, so a hotel car (1,700 to 1,800) has to be booked by your parents.",\n        "<b>Pickup point:</b> the JW main lobby is the one place every driver finds at 07:00. Walk or take the resort cart there, or drop the Grab pickup pin on the villa building and message the driver: past the main entrance, last right turn, at the barrier.",')
s = sub(s, "Anything from the hotel itself is about 1,800.", "Anything from the hotel itself is about 1,800. You are going to your parents' villa building, about 600 m past the hotel's main entrance, not to the lobby.")

CARDS = r'''    cards: {
      hotel: { tab: "To the hotel", th: "กรุณาไปส่งที่\nโรงแรม เจดับบลิว แมริออท ภูเก็ต\nหาดไม้ขาว", th2: "231 หมู่ 3 ตำบลไม้ขาว อำเภอถลาง ภูเก็ต\n(ไปทางเหนือของสนามบิน ไม่ใช่ป่าตอง)", tel: "076-338-000", en: "Please take me to the JW Marriott Phuket hotel, Mai Khao beach. 231 Moo 3, Mai Khao, Thalang, Phuket. (North of the airport, not Patong.)" },
      villa: { tab: "Past the entrance", th: "เลยทางเข้าหลักของโรงแรมไปก่อน\nแล้วเลี้ยวขวาที่ทางเข้าสุดท้าย", th2: "มีไม้กั้นทางเข้า · ส่งที่ตึกแรกครับ\nไม่ต้องเข้าล็อบบี้\n(วิลล่า แมริออท ภูเก็ต บีช คลับ)", en: "Please go past the hotel's main entrance first, then turn right at the last entrance. There is a barrier gate. Drop me at the first building. No need to go to the lobby. (Marriott's Phuket Beach Club villas.)" },
      gate: { tab: "At the barrier", th: "มาหาพ่อแม่ครับ\nพักอยู่ที่ตึกนี้", th2: "แขกของ แมริออท ภูเก็ต บีช คลับ\nพ่อแม่รออยู่ข้างล่างครับ", en: "I am here to see my parents, who are staying in this building. Guests of Marriott's Phuket Beach Club. They are waiting downstairs." },
      fare: { tab: "Fare agreed", th: "ตกลงราคา {fare} บาท\nต่อคัน รวมทุกอย่างแล้ว", th2: "รวมค่าธรรมเนียมสนามบิน 100 บาทแล้ว\nไม่แวะที่ไหน ไปโรงแรมเลยนะครับ", en: "Agreed: {fare} baht for the whole car, everything included, the 100 baht airport fee included. No stops, straight to the hotel." },
      price: { tab: "How much?", th: "ไปโรงแรมนี้\nราคาเท่าไหร่ครับ", th2: "ราคาต่อคัน รวมค่าธรรมเนียมสนามบินแล้วใช่ไหมครับ", en: "How much to this hotel? Is that per car, with the airport fee included?" },
      meter: { tab: "Meter", th: "กรุณาเปิดมิเตอร์\nด้วยครับ", th2: "มิเตอร์ + ค่าธรรมเนียมสนามบิน 100 บาท", en: "Please turn on the meter. Meter plus the 100 baht airport fee." },
      nostop: { tab: "No stops", th: "ไม่แวะที่ไหนนะครับ\nไปโรงแรมเลย", th2: "ไม่ไปบริษัททัวร์ ไม่ไปร้านค้า", en: "No stops, please. Straight to the hotel. No tour office, no shops." },
      airport: { tab: "To the airport", th: "ไปสนามบินภูเก็ต\nอาคารผู้โดยสารภายในประเทศ", th2: "สายการบินไทย (การบินไทย)\nเครื่องออก 09:05 น.", en: "To Phuket airport, domestic terminal. Thai Airways. The flight leaves at 09:05." },
      receipt: { tab: "Receipt", th: "ขอใบเสร็จด้วยครับ", en: "A receipt, please." }
    },

'''
s = block(s, "    cards: {\n", "    contacts: [\n", CARDS)

s = sub(s, "\"You are staying at <b>Marriott's Phuket Beach Club, inside the JW Marriott</b>. The ride destination and the Thai card are the JW Marriott.\"",
           "\"You are staying in your parents' villa at the JW Marriott. <b>Save Dad's number on the Hotel tab</b> so the Call Dad button works when the taxi passes the main entrance.\"")

ARR = r'''      add({ id: "o9", kind: "ride", callParent: true, at: T("2026-12-04T13:35"), until: plus(T("2026-12-04T13:35"), dP + 10), title: "Ride to the villa at the JW Marriott, Mai Khao", sub: "15 km north · " + dP + " min · call Dad at the main entrance", view: "ride", viewLabel: "Ride checklist and Thai cards",
        body: ["North on Thepkasattri Road (402), then west to Mai Khao beach. No tolls.", "<b>Call Dad as the car passes the JW's main entrance.</b> They come down to meet you.", "<b>Do not turn in at the main entrance.</b> Carry on, take the <b>last turn on the right</b>, through the movable barrier, to the <b>first building</b>."],
        checks: ["Driver shown: past the entrance, last right turn", "Called Dad at the main entrance"], link: { href: "https://www.google.com/maps/dir/?api=1&destination=8.1638115,98.2957882&travelmode=driving", label: "Map to Dad's pin" } });
      add({ id: "o10", kind: "arrive", callParent: true, at: plus(T("2026-12-04T13:35"), dP + 10), until: T("2026-12-04T16:00"), title: "Arrive: the villa building, first after the barrier", sub: "Past the main entrance · last right turn · parents waiting downstairs", view: "hotel", viewLabel: "Arrival directions and pin",
        body: ["No front desk and no check-in: you are staying with your parents, not registered with the hotel.", "Pay the driver the agreed fare, take the receipt if you want one, and check the seat for the phone before the car leaves."],
        checks: ["Bag out of the boot, phone in hand", "Met at the building"] });
'''
s = block(s, '      add({ id: "o9"', '      add({ id: "d5"', ARR)

RET = r'''      add({ id: "p1", kind: "prepare", alert: true, cal: true, at: T("2026-12-07T17:00"), until: T("2026-12-07T21:00"), title: "Sort tomorrow's car and check in online", sub: "Car for " + fmtHM(leaveHotel) + " · TG228 at 09:05",
        body: ["<b>Schedule a Grab for " + fmtHM(leaveHotel) + "</b> to Phuket airport, domestic terminal (300 to 400 baht). A hotel car (1,700 to 1,800) has to be booked by your parents, since you are not a registered guest.", "<b>Decide the pickup point tonight:</b> the JW main lobby is the easy one for any driver. If you use the villa building, drop the pin on it and message the driver: past the main entrance, last right turn, at the barrier.", "Online check-in for TG228 and TG004; screenshot both passes."],
        checks: ["Car booked for " + fmtHM(leaveHotel) + ", pickup point agreed", "Checked in online", "Said the goodbyes tonight: it is an early start"] });
      add({ id: "p2", kind: "prepare", at: T("2026-12-07T21:00"), until: T("2026-12-07T23:30"), title: "Pack and set the alarm", sub: "Alarm " + fmtHM(plus(leaveHotel, -65)), checks: ["Bag packed", "Passport and parking ticket together", "Alarm set"] });
      add({ id: "r0", kind: "morning", alert: true, at: plus(leaveHotel, -65), until: leaveHotel, title: "Wake, pack up, be at the pickup point", sub: "Car at " + fmtHM(leaveHotel), body: ["If the pickup is the main lobby, leave the villa 15 minutes early: it is about 600 m, or call for the resort cart.", "Watch the Grab driver on the map; message the pickup spot if the car stops at the wrong gate."] });
      add({ id: "r1", kind: "ride", alert: "lead", cal: true, at: leaveHotel, until: plus(leaveHotel, dP + 5), title: "Leave the resort for Phuket airport", sub: dP + " min · domestic terminal, Thai Airways", view: "ride", viewLabel: "Thai card: the airport",
        body: ["Long-weekend return traffic this morning. Do not leave later than " + fmtHM(plus(leaveHotel, 15)) + ".", "No airport fee in this direction."] });
'''
s = block(s, '      add({ id: "p1"', '      add({ id: "r2"', RET)
io.open(p, "w", encoding="utf-8").write(s)

# ---------------- app.js ----------------
p = os.path.join(ROOT, "app.js")
a = io.open(p, encoding="utf-8").read()
a = sub(a, 'notes: "", ref: "",', 'notes: "", ref: "", dadTel: "",')
a = sub(a, 'if (e.target.id === "notes") { S.notes = e.target.value; save(); }',
           'if (e.target.id === "notes") { S.notes = e.target.value; save(); }\n    if (e.target.id === "dadtel") { S.dadTel = e.target.value; save(); }')
# helper + Now buttons
a = sub(a, "  /* ---------- NOW ---------- */",
        '''  function dadBtn(cls) {
    var t = (S.dadTel || "").replace(/[^0-9+]/g, "");
    return t.length >= 7 ? '<a class="btn ' + (cls || "") + ' navy" href="tel:' + t + '">☎ Call Dad</a>' : '<button class="btn ' + (cls || "") + '" data-go="hotel">Add Dad\\'s number</button>';
  }

  /* ---------- NOW ---------- */''')
a = sub(a, '''(s.view ? '<button class="btn lime" data-go="' + s.view + '">' + esc(s.viewLabel || "Open") + "</button>" : "") +
        '<button class="btn" data-done="' + s.id + '">✓ Done, next</button></div>' +''',
        '''(s.view ? '<button class="btn lime" data-go="' + s.view + '">' + esc(s.viewLabel || "Open") + "</button>" : "") + (s.callParent ? dadBtn("") : "") +
        '<button class="btn" data-done="' + s.id + '">✓ Done, next</button></div>' +''')
a = sub(a, '''(st.link ? '<a class="btn sm" target="_blank" rel="noopener" href="' + esc(st.link.href) + '">' + esc(st.link.label) + "</a>" : "") +''',
        '''(st.link ? '<a class="btn sm" target="_blank" rel="noopener" href="' + esc(st.link.href) + '">' + esc(st.link.label) + "</a>" : "") + (st.callParent ? dadBtn("sm") : "") +''')
# ride tab
a = sub(a, '''<button class="btn" data-ov="hotel">Show the hotel in Thai</button></div>' +''',
           '''<button class="btn" data-ov="hotel">Show the hotel in Thai</button><button class="btn" data-ov="villa">Show: past the entrance</button></div>' +''')
old_note = a[a.index("      (S.ride.started ? '<p class=\"note\">ETA about "):a.index('      "</div>" : "";')]
new_note = '''      (S.ride.started ? '<div class="groove" style="margin-top:10px"><div class="lbl">on the way · ETA about ' + hm(new Date(S.ride.started + S.set.driveHotel * 60000)) + '</div><ul class="facts">' + D.hotel.arrival.slice(1, 4).map(li).join("") + '</ul><div class="btns">' + dadBtn("sm") + '<a class="btn sm" target="_blank" rel="noopener" href="' + esc(D.hotel.gmapsDir) + '">Live map to the pin</a><button class="btn sm lime" data-ov="villa">Thai: past the entrance</button></div><p class="note">North on Thepkasattri Road (402), then west toward Mai Khao beach. Heading south toward Phuket Town or Patong is the wrong way.</p></div>' : "") +
'''
a = a.replace(old_note, new_note, 1)
a = sub(a, '''<a class="btn" target="_blank" rel="noopener" href="' + esc(D.hotel.gmapsDir) + '">Map the route</a></div></div>' +''',
           '''<a class="btn" target="_blank" rel="noopener" href="' + esc(D.hotel.gmapsDir) + '">Map the route</a></div>' +
      '<div class="groove" style="margin-top:12px"><div class="lbl">where exactly · from Dad</div><ul class="facts">' + D.hotel.arrival.slice(1, 4).map(li).join("") + '</ul><div class="btns"><button class="btn sm lime" data-ov="villa">Thai card: past the entrance</button>' + dadBtn("sm") + "</div></div></div>" +''')
# hotel tab: full rewrite
HOTELFN = r'''  function renderHotel() {
    var H = D.hotel, P = H.pin;
    $("v-hotel").innerHTML =
      '<div class="isl"><div class="row sp"><span class="lbl">where you sleep · 4 to 8 Dec · 4 nights</span><span class="pill green">Phuket Beach Club</span></div>' +
      '<h2 style="margin-top:8px">' + esc(H.name) + "</h2>" +
      '<p style="margin-top:4px">' + esc(H.club) + "</p>" +
      '<div class="groove" style="margin-top:12px"><div class="lbl">getting to the door · from Dad</div><ul class="facts">' + H.arrival.map(li).join("") + "</ul></div>" +
      '<div class="btns">' + dadBtn("") + '<a class="btn lime" target="_blank" rel="noopener" href="' + esc(P.dad) + '">Open Dad\'s pin</a></div>' +
      '<div class="btns"><a class="btn sm" target="_blank" rel="noopener" href="' + esc(P.amaps) + '">Pin in Apple Maps</a><a class="btn sm" target="_blank" rel="noopener" href="' + esc(H.gmapsDir) + '">Directions to the pin</a></div>' +
      '<div class="btns"><button class="btn navy" data-ov="villa">Thai card: past the entrance</button><button class="btn" data-ov="gate">Thai card: at the barrier</button></div>' +
      '<p class="note">Pin: ' + esc(P.coords) + ", about 600 m south of the JW main lobby. Dad's words: “" + esc(H.dadSaid) + "”</p></div>" +
      '<div class="isl"><div class="lbl">Dad\'s number · saved on this phone only</div><input class="fld mono" id="dadtel" type="tel" inputmode="tel" autocomplete="off" placeholder="+1 or +66 number, with country code" value="' + esc(S.dadTel || "") + '" style="margin-top:8px"><p class="note">Type it once and every Call Dad button in the app dials it. It is never uploaded.</p></div>' +
      '<div class="isl"><div class="lbl">the resort</div><h3 style="margin-top:6px">JW Marriott Phuket Resort & Spa</h3><div class="th" style="font-size:18px;font-weight:600;margin-top:4px;color:#000">' + esc(H.th.name) + "</div>" +
      '<dl class="kv"><dt>address</dt><dd>' + esc(H.address) + '</dd><dt>in Thai</dt><dd class="th">' + esc(H.th.address) + "</dd><dt>switchboard</dt><dd><a href=\"tel:" + H.tel + '">' + esc(H.phone) + "</a></dd>" +
      "<dt>check-in</dt><dd>" + esc(H.checkIn) + "</dd><dt>leaving</dt><dd>" + esc(H.checkOut) + "</dd><dt>booking</dt><dd>" + esc(H.booking) + "</dd></dl>" +
      '<div class="btns"><a class="btn sm" href="tel:' + H.tel + '">Call the resort</a><a class="btn sm" target="_blank" rel="noopener" href="' + esc(H.gmaps) + '">Resort on Google Maps</a><button class="btn sm" data-ov="hotel">Hotel card in Thai</button></div></div>' +
      '<div class="isl"><div class="lbl">the timeshare side</div><ul class="facts">' + H.timeshare.map(li).join("") + "</ul></div>" +
      '<div class="isl"><div class="lbl">your notes · saved on this phone only</div><textarea class="fld" id="notes" placeholder="Villa number, the building name, the gate code, anything to remember" style="margin-top:8px">' + esc(S.notes) + "</textarea></div>" +
      '<div class="isl"><div class="lbl">on the property and nearby</div><ul class="facts">' + H.nearby.map(li).join("") + "</ul></div>" +
      '<div class="isl" id="wxbox"><div class="lbl">Mai Khao weather · live</div><p style="margin-top:6px" id="wxmsg">Loading the forecast…</p></div>';
    loadWx();
  }

'''
a = block(a, "  function renderHotel() {", "  /* ---------- FLIGHTS ---------- */", HOTELFN)
# after the ride has started the floating button should show the turn instruction
a = sub(a, 'if (t.id === "fab") return openCard(now() > new Date(D.flights[1].arr).getTime() + 36 * 3600000 ? "airport" : "hotel");',
           'if (t.id === "fab") return openCard(now() > new Date(D.flights[1].arr).getTime() + 36 * 3600000 ? "airport" : S.ride.started ? "villa" : "hotel");')
io.open(p, "w", encoding="utf-8").write(a)

p = os.path.join(ROOT, "sw.js")
w = io.open(p, encoding="utf-8").read()
io.open(p, "w", encoding="utf-8").write(re.sub(r"phuket-run-v\d+\"", 'phuket-run-v4"', w, count=1))
print("patched")
