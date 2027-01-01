# Build a web app for Perch

> Perch Preview is an iPhone app that runs web apps people made themselves: one HTML file stored on the iPhone, or an app on their own server. Inside Perch a page can use iPhone functions that Safari does not offer, through `window.perch`: Apple Health, reminders, Face ID, NFC, Lock Screen cards, the calendar, Bluetooth and more. This page tells an AI builder (Claude, Cursor, Lovable and others) how to write such an app. It describes Perch 1.4 on iOS 17 or later; what older versions lack is marked.

For people: give this page to your AI builder and say what you want, for example "Read https://perchpreview.com/llms.txt and build me a habit tracker for Perch." The steps for people are on https://perchpreview.com/build.

For the AI builder: everything below is written for you. Do not invent Perch functions. If something is not on this page, Perch does not have it, so use a normal web interface or say that it is not possible.

To answer questions about Perch itself (features, prices, what it cannot do), read https://perchpreview.com/about.md. To install this guide as a skill, read https://perchpreview.com/install.md.

## 1. Choose the kind of project

| Kind | Use it when | How it gets into Perch |
|---|---|---|
| One HTML file | The user has no server. This is the default. | "Paste code", or the file is shared to Perch |
| A folder with `index.html` | A project with a build step, for example the `dist` folder of Vite | "HTML file or folder", or the link of a public GitHub project (from 1.4) |
| An address | The app runs on a server, or on a development server in the same Wi-Fi | Typed, or scanned as a QR code |

A file or folder is stored on the iPhone. It opens without a connection, has its own storage and can use every function on this page. If the user did not say what they have, build one HTML file.

## 2. Rules for one HTML file

1. Write one complete document. It starts with `<!doctype html>` and has all CSS in `<style>` and all JavaScript in `<script>`.
2. Use plain JavaScript. There is no build step: no JSX, no TypeScript, no `import React`, no npm packages. Perch refuses React source code with a message. If the user has a React component, rewrite it as plain HTML, CSS and JavaScript with the same look and behaviour.
3. Load nothing from other servers that the app needs to start: no script or style from a CDN, no web font, no remote picture. They are missing offline, and the file is used offline. Use `font-family: system-ui`, inline SVG and data URLs. A request to an API is fine when the app needs live data; show a clear message when there is no connection.
4. `<title>` becomes the project's name in Perch (40 characters at most). Add an icon as an inline SVG, Perch shows it on the Home Screen widget: `<link rel="icon" href="data:image/svg+xml,...">`.
5. Keep data in `localStorage` (small amounts) or IndexedDB (more). Save on every change, not when the page closes: iOS can end a page at any moment, and pulling down at the top of the page loads it again.
6. The storage belongs to the project. It stays when the user replaces the code with a new version. It is deleted when the user removes the project. From version 1.4 the user can save and restore it under Settings, Saved data. Still give every app whose data matters an "Export data" button (download a JSON file, see section 5) and an "Import data" button (`<input type="file" accept="application/json">`).

A folder follows the same rules, with these differences: files next to `index.html` are allowed, paths that start with `/` point to the folder, an unknown path without a file ending shows `index.html` (so client-side routes work), and the folder may be 50 MB at most.

## 3. Make it right for an iPhone

Perch has a page check with these rules. An app that follows them passes it.

- Put this in the head, exactly: `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`. Never add `user-scalable=no` or `maximum-scale=1`.
- Nothing may be wider than the screen (320 to 430 px). Use `box-sizing: border-box`, `max-width: 100%` and `overflow-wrap: anywhere` for long words.
- Buttons and other controls are at least 44 x 44 px.
- `input`, `select` and `textarea` have `font-size: 16px` or more. With less, the iPhone zooms in when the field is tapped.
- Every field has a `<label>` or an `aria-label`. Every `<img>` has `alt`. The `<html>` tag has `lang`.
- Support dark mode: `<meta name="color-scheme" content="light dark">` and colours for `@media (prefers-color-scheme: dark)`.
- Keep bars at the edges clear of the notch and the home indicator: `padding-bottom: max(1rem, env(safe-area-inset-bottom))`, and the same with `top` for a bar at the top.
- Use `100dvh`, not `100vh`.
- Nothing may depend on hover. Give buttons an `:active` style.
- At most 3,000 elements on the page; show long lists in pages. No errors in the console.

