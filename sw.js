// Service worker: permite usar la app sin conexión. Sube CACHE cuando cambies archivos de vendor/ o icons/.
const CACHE = "rc-v2";
// vendor/tesseract/ (OCR, unos 17 MB) no se precarga: se guarda la primera vez que se usa el OCR y luego sirve sin conexión.
const SHELL = [
  "./", "index.html", "css/styles.css", "js/app.js", "js/converters.js", "manifest.webmanifest",
  "favicon.svg", "favicon.ico", "apple-touch-icon.png",
  "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png",
  "vendor/mammoth.browser.min.js", "vendor/html2canvas.min.js", "vendor/jspdf.umd.min.js", "vendor/jszip.min.js",
  "vendor/docx-preview.min.js", "vendor/pdf-lib.min.js", "vendor/pdfjs/pdf.min.js", "vendor/pdfjs/pdf.worker.min.js"
];
// Las librerías no cambian de nombre: se sirven de la caché primero. Lo demás, de la red primero.
const STATIC = /\/(vendor|icons)\//;

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || r.headers.has("range")) return;
  e.respondWith(STATIC.test(u.pathname) ? cacheFirst(r) : networkFirst(r));
});
async function cacheFirst(r) {
  const hit = await caches.match(r);
  return hit || fetchAndStore(r);
}
async function networkFirst(r) {
  try { return await fetchAndStore(r) }
  catch (err) {
    const hit = await caches.match(r, { ignoreSearch: true }) || (r.mode === "navigate" ? await caches.match("index.html") : null);
    if (hit) return hit;
    throw err;
  }
}
async function fetchAndStore(r) {
  const res = await fetch(r);
  if (res.ok && res.type === "basic") { const c = await caches.open(CACHE); c.put(r, res.clone()) }
  return res;
}
