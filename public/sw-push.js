// Push notification handler for the service worker
// This file is loaded by next-pwa alongside the generated service worker

self.addEventListener('push', (event) => {
  if (!event.data) return;

  let payload;
  try {
    payload = event.data.json();
  } catch {
    payload = { title: '🐦 Birb', body: event.data.text(), url: '/' };
  }

  const options = {
    body: payload.body ?? 'Your daily knowledge bite is ready!',
    icon: payload.icon ?? '/icons/icon.svg',
    badge: '/icons/icon.svg',
    data: { url: payload.url ?? '/' },
    vibrate: [100, 50, 100],
    actions: [
      { action: 'open', title: 'Open Birb' },
      { action: 'dismiss', title: 'Dismiss' },
    ],
  };

  event.waitUntil(
    self.registration.showNotification(payload.title ?? '🐦 Birb', options)
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'dismiss') return;

  const url = event.notification.data?.url ?? '/';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          client.navigate(url);
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(url);
      }
    })
  );
});
