# 5 Dec 2026: new Thai Airways ticket issued 4 Dec moves the return to Sat 5 Dec:
# TG202 HKT 09:50 to BKK 11:20, 1 h 10 m connection, TG004 BKK 12:30 to UTH 13:40. Business (J), 1 pc, seats not assigned.
import io, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def sub(s, old, new, count=1):
    assert old in s, "anchor missing: " + old[:80]
    return s.replace(old, new, count)

def block(s, start, end, new):
    i = s.index(start); j = s.index(end, i)
    return s[:i] + new + s[j:]

p = os.path.join(ROOT, "data.js"); s = io.open(p, encoding="utf-8").read()
s = re.sub(r'built: "[^"]+"', 'built: "5 Dec 2026"', s, count=1)
s = sub(s, 'bag: "1 pc · 32 kg", after: "4 nights at Mai Khao" },', 'bag: "1 pc · 32 kg", after: "1 night at Mai Khao · return on a new ticket" },')
FL = '''      { id: "TG202", no: "TG 202", airline: "Thai Airways", from: "HKT", to: "BKK", fromName: "Phuket, domestic terminal", toName: "Bangkok Suvarnabhumi", dep: "2026-12-05T09:50:00+07:00", arr: "2026-12-05T11:20:00+07:00", dur: "1 h 30 m", aircraft: "A320", seat: "at check-in", cabin: "Business", bag: "1 pc · 32 kg", after: "1 h 10 m connection at Suvarnabhumi · tight" },
      { id: "TG004", no: "TG 004", airline: "Thai Airways", from: "BKK", to: "UTH", fromName: "Bangkok Suvarnabhumi", toName: "Udon Thani", dep: "2026-12-05T12:30:00+07:00", arr: "2026-12-05T13:40:00+07:00", dur: "1 h 10 m", aircraft: "A320", seat: "at check-in", cabin: "Business", bag: "1 pc · 32 kg" }
    ],
'''
s = block(s, '      { id: "TG228"', "    flightFacts: [", FL)
FF = '''    flightFacts: [
      { c: "good", t: "<b>Plans changed on 4 Dec: you fly home today, Sat 5 Dec.</b> A new e-ticket was issued for TG 202 Phuket 09:50 to Bangkok 11:20, then TG 004 Bangkok 12:30 to Udon Thani 13:40. Both <b>confirmed</b>, Airbus A320, Royal Silk (business, class J), 14,380 baht." },
      { c: "warn", t: "<b>No seats are assigned on the new ticket.</b> Pick them at online check-in or ask at the counter: a window on the left (A) or right (K) of row 11 or 12 is what you had before." },
      { c: "warn", t: "<b>The Bangkok connection is only 1 h 10 m.</b> It is one ticket, so Thai tags the bag through and must rebook you if the first flight runs late, but do not plan on the lounge: go to the next gate first." },
      "Bag: <b>1 piece up to 32 kg</b>, 158 cm total. Ask for it to be tagged to <b>UTH</b> and for both boarding passes at Phuket.",
      "Counters close <b>40 minutes</b> before departure (09:10 at Phuket) and gates close <b>10 minutes</b> before. Passport at check-in.",
      "<b>Gates are not on the ticket.</b> They are printed on the boarding pass and shown on the airport screens on the day; the live status buttons below show them once Thai posts them.",
      "The new ticket has its <b>own booking reference</b>. Type the new one below so it is on the phone for check-in.",
      { c: "warn", t: "<b>The first ticket's return (TG 228 and TG 004 on Tue 8 Dec) is no longer the plan.</b> If it has not been cancelled, call Thai Airways on +66 2 356 1111 after you land: an unused business sector may be worth a refund or a credit under the fare rules." }
    ],
'''
s = block(s, "    flightFacts: [", "    links: {", FF)
s = sub(s, "checkOut: \"You leave about 07:05 on Tue 8 Dec. The villa's own check-out is 10:00.\",", "checkOut: \"You leave about 07:55 today, Sat 5 Dec, for the 09:50 flight.\",")
BACK = '''      back: [
        "<b>TG 202 leaves at 09:50 today, Sat 5 Dec.</b> Bag drop closes 09:10, the gate closes 09:40.",
        "<b>Leave the villa by 07:55</b>: 15 to 20 minutes on the road, at the domestic terminal by 08:20. Today is a public holiday at the start of a long weekend, so the terminal is busy even if the road is not. 08:10 is the latest sensible departure.",
        "<b>Book the car now.</b> Open Grab and set the destination to Phuket International Airport, Domestic Terminal: 300 to 400 baht, no airport fee in this direction. A resort car (1,700 to 1,800) has to be called by your parents.",
        "<b>Pickup point:</b> drop the Grab pin on the villa building and message the driver: past the main entrance, last right turn, at the barrier, Villa 3133. If no driver takes it within 5 minutes, walk or cart to the JW main lobby and rebook from there, or have your parents call the bell desk for a taxi.",
        "Say <b>domestic terminal, Thai Airways</b>. Phuket has an international and a domestic terminal a short walk apart.",
        "Lounge: THAI <b>Royal Orchid Lounge</b>, domestic terminal, airside, 2nd floor across from gate 5. With an 08:20 arrival you have about 45 minutes before boarding at 09:20."
      ],
'''
s = block(s, "      back: [", "      sources:", BACK)
s = sub(s, "เครื่องออก 09:05 น.", "เครื่องออก 09:50 น.")
s = sub(s, "The flight leaves at 09:05.", "The flight leaves at 09:50.")
s = sub(s, "about 1,000 baht for this trip", "about 400 baht for this trip now that you are back on Saturday (two 24-hour blocks)")
s = sub(s, 'var leaveHotel = floor5(plus(T("2026-12-08T09:05"), -(100 + dP)));', 'var leaveHotel = floor5(plus(T("2026-12-05T09:50"), -(95 + dP)));')
STEPS = '''      add({ id: "q0", kind: "now", alert: true, at: T("2026-12-05T06:45"), until: leaveHotel, title: "Book the car, check in online, pack", sub: "Car for " + fmtHM(leaveHotel) + " · TG 202 at 09:50",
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
'''
s = block(s, '      add({ id: "d5"', "      return s;", STEPS)
io.open(p, "w", encoding="utf-8").write(s)