## 4. What is different from Safari

- There are no service workers, no Web Push and no "Add to Home Screen" from the share menu. For notifications use `perch.reminders` or the webhook (section 8). Perch has its own Home Screen widget for each project.
- A link to another website opens in Safari. `window.open()` opens a sheet inside Perch. `tel:` and `mailto:` links open the phone and mail apps.
- A download opens the share sheet, where the user saves the file: `<a download="data.json" href="blob:...">`.
- Sound starts only after a tap. Give `<video>` the attribute `playsinline`.
- Some sign-in pages, for example "Sign in with Google", refuse to open inside apps. Sign-in with email and password or with a code works.
- Camera, microphone, photos and location use the normal web interfaces: `navigator.mediaDevices.getUserMedia`, `<input type="file" accept="image/*">`, `navigator.geolocation`. Perch asks the user once for each project. On a server they need https.

## 5. A starting point

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light dark">
<title>Water</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%23133c8b'/%3E%3Ccircle cx='32' cy='36' r='14' fill='%23fff'/%3E%3C/svg%3E">
<style>
  :root { color-scheme: light dark; --bg: #f6f9ff; --ink: #0f2250; --key: #dfe8fb; }
  @media (prefers-color-scheme: dark) { :root { --bg: #0a1734; --ink: #eef3ff; --key: #1b3063; } }
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100dvh; padding: 1.25rem 1.25rem max(1.25rem, env(safe-area-inset-bottom)); background: var(--bg); color: var(--ink); font: 17px/1.5 system-ui, sans-serif; overflow-wrap: anywhere; }
  button { min-height: 44px; padding: .6rem 1rem; border: 0; border-radius: 12px; background: var(--key); color: inherit; font: inherit; font-weight: 600; }
  button:active { transform: scale(.97); }
  [hidden] { display: none !important; }
</style>
</head>
<body>
<h1>Water</h1>
<p><output id="total">0</output> glasses today</p>
<button id="add">Add a glass</button>
<button id="remind" hidden>Remind me every day at 9</button>
<button id="save">Export data</button>
<p id="said" role="status"></p>
<script>
const $ = (id) => document.getElementById(id);
const phone = window.perch;                                   // undefined outside Perch
const today = () => new Date().toISOString().slice(0, 10);
let days = JSON.parse(localStorage.getItem("days") || "{}");
const show = () => { $("total").textContent = days[today()] || 0; };
const say = (text) => { $("said").textContent = text; };

$("add").onclick = () => {
  days[today()] = (days[today()] || 0) + 1;
  localStorage.setItem("days", JSON.stringify(days));        // save at once
  show();
  phone?.device?.vibrate("light");
};

if (phone?.reminders) {                                       // show the button only where it can work
  $("remind").hidden = false;
  $("remind").onclick = async () => {                         // the first call follows a tap
    try {
      await phone.reminders.set({ id: "drink", title: "Drink water", daily: "09:00" });
      say("You get a reminder every day at 9.");
    } catch (e) {
      if (e.code !== "cancelled") say(e.message);             // "cancelled": the user said no
    }
  };
}

$("save").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(days)], { type: "application/json" }));
  a.download = "water.json";
  a.click();                                                  // Perch opens the share sheet
};
show();
</script>
</body>
</html>
```

## 6. iPhone functions: `window.perch`

Perch adds `window.perch` to the page by itself. There is nothing to include.

Rules for all of them:

- Check that a function exists before you use or show it: `window.perch?.reminders`. Outside Perch, and in older versions, it is missing, and the app must still work.
- Every function returns a promise.
- Perch asks the user once for each project and each kind of permission. Make the first call after a tap on a button that says what happens, so the question does not surprise the user. After the user allowed it, later calls answer without a question, also when the page opens.
- The user said no: the promise rejects with `e.code === "cancelled"`. Stay quiet or show a short hint. After three refusals Perch asks no more until the project is opened again.
- Switched off in the settings of iOS or Perch: it rejects with `e.name === "NotAllowedError"`. Other failures have `e.code` `"unavailable"`, `"bad_request"` or `"quota"`. `e.message` is always a sentence you can show to the user.
- Only the project's own main page can call these functions, not an embedded frame and not another website.
- Times can be a `Date`, ISO text with a time zone (`"2026-03-02T17:00:00Z"`) or only a day (`"2026-03-02"`).

```js
const perch = window.perch;

