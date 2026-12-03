// Squat offline cache. Pages and data up front; posters, skeletons and clips filled in the background; fonts as fetched.
// A new build has a new version name: the new worker takes over at once and open pages reload ("New version, reloading").
const V = 'squat-v6-2f0a8612c5', CORE = ["./", "index.html", "01-play.html", "02-swings.html", "03-feedback.html", "04-squat.html", "05-lab.html", "06-profile.html", "07-signin.html", "manifest.webmanifest", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png"], MEDIA = ["clips/oct_20.919.jpg", "clips/oct_270.916.jpg", "clips/oct_310.746.jpg", "clips/oct_315.457.jpg", "clips/oct_542.876.jpg", "clips/jeasy_70.336.jpg", "clips/jeasy_78.899.jpg", "clips/jeasy_97.828.jpg", "clips/jeasy_228.233.jpg", "clips/jeasy_230.755.jpg", "clips/jinf_35.754.jpg", "clips/jinf_156.102.jpg", "clips/jinf_177.926.jpg", "clips/jinf_285.030.jpg", "clips/jinf_290.878.jpg", "clips/ninf_70.615.jpg", "clips/ninf_76.826.jpg", "clips/ninf_124.613.jpg", "clips/ninf_143.996.jpg", "clips/ninf_169.154.jpg", "clips/bcrs_75.364.jpg", "clips/bcrs_107.987.jpg", "clips/bcrs_115.282.jpg", "clips/bcrs_268.050.jpg", "clips/bcrs_298.676.jpg", "clips/bdrv_8.954.jpg", "clips/bdrv_139.267.jpg", "clips/bdrv_156.363.jpg", "clips/bdrv_202.951.jpg", "clips/bdrv_226.660.jpg", "skel/oct_20.919.json", "skel/oct_270.916.json", "skel/oct_310.746.json", "skel/oct_315.457.json", "skel/oct_542.876.json", "skel/jeasy_70.336.json", "skel/jeasy_78.899.json", "skel/jeasy_97.828.json", "skel/jeasy_228.233.json", "skel/jeasy_230.755.json", "skel/jinf_35.754.json", "skel/jinf_156.102.json", "skel/jinf_177.926.json", "skel/jinf_285.030.json", "skel/jinf_290.878.json", "skel/ninf_70.615.json", "skel/ninf_76.826.json", "skel/ninf_124.613.json", "skel/ninf_143.996.json", "skel/ninf_169.154.json", "skel/bcrs_75.364.json", "skel/bcrs_107.987.json", "skel/bcrs_115.282.json", "skel/bcrs_268.050.json", "skel/bcrs_298.676.json", "skel/bdrv_8.954.json", "skel/bdrv_139.267.json", "skel/bdrv_156.363.json", "skel/bdrv_202.951.json", "skel/bdrv_226.660.json", "clips/oct_20.919.mp4", "clips/oct_270.916.mp4", "clips/oct_310.746.mp4", "clips/oct_315.457.mp4", "clips/oct_542.876.mp4", "clips/jeasy_70.336.mp4", "clips/jeasy_78.899.mp4", "clips/jeasy_97.828.mp4", "clips/jeasy_228.233.mp4", "clips/jeasy_230.755.mp4", "clips/jinf_35.754.mp4", "clips/jinf_156.102.mp4", "clips/jinf_177.926.mp4", "clips/jinf_285.030.mp4", "clips/jinf_290.878.mp4", "clips/ninf_70.615.mp4", "clips/ninf_76.826.mp4", "clips/ninf_124.613.mp4", "clips/ninf_143.996.mp4", "clips/ninf_169.154.mp4", "clips/bcrs_75.364.mp4", "clips/bcrs_107.987.mp4", "clips/bcrs_115.282.mp4", "clips/bcrs_268.050.mp4", "clips/bcrs_298.676.mp4", "clips/bdrv_8.954.mp4", "clips/bdrv_139.267.mp4", "clips/bdrv_156.363.mp4", "clips/bdrv_202.951.mp4", "clips/bdrv_226.660.mp4"];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(async ks => {
    const old = ks.filter(k => k !== V && k.startsWith('squat'));
    await Promise.all(old.map(k => caches.delete(k))); await self.clients.claim();
    // pages from before v6 have no reload hook: reload them once so a home-screen install does not stay on the old app
    if (old.some(k => !k.startsWith('squat-v6'))) (await self.clients.matchAll({ type: 'window' })).forEach(c => { try { c.navigate(c.url); } catch (x) {} });
  }));
  fill();
});
let filling = null;
function fill() {   // best effort, one file at a time so a phone on cellular is not flooded
  if (filling) return filling;
  filling = caches.open(V).then(async c => { for (const u of MEDIA) { try { if (!(await c.match(u))) { const r = await fetch(u); if (r.ok) await c.put(u, r); } } catch (e) {} } }).finally(() => filling = null);
  return filling;
}
self.addEventListener('message', e => { if (e.data === 'fill') fill(); });
async function ranged(req, res) {   // iOS Safari asks for video in byte ranges
  const m = /bytes=(\d+)-(\d*)/.exec(req.headers.get('range') || ''); if (!m) return res;
  const b = await res.blob(), a = +m[1], z = m[2] ? Math.min(+m[2], b.size - 1) : b.size - 1;
  return new Response(b.slice(a, z + 1), { status: 206, statusText: 'Partial Content', headers: { 'Content-Type': res.headers.get('Content-Type') || 'video/mp4', 'Content-Range': `bytes ${a}-${z}/${b.size}`, 'Content-Length': String(z - a + 1), 'Accept-Ranges': 'bytes' } });
}
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url), same = url.origin === location.origin;
  if (req.mode === 'navigate' || (same && /\.html$|\/$/.test(url.pathname))) {   // pages: network first, cache when offline
    e.respondWith(Promise.race([fetch(req).then(r => { if (r.ok) { const cp = r.clone(); caches.open(V).then(c => c.put(req, cp)); } return r; }),
      new Promise((_, no) => setTimeout(no, 3500))]).catch(() => caches.match(req, { ignoreSearch: true }).then(h => h || caches.match('01-play.html'))));
    return;
  }
  if (req.headers.get('range')) {
    e.respondWith(caches.match(url.pathname.endsWith('.mp4') ? req.url.split('#')[0] : req, { ignoreSearch: true }).then(h => h ? ranged(req, h) : fetch(req)));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(r => {
    if (r.ok || r.type === 'opaque') { const cp = r.clone(); caches.open(V).then(c => c.put(req, cp)); }
    return r;
  })));
});
