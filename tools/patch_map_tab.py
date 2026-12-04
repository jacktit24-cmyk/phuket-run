# 4 Dec 2026: Map tab (live location to Dad's pin, Villa 3133). Vendors nothing itself: run after leaflet is in vendor/.
import io, os, re, json, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROUTE_JSON = sys.argv[1]

def sub(s, old, new, count=1):
    assert old in s, "anchor missing: " + old[:80]
    return s.replace(old, new, count)

# ---- route.js from the OSRM geometry (airport to the pin) ----
r = json.load(io.open(ROUTE_JSON, encoding="utf-8"))["routes"][0]
pts = [[round(c[1], 5), round(c[0], 5)] for c in r["geometry"]["coordinates"]]
io.open(os.path.join(ROOT, "route.js"), "w", encoding="utf-8").write(
    "/* Driving route, Phuket airport domestic terminal to Dad's pin: %.1f km, about %d min. OSRM on OpenStreetMap data, fetched 4 Dec 2026. */\nwindow.TRIP_ROUTE = %s;\n"
    % (r["distance"] / 1000, round(r["duration"] / 60), json.dumps(pts, separators=(",", ":"))))

# ---- data.js ----
p = os.path.join(ROOT, "data.js"); s = io.open(p, encoding="utf-8").read()
s = sub(s, "      name: \"Your parents' villa at the JW Marriott Phuket\",", "      name: \"Villa 3133 · your parents' villa at the JW Marriott Phuket\",\n      villa: \"3133\",")
s = sub(s, "\"<b>Drive to the pin. It is the first building.</b> The pin sits about 600 m south of the main lobby, so the lobby is the wrong place to get out with a bag.\",",
           "\"<b>Drive to the pin. It is the first building: Villa 3133.</b> They meet you outside the building, so you do not have to find the door. The pin is about 550 m further down the road than the main entrance, so the lobby is the wrong place to get out with a bag.\",")
s = sub(s, "you are going about 600 m beyond the main entrance, to the villa building.", "you are going about 550 m beyond the main entrance, to the villa building (Villa 3133).")
s = sub(s, "You are going to your parents' villa building, about 600 m past the hotel's main entrance, not to the lobby.", "You are going to your parents' villa building (Villa 3133), about 550 m past the hotel's main entrance, not to the lobby.")
s = sub(s, "it is about 600 m, or call for the resort cart.", "it is about 550 m, or call for the resort cart.")
s = sub(s, "(วิลล่า แมริออท ภูเก็ต บีช คลับ)\", en: \"Please go past the hotel's main entrance first, then turn right at the last entrance. There is a barrier gate. Drop me at the first building. No need to go to the lobby. (Marriott's Phuket Beach Club villas.)\"",
           "(วิลล่า 3133 · แมริออท ภูเก็ต บีช คลับ)\", en: \"Please go past the hotel's main entrance first, then turn right at the last entrance. There is a barrier gate. Drop me at the first building. No need to go to the lobby. (Villa 3133, Marriott's Phuket Beach Club.)\"")
s = sub(s, "th: \"มาหาพ่อแม่ครับ\\nพักอยู่ที่ตึกนี้\", th2: \"แขกของ แมริออท ภูเก็ต บีช คลับ\\nพ่อแม่รออยู่ข้างล่างครับ\", en: \"I am here to see my parents, who are staying in this building. Guests of Marriott's Phuket Beach Club. They are waiting downstairs.\"",
           "th: \"มาหาพ่อแม่ครับ\\nพักอยู่วิลล่า 3133\", th2: \"แขกของ แมริออท ภูเก็ต บีช คลับ\\nพ่อแม่รออยู่หน้าตึกครับ\", en: \"I am here to see my parents, who are staying in Villa 3133. Guests of Marriott's Phuket Beach Club. They are waiting outside the building.\"")
GEO = '''    geo: {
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
'''
s = sub(s, "    ride: {\n", GEO)
# steps: point the ride and arrival steps at the map
s = sub(s, 'view: "ride", viewLabel: "Ride checklist and Thai cards",', 'view: "map", viewLabel: "Open the live map",')
s = sub(s, 'title: "Arrive: the villa building, first after the barrier", sub: "Past the main entrance · last right turn · parents waiting downstairs", view: "hotel", viewLabel: "Arrival directions and pin",',
           'title: "Arrive: Villa 3133, the first building after the barrier", sub: "Past the main entrance · last right turn · they meet you outside", view: "map", viewLabel: "Open the live map",')
