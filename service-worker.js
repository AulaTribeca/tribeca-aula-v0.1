/* Tribeca Aula · v278 · arranque y respuestas offline coherentes */
const TRIBECA_CACHE = 'tribeca-aula-static-v330-0';
const TRIBECA_STATIC_MATCH = /\.(?:html|css|js|webmanifest|png|webp|svg|ico|mp3|wav|ogg)$/i;
const TRIBECA_INSTALL_ASSETS = [
  './',
  './index.html',
  './styles.css?v=234',
  './profile-ui.css?v=229',
  './tribeca-ui-preserve-v253.css?v=263.2',
  './tribeca-ui-modern-v254.css?v=254.1',
  './tribeca-student-payments-v263.css?v=264',
  './tribeca-teacher-refinement-v255.css?v=263.2',
  './tribeca-auth-refinement-v256.css?v=263.2',
  './tribeca-responsive-learning-v266.css?v=266',
  './tribeca-academic-workspace-v267.css?v=270',
  './tribeca-subject-studio-v268.css?v=268',
  './tribeca-management-v269.css?v=269',
  './tribeca-compact-teacher-v270.css?v=271',
  './tribeca-design-system-v272.css?v=273',
  './tribeca-varsity-minimal-v274.css?v=303.1',
  './daily-vocab.css?v=318',
  './tribeca-learning-evidence-v320.css?v=321',
  './tribeca-publisher-v262.css?v=262',
  './tribeca-aulas.css?v=330.0',
  './assets/materias.svg?v=324',
  './app.js?v=323',
  './supabase-config.js',
  './seeded-auth-bootstrap.js?v=325.1',
  './resource-progress.js?v=329.1',
  './tribeca-publisher-v262.js?v=263.2',
  './tribeca-student-payments-v263.js?v=264',
  './tribeca-studio.css?v=326.0',
  './tribeca-studio.js?v=326.0',
  './tribeca-estudio.js?v=330.0',
  './supabase-auth.js?v=330.0',
  './actividad-docente-v310.js?v=330.0',
  './daily-vocab.js?v=318',
  './profile-ui.js?v=229',
  './tribeca-ui-accessibility-v253.js?v=263.2',
  './tribeca-material-toggle-v254.js?v=254.1',
  './manifest.webmanifest',
  './assets/tribeca-pwa-icon-192.png',
  './assets/tribeca-pwa-icon-512.png',
  './assets/favicon.png',
  './assets/favicon.ico',
  './assets/logo-tribeca.png',
  './assets/tribeca-academia-logo.png',
  './assets/watermark-tribeca.png',
  './assets/ius/presentations/ius-01-bienvenida.html',
  './assets/ius/presentations/ius-02-de-facto-de-iure.html',
  './assets/ius/presentations/ius-03-fuentes-derecho.html',
  './tribeca-package-viewer.html',
  './recursos/lingua-galega-2eso-fernando-blanco-unidade-1-repaso-exame.html',
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(TRIBECA_CACHE);
    await Promise.allSettled(TRIBECA_INSTALL_ASSETS.map(async url => {
      try {
        const response = await fetch(url, { cache: 'reload' });
        if (response && response.ok) await cache.put(url, response.clone());
      } catch (_error) {}
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('tribeca-aula-static-') && key !== TRIBECA_CACHE).map(key => caches.delete(key)));
    // A pending exercise or unsaved teacher form must not be interrupted by an update.
    // New assets load on the next ordinary navigation or reload.
    await self.clients.claim();
  })());
});

function shouldHandle(request) {
  if (request.method !== 'GET') return false;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return false;
  return true;
}

function timeout(ms) {
  return new Promise((_, reject) => setTimeout(() => reject(new Error('network-timeout')), ms));
}

