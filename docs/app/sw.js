/* 愚人众执行官 · Fatui Agent — Service Worker（离线缓存） */
var CACHE = 'fatui-agent-v1';
var ASSETS = [
  './',
  './index.html',
  './avatars/pierro.png',
  './avatars/capitano.png',
  './avatars/dottore.png',
  './avatars/columbina.png',
  './avatars/arlecchino.png',
  './avatars/pulcinella.png',
  './avatars/scaramouche.png',
  './avatars/sandrone.png',
  './avatars/signora.png',
  './avatars/pantalone.png',
  './avatars/tartaglia.png'
];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) { if (k !== CACHE) return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
/* 缓存优先，后台更新；HTML/导航请求网络优先（保证更新生效），离线回缓存 */
self.addEventListener('fetch', function (e) {
  var url = e.request.url;
  if (e.request.method !== 'GET') return;
  var isVideo = /\.(mp4|webm|mov)(\?|$)/i.test(url);
  var isDoc = e.request.mode === 'navigate' || /\.html?(\?|$)/i.test(url);
  if (isDoc) {
    /* 网络优先：新版本立即可用；断网回退缓存 */
    e.respondWith(
      fetch(e.request).then(function (r) {
        var cp = r.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, cp); });
        return r;
      }).catch(function () {
        return caches.match(e.request).then(function (hit) { return hit || caches.match('./index.html'); });
      })
    );
    return;
  }
  if (isVideo) {
    e.respondWith(fetch(e.request).catch(function () { return caches.match(e.request); }));
    return;
  }
  e.respondWith(
    caches.match(e.request).then(function (hit) {
      var net = fetch(e.request).then(function (r) {
        var cp = r.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, cp); });
        return r;
      }).catch(function () { return hit; });
      return hit || net;
    })
  );
});
