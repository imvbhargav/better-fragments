/* global build */
const prefix = 'between-fragments-';
const cacheName = prefix + build.version;
const pages = new Set(build.pages);
const assets = new Set(build.assets);

self.addEventListener('install', (event) => {
  const requests = [...pages, ...assets].map((url) => new Request(url, { cache: 'reload' }));
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(requests)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(prefix) && name !== cacheName) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

function pagePath(path) {
  if (path.endsWith('/index.html')) return path.slice(0, -'index.html'.length);
  return path.endsWith('/') ? path : `${path}/`;
}

async function networkFirst(request, key, fallback) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response.ok && response.status !== 206 && !response.redirected) {
      await cache.put(key, response.clone()).catch(() => {});
    }
    if (response.status < 500) return response;
    return (await cache.match(key)) ?? response;
  } catch {
    return (await cache.match(key)) ?? (fallback && await cache.match(fallback)) ?? Response.error();
  }
}

async function immutableAsset(request) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  return cached ?? networkFirst(request, request);
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || request.headers.has('range')) return;

  const path = pagePath(url.pathname);
  if (pages.has(path) || request.mode === 'navigate') {
    // Astro fetches HTML during client navigation, including archive search URLs.
    event.respondWith(networkFirst(request, pages.has(path) ? path : request, '/offline/'));
  } else if (url.pathname.startsWith('/_astro/')) {
    event.respondWith(immutableAsset(request));
  } else if (assets.has(url.pathname)) {
    event.respondWith(networkFirst(request, url.pathname));
  }
});
