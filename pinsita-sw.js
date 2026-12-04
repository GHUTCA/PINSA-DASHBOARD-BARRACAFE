// pinsita-sw.js · Service Worker condiviso Pinsita · v3 (04-dic-2026 · #85 · 🛎 SALA V35)
// - Passthrough puro: NON cachea niente, tutto fresco dalla rete (WebAPK
//   standalone che Android non ammazza come le schede).
// - Web Push nativo: handler 'push' → notifica di sistema (campanella a
//   schermo spento, senza Telegram). Payload dal relay Cloudflare pinsita-push:
//   { title, body, tag?, url?, requireInteraction?, mesa? }.
// - [v3 · #85] chi lo registra oggi: SOLO sala_nueva.html, e solo a leva SN_PUSH_ON accesa (la sala vecchia è in _archivo).
//   ① PAGINA VISIBILE ⇒ NIENTE DOPPIO: se una finestra della sala è a vista, il push va a lei come messaggio (il modal della sala
//      basta) e non scende il banner. ⚠️ ECCEZIONE APPLE, apposta: Safari/iOS revoca l'iscrizione a chi riceve un push senza mostrare
//      una notifica, quindi su Apple il banner scende sempre. Il doppio lì è il prezzo di non perdere il telefono.
//   ② IL TOCCO SULLA NOTIFICA non apre una seconda sala: se la pagina è già aperta (stesso percorso, query diversa: `?mesa=`) la porta
//      in primo piano e le passa la mesa con postMessage; se no apre l'url. Default: la sala nuova (era /mesero.html, chiusa).
self.addEventListener('install',  ()  => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',    ()  => { /* passthrough: rete normale, zero cache */ });

const SALA_DEFAULT = '/sala_nueva.html';

function eApple() {
  const ua = String((self.navigator && self.navigator.userAgent) || '');
  return /iPhone|iPad|iPod/.test(ua) || (/Safari/.test(ua) && !/Chrome|Chromium|CriOS|Edg|Android/.test(ua));
}
function percorso(u) { try { return new URL(u, self.location.origin).pathname; } catch (e) { return String(u || ''); } }
function mesaDi(d) {
  if (d && d.mesa != null && String(d.mesa).trim()) return String(d.mesa).trim().slice(0, 12);
  try { const m = new URL((d && d.url) || '', self.location.origin).searchParams.get('mesa'); return m ? String(m).trim().slice(0, 12) : ''; } catch (e) { return ''; }
}

self.addEventListener('push', (event) => {
  let d = { title: 'Pinsita', body: '' };
  try { d = event.data.json(); } catch (e) { if (event.data) { try { d.body = event.data.text(); } catch (_) {} } }
  event.waitUntil((async () => {
    if (!eApple()) {
      const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      const vis = all.filter((c) => c.visibilityState === 'visible' && percorso(c.url) === percorso(d.url || SALA_DEFAULT));
      if (vis.length) { vis.forEach((c) => { try { c.postMessage({ tipo: 'push', mesa: mesaDi(d), title: d.title || '', body: d.body || '' }); } catch (e) {} }); return; }
    }
    await self.registration.showNotification(d.title || 'Pinsita', {
      body: d.body || '',
      tag: d.tag || undefined,
      renotify: !!d.tag,
      icon: d.icon || undefined,
      data: d,
      requireInteraction: d.requireInteraction !== false,   // default: resta finché non la tocchi
      vibrate: [80, 40, 80],
    });
  })());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const d = event.notification.data || {};
  const target = d.url || SALA_DEFAULT, mesa = mesaDi(d), dove = percorso(target);
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) {
      if (percorso(c.url) === dove && 'focus' in c) {
        try { if (mesa) c.postMessage({ tipo: 'push_abre', mesa: mesa }); } catch (e) {}
        return c.focus();
      }
    }
    if (self.clients.openWindow) return self.clients.openWindow(target);
  })());
});