// Reminders: notifications at a set time. They come without internet and while Perch is closed.
// At most 30 for one project. A reminder on 3 weekdays counts as 3.
await perch.reminders.set({ title: "Creatine", body: "5 g with water", daily: "08:00" });        // returns its id
await perch.reminders.set({ id: "legs", title: "Leg day", daily: "17:30", weekdays: [1, 4] });   // 1 is Monday, 7 is Sunday. The same id replaces the old one.
await perch.reminders.set({ title: "Oven", at: new Date(Date.now() + 20 * 60000), url: "#timer" }); // url: opened in the app when the reminder is tapped
await perch.reminders.list();            // [{ id, title, body, next }]
await perch.reminders.cancel("legs");    // without an id: all reminders of this project

// Apple's language model on the iPhone: free, offline, no key. A small model: short texts, no facts from the web.
// At most 10,000 characters. Needs iOS 26 and an iPhone with Apple Intelligence, so always check first.
if (await perch.ai.available() === "yes") {      // else "device" (not on this iPhone), "off" (switched off in iOS) or "loading"
  const text = await perch.ai.ask("Summarise in one sentence: " + note, { instructions: "Friendly and short." });
}

await perch.confirm("Show the diary");   // Face ID or the passcode, on every call. Rejects with "cancelled" when it fails.

perch.device.vibrate("success");         // "light", "medium", "heavy", "selection", "success", "warning", "error", "long" (from 1.4)
await perch.device.keepAwake(true);      // the screen stays on until false, or until the page closes

const tag = await perch.nfc.read();      // { id, records: [{ type, value }] }; type is "url", "text" or a media type
await perch.nfc.write([{ type: "url", value: "https://example.com/box/7" }]);   // "url" or "text", up to 10 records

// The Home Screen widget of this project, without a server (from 1.4: check perch.widget first). Call it whenever the number changes.
await perch.widget.set({ value: "12", label: "Open tasks" });                             // one number or short text
await perch.widget.set({ template: "list", items: ["Milk", "Bread"] });                   // the widget shows up to 4
await perch.widget.set({ template: "status", state: "ok", value: "All done", label: "" }); // state: "ok", "warn" or "error"
await perch.widget.clear();              // back to the icon

// One card on the Lock Screen and in the Dynamic Island for each project.
// iOS moves the clock by itself. Everything else changes only while the page is open.
await perch.live.start({ title: "Rest", text: "Set 3 of 5", from: new Date(), until: new Date(Date.now() + 90000) });
await perch.live.update({ text: "Set 4 of 5", value: "80 kg", progress: 0.6, until: null, from: null });   // null removes a part
await perch.live.end();
// title (needed, 60 characters), text (120), value (12), progress 0 to 1, from and until are times.

await perch.calendar.list({ from: new Date(), to: new Date(Date.now() + 7 * 864e5) });  // [{ title, start, end, allDay, location, notes, calendar }]. Without arguments: the next 7 days.
await perch.calendar.add({ title: "Training", start: "2026-03-02T17:00:00Z", end: "2026-03-02T18:00:00Z", location: "", notes: "" });   // all day: start: "2026-03-02"

await perch.tasks.list();                // open entries of Apple Reminders: [{ id, title, notes, list, due? }]
const id = await perch.tasks.add({ title: "Buy oats", due: "2026-03-02", notes: "" });
await perch.tasks.done(id);

// Everything Apple's Shortcuts app can do, for example smart home: the user makes a shortcut, the page starts it by its name.
await perch.shortcuts.run("Good night");          // Shortcuts opens for a moment and comes back. Second argument: text for the shortcut.

