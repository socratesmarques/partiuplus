self.addEventListener('push', (event) => {
  event.waitUntil(
    self.registration.showNotification('Partiu+', {
      body: 'O desafio do dia está disponível. Explore quando quiser.',
      icon: '/icon-192.png',
      tag: 'partiu-missao',
    }),
  )
})
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({
        type: 'window',
        includeUncontrolled: true,
      })
      const target = new URL('/#desafios', self.location.origin).href
      for (const client of windows) {
        if (new URL(client.url).origin === self.location.origin) {
          await client.navigate(target)
          return client.focus()
        }
      }
      return self.clients.openWindow(target)
    })(),
  )
})