p = os.path.join(ROOT, "app.js"); a = io.open(p, encoding="utf-8").read()
a = sub(a, '<div class="lbl">going back · 8 Dec</div><h3 style="margin-top:6px">Hotel → Phuket airport, domestic terminal</h3>', '<div class="lbl">going back · today, Sat 5 Dec</div><h3 style="margin-top:6px">Villa → Phuket airport, domestic terminal</h3>')
a = sub(a, "where you sleep · 4 to 8 Dec · 4 nights", "where you slept · 4 to 5 Dec · 1 night")
a = sub(a, "Thai Airways · one ticket · 4 flights", "Thai Airways · two tickets · 4 flights")
a = sub(a, '" on Fri 4 Dec, leave the hotel " + hm(b.at) + " on Tue 8 Dec."', '" on Fri 4 Dec, leave the villa " + hm(b.at) + " on Sat 5 Dec."')
a = sub(a, 'steps.filter(function (s) { return s.id === "r1"; })[0]', 'steps.filter(function (s) { return s.id === "q1"; })[0]')
a = sub(a, "now() > new Date(D.flights[1].arr).getTime() + 36 * 3600000", "now() > new Date(D.flights[2].dep).getTime() - 8 * 3600000")
a = sub(a, "booking reference · typed once, kept on this phone only", "booking reference for today · the NEW ticket of 4 Dec · kept on this phone only")
a = sub(a, "leave home, each flight, book the return car, leave the hotel.", "leave the villa and each flight home.")
io.open(p, "w", encoding="utf-8").write(a)

p = os.path.join(ROOT, "index.html"); h = io.open(p, encoding="utf-8").read()
h = sub(h, "<title>Phuket Run · 4 to 8 Dec</title>", "<title>Phuket Run · 4 to 5 Dec</title>")
h = sub(h, "Udon Thani · Bangkok · Phuket · 4 to 8 Dec 2026", "Udon Thani · Bangkok · Phuket · 4 to 5 Dec 2026")
io.open(p, "w", encoding="utf-8").write(h)

p = os.path.join(ROOT, "tools", "make_ics.js"); m = io.open(p, encoding="utf-8").read()
m = sub(m, '(s.id === "r1" || s.id === "p1")', '(s.id === "q1")')
io.open(p, "w", encoding="utf-8").write(m)

p = os.path.join(ROOT, "sw.js"); w = io.open(p, encoding="utf-8").read()
io.open(p, "w", encoding="utf-8").write(re.sub(r'phuket-run-v\\d+"', 'phuket-run-v6"', w, count=1))
print("patched")
