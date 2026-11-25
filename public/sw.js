/**
 * Service Worker — دندانپزشکی دکتر مینا مازندرانی
 * - ثبت اشتراک Push و نمایش اعلان فارسی (RTL)
 * - لمس اعلان → باز کردن لینک ارسالی (مثلاً بنر تخفیف یا صفحه رزرو)
 * - کش آفلاین هوشمند: استاتیک‌ها cache-first، صفحات network-first با fallback
 * - مسیرهای API هرگز کش نمی‌شوند (دادهٔ زندهٔ نوبت و ظرفیت)
 */

const VERSION = "mina-v2";
const SHELL_CACHE = `${VERSION}-shell`;
const ASSET_CACHE = `${VERSION}-assets`;

const SHELL_ASSETS = [
  "/",
  "/manifest.webmanifest",
  "/icon-192.png",
  "/icon-512.png",
  "/icon.svg",
  "/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

/** نمایش اعلان با قالب فارسی */
function showClinicNotification(data) {
  const title = data.title || "دندانپزشکی دکتر مینا مازندرانی";
  const url = data.url || "/";
  const options = {
    body: data.body || "پیام جدید از کلینیک دندانپزشکی",
    icon: "/icon-192.png",
    badge: "/icon-192.png",
    image: data.image || undefined,
    dir: "rtl",
    lang: "fa",
    tag: data.tag || "clinic",
    renotify: true,
    vibrate: [100, 50, 100],
    data: { url },
    actions: [
      { action: "open", title: "مشاهده" },
      { action: "book", title: "رزرو نوبت" },
    ],
  };
  return self.registration.showNotification(title, options);
}

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : "" };
  }
  event.waitUntil(showClinicNotification(data));
});

/** کلیک/لمس اعلان → باز کردن لینک هدف با تمرکز روی پنجرهٔ موجود */
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  let target = event.notification.data && event.notification.data.url;
  if (event.action === "book") target = "/#booking";
  if (!target) target = "/";

  const full = new URL(target, self.location.origin).href;

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (new URL(client.url).origin === self.location.origin) {
          client.navigate(full).catch(() => {});
          return client.focus();
        }
      }
      return self.clients.openWindow(full);
    })
  );
});

/** فقط GET هم‌مبدأ و غیر API کش می‌شود */
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return; // دادهٔ زنده هرگز کش نمی‌شود

  // ناوبری صفحات: network-first، در نبود شبکه صفحهٔ کش‌شدهٔ خانه
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(SHELL_CACHE).then((c) => c.put("/", copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match("/").then((r) => r || Response.error()))
    );
    return;
  }

  // استاتیک‌ها و تصاویر: cache-first با به‌روزرسانی پس‌زمینه‌ای
  const isStatic =
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/images/") ||
    url.pathname.startsWith("/icon") ||
    url.pathname === "/logo.svg" ||
    url.pathname === "/icon.svg";

  if (isStatic) {
    event.respondWith(
      caches.open(ASSET_CACHE).then(async (cache) => {
        const cached = await cache.match(req);
        const network = fetch(req)
          .then((res) => {
            if (res.ok) cache.put(req, res.clone()).catch(() => {});
            return res;
          })
          .catch(() => cached || Response.error());
        return cached || network;
      })
    );
  }
});
