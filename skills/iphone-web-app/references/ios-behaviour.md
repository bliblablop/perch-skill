# Where Safari on the iPhone behaves differently

Read only the parts the app uses.

## Keyboard and fixed bars

- The keyboard covers the page. It does not make `100dvh` smaller, and `position: fixed; bottom: 0` stays behind it. `interactive-widget` in the viewport tag has no effect in Safari.
- Best answer: do not fix a bar that belongs to a form. Let the button follow the field in the normal flow.
- A chat bar has to follow the keyboard. Use the visual viewport:

```js
const bar = document.querySelector(".bar"), view = window.visualViewport;
const follow = () => { bar.style.transform = `translateY(${Math.min(0, view.height + view.offsetTop - innerHeight)}px)`; };
view?.addEventListener("resize", follow);
view?.addEventListener("scroll", follow);
```

- `inputmode="decimal"` shows numbers with a comma or a point, `inputmode="numeric"` only digits. In many countries people type a comma: accept both, `Number(text.replace(",", "."))`. `type="number"` gives an empty value for some entries, so a text field with `inputmode` is often better.
- `enterkeyhint="done"` names the return key. `autocapitalize="off"` and `autocorrect="off"` for codes and user names. `autocomplete="one-time-code"` offers the code from a message.
- `autofocus` does not open the keyboard. `focus()` opens it only inside a tap.

## Stored data

- `localStorage` and IndexedDB work. iOS can end a page at any moment: save on every change. `beforeunload` is not reliable. `visibilitychange` with `document.hidden` is the last safe moment.
- In Safari, script storage of a site is deleted after 7 days of using Safari without visiting that site. A web app on the Home Screen counts its own days. Source: https://webkit.org/tracking-prevention/
- The app on the Home Screen has its own storage. What was typed in Safari is not there. Say this before the user fills in data.
- `localStorage` can throw when it is full. Catch it and tell the user.
- Export and import:

```js
function save(name, data) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: "application/json" }));
  const link = Object.assign(document.createElement("a"), { href: url, download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
```

Import with `<input type="file" accept="application/json,.json">` and `await file.text()`.

## Dates

- Older versions of Safari refuse `new Date("2026-03-02 17:00")`. Use the ISO form with a T.
- `new Date("2026-03-02")` is midnight in UTC, so in America it shows the day before. Use `new Date(2026, 2, 2)` for a local day.
- For "today" as text do not use `toISOString()`, it changes the day around midnight. Use `new Date().toLocaleDateString("sv-SE")`, which gives `2026-03-02` in local time.

## Sound and video

- Sound starts only after a tap. Create or resume the `AudioContext` inside the tap.
- The silent switch mutes Web Audio. `if (navigator.audioSession) navigator.audioSession.type = "playback"` plays anyway, but can stop the user's music: make it a choice. Show a phase change on the screen as well.
- `<video playsinline>` stays in the page. Autoplay needs `muted playsinline`.
- Timers slow down or stop when the screen locks or the user leaves the app. Calculate the time left from a stored end time, never by counting ticks. `navigator.wakeLock.request("screen")` keeps the screen on. Ask again on `visibilitychange`, and catch the error. In an app on the Home Screen it works from iOS 18.4.

## Camera, location, files, clipboard

- Camera, microphone and location need https. A server on the computer, opened as http://192.168…, does not get them.
- `<input type="file" accept="image/*">` offers the camera and the photo library. Add `capture="environment"` only if the library should not be offered.
- `navigator.clipboard.writeText` works only straight from a tap. Do not wait for a request first.
- `navigator.share({ title, url })` opens the share sheet, also only from a tap.

## Not there

- `navigator.vibrate`, `navigator.bluetooth`, `NDEFReader`, `beforeinstallprompt` (so an "Install" button cannot work: show the steps in `offline-and-icon.md`), Background Sync.
- Push notifications only for a web app on the Home Screen, with a server and a permission asked from a tap.
- Always check that a function exists before you show its button.

## Touch

- Do not build your own pull to refresh, or swipes from the left edge: Safari uses them.
- For a drawing or dragging area set `touch-action: none` on that element only, and use pointer events.
- `overscroll-behavior: contain` on a scrolling panel stops the page behind it from moving.
- Use `<dialog>` with `showModal()` for windows. Limit it with `max-height: 85dvh; overflow: auto`.

## The phone opens the page at all

- `localhost` on the phone is the phone. Start the server with `--host` and open the computer's address, for example `http://192.168.1.20:5173`, in the same Wi-Fi.
- To see errors without a Mac: https://perchpreview.com/iphone-console-without-mac lists free and paid ways.
