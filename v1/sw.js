const CACHE = 'refapp-v1-74.2';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, {cache:'reload'}))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('refapp-v1-') && k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
// Show the saved copy right away (works with no signal), and refresh it in the background when online.
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  if (new URL(r.url).hostname === 'api.weather.gov') return;   // the weather is always fresh, never a saved copy
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(r, {ignoreSearch: true});
    // skip the browser's 10-minute cache so a new version shows up on the next open
    const net = fetch(new URL(r.url).origin === location.origin ? new Request(r.url, {cache:'no-cache'}) : r).then(res => { if (res && (res.ok || res.type === 'opaque')) c.put(r, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});
// tap a goal alert: go back to the page
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({type:'window', includeUncontrolled:true}).then(cs => cs.length ? cs[0].focus() : self.clients.openWindow('./'))); });
