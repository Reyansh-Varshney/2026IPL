const CACHE_PREFIX = 'ipl-squad-builder-';
const CACHE_NAME = CACHE_PREFIX + '2027-v4';
const scope = self.registration.scope;
const shell = new Set([
    'index.html',
    'legacy-utilities.css',
    'builder.js',
    'rosters.js',
    'exports.js',
    'pwa.js',
    'cloud-config.js',
    'cloud-ui.js',
    'discover.js',
    'navigation.js',
    'workspace.css',
    'cloud.js',
    'manifest.webmanifest',
    'icons/icon-192.png',
    'icons/icon-512.png',
].map(path => new URL(path, scope).href));
const indexPage = new URL('index.html', scope).href;
const rosters = new URL('data/rosters-2027.json', scope).href;

self.addEventListener('install', event => {
    event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(
        [...shell].map(url => new Request(url, { cache: 'reload' }))
    )));
});

self.addEventListener('activate', event => {
    event.waitUntil((async () => {
        const keys = await caches.keys();
        await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
            .map(key => caches.delete(key)));
        await self.clients.claim();
    })());
});

async function networkFirst(request, cacheKey) {
    const cache = await caches.open(CACHE_NAME);
    try {
        const response = await fetch(request);
        if (response.ok) {
            await cache.put(cacheKey, response.clone()).catch(() => {});
            return response;
        }
        return (await cache.match(cacheKey)) || response;
    } catch (error) {
        const cached = await cache.match(cacheKey);
        if (cached) return cached;
        throw error;
    }
}

self.addEventListener('fetch', event => {
    const request = event.request;
    if (request.method !== 'GET') return;
    const url = new URL(request.url);
    if (request.mode === 'navigate' && (url.origin + url.pathname === scope || url.origin + url.pathname === indexPage)) {
        event.respondWith(networkFirst(request, indexPage));
    } else if (request.url === rosters) {
        event.respondWith(networkFirst(request, rosters));
    } else if (shell.has(request.url)) {
        event.respondWith(networkFirst(request, request.url));
    }
});
