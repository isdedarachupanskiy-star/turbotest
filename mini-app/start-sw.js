// The packager supplies RELEASE, SHELL_INTEGRITY and HOME_FILES.
// Only public, versioned UI files belong here. Telegram and API traffic stay on the network.
const scope = self.registration.scope;
const prefix = 'turbotest-start:' + scope + ':';
const cacheName = prefix + RELEASE;
const home = new URL('./', scope).href;
const index = new URL('index.html', scope).href;
const media = new Set(HOME_FILES.map(path => new URL(path, scope).href));

async function install() {
  const cache = await caches.open(cacheName);
  const response = await fetch(index + '?build=' + RELEASE, {
    credentials: 'omit',
    redirect: 'error',
    referrerPolicy: 'no-referrer',
    integrity: SHELL_INTEGRITY,
  });
  if (!response.ok || !response.headers.get('Content-Type')?.includes('text/html')) {
    throw new Error('Startup document unavailable');
  }
  await cache.put(home, response);
  await self.skipWaiting();
}

self.addEventListener('install', event => event.waitUntil(install()));
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(n => n.startsWith(prefix) && n !== cacheName).map(n => caches.delete(n)));
    await self.clients.claim();
  })());
});

// Warm just the image format and font subsets already used on this device.
self.addEventListener('message', event => {
  if (event.data?.type !== 'warm-home' || !Array.isArray(event.data.urls)) return;
  const files = [...media].filter(url => event.data.urls.includes(url));
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await Promise.allSettled(files.map(async url => {
      if (await cache.match(url)) return;
      const response = await fetch(url, { cache: 'force-cache', redirect: 'error', referrerPolicy: 'no-referrer' });
      if (response.status === 200 && !response.headers.get('Content-Type')?.includes('text/html')) {
        await cache.put(url, response);
      }
    }));
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('range') || !request.url.startsWith(scope)) return;
  let key = request.url;
  if (request.mode === 'navigate') {
    const url = new URL(request.url);
    if (url.searchParams.has('fresh')) return;
    url.search = url.hash = '';
    if (url.href !== home && url.href !== index) return;
    key = home;
  } else if (!media.has(key)) return;
  event.respondWith(caches.match(key, {cacheName}).catch(() => null).then(hit => hit || fetch(request)));
});
