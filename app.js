/* Phuket Run: one-trip assistant. No build, no dependencies, works offline once loaded.
   All times are absolute instants (Thailand is UTC+7 all year), so the phone's own zone never matters. */
(function () {
  "use strict";
  var D = window.TRIP, TZ = "Asia/Bangkok", KEY = "phuket.v1";
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  /* ---------- state (this phone only) ---------- */
  var S = { done: {}, checks: {}, set: { driveHome: D.defaults.driveHome, driveHotel: D.defaults.driveHotel }, ride: { choice: null, fare: "", started: null }, notes: "", ref: "", dadTel: "", alerts: false, fired: {}, showPast: false };
  try { var raw = JSON.parse(localStorage.getItem(KEY) || "null"); if (raw) { Object.keys(raw).forEach(function (k) { S[k] = raw[k]; }); } } catch (e) {}
  S.set = Object.assign({ driveHome: D.defaults.driveHome, driveHotel: D.defaults.driveHotel }, S.set || {});
  S.ride = Object.assign({ choice: null, fare: "", started: null }, S.ride || {});
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  /* ---------- time ---------- */
  function now() {
    var dbg = null;
    try { dbg = new URLSearchParams(location.search).get("now") || localStorage.getItem("phuket.debugNow"); } catch (e) {}
    if (dbg) { var d = new Date(dbg); if (!isNaN(d)) return d; }
    return new Date();
  }
  function fmt(d, o) { return new Intl.DateTimeFormat("en-GB", Object.assign({ timeZone: TZ }, o)).format(d); }
  function hm(d) { return fmt(d, { hour: "2-digit", minute: "2-digit", hour12: false }); }
  function dayLabel(d) { return fmt(d, { weekday: "long", day: "numeric", month: "long" }); }
  function ymd(d) { return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(d); }
  function dur(ms) {
    var neg = ms < 0; ms = Math.abs(ms); var s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
    var t = d > 0 ? d + " d " + h + " h" : h >= 3 ? h + " h " + pad(m) + " m" : h > 0 ? h + " h " + pad(m) + " m " + pad(x) + " s" : m + " m " + pad(x) + " s";
    return { neg: neg, text: t, short: d > 0 ? d + "d " + h + "h" : h > 0 ? h + "h " + pad(m) + "m" : m + "m" };
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  /* ---------- steps ---------- */
  var steps = [];
  function rebuild() { steps = D.buildSteps(S.set); }
  function isDone(i) {
    if (S.done[steps[i].id]) return true;
    for (var j = i + 1; j < steps.length; j++) if (S.done[steps[j].id]) return true; /* a later step ticked done retires the earlier ones */
    return false;
  }
  function currentIndex(n) {
    for (var i = 0; i < steps.length; i++) if (!isDone(i) && steps[i].until > n) return i;
    return -1;
  }

  function dadBtn(cls) {
    var t = (S.dadTel || "").replace(/[^0-9+]/g, "");
    return t.length >= 7 ? '<a class="btn ' + (cls || "") + ' navy" href="tel:' + t + '">☎ Call Dad</a>' : '<button class="btn ' + (cls || "") + '" data-go="hotel">Add Dad\'s number</button>';
  }

  /* ---------- NOW ---------- */
  var lastSig = "";
  function renderNow() {
    var n = now(), ci = currentIndex(n), el = $("next");
    var total = steps[steps.length - 1].until - steps[0].at, pct = Math.max(0, Math.min(100, Math.round(((n - steps[0].at) / total) * 100)));
    if (ci < 0) {
      el.className = "isl next";
      el.innerHTML = '<div class="lbl">trip complete</div><h2 style="margin-top:6px">Home. Round trip done.</h2><p style="margin-top:6px">Four flights, four nights at Mai Khao.</p>';
    } else {
      var s = steps[ci], live = s.at <= n, nxt = steps[ci + 1];
      var c = dur(s.at - n), soon = !live && (s.at - n) < 3600000;
      el.className = "isl next" + (live ? " live" : soon ? " soon" : "");
      el.innerHTML =
        '<div class="row sp"><span class="lbl">' + (live ? "now" : "next") + " · " + esc(s.kind) + '</span><span class="pill ' + (live ? "green" : soon ? "orange" : "") + '">' + esc(dayShort(s.at, n)) + "</span></div>" +
        '<h2 style="margin-top:8px">' + esc(s.title) + "</h2>" +
        '<div class="big" id="cd" data-at="' + s.at.getTime() + '" data-until="' + s.until.getTime() + '">' + (live ? "now · until " + hm(s.until) : "in " + c.text) + "</div>" +
        '<div class="when">' + esc(fmt(s.at, { weekday: "short", day: "numeric", month: "short" })) + " · " + hm(s.at) + " Thailand time" + (s.sub ? " · " + esc(s.sub) : "") + "</div>" +
        (nxt ? '<div class="then"><span class="lbl">then</span><span>' + hm(nxt.at) + " · " + esc(nxt.title) + "</span></div>" : "") +
        '<div class="btns">' + (s.view ? '<button class="btn lime" data-go="' + s.view + '">' + esc(s.viewLabel || "Open") + "</button>" : "") + (s.callParent ? dadBtn("") : "") +
        '<button class="btn" data-done="' + s.id + '">✓ Done, next</button></div>' +
        '<div class="bar"><i style="width:' + pct + '%"></i></div>';
    }
    /* timeline: from the current step forward; earlier steps fold away */
    var html = "", lastDay = "", start = ci < 0 ? steps.length : ci, hidden = S.showPast ? 0 : start;
    if (start > 0) html += '<button class="btn sm" id="tg-past" style="margin-top:12px">' + (S.showPast ? "Hide earlier steps" : start + " earlier step" + (start === 1 ? "" : "s") + " done · show") + "</button>";
    for (var i = hidden; i < steps.length; i++) {
      var st = steps[i], dk = ymd(st.at);
      if (dk !== lastDay) { html += '<div class="day">' + esc(dayLabel(st.at)) + (dk === ymd(n) ? " · today" : "") + "</div>"; lastDay = dk; }
      var done = isDone(i) || (ci < 0), cur = i === ci, rel = dur(st.at - n);
      html += '<details class="step' + (done ? " done" : "") + (cur ? " cur" : "") + '"' + (cur ? " open" : "") + ' id="st-' + st.id + '"><summary>' +
        '<div class="st-t">' + hm(st.at) + "<small>" + esc(st.kind) + "</small></div>" +
        '<div class="st-n">' + esc(st.title) + (st.sub ? "<small>" + esc(st.sub) + "</small>" : "") + "</div>" +
        '<div class="st-in" data-rel="' + st.at.getTime() + '">' + (done ? "done" : rel.neg ? "now" : rel.short) + "</div></summary>" +
        '<div class="st-b">' + (st.body && st.body.length ? '<ul class="facts">' + st.body.map(li).join("") + "</ul>" : "") +
        (st.checks || []).map(function (c, k) { var id = st.id + ":" + k; return '<div class="chk' + (S.checks[id] ? " on" : "") + '" data-chk="' + id + '"><i>✓</i><span>' + esc(c) + "</span></div>"; }).join("") +
        '<div class="btns">' + (st.view ? '<button class="btn sm lime" data-go="' + st.view + '">' + esc(st.viewLabel || "Open") + "</button>" : "") +
        (st.link ? '<a class="btn sm" target="_blank" rel="noopener" href="' + esc(st.link.href) + '">' + esc(st.link.label) + "</a>" : "") + (st.callParent ? dadBtn("sm") : "") +
        '<button class="btn sm" data-done="' + st.id + '">' + (S.done[st.id] ? "Undo done" : "✓ Done") + "</button></div></div></details>";
    }
    $("timeline").innerHTML = html;
    lastSig = sig(n);
  }
  function li(f) { var cls = "", t = f; if (typeof f === "object") { cls = f.c || ""; t = f.t; } return '<li class="' + cls + '">' + t + "</li>"; }
  function dayShort(d, n) { var a = ymd(d), b = ymd(n); if (a === b) return "today"; var diff = Math.round((new Date(a) - new Date(b)) / 86400000); return diff === 1 ? "tomorrow" : diff > 1 ? "in " + diff + " days" : fmt(d, { weekday: "short", day: "numeric", month: "short" }); }
  function sig(n) { var ci = currentIndex(n); return ci + "|" + (ci >= 0 && steps[ci].at <= n ? "L" : "F") + "|" + ymd(n) + "|" + S.showPast; }

  /* ---------- RIDE ---------- */
  function renderRide() {
    var R = D.ride, m = R.meter;
    var est = function (km) { return Math.round((m.flag + Math.max(0, Math.min(km, m.rate1To) - m.flagKm) * m.rate1 + Math.max(0, km - m.rate1To) * m.rate2 + m.airportFee) / 5) * 5; };
    var opts = R.options.map(function (o, i) {
      var sel = S.ride.choice === o.id;
      return '<div class="opt' + (o.best ? " best" : "") + (sel ? " sel" : "") + '"><div class="row sp"><div class="row"><span class="rank">' + (i + 1) + "</span><h3>" + esc(o.name) + "</h3></div>" +
        (o.best ? '<span class="pill lime">best pick</span>' : o.tag ? '<span class="pill ' + (o.tagTone || "") + '">' + esc(o.tag) + "</span>" : "") + "</div>" +
        '<div class="row sp" style="margin-top:8px"><div class="price">' + esc(o.price) + " <small>THB · per car</small></div><span class=\"lbl\">" + esc(o.time) + "</span></div>" +
        '<ul class="facts">' + o.facts.map(li).join("") + "</ul>" +
        (o.say ? '<div class="groove" style="margin-top:8px"><div class="lbl">say or show</div><div class="th" style="font-size:18px;font-weight:600;margin-top:4px;color:#000">' + esc(o.say.th) + '</div><div style="font-size:12.5px;color:var(--ink2);margin-top:2px">' + esc(o.say.en) + "</div></div>" : "") +
        '<div class="btns"><button class="btn sm ' + (sel ? "navy" : "lime") + '" data-choose="' + o.id + '">' + (sel ? "✓ Chosen" : "Choose this") + "</button>" +
        (o.link ? '<a class="btn sm" target="_blank" rel="noopener" href="' + esc(o.link.href) + '">' + esc(o.link.label) + "</a>" : "") + "</div></div>";
    }).join("");
    var chosen = R.options.filter(function (o) { return o.id === S.ride.choice; })[0];
    var pre = chosen ? '<div class="isl"><div class="lbl">before you get in · ' + esc(chosen.name) + "</div>" +
      R.confirm.concat(chosen.confirm || []).map(function (c, k) { var id = "ride:" + chosen.id + ":" + k; return '<div class="chk' + (S.checks[id] ? " on" : "") + '" data-chk="' + id + '"><i>✓</i><span>' + c + "</span></div>"; }).join("") +
      '<div style="margin-top:12px"><div class="lbl">fare agreed (THB, whole car, everything in)</div><input class="fld mono" id="fare" inputmode="numeric" placeholder="e.g. ' + esc(chosen.typical || "") + '" value="' + esc(S.ride.fare) + '" style="margin-top:6px"></div>' +
      '<div class="btns"><button class="btn lime" data-ov="fare">Show driver the agreed fare</button><button class="btn" data-ov="hotel">Show the hotel in Thai</button><button class="btn" data-ov="villa">Show: past the entrance</button></div>' +
      '<div class="btns"><button class="btn navy wide" id="ride-start">' + (S.ride.started ? "Ride started " + hm(new Date(S.ride.started)) + " · reset" : "Start ride · " + R.driveMin + " min to the hotel") + "</button></div>" +
      (S.ride.started ? '<div class="groove" style="margin-top:10px"><div class="lbl">on the way · ETA about ' + hm(new Date(S.ride.started + S.set.driveHotel * 60000)) + '</div><ul class="facts">' + D.hotel.arrival.slice(1, 4).map(li).join("") + '</ul><div class="btns">' + dadBtn("sm") + '<a class="btn sm" target="_blank" rel="noopener" href="' + esc(D.hotel.gmapsDir) + '">Live map to the pin</a><button class="btn sm lime" data-ov="villa">Thai: past the entrance</button></div><p class="note">North on Thepkasattri Road (402), then west toward Mai Khao beach. Heading south toward Phuket Town or Patong is the wrong way.</p></div>' : "") +
      "</div>" : "";
    $("v-ride").innerHTML =
      '<div class="isl"><div class="row sp"><span class="lbl">Phuket airport → JW Marriott, Mai Khao</span><span class="pill blue">' + R.distanceKm + " km · " + R.driveMin + " min</span></div>" +
      '<h2 style="margin-top:8px">Pick the ride before you leave the terminal</h2>' +
      '<p style="margin-top:6px">' + R.intro + "</p>" +
      '<div class="btns"><button class="btn lime" data-ov="hotel"><span class="th" style="font-weight:700">แสดงคนขับ</span> · Show driver</button><button class="btn" data-go="map">Live map</button></div>' +
      '<div class="groove" style="margin-top:12px"><div class="lbl">where exactly · from Dad</div><ul class="facts">' + D.hotel.arrival.slice(1, 4).map(li).join("") + '</ul><div class="btns"><button class="btn sm lime" data-ov="villa">Thai card: past the entrance</button>' + dadBtn("sm") + "</div></div></div>" +
      opts + pre +
      '<div class="isl"><div class="lbl">meter check</div><h3 style="margin-top:6px">What the meter should read</h3>' +
      '<p style="margin-top:4px">' + R.meterNote + "</p>" +
      '<div class="step2" style="margin-top:10px"><div class="stepper"><button data-km="-1">−</button><b id="km">' + R.distanceKm + ' km</b><button data-km="1">+</button></div><div><div class="price mono" style="font:600 22px var(--mono)" id="est">' + est(R.distanceKm) + ' THB</div><div class="lbl">meter + ' + m.airportFee + " airport fee</div></div></div></div>" +
      '<div class="isl"><div class="lbl">avoid</div><ul class="facts">' + R.avoid.map(function (a) { return li({ c: "warn", t: a }); }).join("") + "</ul></div>" +
      '<div class="isl"><div class="lbl">going back · today, Sat 5 Dec</div><h3 style="margin-top:6px">Villa → Phuket airport, domestic terminal</h3><ul class="facts">' + R.back.map(li).join("") + '</ul><div class="btns"><button class="btn lime" data-ov="airport">Show driver: the airport, in Thai</button></div></div>' +
      (R.sources ? '<div class="src">Checked ' + esc(R.checked) + ". " + R.sources + "</div>" : "");
    $("v-ride")._est = est; $("v-ride")._km = R.distanceKm;
  }

  /* ---------- HOTEL ---------- */
  function renderHotel() {
    var H = D.hotel, P = H.pin;
    $("v-hotel").innerHTML =
      '<div class="isl"><div class="row sp"><span class="lbl">where you slept · 4 to 5 Dec · 1 night</span><span class="pill green">Phuket Beach Club</span></div>' +
      '<h2 style="margin-top:8px">' + esc(H.name) + "</h2>" +
      '<p style="margin-top:4px">' + esc(H.club) + "</p>" +
      '<div class="groove" style="margin-top:12px"><div class="lbl">getting to the door · from Dad</div><ul class="facts">' + H.arrival.map(li).join("") + "</ul></div>" +
      '<div class="btns"><button class="btn lime" data-go="map">Open the live map</button>' + dadBtn("") + '<a class="btn" target="_blank" rel="noopener" href="' + esc(P.dad) + '">Dad\'s pin</a></div>' +
      '<div class="btns"><a class="btn sm" target="_blank" rel="noopener" href="' + esc(P.amaps) + '">Pin in Apple Maps</a><a class="btn sm" target="_blank" rel="noopener" href="' + esc(H.gmapsDir) + '">Directions to the pin</a></div>' +
      '<div class="btns"><button class="btn navy" data-ov="villa">Thai card: past the entrance</button><button class="btn" data-ov="gate">Thai card: at the barrier</button></div>' +
      '<p class="note">Pin: ' + esc(P.coords) + ", about 550 m past the JW main entrance by road. Dad's words: “" + esc(H.dadSaid) + "”</p></div>" +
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

  /* ---------- FLIGHTS ---------- */
  function renderFlights() {
    var n = now();
    var cards = D.flights.map(function (f) {
      var dep = new Date(f.dep), arr = new Date(f.arr), st = n > arr ? "flown" : n >= dep ? "in the air" : "confirmed";
      return '<div class="bp"><div class="hd"><span class="pill ' + (st === "in the air" ? "green" : st === "flown" ? "" : "blue") + '">' + st + '</span><span class="lbl">' + esc(fmt(dep, { weekday: "short", day: "numeric", month: "short" })) + " · " + esc(f.airline) + '</span><b class="mono" style="margin-left:auto;font-size:15px">' + esc(f.no) + "</b></div>" +
        '<div class="rt"><div class="ap"><b>' + f.from + "</b><span>" + hm(dep) + "</span><small>" + esc(f.fromName) + '</small></div><div class="mid">' + esc(f.dur) + "<i></i>" + esc(f.aircraft) + '</div><div class="ap r"><b>' + f.to + "</b><span>" + hm(arr) + "</span><small>" + esc(f.toName) + "</small></div></div>" +
        '<div class="ft"><div><small>seat</small>' + esc(f.seat) + "</div><div><small>cabin</small>" + esc(f.cabin) + "</div><div><small>bag</small>" + esc(f.bag) + "</div><div><small>board</small>" + hm(new Date(dep - 30 * 60000)) + "</div></div>" +
        '<div style="padding:0 14px 12px"><a class="btn sm wide" target="_blank" rel="noopener" href="https://www.google.com/search?q=' + encodeURIComponent(f.no.replace(" ", "") + " flight status") + '">Live status · ' + esc(f.no) + "</a></div></div>" +
        (f.after ? '<div class="day" style="text-align:center;margin:10px 0 0">' + esc(f.after) + "</div>" : "");
    }).join("");
    $("v-flights").innerHTML =
      '<div class="isl"><div class="row sp"><span class="lbl">Thai Airways · two tickets · 4 flights</span><span class="pill lime">Royal Silk</span></div>' +
      '<h2 style="margin-top:8px">Udon Thani ⇄ Phuket via Bangkok</h2>' +
      '<ul class="facts">' + D.flightFacts.map(li).join("") + "</ul>" +
      '<div style="margin-top:10px"><div class="lbl">booking reference for today · the NEW ticket of 4 Dec · kept on this phone only</div><input class="fld mono" id="ref" autocapitalize="characters" autocomplete="off" maxlength="8" placeholder="6 characters from the e-ticket" value="' + esc(S.ref) + '" style="margin-top:6px;text-transform:uppercase"></div>' +
      '<div class="btns"><a class="btn lime" target="_blank" rel="noopener" href="' + esc(D.links.checkin) + '">Online check-in</a><a class="btn" target="_blank" rel="noopener" href="' + esc(D.links.manage) + '">Manage booking</a><a class="btn" href="tel:' + D.links.tgTel + '">Call Thai Airways</a></div></div>' + cards;
  }

  /* ---------- MORE ---------- */
  function renderMore() {
    $("v-more").innerHTML =
      '<div class="isl"><div class="lbl">reminders</div><h3 style="margin-top:6px">Two ways to be reminded</h3>' +
      '<ul class="facts"><li class="good"><b>Calendar alarms (works with the phone locked).</b> One tap adds the trip to the iPhone Calendar with alarms: leave the villa and each flight home.</li><li><b>Alerts in this app.</b> A banner here 30 minutes before and at each move, while the app is open.</li></ul>' +
      '<div class="btns"><a class="btn lime" href="phuket-run.ics">Add the trip to Calendar</a><button class="btn' + (S.alerts ? " navy" : "") + '" id="alerts">' + (S.alerts ? "In-app alerts: on" : "Turn on in-app alerts") + "</button></div>" +
      '<p class="note">The calendar file assumes ' + D.defaults.driveHome + ' minutes from home and ' + D.defaults.driveHotel + ' minutes from the hotel. Change the numbers below and the in-app plan moves with them.</p></div>' +
      '<div class="isl"><div class="lbl">your numbers</div>' +
      '<div class="row sp" style="margin-top:10px"><div><h3>Home → Udon Thani airport</h3><p>Drive time, door to car park</p></div><div class="stepper"><button data-set="driveHome" data-d="-5">−</button><b id="set-driveHome">' + S.set.driveHome + ' min</b><button data-set="driveHome" data-d="5">+</button></div></div>' +
      '<div class="row sp" style="margin-top:12px"><div><h3>Hotel ⇄ Phuket airport</h3><p>Drive time each way</p></div><div class="stepper"><button data-set="driveHotel" data-d="-5">−</button><b id="set-driveHotel">' + S.set.driveHotel + ' min</b><button data-set="driveHotel" data-d="5">+</button></div></div>' +
      '<p class="note" id="setnote"></p></div>' +
      '<div class="isl"><div class="lbl">phrases · tap to show full screen</div><div class="btns">' + Object.keys(D.cards).map(function (k) { return '<button class="btn sm" data-ov="' + k + '">' + esc(D.cards[k].tab) + "</button>"; }).join("") + "</div></div>" +
      '<div class="isl"><div class="lbl">numbers that answer</div><dl class="kv">' + D.contacts.map(function (c) { return "<dt>" + esc(c.who) + "</dt><dd>" + (c.tel ? '<a href="tel:' + c.tel + '">' + esc(c.show) + "</a>" : esc(c.show)) + (c.note ? '<br><span style="color:var(--ink3);font-size:12px">' + esc(c.note) + "</span>" : "") + "</dd>"; }).join("") + "</dl></div>" +
      '<div class="isl"><div class="lbl">good to know</div><ul class="facts">' + D.goodToKnow.map(li).join("") + "</ul></div>" +
      '<div class="isl flat"><div class="lbl">about this app</div><p style="margin-top:6px">Built ' + esc(D.built) + " for one round trip. Add it to the Home Screen (Share, then Add to Home Screen) and it opens full screen and works with no signal. Your booking reference, notes, ticks and fare stay on this phone. Prices and rules were checked on the date shown on the Ride tab and can change; the fare you confirm with the driver is the one that counts.</p>" +
      '<div class="btns"><button class="btn sm" id="reset">Reset ticks and choices</button></div></div>';
    setNote();
  }
  function setNote() {
    var a = steps.filter(function (s) { return s.id === "o1"; })[0], b = steps.filter(function (s) { return s.id === "q1"; })[0], el = $("setnote");
    if (el && a && b) el.textContent = "With these numbers: leave home " + hm(a.at) + " on Fri 4 Dec, leave the villa " + hm(b.at) + " on Sat 5 Dec.";
  }

  /* ---------- weather (Open-Meteo, no key; fails quietly offline) ---------- */
  var wxCache = null;
  function loadWx() {
    var box = $("wxbox"); if (!box) return;
    function paint(w) {
      var c = w.current, d = w.daily, days = "";
      for (var i = 0; i < Math.min(5, d.time.length); i++) days += "<div><b>" + Math.round(d.temperature_2m_max[i]) + "°</b>" + new Date(d.time[i] + "T12:00:00+07:00").toLocaleDateString("en-GB", { weekday: "short", timeZone: TZ }) + "<br>" + (d.precipitation_probability_max[i] == null ? "–" : d.precipitation_probability_max[i] + "%") + "</div>";
      box.innerHTML = '<div class="lbl">Mai Khao weather · live</div><div class="wx"><div class="groove"><b>' + Math.round(c.temperature_2m) + "°C</b><small>now</small></div><div class=\"groove\"><b>" + Math.round(c.apparent_temperature) + '°C</b><small>feels like</small></div><div class="groove"><b>' + Math.round(c.wind_speed_10m) + '</b><small>km/h wind</small></div></div><div class="fc">' + days + '</div><p class="note">High of the day and chance of rain. Source: Open-Meteo, fetched ' + hm(new Date()) + ".</p>";
    }
    if (wxCache) return paint(wxCache);
    fetch("https://api.open-meteo.com/v1/forecast?latitude=8.168&longitude=98.299&current=temperature_2m,apparent_temperature,wind_speed_10m&daily=temperature_2m_max,precipitation_probability_max&timezone=Asia%2FBangkok&forecast_days=5")
      .then(function (r) { return r.json(); }).then(function (w) { wxCache = w; if ($("wxbox")) paint(w); })
      .catch(function () { var m = $("wxmsg"); if (m) m.textContent = "No signal for the live forecast. Early December norm at Mai Khao: 24 to 32 °C, mostly dry, brief showers possible."; });
  }

  /* ---------- driver cards (full screen, Thai) ---------- */
  function openCard(k) {
    var keys = Object.keys(D.cards), c = D.cards[k] || D.cards.hotel, fare = (S.ride.fare || "").replace(/[^\d]/g, "");
    var big = c.th.replace("{fare}", fare || "___"), en = c.en.replace("{fare}", fare || "___");
    $("ov").innerHTML = '<button class="btn sm x" id="ov-x">Close ✕</button><div class="tabs">' + keys.map(function (x) { return '<button class="btn sm' + (x === k ? " navy" : "") + '" data-ov="' + x + '">' + esc(D.cards[x].tab) + "</button>"; }).join("") + "</div>" +
      '<div class="dcard"><div class="thbig">' + esc(big).replace(/\n/g, "<br>") + "</div>" + (c.th2 ? '<div class="thmid">' + esc(c.th2).replace(/\n/g, "<br>") + "</div>" : "") +
      (c.tel ? '<div class="tel">☎ ' + esc(c.tel) + "</div>" : "") + '<div class="en">' + esc(en) + "</div></div>";
    $("ov").classList.add("on");
  }

  /* ---------- alerts ---------- */
  function toast(t, sub) {
    $("toast-in").innerHTML = esc(t) + (sub ? "<small>" + esc(sub) + "</small>" : ""); $("toast").classList.add("on");
    clearTimeout(toast._t); toast._t = setTimeout(function () { $("toast").classList.remove("on"); }, 9000);
  }
  function notify(t, body) {
    toast(t, body);
    try {
      if (typeof Notification !== "undefined" && Notification.permission === "granted") {
        if (navigator.serviceWorker && navigator.serviceWorker.ready) navigator.serviceWorker.ready.then(function (r) { r.showNotification(t, { body: body || "", icon: "icon-192.png", tag: t }); }).catch(function () { new Notification(t, { body: body || "" }); });
        else new Notification(t, { body: body || "" });
      }
    } catch (e) {}
  }
  function checkAlerts(n) {
    if (!S.alerts) return;
    steps.forEach(function (s, i) {
      if (!s.alert || isDone(i)) return;
      (s.alert === "lead" ? [30, 0] : [0]).forEach(function (lead) {
        var at = s.at.getTime() - lead * 60000, key = s.id + ":" + lead;
        if (n >= at && n < at + 5 * 60000 && !S.fired[key]) { S.fired[key] = 1; save(); notify((lead ? "In " + lead + " min: " : "Now: ") + s.title, s.sub || ""); }
      });
    });
  }

  /* ---------- wiring ---------- */
  function go(v) {
    document.querySelectorAll(".view").forEach(function (x) { x.classList.toggle("on", x.id === "v-" + v); });
    document.querySelectorAll("#dock button").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-v") === v); });
    if (v === "map" && window.MapView) window.MapView.show(); if (v === "ride") renderRide(); if (v === "hotel") renderHotel(); if (v === "flights") renderFlights(); if (v === "more") renderMore(); if (v === "now") renderNow();
    var fb = $("fab"); if (fb) fb.style.display = v === "map" ? "none" : "";
    try { history.replaceState(null, "", "#" + v); } catch (e) {}
    window.scrollTo(0, 0);
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-v],[data-go],[data-done],[data-chk],[data-choose],[data-ov],[data-km],[data-set],#fab,#ov-x,#tg-past,#ride-start,#alerts,#reset");
    if (!t) return;
    if (t.id === "fab") return openCard(now() > new Date(D.flights[2].dep).getTime() - 8 * 3600000 ? "airport" : S.ride.started ? "villa" : "hotel");
    if (t.id === "ov-x") return $("ov").classList.remove("on");
    if (t.id === "tg-past") { S.showPast = !S.showPast; save(); return renderNow(); }
    if (t.id === "ride-start") { S.ride.started = S.ride.started ? null : now().getTime(); save(); return renderRide(); }
    if (t.id === "reset") { if (confirm("Clear every tick, the ride choice and the fare? Notes and the booking reference stay.")) { S.done = {}; S.checks = {}; S.fired = {}; S.ride = { choice: null, fare: "", started: null }; save(); go("now"); } return; }
    if (t.id === "alerts") {
      S.alerts = !S.alerts; save();
      if (S.alerts && typeof Notification !== "undefined" && Notification.permission === "default") { try { Notification.requestPermission(); } catch (er) {} }
      toast(S.alerts ? "In-app alerts on" : "In-app alerts off", S.alerts ? "Banners 30 min before and at each move, while this app is open. Use the Calendar button for alarms that fire with the phone locked." : "");
      return renderMore();
    }
    var a;
    if ((a = t.getAttribute("data-v"))) return go(a);
    if ((a = t.getAttribute("data-go"))) return go(a);
    if ((a = t.getAttribute("data-ov"))) return openCard(a);
    if ((a = t.getAttribute("data-done"))) { e.preventDefault(); S.done[a] = !S.done[a]; if (!S.done[a]) delete S.done[a]; save(); return renderNow(); }
    if ((a = t.getAttribute("data-chk"))) { S.checks[a] = !S.checks[a]; save(); return t.classList.toggle("on", !!S.checks[a]); }
    if ((a = t.getAttribute("data-choose"))) { S.ride.choice = S.ride.choice === a ? null : a; save(); renderRide(); var p = document.querySelector("#v-ride .opt.sel"); if (p) p.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    if ((a = t.getAttribute("data-km"))) { var v = $("v-ride"); v._km = Math.max(5, Math.min(60, v._km + parseInt(a, 10))); $("km").textContent = v._km + " km"; $("est").textContent = v._est(v._km) + " THB"; return; }
    if ((a = t.getAttribute("data-set"))) { S.set[a] = Math.max(10, Math.min(300, S.set[a] + parseInt(t.getAttribute("data-d"), 10))); save(); rebuild(); $("set-" + a).textContent = S.set[a] + " min"; return setNote(); }
  });
  document.addEventListener("input", function (e) {
    if (e.target.id === "fare") { S.ride.fare = e.target.value; save(); }
    if (e.target.id === "notes") { S.notes = e.target.value; save(); }
    if (e.target.id === "dadtel") { S.dadTel = e.target.value; save(); }
    if (e.target.id === "ref") { S.ref = e.target.value.toUpperCase(); save(); }
  });

  function tick() {
    var n = now();
    $("clk").textContent = hm(n); $("clkd").textContent = fmt(n, { weekday: "short", day: "numeric", month: "short" }) + " · Thailand";
    var cd = $("cd");
    if (cd) { var at = +cd.getAttribute("data-at"), un = +cd.getAttribute("data-until"); cd.textContent = n >= at ? "now · until " + hm(new Date(un)) : "in " + dur(at - n).text; }
    if ($("v-now").classList.contains("on")) {
      if (sig(n) !== lastSig) renderNow();
      else if (n.getSeconds() === 0) document.querySelectorAll(".st-in[data-rel]").forEach(function (el) { var r = dur(+el.getAttribute("data-rel") - n); if (el.textContent !== "done") el.textContent = r.neg ? "now" : r.short; });
    }
    checkAlerts(n.getTime());
  }

  rebuild();
  var first = (location.hash || "").replace("#", "");
  window.APP = { dadBtn: dadBtn, toast: toast, go: go };
  go(["now", "map", "ride", "hotel", "flights", "more"].indexOf(first) >= 0 ? first : "now");
  tick(); setInterval(tick, 1000);
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
})();
