/* Tribeca Aula · v278 · arranque y respuestas offline coherentes */
const TRIBECA_CACHE = 'tribeca-aula-static-v340-0';
const TRIBECA_STATIC_MATCH = /\.(?:html|css|js|webmanifest|png|webp|svg|ico|mp3|wav|ogg)$/i;
const TRIBECA_INSTALL_ASSETS = [
  './',
  './index.html',
  './pique/menu.js?v=339.0',
  './pique/units.js?v=337.0',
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
  './tribeca-aulas.css?v=340.0',
  './assets/materias.svg?v=324',
  './app.js?v=323',
  './supabase-config.js',
  './seeded-auth-bootstrap.js?v=325.1',
  './captura.js?v=335.0',
  './adaptadores-aula.js?v=336.3',
  './registro-aprendizaje.js?v=336.3',
  './resource-progress.js?v=336.3',
  './tribeca-publisher-v262.js?v=263.2',
  './tribeca-student-payments-v263.js?v=264',
  './tribeca-studio.css?v=326.0',
  './tribeca-studio.js?v=326.0',
  './tribeca-estudio.js?v=336.0',
  './supabase-auth.js?v=339.0',
  './historial-docente.js?v=336.1',
  './actividad-docente-v310.js?v=335.0',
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

// El paquete de inicio se identifica por versión. Materiales, ilustraciones y
// funciones diferidas se precargan aparte y nunca deciden si se puede arrancar.
const APP_ROOT = new URL('./', self.location.href);
const ENTRY = './index.html';
const CORE = TRIBECA_INSTALL_ASSETS.filter(s => /\.(?:css|js)(?:\?|$)/i.test(s) && !s.startsWith('./daily-vocab.js'));
const CORE_URLS = new Set(CORE.map(s => new URL(s, APP_ROOT).href));
const OPTIONAL = TRIBECA_INSTALL_ASSETS.filter(s => s !== './' && s !== ENTRY && !CORE.includes(s));

async function preload(path, wait = 25000) {
  const controller = new AbortController();
  const timer = setTimeout(()=>controller.abort(), wait);
  try {
    const response = await fetch(path, {cache:'reload', credentials:'omit',signal:controller.signal});
    if (response.ok) await response.clone().arrayBuffer();
    return response;
  } finally { clearTimeout(timer); }
}

async function requiredFile(path) {
  const response = await preload(path);
  const mime = (response.headers.get('content-type') || '').split(';')[0].trim();
  const expected = path === ENTRY ? /^text\/html$/i :
    path.includes('.css') ? /^text\/css$/i : /^(?:application|text)\/(?:x-)?(?:java|ecma)script$/i;
  if (response.status !== 200 || response.redirected || !expected.test(mime)) {
    throw Error('Archivo esencial no disponible: ' + path);
  }
  const body = await response.clone().text();
  if (!body.trim() || (path !== ENTRY && /^\s*<(?:!doctype|html)/i.test(body))) {
    throw Error('Contenido inesperado en ' + path);
  }
  if (path === ENTRY) {
    const version = TRIBECA_CACHE.split('-v').pop().replace(/-/g,'.');
    const resources = Array.from(body.matchAll(/<(?:script\b[^>]*?\bsrc|link\b[^>]*?\bhref)=["']([^"']+\.(?:js|css)(?:\?[^"']*)?)["']/gi),
      m => new URL(m[1], APP_ROOT).href);
    if (!body.includes('data-ui-version="' + version + '"') || !/<\/html>\s*$/i.test(body) ||
        resources.some(url => !CORE_URLS.has(url)) || [...CORE_URLS].some(url => !resources.includes(url))) {
      throw Error('Actualización del aula todavía incompleta');
    }
  }
  return response;
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    // Solo se escribe en la nueva versión. El índice es el último archivo
    // esencial que se guarda y la versión anterior se conserva ante fallos.
    const exists = (await caches.keys()).includes(TRIBECA_CACHE);
    const cache = await caches.open(TRIBECA_CACHE);
    if (exists && await cache.match(ENTRY)) {
      // Si una instalación se interrumpió después de guardar el índice, no
      // bloquear sus reintentos ni sobrescribir una versión ya utilizable.
      for (const path of [ENTRY, ...CORE]) {
        const cached = await cache.match(path);
        const remote = await requiredFile(path);
        if (!cached || await cached.text() !== await remote.text()) {
          throw Error('Se necesita una versión de caché distinta');
        }
      }
      await self.skipWaiting();
      return;
    }
    try {
      const entry = await requiredFile(ENTRY);
      const results = await Promise.allSettled(CORE.map(async url => cache.put(url, await requiredFile(url))));
      const failure = results.find(item => item.status === 'rejected');
      if (failure) throw failure.reason;
      await cache.put(ENTRY, entry);
      await Promise.allSettled(OPTIONAL.map(async url => {
        const response = await preload(url, 8000);
        if (response.ok && !response.redirected) await cache.put(url, response);
      }));
      await self.skipWaiting();
    } catch (error) {
      await caches.delete(TRIBECA_CACHE).catch(()=>{});
      throw error;
    }
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(TRIBECA_CACHE);
    const entries = await Promise.all([ENTRY,...CORE].map(url => cache.match(url)));
    if (entries.some(file => !file)) return;
    const keys = await caches.keys();
    await Promise.allSettled(keys.filter(key => key.startsWith('tribeca-aula-static-') && key !== TRIBECA_CACHE).map(key => caches.delete(key)));
    // El trabajo en curso no se recarga ni se descarta al activar el paquete.
    await self.clients.claim();
  })());
});