async function networkFirst(request, fallbackUrl, maxWait = 3500) {
  const cache = await caches.open(TRIBECA_CACHE);
  try {
    const fresh = await Promise.race([fetch(request, { cache: 'no-cache' }), timeout(maxWait)]);
    if (fresh && fresh.ok) await cache.put(request, fresh.clone()).catch(() => {});
    return fresh;
  } catch (_error) {
    const cached = await cache.match(request);
    if (cached) return cached;
    if (fallbackUrl) {
      const fallback = await cache.match(fallbackUrl);
      if (fallback) return fallback;
    }
    try {
      const fresh = await fetch(request);
      if (fresh && fresh.ok) await cache.put(request, fresh.clone()).catch(() => {});
      return fresh;
    } catch (_finalError) {
      return new Response('Tribeca Aula no está disponible sin conexión en este momento.', {
        status: 503,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }
  }
}

async function staleWhileRevalidate(request, event) {
  const cache = await caches.open(TRIBECA_CACHE);
  const cached = await caches.match(request);
  const freshPromise = fetch(request).then(async response => {
    if (response && response.ok) await cache.put(request, response.clone()).catch(() => {});
    return response;
  }).catch(() => null);
  // Keep the refresh alive even when returning a cached asset immediately.
  event.waitUntil(freshPromise.then(() => {}));
  return cached || await freshPromise || new Response('Recurso no disponible sin conexión.', {
    status: 503,
    headers: { 'Content-Type': 'text/plain; charset=utf-8' }
  });
}

async function setTribecaBadge(count = 0) {
  const safeCount = Math.max(0, Math.min(Number(count || 0), 99));
  try {
    if (self.navigator?.setAppBadge && self.navigator?.clearAppBadge) {
      if (safeCount > 0) await self.navigator.setAppBadge(safeCount);
      else await self.navigator.clearAppBadge();
    }
  } catch (_error) {}
}

self.addEventListener('fetch', event => {
  if (!shouldHandle(event.request)) return;
  const request = event.request;
  const url = new URL(request.url);
  if (request.mode === 'navigate') {
    // Only the application entry point can fall back to the app shell.
    // Lessons also live in /recursos/ and /assets/, not just /resources/.
    const appRoot = new URL('./', self.location.href);
    const isAppEntry = url.pathname === appRoot.pathname ||
      url.pathname === new URL('index.html', appRoot).pathname;
    event.respondWith(networkFirst(request, isAppEntry ? './index.html' : null,
      isAppEntry ? 3000 : 8000));
    return;
  }
  if (/\.(?:js|css)$/i.test(url.pathname)) {
    event.respondWith(networkFirst(request, null, 4500));
    return;
  }
  if (TRIBECA_STATIC_MATCH.test(url.pathname)) {
    event.respondWith(staleWhileRevalidate(request, event));
  }
});

self.addEventListener('message', event => {
  if (event.data?.type === 'TRIBECA_BADGE_COUNT') {
    event.waitUntil?.(setTribecaBadge(event.data.count || 0));
  }
});

self.addEventListener('push', event => {
  const fallback = {
    title: 'Tribeca Aula',
    body: 'Tienes una novedad en Tribeca Aula. Abre la app para verla.',
    url: './',
    icon: './assets/tribeca-pwa-icon-192.png',
    badge: './assets/tribeca-pwa-icon-192.png',
    badgeCount: 1
  };
  let data = fallback;
  try {
    data = { ...fallback, ...(event.data ? event.data.json() : {}) };
  } catch (_error) {
    data = fallback;
  }
  const options = {
    body: data.body || fallback.body,
    icon: data.icon || fallback.icon,
    badge: data.badge || fallback.badge,
    tag: data.tag || `tribeca-${data.type || 'notice'}-${Date.now()}`,
    renotify: true,
    vibrate: [80, 40, 80],
    data: {
      url: data.url || './',
      type: data.type || 'notice'
    }
  };
  event.waitUntil(Promise.all([
    self.registration.showNotification(data.title || fallback.title, options),
    setTribecaBadge(data.badgeCount || 1),
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clients => {
      clients.forEach(client => client.postMessage({ type: 'TRIBECA_PUSH_RECEIVED', notification: data }));
    })
  ]));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = event.notification?.data?.url || './';
  event.waitUntil((async () => {
    const absolute = new URL(target, self.location.origin + self.location.pathname).href;
    const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of clients) {
      if ('focus' in client && new URL(client.url).origin === self.location.origin) {
        await client.focus();
        client.postMessage({ type: 'TRIBECA_NOTIFICATION_OPEN', url: absolute });
        return;
      }
    }
    if (self.clients.openWindow) await self.clients.openWindow(absolute);
  })());
});
