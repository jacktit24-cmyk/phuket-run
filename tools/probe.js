(async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const errors = []; window.addEventListener("error", e => errors.push(String(e.message)));
  const tap = sel => { const el = typeof sel === "string" ? document.querySelector(sel) : sel; if (!el) { errors.push("missing " + sel); return false; } el.click(); return true; };
  const out = { views: {}, instants: [] };
  for (const v of ["now", "ride", "hotel", "flights", "more"]) {
    tap('#dock button[data-v="' + v + '"]'); await wait(700);
    const t = document.getElementById("v-" + v).innerText; out.views[v] = t.length;
    if (/\bundefined\b|\bNaN\b|\[object/.test(t)) errors.push(v + " shows undefined/NaN: " + (t.match(/.{40}(undefined|NaN|\[object).{20}/) || [""])[0]);
  }
  /* ride flow */
  tap('#dock button[data-v="ride"]'); await wait(200);
  tap('[data-choose="grab"]'); await wait(300);
  const fare = document.getElementById("fare"); fare.value = "380"; fare.dispatchEvent(new Event("input", { bubbles: true }));
  tap('[data-ov="fare"]'); await wait(200);
  out.fareCard = document.querySelector(".dcard .thbig").innerText.replace(/\n/g, " / ");
  tap('#ov [data-ov="hotel"]'); await wait(200);
  out.hotelCard = document.querySelector(".dcard .thbig").innerText.replace(/\n/g, " / ");
  tap("#ov-x"); await wait(100);
  out.preChecks = document.querySelectorAll('#v-ride .isl .chk').length;
  tap('[data-km="1"]'); out.est16 = document.getElementById("est").textContent;
  tap("#ride-start"); await wait(200); out.rideStarted = /Ride started/.test(document.getElementById("ride-start").textContent);
  tap("#ride-start");
  /* time travel */
  for (const iso of ["2026-12-03T17:30:00+07:00", "2026-12-04T05:50:00+07:00", "2026-12-04T07:20:00+07:00", "2026-12-04T10:00:00+07:00", "2026-12-04T13:10:00+07:00", "2026-12-04T15:00:00+07:00", "2026-12-06T12:00:00+07:00", "2026-12-07T18:00:00+07:00", "2026-12-08T06:30:00+07:00", "2026-12-08T07:10:00+07:00", "2026-12-08T11:00:00+07:00", "2026-12-08T16:00:00+07:00"]) {
    localStorage.setItem("phuket.debugNow", iso); tap('#dock button[data-v="now"]'); await wait(250);
    const n = document.getElementById("next");
    out.instants.push(iso.slice(5, 16) + " | " + (n.querySelector("h2") || {}).textContent + " | " + ((document.getElementById("cd") || {}).textContent || "") + " | " + ((n.querySelector(".then") || {}).innerText || "").replace(/\n/g, " ") + " | steps shown " + document.querySelectorAll("#timeline details").length);
  }
  localStorage.removeItem("phuket.debugNow"); localStorage.removeItem("phuket.v1");
  return { errors, out };
})()