// Records the route, also while the screen is off. Start it only from a button the user understands, and show how to stop it.
await perch.track.start();
const now = await perch.track.points();  // { recording, points: [{ latitude, longitude, accuracy, timestamp }], meters, seconds }
const run = await perch.track.stop();    // the same, and Perch deletes its copy
// When the page opens, call perch.track.points(): a recording may still run or wait to be fetched. It ends by itself after 12 hours.
```

The vibration is felt only when "System Haptics" is switched on in the iOS settings under Sounds & Haptics, so do not use it as the only sign that something happened.

HomeKit is not possible. Use `perch.shortcuts.run` with a shortcut that switches the device.

### Apple Health: `perch.health`

Perch asks once for reading and once for saving, then iOS asks which kinds of values Perch may use.

```js
if (window.perch?.health) {
  const types = await perch.health.types();   // every kind: [{ type: "weight", name: "Weight", unit: "kg", group: "Body", save: true }, ...]
  const data = await perch.health.read({ types: ["steps", "sleep"], days: 7 });   // days: 1 to 365
  // { steps: { unit: "count", days: [{ date: "2026-03-02", value: 8421 }] }, sleep: { unit: "h", days: [...] } }
  const beats = await perch.health.read({ types: ["heart_rate"], days: 1, samples: true });   // single values: items: [{ start, end, value }]
  await perch.health.save({ type: "weight", value: 72.5 });          // kg
  await perch.health.save({ type: "water", value: 250 });            // ml
  await perch.health.save([
    { type: "blood_pressure", systolic: 118, diastolic: 76 },
    { type: "workouts", activity: "running", start: "2026-03-02T17:00:00Z", end: "2026-03-02T17:31:00Z", kcal: 320, km: 5.2 },
  ]);
}
```

- Often used types: `steps`, `distance` (km), `active_energy` (kcal), `exercise_minutes`, `heart_rate`, `resting_heart_rate`, `hrv`, `sleep` (h, on the day of waking up), `weight` (kg), `body_fat`, `water` (ml), `dietary_energy` (kcal), `protein` (g), `workouts`, `blood_pressure`. For all others and their units call `perch.health.types()`.
- A day without values is missing in `days`. Any type can be missing in the answer. An empty answer can also mean that the user did not allow this kind in iOS: tell them to look in the Health app under Sharing, Apps, Perch.
- Workouts, blood pressure, symptoms and other events always come as `items`.
- At most 2,000 single values for each type, and 500 saved values in one call.
- Save only what the user entered or a device measured. Never save estimates, examples or test data: they land in a real health record.
- Keep Health values on the iPhone. Send them to a server only when the user asked for exactly that.

### Bluetooth: `navigator.bluetooth`

Perch supports the Web Bluetooth standard, which Safari does not have. The same code runs in Chrome.

```js
button.addEventListener("click", async () => {          // only after a tap
  const device = await navigator.bluetooth.requestDevice({
    filters: [{ services: ["heart_rate"] }],
    optionalServices: ["battery_service"],              // name every other service you use
  });
  device.addEventListener("gattserverdisconnected", () => showDisconnected());
  const server = await device.gatt.connect();
  const service = await server.getPrimaryService("heart_rate");
  const beats = await service.getCharacteristic("heart_rate_measurement");
  beats.addEventListener("characteristicvaluechanged", (e) => {
    const v = e.target.value;                            // DataView
    showPulse(v.getUint8(0) & 1 ? v.getUint16(1, true) : v.getUint8(1));
  });
  await beats.startNotifications();
});
```

- Bluetooth Low Energy only. Classic Bluetooth (speakers, many printers) does not work.
- Check `navigator.bluetooth` before you show the button.
- The user picks a device only once. When the page opens, connect again without the list, and show the button only if this fails: `const [known] = await navigator.bluetooth.getDevices(); if (known) await known.gatt.connect();`
- The connection ends when the page loads again or the project is closed. There is no background mode.
- `watchAdvertisements()` and `requestLEScan()` do not exist. Keyboards, mice and security keys are blocked, as in Chrome.

## 7. Data the user sends to the app

In Perch the user can send things to the open project with "Send to app": a scanned code, dictated text, an NFC tag, a contact, a calendar event or Health values. They can also share text, links, photos and files to a project from any other app (Share, then Perch). The page receives an event:

```js
window.addEventListener("perch:data", (event) => {
  event.preventDefault();                 // tells Perch that the app took the data
  const { kind, data } = event.detail;
  // "code":    data is the text of a scanned QR code or barcode
  // "speech":  data is dictated text
  // "nfc":     data is { id: "04a22b...", records: [{ type: "url", value: "https://..." }] }
  // "event":   data is { title, start, end, allDay, location, notes }
  // "contact": data is { name: "Ada Example", phones: ["+49 ..."], emails: ["ada@example.com"] }
  // "health":  data has the same form as the answer of perch.health.read
  // "share":   data is { text, url, files }; files are File objects, at most 20 MB together
});
```

Call `preventDefault()` only for the kinds the app really uses. For the others Perch puts text into the text field the user tapped last, or tells the user that the app did not take it.

## 8. Notifications and widgets from a server

Use this when something outside the iPhone should tell the user: a server, an automation, a script. An app without a server uses `perch.reminders` instead.

The user switches on "Notifications and widgets" in the project's settings and copies the webhook address. It is a secret: keep it on the server, never in the page.

```bash
curl -X POST "$PERCH_WEBHOOK" -H "content-type: application/json" \
  -d '{"title":"New order","body":"Order 1042 is paid","url":"/orders/1042"}'
