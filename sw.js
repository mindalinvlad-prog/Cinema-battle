const CACHE_NAME = 'cinema-battle-v31';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './styles.css',
  './src/app.js',
  './src/localization-engine/i18n.js',
  './src/localization-engine/resolver.js',
  './src/game-engine/poolBuilder.js',
  './src/game-engine/ratingSystem.js',
  './src/game-engine/matchController.js',
  './src/game-engine/campaignData.js',
  './src/game-engine/store.js',
  './src/blocks/home/home.css',
  './src/blocks/home/homeBlock.js',
  './src/blocks/emojiLobby/emojiLobby.css',
  './src/blocks/emojiLobby/emojiLobbyBlock.js',
  './src/blocks/onlineModes/onlineModes.css',
  './src/blocks/onlineModes/onlineModesBlock.js',
  './src/blocks/onlineModes/onlineDuelBlock.js',
  './src/blocks/onlineModes/onlineTournamentBlock.js',
  './src/blocks/settings/settingsBlock.js',
  './src/ui-engine/components/ticketIcon.js',
  './src/ui-engine/offline/campaignScreen.js',
  './src/ui-engine/offline/matchScreen.js',
  './src/ui-engine/offline/offlineTournamentScreen.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});