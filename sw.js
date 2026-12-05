/* Phuket Run service worker: the whole app is saved on the phone at first load. */
var CACHE = "phuket-run-v6";
var FILES = ["./", "index.html", "data.js", "route.js", "map.js", "app.js", "vendor/leaflet.js", "vendor/leaflet.css", "manifest.json", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "phuket-run.ics"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES.map(function (u) { return new Request(u, { cache: "reload" }); })); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf("phuket-run-") === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
/* network first (fresh facts when online), saved copy when not */
self.addEventListener("fetch", function (e) {
  var req = e.request; if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.hostname === "server.arcgisonline.com" || url.hostname === "tile.openstreetmap.org") {
    e.respondWith(caches.open("phuket-tiles-v1").then(function (c) { return c.match(req.url).then(function (hit) { return hit || fetch(req.url, { mode: "cors" }).then(function (r) { if (r && r.ok) c.put(req.url, r.clone()); return r; }); }); }));
    return;
  }
  if (url.origin !== self.location.origin) return;
  e.respondWith(new Promise(function (resolve) {
    var done = false, t = setTimeout(function () { caches.match(req, { ignoreSearch: true }).then(function (h) { if (h && !done) { done = true; resolve(h); } }); }, 4000);
    fetch(req).then(function (r) { clearTimeout(t); if (r && r.ok) { var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); } if (!done) { done = true; resolve(r); } })
      .catch(function () { clearTimeout(t); caches.match(req, { ignoreSearch: true }).then(function (h) { if (!done) { done = true; resolve(h || caches.match("index.html")); } }); });
  }));
});
self.addEventListener("notificationclick", function (e) { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: "window" }).then(function (cs) { return cs[0] ? cs[0].focus() : self.clients.openWindow("./"); })); });
