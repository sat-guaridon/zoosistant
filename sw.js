const VERSION = 'zoosistant-v5';

const SHELL = [
  './', './index.html', './manifest.webmanifest',
  './assets/icon.svg', './assets/apple-touch-icon.png',
  './assets/icon-192.png', './assets/icon-512.png', './assets/icon-maskable-512.png',
  './styles/tokens.css', './styles/base.css', './styles/layout.css',
  './styles/components.css', './styles/screens.css', './styles/motion.css', './styles/pwa.css',
  './js/main.js',
  './js/core/utils.js', './js/core/format.js', './js/core/dom.js', './js/core/icons.js',
  './js/core/store.js', './js/core/seed.js', './js/core/history.js', './js/core/events.js',
  './js/core/audio.js', './js/core/achievements.js', './js/core/sim.js', './js/core/ticker.js',
  './js/core/router.js', './js/core/actions.js', './js/core/share.js', './js/core/qr.js',
  './js/core/viewport.js', './js/core/pwa.js', './js/core/app.js',
  './js/ui/toast.js', './js/ui/sheet.js', './js/ui/dialog.js', './js/ui/controls.js',
  './js/ui/shell.js', './js/ui/charts.js', './js/ui/scene.js', './js/ui/ecg.js', './js/ui/confetti.js',
  './js/data/scenarios.js', './js/data/catalog.js', './js/data/content.js', './js/data/breeds.js',
  './js/screens/index.js', './js/screens/onboarding.js', './js/screens/home.js', './js/screens/live.js',
  './js/screens/reports.js', './js/screens/scenarios.js', './js/screens/profile.js',
  './js/screens/notifications.js', './js/screens/subscription.js', './js/screens/shop.js',
  './js/screens/cart.js', './js/screens/orders.js', './js/screens/device-station.js',
  './js/screens/device-collar.js', './js/screens/device-dispenser.js', './js/screens/voice.js',
  './js/screens/academy.js', './js/screens/article.js', './js/screens/achievements.js',
  './js/screens/consult.js', './js/screens/privacy.js', './js/screens/integrations.js',
  './js/screens/settings.js', './js/screens/support.js', './js/screens/about.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => Promise.allSettled(SHELL.map((url) => cache.add(url))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(req).then((res) => {
      if (res && res.status === 200 && res.type === 'basic') {
        const copy = res.clone();
        caches.open(VERSION).then((cache) => cache.put(req, copy)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match('./index.html')))
  );
});
