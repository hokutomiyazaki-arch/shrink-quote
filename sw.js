self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const scope = self.registration.scope;
    const escaped = scope.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const KEY_RE = new RegExp('^' + escaped + '[abcdefghjkmnpqrstuvwxyz23456789]{6}/');
    for (const name of await caches.keys()) {
      const cache = await caches.open(name);
      for (const request of await cache.keys()) {
        if (request.url.startsWith(scope) && !KEY_RE.test(request.url)) await cache.delete(request);
      }
      if ((await cache.keys()).length === 0) await caches.delete(name);
    }
    await self.registration.unregister();
    for (const client of await clients.matchAll({type: 'window', includeUncontrolled: true})) {
      // 自分が操っていない画面の navigate は失敗する（その画面は次に開いたとき行き止まりになる）
      if (client.url.startsWith(scope) && !KEY_RE.test(client.url)) {
        try { await client.navigate(client.url); } catch (e) {}
      }
    }
  })());
});
