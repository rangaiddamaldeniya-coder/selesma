// Selesma Attendance — service worker
// • lets the portals be installed as phone apps ("Install app" / "Add to Home screen")
// • lets the Admin portal show notifications on Android
// • keeps a copy of the pages so the app still opens with a weak signal
// It never stores attendance data and never touches the Google (Apps Script) requests.
const CACHE = 'selesma-v2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;   // Google API calls go straight to the network
  e.respondWith(
    fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    const c = cs.find(x => x.url.indexOf('admin') >= 0) || cs[0];
    return c ? c.focus() : self.clients.openWindow('./admin.html');
  }));
});
