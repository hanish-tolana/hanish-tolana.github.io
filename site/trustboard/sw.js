// Trustboard moved to /grc-compliance-tracker/. Visitors who used it offline still have its old worker, which would keep showing
// the old copy. This one takes its place, removes that copy and itself, and lets the page forward them.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil((async () => {
  for (const key of await caches.keys()) if (key.startsWith('trustboard-')) await caches.delete(key);
  await self.registration.unregister();
  for (const page of await self.clients.matchAll({ type: 'window' })) page.navigate(page.url);
})()));
