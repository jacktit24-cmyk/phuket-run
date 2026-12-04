(async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const errors = []; window.addEventListener("error", e => errors.push(String(e.message)));
  const tap = sel => { const el = document.querySelector(sel); if (!el) { errors.push("missing " + sel); return false; } el.click(); return true; };
  const out = { leaflet: typeof L !== "undefined", routePts: (window.TRIP_ROUTE || []).length, sims: [] };
  tap('#dock button[data-v="map"]'); await wait(2500);
  out.dock = document.querySelectorAll("#dock button").length;
  out.markers = document.querySelectorAll("#lmap .mk").length;
  out.tilesLoaded = document.querySelectorAll("#lmap img.leaflet-tile-loaded").length;
  out.fabHidden = getComputedStyle(document.getElementById("fab")).display === "none";
  const T = window.MapView._test, sim = (lat, lon, sp) => T.onPos({ coords: { latitude: lat, longitude: lon, accuracy: 10, speed: sp || 9, heading: 250 } });
  for (const [name, lat, lon] of [["airport", 8.10834, 98.30668], ["on 402, 5 km out", 8.1300, 98.3150], ["turnoff", 8.16856, 98.30038], ["turtle village", 8.16897, 98.29648], ["main entrance", 8.16843, 98.29508], ["past hotel", 8.16631, 98.29558], ["last turn", 8.16396, 98.29615], ["pin", 8.16382, 98.29580]]) {
    sim(lat, lon); await wait(150);
    out.sims.push(name + " | " + document.getElementById("mh-dist").textContent + " | " + document.getElementById("mh-lbl").textContent + " | " + (document.getElementById("mh-stage").innerText || "-").replace(/\n/g, " ").slice(0, 90));
  }
  tap('[data-m="base"]'); await wait(300); out.baseBtn = document.getElementById("mb-base").textContent; tap('[data-m="base"]');
  tap('[data-m="villa"]'); await wait(1200); tap('[data-m="route"]'); await wait(500);
  for (const v of ["now", "ride", "hotel", "flights", "more", "map"]) { tap('#dock button[data-v="' + v + '"]'); await wait(400); const t = document.getElementById("v-" + v).innerText; if (/\bundefined\b|\bNaN\b|\[object/.test(t)) errors.push(v + " shows undefined/NaN"); }
  out.mapText = document.getElementById("v-map").innerText.length;
  return { errors, out };
})()
