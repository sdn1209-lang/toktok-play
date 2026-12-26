const CACHE = 'toktok-playground-v4';
const ASSETS = [
 "./",
 "./index.html",
 "./playground.js?v=9",
 "./voice-map.js",
 "./voice-sprites.js",
 "./voice-ko.mp3",
 "./voice-both.mp3",
 "./songs.mp3",
 "./jua.woff",
 "./gaegu.woff",
 "./garden192.png",
 "./garden512.png",
 "./manifest.json",
 "./tiles/airplane.webp",
 "./tiles/album.webp",
 "./tiles/apple.webp",
 "./tiles/banana.webp",
 "./tiles/bear.webp",
 "./tiles/bed.webp",
 "./tiles/boat.webp",
 "./tiles/bread.webp",
 "./tiles/bubbles.webp",
 "./tiles/bus.webp",
 "./tiles/car.webp",
 "./tiles/clock.webp",
 "./tiles/cloud.webp",
 "./tiles/cow.webp",
 "./tiles/duck.webp",
 "./tiles/ears.webp",
 "./tiles/elephant.webp",
 "./tiles/eyes.webp",
 "./tiles/fire-truck.webp",
 "./tiles/flower.webp",
 "./tiles/foot.webp",
 "./tiles/frog.webp",
 "./tiles/grape.webp",
 "./tiles/hand.webp",
 "./tiles/heart.webp",
 "./tiles/ice-cream.webp",
 "./tiles/kitty.webp",
 "./tiles/lion.webp",
 "./tiles/milk.webp",
 "./tiles/moon.webp",
 "./tiles/mouth.webp",
 "./tiles/msg.webp",
 "./tiles/music.webp",
 "./tiles/n1.webp",
 "./tiles/n10.webp",
 "./tiles/n2.webp",
 "./tiles/n3.webp",
 "./tiles/n4.webp",
 "./tiles/n5.webp",
 "./tiles/n6.webp",
 "./tiles/n7.webp",
 "./tiles/n8.webp",
 "./tiles/n9.webp",
 "./tiles/nose.webp",
 "./tiles/orange.webp",
 "./tiles/paint.webp",
 "./tiles/phone.webp",
 "./tiles/pig.webp",
 "./tiles/police-car.webp",
 "./tiles/puppy.webp",
 "./tiles/rabbit.webp",
 "./tiles/rain.webp",
 "./tiles/rainbow.webp",
 "./tiles/rice.webp",
 "./tiles/safety-hot.webp",
 "./tiles/safety-outlet.webp",
 "./tiles/safety-safe.webp",
 "./tiles/safety-seatbelt.webp",
 "./tiles/safety-traffic.webp",
 "./tiles/shoes.webp",
 "./tiles/snow.webp",
 "./tiles/soap.webp",
 "./tiles/spoon.webp",
 "./tiles/strawberry.webp",
 "./tiles/sun.webp",
 "./tiles/toothbrush.webp",
 "./tiles/train.webp",
 "./tiles/watermelon.webp",
 "./tiles/xylo.webp"
];
self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(ASSETS);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('toktok-playground-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (url.origin !== location.origin || req.method !== 'GET' || req.headers.has('range')) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    const res = await fetch(req);
    if (res.ok && !res.redirected) cache.put(req, res.clone());
    return res;
  })());
});