s = sub(s, 'title: "Ride to the villa at the JW Marriott, Mai Khao"', 'title: "Ride to Villa 3133 at the JW Marriott, Mai Khao"')
io.open(p, "w", encoding="utf-8").write(s)

# ---- app.js ----
p = os.path.join(ROOT, "app.js"); a = io.open(p, encoding="utf-8").read()
a = sub(a, 'if (v === "ride") renderRide();', 'if (v === "map" && window.MapView) window.MapView.show(); if (v === "ride") renderRide();')
a = sub(a, 'go(["now", "ride", "hotel", "flights", "more"].indexOf(first) >= 0 ? first : "now");',
           'window.APP = { dadBtn: dadBtn, toast: toast, go: go };\n  go(["now", "map", "ride", "hotel", "flights", "more"].indexOf(first) >= 0 ? first : "now");')
a = sub(a, "    try { history.replaceState(null, \"\", \"#\" + v); } catch (e) {}", "    var fb = $(\"fab\"); if (fb) fb.style.display = v === \"map\" ? \"none\" : \"\";\n    try { history.replaceState(null, \"\", \"#\" + v); } catch (e) {}")
a = sub(a, "'<div class=\"btns\">' + dadBtn(\"\") + '<a class=\"btn lime\" target=\"_blank\" rel=\"noopener\" href=\"' + esc(P.dad) + '\">Open Dad\\'s pin</a></div>' +",
           "'<div class=\"btns\"><button class=\"btn lime\" data-go=\"map\">Open the live map</button>' + dadBtn(\"\") + '<a class=\"btn\" target=\"_blank\" rel=\"noopener\" href=\"' + esc(P.dad) + '\">Dad\\'s pin</a></div>' +")
a = sub(a, "about 600 m south of the JW main lobby. Dad's words:", "about 550 m past the JW main entrance by road. Dad's words:")
a = sub(a, "<a class=\"btn\" target=\"_blank\" rel=\"noopener\" href=\"' + esc(D.hotel.gmapsDir) + '\">Map the route</a></div>' +", "<button class=\"btn\" data-go=\"map\">Live map</button></div>' +")
io.open(p, "w", encoding="utf-8").write(a)