```

- `url` is opened inside the project when the notification is tapped.
- Widget, without a notification: `{"widget":{"template":"number","value":"12","label":"Open orders"}}`. Other templates: `"list"` with `"items": ["...", "..."]` (the widget shows up to 4), and `"status"` with `"state": "ok"`, `"warn"` or `"error"`, `"value"` and `"label"`. iOS decides when a widget redraws, so expect seconds to minutes.
- While the project is open in Perch: `{"command":{"type":"reload"}}` loads it again, `{"command":{"type":"navigate","url":"/orders"}}` opens a page.
- Limits: 4 KB for each call and 30 calls a minute for each project. Every accepted call counts towards the daily number of the user's plan (100, 300 or 1,000 for all projects together).

## 9. An app on a server that also works offline

From Perch 1.3 a project added by its address opens without a connection: Perch keeps the pages the user opened, with their scripts, styles and pictures. The user can switch this off in the project's settings ("Works offline"). The app has to keep its own data:

- Save everything the app shows in IndexedDB. On start show the saved data at once, then load new data with `fetch(url, { cache: "no-store" })` and update the screen and IndexedDB.
- Put every change the user makes into an "outbox" in IndexedDB first and show it at once. Send the outbox in order when the page starts, on the `online` event and every 30 seconds while something waits. Give each change its own id, so the server can ignore repeats, and remove it only after the server confirmed it. Show "3 changes not sent yet" while the outbox is not empty.
- Scripts, styles and pictures need an `ETag`, `Last-Modified` or `max-age` header and must not have `Cache-Control: no-store`. File names with a hash and `max-age=31536000, immutable` work best.
- Load what the user may need offline while the page opens, not only after a tap.
- Not kept: pages never opened, and addresses with parameters such as `code` or `token`. Perch deletes its copies when a kept page starts to answer with 401, 403 or a redirect, which usually means logged out.

A server project should also have https, a 180 x 180 px `apple-touch-icon` and a web app manifest. On a development server in the same Wi-Fi, plain http works for private addresses (`http://192.168.1.20:5173`, start the server with `--host`). The word `localhost` does not work, because on the iPhone it means the iPhone itself.

## 10. Test and improve on the iPhone

- In Perch, open the project and tap the hammer. "Check" runs the page check, "Console" and "Network" show errors and requests. "Copy report" gives a text that starts with "Fix these problems in my web app". When the user pastes such a report, fix exactly the listed problems and change nothing else.
- Claude Code, Cursor and other tools with MCP can look at the iPhone directly. The user opens the project, taps the hammer, then "AI", switches the link on and follows the steps on the page it shows. Both devices must be in the same Wi-Fi and Perch must stay open. The tools: `perch_status`, `perch_check` (start here), `perch_console`, `perch_network`, `perch_screenshot`, `perch_reload`, `perch_open`. With the second switch also `perch_run` (JavaScript in the page), and for a project stored on the iPhone `perch_read_code` and `perch_write_code`, which replaces `index.html` and loads it again. Work in a loop: write, `perch_check`, fix, check again.

## 11. Hand it over

When the app is ready, give the user the complete file and these steps in your own words:

1. Copy the whole code. Or save it as a file that ends in `.html`.
2. On the iPhone open Perch and tap +, then "Paste code", and paste it. From version 1.4: or paste the share link of this app into the address field, and tap Download or Copy on the page that opens. With a file: share it to Perch, or tap + and "HTML file or folder". A public project on GitHub with a finished index.html: paste its link into the address field.
3. A newer version later: hold the project's icon, tap Settings, then Code, and paste the new code there. The data stays.

For an app on a server: tap + and type the address or scan its QR code.

Say in one or two sentences which iPhone functions the app uses and that Perch asks once before each of them. Do not explain the code unless the user asks.
