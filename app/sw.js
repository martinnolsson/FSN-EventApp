var CACHE_NAME = 'fsn-app-v12';
var CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './data.js',
  './event-data.json',
  './manifest.json',
  './icon.svg',
  './assets/fonts/Reyk.woff2',
  './assets/fonts/Reyk-Italic.woff2',
  './assets/logo-white.svg',
  './assets/logo-color.svg',
  './assets/ai-agent.png',
  './assets/battery.png',
  './assets/calendar.png',
  './assets/checkmark.png',
  './assets/event-map.png',
  './assets/lidar-driverless.png',
  './assets/map.png',
  './assets/mechanical.png',
  './assets/pcb.png',
  './assets/pit-layout-icon.png',
  './assets/team-car.png',
  './assets/sponsor-borgwarner.png',
  './assets/sponsor-bosch.png',
  './assets/sponsor-elonroad.png',
  './assets/sponsor-koenigsegg.png',
  './assets/sponsor-ljungbyheds-motorbana.png',
  './assets/sponsor-rs.png',
  './assets/sponsor-volvo.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(CORE_ASSETS);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (key) {
          return key !== CACHE_NAME;
        }).map(function (key) {
          return caches.delete(key);
        })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  var url = new URL(req.url);
  var isLeafletCdn = url.origin === 'https://unpkg.com' && url.pathname.indexOf('/leaflet@1.9.4/') !== -1;

  if (url.origin !== self.location.origin && !isLeafletCdn) {
    return;
  }

  if (isLeafletCdn || url.pathname.indexOf('/assets/') !== -1) {
    event.respondWith(
      caches.match(req).then(function (cached) {
        return cached || fetch(req).then(function (res) {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(req, copy);
          });
          return res;
        });
      })
    );
    return;
  }

  event.respondWith(
    fetch(req).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE_NAME).then(function (cache) {
        cache.put(req, copy);
      });
      return res;
    }).catch(function () {
      return caches.match(req).then(function (cached) {
        return cached || caches.match('./index.html');
      });
    })
  );
});
