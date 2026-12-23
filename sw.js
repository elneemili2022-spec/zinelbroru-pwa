'use strict';

// Update this version whenever a bundled asset changes.
const SCOPE = self.registration.scope;
const PREFIX = 'zinelbrouru:' + SCOPE + ':';
const CACHE = PREFIX + 'v1';
const GAME = new URL('disc-football.html', SCOPE).href;
const INDEX = new URL('index.html', SCOPE).href;
const ASSETS = [
  'index.html', 'disc-football.html', 'manifest.json', 'logo.svg',
  'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'
].map(file => new URL(file, SCOPE).href);
const KNOWN = new Set(ASSETS);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(ASSETS.map(url => new Request(url, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function cacheFirst(url) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(url);
  if (cached) return cached;
  const response = await fetch(url);
  if (response.ok) await cache.put(url, response.clone());
  return response;
}

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (!url.href.startsWith(SCOPE)) return;
  url.search = '';
  url.hash = '';
  if (event.request.mode === 'navigate' &&
      (url.href === SCOPE || url.href === INDEX || url.href === GAME)) {
    event.respondWith(cacheFirst(GAME));
  } else if (KNOWN.has(url.href)) {
    event.respondWith(cacheFirst(url.href));
  }
});
