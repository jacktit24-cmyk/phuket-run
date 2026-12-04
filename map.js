/* Phuket Run: the live map. Satellite view on Dad's pin (Villa 3133), the phone's own position, distance and a pointer
   to the villa, the driving route from the airport, and stage prompts for the last 1.2 km. Leaflet is vendored (vendor/),
   map tiles are cached by the service worker once seen, and the distance/pointer part works with no map tiles at all. */
(function () {
  "use strict";
  var D = window.TRIP, G = D.geo, ROUTE = window.TRIP_ROUTE || [];
  var map = null, layers = {}, me = null, meAcc = null, built = false, follow = true, watchId = null, heading = null, lastPos = null, stageFired = {}, base = "sat";
  var $ = function (id) { return document.getElementById(id); };
  var rad = Math.PI / 180;
  function hav(a, b) { var p1 = a[0] * rad, p2 = b[0] * rad, dp = p2 - p1, dl = (b[1] - a[1]) * rad, x = Math.sin(dp / 2) * Math.sin(dp / 2) + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) * Math.sin(dl / 2); return 12742000 * Math.asin(Math.sqrt(x)); }
  function bearing(a, b) { var p1 = a[0] * rad, p2 = b[0] * rad, dl = (b[1] - a[1]) * rad; return (Math.atan2(Math.sin(dl) * Math.cos(p2), Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl)) / rad + 360) % 360; }
  function fmtDist(m) { return m >= 10000 ? Math.round(m / 1000) + " km" : m >= 1000 ? (m / 1000).toFixed(1) + " km" : Math.round(m / 10) * 10 + " m"; }
  var COMPASS = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"];

  /* cumulative distance from each route vertex to the end, for "by road" remaining */
  var remain = [];
  (function () { var acc = 0; remain[ROUTE.length - 1] = 0; for (var i = ROUTE.length - 1; i > 0; i--) { acc += hav(ROUTE[i], ROUTE[i - 1]); remain[i - 1] = acc; } })();
  function roadRemaining(p) {
    var best = -1, bd = 1e12;
    for (var i = 0; i < ROUTE.length; i++) { var d = hav(p, ROUTE[i]); if (d < bd) { bd = d; best = i; } }
    return best >= 0 && bd < 350 ? remain[best] + bd : null;
  }

  function shell() {
    $("v-map").innerHTML =
      '<div class="isl mapisl"><div class="maphud"><div><div class="lbl" id="mh-lbl">to villa ' + D.hotel.villa + '</div><div class="mh-big" id="mh-dist">locating…</div><div class="mh-sub" id="mh-sub">Allow location when the phone asks.</div></div>' +
      '<div class="mh-arrow" id="mh-arrow"><svg viewBox="0 0 48 48"><path d="M24 4 L38 40 L24 32 L10 40 Z" fill="currentColor"/></svg><span id="mh-arrowlbl">north up</span></div></div>' +
      '<div class="mapstage" id="mh-stage"></div>' +
      '<div id="lmap"></div>' +
      '<div class="mapctl"><button class="btn sm lime" data-m="villa">Villa ' + D.hotel.villa + '</button><button class="btn sm" data-m="me">Me</button><button class="btn sm" data-m="both">Me + villa</button><button class="btn sm" data-m="route">Whole route</button>' +
      '<button class="btn sm" data-m="base" id="mb-base">Streets</button><button class="btn sm navy" data-m="follow" id="mb-follow">Following</button><button class="btn sm" data-m="compass" id="mb-compass">Compass</button></div></div>' +
      '<div class="isl"><div class="lbl">the last 1.2 km · from Dad and the map</div><ol class="mapsteps">' + G.lastKm.map(function (s) { return "<li>" + s + "</li>"; }).join("") + "</ol>" +
      '<div class="btns">' + window.APP.dadBtn("") + '<button class="btn lime" data-ov="villa">Thai: past the entrance</button><button class="btn" data-ov="gate">Thai: at the barrier</button></div>' +
      '<div class="btns"><a class="btn sm" target="_blank" rel="noopener" href="' + D.hotel.pin.dad + '">Dad\'s pin in Google Maps</a><a class="btn sm" target="_blank" rel="noopener" href="' + D.hotel.gmapsDir + '">Turn-by-turn in Google Maps</a><a class="btn sm" target="_blank" rel="noopener" href="https://maps.apple.com/?daddr=' + G.pin[0] + "," + G.pin[1] + '&dirflg=d">Turn-by-turn in Apple Maps</a></div>' +
      '<p class="note">The pin is Dad\'s. The road, the main entrance gate and the last turn come from OpenStreetMap, so treat those two markers as approximate and trust Dad\'s words: past the main entrance, last turn on the right, barrier, first building. They wait outside the building.</p></div>';
  }

  function icon(cls, html, size) { return L.divIcon({ className: "mk " + cls, html: html || "", iconSize: [size, size], iconAnchor: [size / 2, size / 2] }); }

  function build() {
    if (built || typeof L === "undefined") return;
    built = true;
    map = L.map("lmap", { zoomControl: false, attributionControl: true, maxZoom: 20, zoomSnap: 0.5 }).setView(G.pin, 17);
    L.control.zoom({ position: "bottomright" }).addTo(map);
    layers.sat = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", { maxNativeZoom: 18, maxZoom: 20, crossOrigin: "anonymous", attribution: "Imagery © Esri, Maxar, Earthstar Geographics" });
    layers.str = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxNativeZoom: 19, maxZoom: 20, crossOrigin: "anonymous", attribution: "© OpenStreetMap contributors" });
    layers.sat.addTo(map);
    if (ROUTE.length) {
      L.polyline(ROUTE, { color: "#ffffff", weight: 7, opacity: 0.85, lineCap: "round" }).addTo(map);
      L.polyline(ROUTE, { color: "#14233F", weight: 3.5, opacity: 0.95, lineCap: "round" }).addTo(map);
      var k = 0; for (var i = 0; i < ROUTE.length; i++) if (remain[i] <= 1200) { k = i; break; }
      L.polyline(ROUTE.slice(k).concat([G.pin]), { color: "#DDF34F", weight: 5, opacity: 1, dashArray: "2 9", lineCap: "round", className: "approach" }).addTo(map);
    }
    function mark(pt, cls, html, size, title, body) { return L.marker(pt, { icon: icon(cls, html, size), title: title, keyboard: false }).addTo(map).bindPopup("<b>" + title + "</b><br>" + body, { closeButton: false, maxWidth: 230 }); }
    mark(G.airport, "mk-air", "✈", 30, "Phuket airport, domestic terminal", "Bag belt, then Grab from Exit 1 or the fixed-fare counter.");
    mark(G.turnoff, "mk-dot", "1", 24, "Turn off the main road", "Left off Thepkasattri Road toward Turtle Village and Mai Khao beach.");
    mark(G.entrance, "mk-dot warn", "2", 24, "JW main entrance (approx.)", "Do NOT turn in. Call Dad here and carry straight on, about " + G.entranceToPinM + " m.");
    mark(G.lastTurn, "mk-dot", "3", 24, "Last turn on the right (approx.)", "Movable barrier. About 40 m to the building.");
    mark(G.pin, "mk-pin", "<b>" + D.hotel.villa + "</b>", 54, "Villa " + D.hotel.villa + " · first building", "Dad's pin. They wait outside the building, so you do not need to find the door.");
    map.on("dragstart", function () { setFollow(false); });
    prewarm();
  }

  function setFollow(v) { follow = v; var b = $("mb-follow"); if (b) { b.classList.toggle("navy", v); b.textContent = v ? "Following" : "Follow me"; } }

  /* save the satellite tiles around the resort while there is signal, so the map still draws on a weak connection */
  function prewarm() {
    if (!navigator.onLine || prewarm.done) return; prewarm.done = true;
    var box = [8.1622, 98.2925, 8.1702, 98.3015], urls = [];
    function tx(lon, z) { return Math.floor((lon + 180) / 360 * Math.pow(2, z)); }
    function ty(lat, z) { var r = lat * rad; return Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * Math.pow(2, z)); }
    [15, 16, 17, 18].forEach(function (z) { for (var x = tx(box[1], z); x <= tx(box[3], z); x++) for (var y = ty(box[2], z); y <= ty(box[0], z); y++) urls.push("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/" + z + "/" + y + "/" + x); });
    var i = 0; (function next() { if (i >= urls.length) return; fetch(urls[i++], { mode: "cors" }).catch(function () {}).then(function () { setTimeout(next, 60); }); })();
  }

  function onPos(p) {
    var here = [p.coords.latitude, p.coords.longitude], acc = p.coords.accuracy || 0;
    lastPos = here;
    if (map) {
      if (!me) { meAcc = L.circle(here, { radius: acc, color: "#5AA9F5", weight: 1, fillColor: "#5AA9F5", fillOpacity: 0.15 }).addTo(map); me = L.marker(here, { icon: icon("mk-me", '<i id="me-cone"></i>', 22), zIndexOffset: 900, keyboard: false }).addTo(map); }
      else { me.setLatLng(here); meAcc.setLatLng(here); meAcc.setRadius(acc); }
      if (follow) { var d0 = hav(here, G.pin); if (d0 < 2500) map.fitBounds(L.latLngBounds([here, G.pin]).pad(0.35), { maxZoom: 18, animate: true }); else map.setView(here, Math.max(map.getZoom(), 14), { animate: true }); }
    }
    if (typeof p.coords.heading === "number" && !isNaN(p.coords.heading) && p.coords.speed > 1.5) heading = p.coords.heading;
    hud(here, acc, p.coords.speed);
  }
  function hud(here, acc, speed) {
    var d = hav(here, G.pin), road = roadRemaining(here), brg = bearing(here, G.pin), use = road != null && road > 60 ? road : d;
    $("mh-dist").textContent = d < 35 ? "You are here" : fmtDist(use);
    $("mh-lbl").textContent = d < 35 ? "villa " + D.hotel.villa + " · first building" : "to villa " + D.hotel.villa + (road != null && road > 60 ? " · by road" : " · straight line");
    var eta = speed > 3 ? " · about " + Math.max(1, Math.round(use / speed / 60)) + " min at this speed" : use > 3000 ? " · about " + Math.round(use / 1000 * 1.5) + " min by car" : "";
    $("mh-sub").textContent = "Villa is to your " + COMPASS[Math.round(brg / 45) % 8] + eta + (acc > 80 ? " · GPS ±" + Math.round(acc) + " m" : "");
    var rot = heading == null ? brg : brg - heading;
    $("mh-arrow").firstChild.style.transform = "rotate(" + rot + "deg)";
    $("mh-arrowlbl").textContent = heading == null ? "north up" : "to villa";
    var cone = document.getElementById("me-cone"); if (cone) { cone.style.display = heading == null ? "none" : "block"; cone.style.transform = "rotate(" + (heading || 0) + "deg)"; }
    stage(here, d, road);
  }
  function stage(here, d, road) {
    var dEnt = hav(here, G.entrance), dTurn = hav(here, G.lastTurn), dOff = hav(here, G.turnoff), s = null, r = road == null ? d : road;
    if (d < 35) s = { k: "here", tone: "green", t: "You are at the first building. Villa " + D.hotel.villa + ". They meet you outside." };
    else if (dTurn < 70) s = { k: "turn", tone: "lime", t: "LAST TURN ON THE RIGHT. Through the movable barrier, then the first building." };
    else if (dEnt < 130) s = { k: "ent", tone: "orange", t: "Main entrance: do NOT turn in. CALL DAD NOW and keep going straight, about " + fmtDist(Math.max(60, r)) + "." };
    else if (road != null && road < G.entranceToPinM && d < 520) s = { k: "past", tone: "lime", t: "Past the main entrance. Keep straight. The last turn on the RIGHT is in about " + fmtDist(Math.max(40, r - 40)) + "." };
    else if (road != null && road <= 1000 && road >= G.entranceToPinM) s = { k: "tv", tone: "blue", t: "Turtle Village on your right, then the road bends left. That bend is the main entrance: get ready to call Dad." };
    else if (dOff < 250) s = { k: "off", tone: "blue", t: "Turn left off the main road toward Turtle Village. About 1.2 km to go." };
    else if (d < 6000) s = { k: "near", tone: "", t: "Close. Next: left off Thepkasattri Road at the Turtle Village turn." };
    var el = $("mh-stage"); if (!el) return;
    if (!s) { el.className = "mapstage"; el.innerHTML = ""; return; }
    el.className = "mapstage on " + s.tone;
    el.innerHTML = "<span>" + s.t + "</span>" + (s.k === "ent" || s.k === "past" ? window.APP.dadBtn("sm") : s.k === "turn" ? '<button class="btn sm" data-ov="villa">Thai card</button>' : "");
    if (!stageFired[s.k] && (s.k === "ent" || s.k === "turn" || s.k === "here")) { stageFired[s.k] = 1; window.APP.toast(s.t); try { if (navigator.vibrate) navigator.vibrate([120, 80, 120]); } catch (e) {} }
  }
  function onErr(e) {
    var m = $("mh-dist"); if (!m) return;
    m.textContent = fmtDist(hav(G.airport, G.pin)) + " from the airport";
    $("mh-sub").textContent = e && e.code === 1 ? "Location is switched off for this app. Settings, Privacy, Location Services, Safari Websites: While Using." : "No GPS fix yet. The map and the route still work.";
  }
  function startWatch() {
    /* testing hook: ?sim=lat,lon puts the blue dot at a chosen point instead of asking the phone */
    try { var sim = new URLSearchParams(location.search).get("sim"); if (sim) { var q = sim.split(","); return onPos({ coords: { latitude: +q[0], longitude: +q[1], accuracy: 12, speed: 8, heading: +q[2] || 250 } }); } } catch (e) {}
    if (watchId != null || !navigator.geolocation) { if (!navigator.geolocation) onErr(null); return; }
    watchId = navigator.geolocation.watchPosition(onPos, onErr, { enableHighAccuracy: true, maximumAge: 4000, timeout: 20000 });
  }
  function enableCompass() {
    function on(ev) { var h = typeof ev.webkitCompassHeading === "number" ? ev.webkitCompassHeading : (ev.absolute && typeof ev.alpha === "number" ? 360 - ev.alpha : null); if (h != null) { heading = h; if (lastPos) hud(lastPos, 0, 0); } }
    function listen() { window.addEventListener("deviceorientationabsolute", on, true); window.addEventListener("deviceorientation", on, true); var b = $("mb-compass"); if (b) { b.classList.add("navy"); b.textContent = "Compass on"; } }
    try {
      if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") DeviceOrientationEvent.requestPermission().then(function (r) { if (r === "granted") listen(); else window.APP.toast("Compass not allowed", "The arrow stays north-up."); }).catch(function () {});
      else listen();
    } catch (e) {}
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-m]"); if (!t) return;
    var a = t.getAttribute("data-m");
    if (a === "compass") return enableCompass();
    if (a === "follow") { setFollow(!follow); if (follow && lastPos && map) map.setView(lastPos, Math.max(map.getZoom(), 16)); return; }
    if (!map) return;
    if (a === "villa") { setFollow(false); map.flyTo(G.pin, 18.5, { duration: 0.8 }); }
    if (a === "me") { if (lastPos) { setFollow(true); map.flyTo(lastPos, 17, { duration: 0.8 }); } else { startWatch(); window.APP.toast("Finding you…", "Allow location if the phone asks."); } }
    if (a === "both") { setFollow(false); map.fitBounds(L.latLngBounds(lastPos ? [lastPos, G.pin] : [G.entrance, G.pin]).pad(0.3), { maxZoom: 18 }); }
    if (a === "route") { setFollow(false); map.fitBounds(L.latLngBounds(ROUTE.length ? ROUTE : [G.airport, G.pin]).pad(0.08)); }
    if (a === "base") { map.removeLayer(layers[base]); base = base === "sat" ? "str" : "sat"; layers[base].addTo(map); t.textContent = base === "sat" ? "Streets" : "Satellite"; }
  });

  window.MapView = {
    show: function () {
      if (!$("lmap")) shell();
      build();
      if (map) setTimeout(function () { map.invalidateSize(); }, 60);
      if (typeof L === "undefined") { var m = $("lmap"); if (m) m.innerHTML = '<p class="note" style="padding:16px">The map library did not load. The distance, the pointer and the directions below still work, and the Google Maps buttons open the pin.</p>'; }
      startWatch();
      if (!lastPos) { $("mh-dist").textContent = "locating…"; }
    },
    _test: { hav: hav, bearing: bearing, roadRemaining: roadRemaining, onPos: onPos }
  };
})();
