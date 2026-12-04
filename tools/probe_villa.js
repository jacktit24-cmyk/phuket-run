(async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const errors = []; window.addEventListener("error", e => errors.push(String(e.message)));
  const tap = sel => { const el = document.querySelector(sel); if (!el) { errors.push("missing " + sel); return false; } el.click(); return true; };
  const out = {};
  localStorage.removeItem("phuket.v1");
  tap('#dock button[data-v="hotel"]'); await wait(500);
  out.hotelHasPin = !!document.querySelector('#v-hotel a[href*="maps.app.goo.gl"]');
  out.dadBefore = (document.querySelector('#v-hotel .btns .btn') || {}).textContent;
  const f = document.getElementById("dadtel"); f.value = "+66 81 234 5678"; f.dispatchEvent(new Event("input", { bubbles: true }));
  tap('#dock button[data-v="hotel"]'); await wait(300);
  out.dadAfter = (document.querySelector('#v-hotel a[href^="tel:+66812345678"]') || {}).textContent || null;
  tap('#v-hotel [data-ov="villa"]'); await wait(200); out.villaCard = document.querySelector(".dcard .thbig").innerText.replace(/\n/g, " / "); out.villaSub = document.querySelector(".dcard .thmid").innerText.replace(/\n/g, " / ");
  tap('#ov [data-ov="gate"]'); await wait(200); out.gateCard = document.querySelector(".dcard .thbig").innerText.replace(/\n/g, " / ");
  tap("#ov-x");
  tap('#dock button[data-v="ride"]'); await wait(300);
  out.rideWhere = !!document.querySelector('#v-ride .groove [data-ov="villa"]');
  tap('[data-choose="grab"]'); await wait(300); tap("#ride-start"); await wait(300);
  out.rideCallDad = !!document.querySelector('#v-ride a[href^="tel:+66812345678"]');
  out.ridePinLink = (document.querySelector('#v-ride a[href*="8.1638115"]') || {}).textContent || null;
  tap("#fab"); await wait(200); out.fabAfterStart = document.querySelector(".dcard .thbig").innerText.slice(0, 24); tap("#ov-x");
  localStorage.setItem("phuket.debugNow", "2026-12-04T13:45:00+07:00"); tap('#dock button[data-v="now"]'); await wait(300);
  out.nowAt1345 = document.querySelector("#next h2").textContent; out.nowCallDad = !!document.querySelector('#next a[href^="tel:"]');
  localStorage.setItem("phuket.debugNow", "2026-12-04T14:10:00+07:00"); tap('#dock button[data-v="more"]'); tap('#dock button[data-v="now"]'); await wait(300);
  out.nowAt1410 = document.querySelector("#next h2").textContent;
  for (const v of ["now", "ride", "hotel", "flights", "more"]) { tap('#dock button[data-v="' + v + '"]'); await wait(400); const t = document.getElementById("v-" + v).innerText; if (/\bundefined\b|\bNaN\b|\[object/.test(t)) errors.push(v + " shows undefined/NaN"); }
  localStorage.removeItem("phuket.debugNow"); localStorage.removeItem("phuket.v1");
  return { errors, out };
})()
