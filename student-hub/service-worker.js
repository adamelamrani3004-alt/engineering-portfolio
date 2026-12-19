/* =========================
   Student Hub Service Worker
========================= */

const CACHE_NAME = "student-hub-v1";

/* Install */
self.addEventListener("install", (event) => {
    self.skipWaiting();
});

/* Activate */
self.addEventListener("activate", (event) => {
    event.waitUntil(self.clients.claim());
});

/* Receive push notifications */
self.addEventListener("push", (event) => {
    let notificationData = {
        title: "Student Hub",
        body: "You have an upcoming academic deadline.",
        url: "./"
    };

    if (event.data) {
        try {
            notificationData = {
                ...notificationData,
                ...event.data.json()
            };
        } catch (error) {
            notificationData.body = event.data.text();
        }
    }

    const options = {
        body: notificationData.body,
        icon: "./assets/icon-192.png",
        badge: "./assets/icon-192.png",
        data: {
            url: notificationData.url || "./"
        },
        tag: notificationData.tag || "student-hub-reminder",
        renotify: true
    };

    event.waitUntil(
        self.registration.showNotification(
            notificationData.title,
            options
        )
    );
});

/* Handle notification clicks */
self.addEventListener("notificationclick", (event) => {
    event.notification.close();

    const targetUrl = new URL(
        event.notification.data?.url || "./",
        self.location.origin
    ).href;

    event.waitUntil(
        clients.matchAll({
            type: "window",
            includeUncontrolled: true
        }).then((clientList) => {
            for (const client of clientList) {
                if (client.url === targetUrl && "focus" in client) {
                    return client.focus();
                }
            }

            return clients.openWindow(targetUrl);
        })
    );
});
