# Icon, full screen and offline

## What the user does

In Safari: Share, then "Add to Home Screen". From iOS 26 every site opens from there as its own app unless the user switches that off. In older versions it needs the manifest below.

There is no way to offer this with a button. Show a short hint, and hide it when the app already runs from the Home Screen: `matchMedia("(display-mode: standalone)").matches || navigator.standalone`.

The app needs an https address. A file sent by mail or opened in the Files app cannot be added like this. Free hosts for a folder: Cloudflare Pages, Netlify, GitHub Pages. Everybody with the address can open it, so no keys and no private data belong in the files.

## Icon and name

```html
<link rel="apple-touch-icon" href="icon-180.png">
<link rel="manifest" href="app.webmanifest">
<meta name="apple-mobile-web-app-title" content="Habits">
```

`icon-180.png` is 180 x 180 px, a PNG without transparency and without round corners: iOS rounds it. If you cannot make a PNG, say so and name the size.

```json
{
  "name": "Habits",
  "short_name": "Habits",
  "start_url": "./",
  "scope": "./",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#ffffff",
  "icons": [{ "src": "icon-512.png", "sizes": "512x512", "type": "image/png" }]
}
```

In full screen there is no address bar and no back button. The app needs its own way back from every page.

Do not use `apple-mobile-web-app-status-bar-style` with `black-translucent` unless the top safe area is handled: the page then starts behind the clock.

## Offline

A page opens offline only with a service worker. It needs https (or localhost) and a file of its own next to the page. It cannot be inside the HTML file.

In the page:

```js
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
```

`sw.js`, for an app made of files that change together:

```js
const CACHE = "app-v1";                                  // change this when a file is renamed or removed
const FILES = ["./", "app.webmanifest", "icon-180.png"]; // everything the app needs to start

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  const key = request.mode === "navigate" ? "./" : request;
  const fresh = fetch(key, { cache: "no-cache" }).then(async (answer) => {
    if (answer.ok && !answer.redirected) await (await caches.open(CACHE)).put(key, answer.clone());
    return answer;
  });
  event.waitUntil(fresh.catch(() => {}));
  event.respondWith(caches.match(key, { ignoreSearch: true }).then((saved) => saved ?? fresh));
});
```

This shows the saved copy at once and fetches the new one behind it. So the app opens quickly with a weak signal too, and a new version appears the second time it is opened. Tell the user that, or they will think the update failed. One missing file in `FILES` makes the whole installation fail: check every name.

- This is for an app with one page. With several pages, use `request` as the key for all of them and name each page in `FILES`.
- Answers from the app's own server (`/api/…`) must not come from the saved copy. Let them pass: `if (new URL(request.url).pathname.startsWith("/api/")) return;`
- The user has to open the app once with a connection, from the new icon, before it works offline.
- Scripts, fonts and styles from another server are not saved by this. Put them into the project.
- If a build tool is used, take its plugin (for Vite: `vite-plugin-pwa`) instead of a list by hand.
- Do not save answers that hold private data of an account.
- Changes made offline have to be kept and sent later. Background Sync does not exist on the iPhone: send them when the page opens and on the `online` event.
