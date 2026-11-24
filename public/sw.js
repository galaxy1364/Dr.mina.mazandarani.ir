/**
 * Service Worker — دندانپزشکی دکتر مینا مازندرانی
 * - ثبت اشتراک Push و نمایش اعلان فارسی (RTL)
 * - لمس اعلان → باز کردن لینک ارسالی (مثلاً بنر تخفیف یا صفحه رزرو)
 *   و در نبود لینک، باز شدن خودکار سایت (جست‌وجوی برند)
 */

const SITE_NAME = "دندانپزشکی دکتر مینا مازندرانی";

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

/** نمایش اعلان با قالب فارسی */
function showClinicNotification(data) {
  const title = data.title || SITE_NAME;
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
