/* Writes phuket-run.ics from data.js (default drive times): calendar events with alarms that fire with the phone locked. */
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.resolve(__dirname, "..");
const sb = { window: {}, Intl, Date, Math }; vm.createContext(sb);
vm.runInContext(fs.readFileSync(path.join(root, "data.js"), "utf8"), sb);
const T = sb.window.TRIP, steps = T.buildSteps(T.defaults);
const z = d => d.toISOString().replace(/[-:]/g, "").replace(/[.][0-9]{3}/, "");
const BS = String.fromCharCode(92);
const esc = s => String(s).replace(/<[^>]+>/g, "").split(BS).join(BS + BS).split(";").join(BS + ";").split(",").join(BS + ",").split(String.fromCharCode(10)).join(BS + "n");
const out = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Phuket Run//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:Phuket Run"];
for (const s of steps.filter(x => x.cal)) {
  const end = s.calEnd || new Date(s.at.getTime() + 30 * 60000);
  const alarms = s.kind === "flight" ? [60] : s.alert === "lead" ? [60, 15, 0] : [0];
  const loc = s.kind === "drive" ? "Udon Thani International Airport" : (s.id === "r1" || s.id === "p1") ? "JW Marriott Phuket Resort & Spa, Mai Khao" : "";
  out.push("BEGIN:VEVENT", "UID:" + s.id + "@phuket-run", "DTSTAMP:20261203T100000Z", "DTSTART:" + z(s.at), "DTEND:" + z(end),
    "SUMMARY:" + esc(s.title), "DESCRIPTION:" + esc([s.sub].concat(s.body || []).filter(Boolean).join(" · ")));
  if (loc) out.push("LOCATION:" + esc(loc));
  for (const m of alarms) out.push("BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + esc(s.title), "TRIGGER:-PT" + m + "M", "END:VALARM");
  out.push("END:VEVENT");
}
out.push("END:VCALENDAR");
fs.writeFileSync(path.join(root, "phuket-run.ics"), out.join(String.fromCharCode(13, 10)) + String.fromCharCode(13, 10));
console.log("phuket-run.ics: " + steps.filter(x => x.cal).length + " events");
for (const s of steps) console.log(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Bangkok", weekday: "short", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).format(s.at), "|", s.kind.padEnd(8), "|", s.title, s.alert ? "[alert]" : "", s.cal ? "[cal]" : "");
