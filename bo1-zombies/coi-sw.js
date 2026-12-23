// coi: cross-origin isolation for hosts that cannot send response headers (GitHub Pages, jsDelivr, a plain static
// host). The game's shared WebAssembly memory needs the page to be cross-origin isolated, which a server can give with
// COOP and COEP. This service worker answers every page navigation with both, so the same folder works on such a host
// too. Registered once by play.js (the site) or single-file.html (when it is hosted next to this file); a browser
// without service workers is left as it is.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.mode !== 'navigate' || request.method !== 'GET') return;
  event.respondWith((async () => {
    const response = await fetch(request);
    if (!response.ok || response.type === 'opaque') return response;
    const headers = new Headers(response.headers);
    headers.set('Cross-Origin-Opener-Policy', 'same-origin');
    headers.set('Cross-Origin-Embedder-Policy', 'require-corp');
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  })());
});
