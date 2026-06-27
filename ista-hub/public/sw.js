const CACHE_VERSION = "v6";
const STATIC_CACHE = `ista-hub-static-${CACHE_VERSION}`;
const DYNAMIC_CACHE = `ista-hub-dynamic-${CACHE_VERSION}`;
const API_CACHE = `ista-hub-api-${CACHE_VERSION}`;
const FALLBACK_URL = "/offline";

const PRECACHE_URLS = [
  "/",
  "/offline",
  "/login",
  "/manifest.json",
];

self.addEventListener("install", (event) => {
  self.skipWaiting(); // FORCE update to get rid of old buggy SW immediately
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => {
      return cache.addAll(PRECACHE_URLS);
    })
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name.startsWith("ista-hub-") && name !== STATIC_CACHE && name !== DYNAMIC_CACHE && name !== API_CACHE)
          .map((name) => caches.delete(name))
      );
    })
  );
  self.clients.claim(); // Take over all pages immediately
});

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  try {
    const response = await fetch(request);
    if (response.ok) {
      try {
        const cache = await caches.open(DYNAMIC_CACHE);
        await cache.put(request, response.clone());
      } catch (cacheError) {
        console.warn("[SW] Cache put failed in cacheFirst:", cacheError);
      }
    }
    return response;
  } catch {
    return new Response("Asset offline", {
      status: 503,
      statusText: "Service Unavailable",
      headers: { "Content-Type": "text/plain" }
    });
  }
}

async function staleWhileRevalidate(request) {
  try {
    const cache = await caches.open(DYNAMIC_CACHE);
    const cached = await cache.match(request);
    const fetchPromise = fetch(request).then(async (response) => {
      if (response.ok) {
        try {
          await cache.put(request, response.clone());
        } catch (cacheError) {
          console.warn("[SW] Cache put failed in staleWhileRevalidate:", cacheError);
        }
      }
      return response;
    }).catch(() => {
      return new Response("Asset offline", { status: 503, headers: { "Content-Type": "text/plain" } });
    });
    return cached || await fetchPromise;
  } catch {
    return new Response("Offline", { status: 503, headers: { "Content-Type": "text/plain" } });
  }
}

async function networkFirst(request) {
  try {
    return await fetch(request);
  } catch {
    if (request.mode === "navigate") {
      const fallback = await caches.match(FALLBACK_URL);
      if (fallback) return fallback;
    }
    return new Response("Offline", { status: 503, headers: { "Content-Type": "text/plain" } });
  }
}


self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (url.origin !== self.location.origin) {
    return;
  }

  // Bypass ALL Next.js internal requests, webpack HMR, RSC, and API
  const isRsc = request.headers.get("RSC") === "1" || 
                 url.searchParams.has("_rsc") || 
                 request.headers.get("Next-Router-Prefetch") === "1" ||
                 request.headers.get("Purpose") === "prefetch";

  if (
    isRsc ||
    url.pathname.startsWith("/_next/") || // DO NOT intercept Next.js JS chunks! The browser handles immutable cache.
    url.pathname.startsWith("/api/") ||
    url.pathname.match(/\.(js|css|json|map|png|jpg|jpeg|svg|gif|webp|woff|woff2)$/i) ||
    url.pathname.includes("webpack-hmr") ||
    url.pathname.includes("hot-update") ||
    url.pathname.startsWith("/__next") ||
    url.pathname.includes("?_rsc")
  ) {
    // Return early to let the browser handle it naturally without the SW intercepting
    return;
  }

  if (request.method !== "GET") return;

  // Static images can be cached safely
  if (url.pathname.startsWith("/images/")) {
    event.respondWith(cacheFirst(request));
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(networkFirst(request));
    return;
  }

  event.respondWith(staleWhileRevalidate(request));
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("push", (event) => {
  if (!event.data) return;

  try {
    const data = event.data.json();
    const options = {
      body: data.body || "Nouvelle notification",
      icon: "/images/pwa-icon.svg",
      badge: "/images/pwa-icon.svg",
      vibrate: [200, 100, 200],
      data: {
        url: data.url || "/",
      },
      actions: [
        { action: "open", title: "Ouvrir" },
        { action: "close", title: "Fermer" },
      ],
    };

    event.waitUntil(
      self.registration.showNotification(data.title || "ISTA Hub", options)
    );
  } catch {
    const options = {
      body: event.data.text(),
      icon: "/images/pwa-icon.svg",
      badge: "/images/pwa-icon.svg",
    };
    event.waitUntil(
      self.registration.showNotification("ISTA Hub", options)
    );
  }
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  if (event.action === "close") return;

  const url = event.notification.data?.url || "/";

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url === url && "focus" in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(url);
      }
    })
  );
});