async function packaged(request, key) {
  // No sustituir el índice comprobado por el de un despliegue a medio publicar.
  // Los parámetros de navegación no se escriben en la caché del dispositivo.
  try {
    const cache = await caches.open(TRIBECA_CACHE);
    const cached = await cache.match(key);
    if (cached) return cached;
  } catch (_) {}
  try { return await fetch(request, {cache:'no-cache'}); }
  catch (_) { return new Response('No se pudo cargar el aula. Comprueba tu conexión.', {
    status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}
  }); }
}

function shouldHandle(request) {
  if (request.method !== 'GET') return false;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(APP_ROOT.pathname)) return false;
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
  const cached = await cache.match(request);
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
  if (CORE_URLS.has(url.href)) {
    event.respondWith(packaged(request, url.href));
    return;
  }
  if (request.mode === 'navigate') {
    // Only the application entry point can fall back to the app shell.
    // Lessons also live in /recursos/ and /assets/, not just /resources/.
    const appRoot = new URL('./', self.location.href);
    const isAppEntry = url.pathname === appRoot.pathname ||
      url.pathname === new URL('index.html', appRoot).pathname;
    event.respondWith(isAppEntry ? packaged(request, ENTRY) : networkFirst(request, null, 8000));
    return;
  }
  if (url.pathname === new URL(ENTRY, APP_ROOT).pathname || url.pathname === APP_ROOT.pathname) {
    event.respondWith(packaged(request, ENTRY));
    return;
  }
  // Solo código y estilos públicos de Pique con versión explícita. Los datos
  // de las salas y las sesiones se consultan siempre en el servidor.
  if (url.pathname.startsWith(new URL('pique/', APP_ROOT).pathname) &&
      /\.(?:js|css)$/.test(url.pathname) && /^\?v=\d{3}\.\d{1,2}$/.test(url.search) &&
      request.cache !== 'reload' && request.cache !== 'no-cache') {
    event.respondWith((async () => {
      const cache = await caches.open(TRIBECA_CACHE).catch(() => null);
      const hit = await cache?.match(request).catch(() => null);
      if (hit) return hit;
      const response = await fetch(request);
      const mime = response.headers.get('content-type') || '';
      if (cache && response.status===200 && !response.redirected &&
          (url.pathname.endsWith('.css') ? /^text\/css\b/i : /^(?:application|text)\/(?:java|ecma)script\b/i).test(mime)) {
        await cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    })());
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
