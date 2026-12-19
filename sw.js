/* AlgoLens offline service worker.
 * - Hashed build assets (/_next/static/*) are immutable: cache-first.
 * - Pages and other same-origin GETs: network-first, falling back to cache,
 *   then to the cached home page so the app shell still loads offline.
 */
const VERSION = "v1"
const STATIC_CACHE = `algolens-static-${VERSION}`
const PAGE_CACHE = `algolens-pages-${VERSION}`
const SCOPE = self.registration.scope // ends with "/"

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(PAGE_CACHE)
      .then((cache) => cache.addAll([SCOPE, `${SCOPE}manifest.json`]))
      .catch(() => undefined)
      .then(() => self.skipWaiting())
  )
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("algolens-") && !k.endsWith(VERSION))
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  )
})

self.addEventListener("fetch", (event) => {
  const { request } = event
  if (request.method !== "GET") return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  if (url.pathname.includes("/_next/static/")) {
    event.respondWith(
      caches.open(STATIC_CACHE).then(async (cache) => {
        const hit = await cache.match(request)
        if (hit) return hit
        const res = await fetch(request)
        if (res.ok) cache.put(request, res.clone())
        return res
      })
    )
    return
  }

  event.respondWith(
    caches.open(PAGE_CACHE).then(async (cache) => {
      try {
        const res = await fetch(request)
        if (res.ok) cache.put(request, res.clone())
        return res
      } catch (err) {
        const hit = await cache.match(request)
        if (hit) return hit
        if (request.mode === "navigate") {
          const shell = await cache.match(SCOPE)
          if (shell) return shell
        }
        throw err
      }
    })
  )
})
