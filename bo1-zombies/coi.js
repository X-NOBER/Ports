// coi: when the host sends no COOP and COEP, the page is not cross-origin isolated: SharedArrayBuffer is hidden and
// the engine's shared WebAssembly memory cannot start. The service worker (coi-sw.js, next to this module) adds the
// two headers to the page's navigation; the page reloads once into the isolated copy and runs on the second load.
// A browser without service workers (an app view), an insecure origin or a page whose files come from another origin
// than the page (the single-file page: single-file.html registers the worker itself) is left as it was.
const RELOAD_KEY = 'bo1z-coi-reload', RELOAD_MS = 30000;
let registration;
export function needsIsolation() {
  return !globalThis.crossOriginIsolated;
}
export function ensureIsolation() {
  if (!needsIsolation()) return Promise.resolve(false);
  const container = globalThis.navigator?.serviceWorker, location = globalThis.location;
  if (!container || !globalThis.isSecureContext || !location) return Promise.resolve(false);
  if (location.protocol !== 'https:' && !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) return Promise.resolve(false);
  return registration ??= (async () => {
    try {
      const script = new URL('coi-sw.js', import.meta.url), scope = new URL('./', import.meta.url).pathname;
      if (script.origin !== location.origin) return false; // the worker only answers its own origin's pages
      await container.register(script.href, { scope });
      await container.ready;
      if (!container.controller) await new Promise(resolve => {
        const done = () => { container.removeEventListener('controllerchange', done); resolve(); };
        container.addEventListener('controllerchange', done); setTimeout(done, 3000);
      });
      if (!container.controller) return false;
      let last = 0;
      try { last = Number(sessionStorage.getItem(RELOAD_KEY)) || 0; } catch { /* not kept: one extra reload at most */ }
      if (Date.now() - last < RELOAD_MS) return false; // just reloaded and still not isolated: let the page say so
      try { sessionStorage.setItem(RELOAD_KEY, String(Date.now())); } catch { /* not kept */ }
      location.reload();
      return true;
    } catch { return false; }
  })();
}
