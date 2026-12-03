# One-off: Jack confirmed on 4 Dec 2026 that the parents' timeshare is Marriott's Phuket Beach Club (inside the JW resort).
import io, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def sub(s, old, new):
    assert old in s, "anchor missing: " + old[:70]
    return s.replace(old, new, 1)

p = os.path.join(ROOT, "data.js")
s = io.open(p, encoding="utf-8").read()
s = sub(s, 'checkIn: "15:00 at the JW Marriott · 16:00 for the Marriott Vacation Club villas",',
           'checkIn: "16:00 for the Phuket Beach Club villas (the JW\'s own rooms are 15:00)",')
s = sub(s, 'checkOut: "12:00 at the JW Marriott · 10:00 for the Vacation Club villas",',
           'checkOut: "10:00 for the Phuket Beach Club villas (12:00 for JW rooms)",')
s = sub(s, 'booking: "Held by your parents through the Marriott Vacation Club (timeshare). No booking number of your own: give their name at the desk.",',
           'booking: "Held by your parents at Marriott\'s Phuket Beach Club, the Vacation Club villas inside the JW resort. No booking number of your own: give their name at the JW front desk.",')
i = s.index("      timeshare: [")
j = s.index("      nearby: [")
s = s[:i] + '''      timeshare: [
        { c: "good", t: "<b>Marriott's Phuket Beach Club</b> (230, 232 Moo 3, Mai Khao) is the older of the two Vacation Club properties and sits <b>inside the JW Marriott resort</b>: same entrance, same lobby, same pools, restaurants and beach." },
        "<b>Where to go:</b> the driver drops you at the <b>JW Marriott lobby</b>. Check in at the JW front desk under your parents' name, then a golf cart takes you to the villa, 5 to 10 minutes on foot from the lobby.",
        "<b>Times:</b> villas are ready from 16:00 and check-out is 10:00. You land at 13:00 and reach the lobby about 14:00, so expect to drop the bag with the bell desk or go straight to your parents' villa.",
        "Phone for the club and the hotel is the same: +66 76 338 000. A resort shuttle links the villas, the JW lobby and Turtle Village.",
        { c: "warn", t: "<b>Not yours:</b> Marriott's Mai Khao Beach is a different, newer club up the road by Turtle Village. If a driver or an app offers it, say JW Marriott." }
      ],
''' + s[j:]
s = sub(s, '"One question for your parents before you land: <b>Phuket Beach Club or Mai Khao Beach?</b>"',
           '"You are staying at <b>Marriott\'s Phuket Beach Club, inside the JW Marriott</b>. The ride destination and the Thai card are the JW Marriott."')
s = sub(s, 'Set the destination to <b>JW Marriott Phuket Resort & Spa</b> (or Marriott\'s Mai Khao Beach if that is the club). Check the plate before getting in.',
           'Set the destination to <b>JW Marriott Phuket Resort & Spa</b>: the Phuket Beach Club shares its entrance and lobby. Check the plate before getting in.')
s = sub(s, 'sub: "Rooms from 15:00 (hotel) or 16:00 (Vacation Club)"', 'sub: "Phuket Beach Club villas from 16:00"')
s = sub(s, '"Give your parents\' name at the front desk. Phuket Beach Club guests check in here and ride a golf cart to the villa."',
           '"Phuket Beach Club checks in <b>here, at the JW front desk</b>: give your parents\' name, then a golf cart runs you to the villa."')
s = sub(s, '"If the room is not ready, leave the bag with the bell desk and use the pools."',
           '"Before 16:00 the villa may not be released to a new guest: leave the bag with the bell desk or call your parents to meet you in the lobby."')
# drop the card for the other club; keep the Beach Club card
i = s.index("      club2: {")
j = s.index("      airport: {")
s = s[:i] + s[j:]
s = sub(s, 'club: { tab: "Beach Club",', 'club: { tab: "Phuket Beach Club",')
io.open(p, "w", encoding="utf-8").write(s)

p = os.path.join(ROOT, "app.js")
a = io.open(p, encoding="utf-8").read()
a = sub(a, '<div class="lbl">the timeshare side</div>', '<div class="lbl">your villa · Marriott\\\'s Phuket Beach Club</div>')
a = sub(a, 'Show driver: Marriott Vacation Club, in Thai', 'Show driver: Phuket Beach Club, in Thai')
a = sub(a, '<span class="pill green">Mai Khao</span>', '<span class="pill green">Phuket Beach Club</span>')
io.open(p, "w", encoding="utf-8").write(a)

p = os.path.join(ROOT, "sw.js")
w = io.open(p, encoding="utf-8").read()
io.open(p, "w", encoding="utf-8").write(sub(w, 'var CACHE = "phuket-run-v1";', 'var CACHE = "phuket-run-v2";'))
print("patched")