# ---- index.html ----
p = os.path.join(ROOT, "index.html"); h = io.open(p, encoding="utf-8").read()
h = sub(h, '<link rel="manifest" href="manifest.json">', '<link rel="stylesheet" href="vendor/leaflet.css">\n<link rel="manifest" href="manifest.json">')
h = sub(h, "grid-template-columns:repeat(5,1fr);gap:4px;padding:6px;border-radius:30px", "grid-template-columns:repeat(6,1fr);gap:2px;padding:6px;border-radius:30px")
CSS = '''hr{border:0;border-top:1px solid var(--groove);margin:12px 0}
/* map tab */
.mapisl{padding:12px}
.maphud{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:2px 4px 10px}
.mh-big{font-family:var(--mono);font-size:32px;font-weight:600;letter-spacing:-.04em;line-height:1.1;margin-top:2px}
.mh-sub{font-size:12.5px;color:var(--ink2);margin-top:3px;line-height:1.35}
.mh-arrow{flex:0 0 74px;height:74px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;background:linear-gradient(180deg,#22365c,#14233F);color:#E3F76A;box-shadow:0 1px 0 rgba(255,255,255,.18) inset,0 6px 16px rgba(20,35,63,.35)}
.mh-arrow svg{width:34px;height:34px;transition:transform .35s ease}
.mh-arrow span{font-family:var(--mono);font-size:7.5px;letter-spacing:.08em;text-transform:uppercase;color:#c9d3e6}
.mapstage{display:none;align-items:center;gap:10px;justify-content:space-between;border-radius:16px;padding:10px 12px;margin-bottom:10px;font-size:14px;font-weight:650;line-height:1.3;background:linear-gradient(180deg,#E6E9ED,#EEF0F3);box-shadow:var(--press)}
.mapstage.on{display:flex}
.mapstage.lime{background:linear-gradient(180deg,#EDFB93,#DDF34F);color:var(--limeink)} .mapstage.orange{background:linear-gradient(135deg,#FFD9A0,#FF9F2E);color:#4a2600}
.mapstage.green{background:linear-gradient(135deg,#C7F08A,#7BCB3E);color:#17360a} .mapstage.blue{background:linear-gradient(135deg,#BFE0FF,#8FC4F8);color:#0c2a4a}
#lmap{height:min(58vh,520px);min-height:340px;border-radius:20px;overflow:hidden;background:#dfe3e8;box-shadow:inset 0 1.5px 3px rgba(30,40,60,.18);z-index:1}
.mapctl{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}
.mapctl .btn{flex:1 1 auto;min-height:38px;padding:0 10px}
.mapsteps{margin:8px 0 0 20px;font-size:13.5px;line-height:1.45;color:var(--ink2)} .mapsteps li{padding:4px 0} .mapsteps b{color:var(--ink)}
.mk{display:grid;place-items:center;border-radius:50%;font:700 12px var(--mono)}
.mk-pin{background:linear-gradient(180deg,#EDFB93,#DDF34F);color:#2E3A00;border:3px solid #14233F;box-shadow:0 0 0 0 rgba(221,243,79,.9);animation:pinpulse 1.8s infinite;font-size:14px}
@keyframes pinpulse{0%{box-shadow:0 0 0 0 rgba(221,243,79,.85)}70%{box-shadow:0 0 0 22px rgba(221,243,79,0)}100%{box-shadow:0 0 0 0 rgba(221,243,79,0)}}
.mk-dot{background:#14233F;color:#fff;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.4)} .mk-dot.warn{background:#FF9F2E;color:#4a2600}
.mk-air{background:#fff;color:#14233F;border:2px solid #14233F;font-size:15px;box-shadow:0 2px 6px rgba(0,0,0,.4)}
.mk-me{background:#2F7BF5;border:3px solid #fff;box-shadow:0 0 0 2px rgba(47,123,245,.35),0 2px 6px rgba(0,0,0,.4);position:relative}
.mk-me i{display:none;position:absolute;left:50%;top:50%;width:0;height:0;margin:-30px 0 0 -9px;border-left:9px solid transparent;border-right:9px solid transparent;border-bottom:18px solid rgba(47,123,245,.75);transform-origin:9px 30px}
.approach{animation:dashmove 1.2s linear infinite}@keyframes dashmove{to{stroke-dashoffset:-22}}
.leaflet-popup-content{font:13px/1.4 var(--font);margin:10px 12px}.leaflet-container{font-family:var(--font)}
nav.dock button{font-size:9.5px}'''
h = sub(h, "hr{border:0;border-top:1px solid var(--groove);margin:12px 0}", CSS)
h = sub(h, '  <!-- RIDE -->\n  <section class="view" id="v-ride"></section>', '  <!-- MAP -->\n  <section class="view" id="v-map"></section>\n\n  <!-- RIDE -->\n  <section class="view" id="v-ride"></section>')
h = sub(h, '  <button data-v="ride">', '  <button data-v="map"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6.5-5.6-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.3"/></svg>Map</button>\n  <button data-v="ride">')
h = sub(h, '<script src="data.js"></script>\n<script src="app.js"></script>', '<script src="vendor/leaflet.js"></script>\n<script src="data.js"></script>\n<script src="route.js"></script>\n<script src="map.js"></script>\n<script src="app.js"></script>')
io.open(p, "w", encoding="utf-8").write(h)

# ---- sw.js: new files + map tiles kept once seen ----
p = os.path.join(ROOT, "sw.js"); w = io.open(p, encoding="utf-8").read()
w = re.sub(r'phuket-run-v\d+"', 'phuket-run-v5"', w, count=1)
w = sub(w, '"data.js", "app.js",', '"data.js", "route.js", "map.js", "app.js", "vendor/leaflet.js", "vendor/leaflet.css",')
w = sub(w, "  var url = new URL(req.url); if (url.origin !== self.location.origin) return;",
        "  var url = new URL(req.url);\n  if (url.hostname === \"server.arcgisonline.com\" || url.hostname === \"tile.openstreetmap.org\") {\n    e.respondWith(caches.open(\"phuket-tiles-v1\").then(function (c) { return c.match(req.url).then(function (hit) { return hit || fetch(req.url, { mode: \"cors\" }).then(function (r) { if (r && r.ok) c.put(req.url, r.clone()); return r; }); }); }));\n    return;\n  }\n  if (url.origin !== self.location.origin) return;")
io.open(p, "w", encoding="utf-8").write(w)
print("patched; route points", len(pts))
