/* The Aspirant's Desk service worker — resilient offline shell and Web Push. */
var VERSION = 'desk-v107-reference-glass-dashboard';
var CORE_ASSETS = [
  './', 'index.html', 'offline.html', 'manifest.webmanifest', 'config.js',
  'icon-192.png', 'icon-512.png', 'icon-512-maskable.png',
  'assets/css/next-level-polish.css', 'assets/css/next-level-shell.css', 'assets/css/reference-glass-dashboard.css', 'assets/css/ai-desk.css', 'assets/css/next-level-design.css', 'assets/css/interface-elevation.css', 'assets/css/courses.css',
  'assets/css/course-studio.css', 'assets/css/design-system.css', 'assets/css/dashboard-editorial.css', 'assets/css/concept-map.css', 'assets/css/press-intelligence.css',
  'assets/css/pyq-inventory.css', 'assets/css/mains-evaluation.css',
  'assets/js/pyq-inventory.js', 'assets/js/concept-map.js', 'assets/js/press-intelligence.js', 'assets/js/dashboard.js',
  'assets/js/learning-hub.js', 'assets/js/courses.js', 'assets/js/other-exam-content.js', 'assets/js/exam-curricula/registry.js?v=desk-v90-curricula', 'assets/js/exam-curricula/gate-civil.js?v=desk-v90-curricula', 'assets/js/exam-curricula/ese-civil.js?v=desk-v90-curricula', 'assets/js/exam-curricula/ssc-je-civil.js?v=desk-v90-curricula', 'assets/js/exam-curricula/rrb-ntpc.js?v=desk-v90-curricula', 'assets/js/exam-curricula/rrb-je-civil.js?v=desk-v90-curricula', 'assets/js/exam-curricula/ugc-net-paper1.js?v=desk-v90-curricula',
  'assets/js/course-studio.js', 'assets/js/optional-prep.js', 'assets/js/optional-guided-content.js', 'assets/js/owner-learner-workspaces.js', 'assets/js/ai-desk.js', 'assets/js/mock-exams.js', 'assets/js/question-review-dashboard.js', 'assets/js/notes-studio.js', 'assets/js/daily-learning.js', 'assets/css/optional-prep.css', 'assets/js/mains-bank.js', 'assets/js/mains-evaluation.js', 'data/upsc/optional-syllabus.json', 'data/upsc/syllabus-tracker.json', 'data/questions/csat.json',  'data/questions/polity.json', 'data/questions/history.json', 'data/questions/ancient-history.json', 'data/questions/medieval-history.json', 'data/questions/modern-history.json', 'data/questions/world-history.json', 'data/questions/geography.json', 'data/questions/economy.json', 'data/questions/environment.json', 'data/questions/ethics.json', 'data/questions/indian-society.json', 'data/questions/internal-security.json', 'data/questions/international-relations.json', 'data/questions/art-and-culture.json', 'data/questions/science.json', 'data/questions/ssc.json', 'data/questions/tnpsc.json', 'data/questions/banking-awareness.json', 'data/questions/defence.json', 'data/upsc/anthropology-mains-bank.json', 'data/notes/gs-foundations.json', 'assets/css/mock-exams.css', 'assets/css/notes-studio.css', 'assets/css/learning-snapshot.css', 'assets/js/learning-snapshot.js', 'assets/js/syllabus-tracker.js', 'assets/css/weekly-planner.css', 'assets/js/weekly-planner.js', 'assets/css/exam-experience.css', 'assets/css/reader-first-theme.css', 'assets/js/exam-experience.js', 'assets/images/study-desk.svg', 'assets/images/learning-path.svg'
];

/* Network-first files: scripts/styles, config (public keys), service worker and data feeds. */
function isFresh(url) {
  var p = new URL(url).pathname;
  return /\/config\.js$/.test(p) || /\/data\/.*\.json$/.test(p) ||
    /\/sw\.js$/.test(p) || /\.(?:js|css)$/.test(p);
}

self.addEventListener('install', function (event) {
  event.waitUntil(caches.open(VERSION).then(function (cache) {
    return Promise.all(CORE_ASSETS.map(function (url) {
      return cache.add(new Request(url, { cache: 'reload' })).catch(function (error) {
        /* Optional icons may be absent in a development preview; keep install resilient. */
        return Promise.resolve(null);
      });
    }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (key) { return key !== VERSION; }).map(function (key) { return caches.delete(key); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(function (response) {
      if (response && response.ok) {
        var copy = response.clone();
        caches.open(VERSION).then(function (cache) { cache.put('index.html', copy); });
      }
      return response;
    }).catch(function () {
      return caches.match('index.html').then(function (cached) {
        return cached || caches.match('offline.html');
      });
    }));
    return;
  }

  /* Network-first for scripts, styles, config and data: latest online, cached copy offline. */
  if (isFresh(request.url)) {
    event.respondWith(fetch(request, { cache: 'no-store' }).then(function (response) {
      if (response && response.ok) {
        var copy = response.clone();
        caches.open(VERSION).then(function (cache) { cache.put(request, copy); });
      }
      return response;
    }).catch(function () { return caches.match(request); }));
    return;
  }

  event.respondWith(caches.match(request).then(function (cached) {
    if (cached) return cached;
    return fetch(request).then(function (response) {
      if (response && response.ok) {
        var copy = response.clone();
        caches.open(VERSION).then(function (cache) { cache.put(request, copy); });
      }
      return response;
    }).catch(function () { return caches.match('offline.html'); });
  }));
});

self.addEventListener('push', function (event) {
  var data = {};
  try { data = event.data ? event.data.json() : {}; }
  catch (e) { data = { body: event.data ? event.data.text() : '' }; }
  var title = data.title || "The Aspirant's Desk";
  var options = {
    body: data.body || 'Your daily study reminder is ready.',
    icon: './icon-192.png',
    badge: './icon-192.png',
    tag: data.tag || 'desk-daily-reminder',
    renotify: false,
    data: { url: data.url || './#mistakes' }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  var target;
  try { target = new URL((event.notification.data && event.notification.data.url) || './#mistakes', self.location.href); }
  catch (e) { target = new URL('./#mistakes', self.location.href); }
  if (target.origin !== self.location.origin) target = new URL('./#mistakes', self.location.href);
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (clients) {
    for (var i = 0; i < clients.length; i++) {
      if (new URL(clients[i].url).origin === self.location.origin) {
        if (clients[i].navigate) clients[i].navigate(target.href);
        return clients[i].focus();
      }
    }
    return self.clients.openWindow(target.href);
  }));
});
