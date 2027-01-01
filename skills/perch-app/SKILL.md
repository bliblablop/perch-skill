---
name: perch-app
description: Build, convert or fix web apps that run in Perch (Perch Preview), the iPhone app for running your own web apps without the App Store or a developer account. Use this skill whenever the user mentions Perch, wants a small app "for my iPhone" or "on my phone" as one HTML file, asks to turn a React component or an artifact into something that opens on their iPhone, or wants a web page to use iPhone functions such as Apple Health, reminders and notifications, Face ID, NFC, Bluetooth, vibration, the calendar, Lock Screen cards, widgets or offline use through window.perch. Also use it when the user pastes a report that starts with "Fix these problems in my web app" and says "Tested on an iPhone with Perch", or when tools named perch_check or perch_write_code are connected.
---

# Building apps for Perch

Perch is an iPhone app that runs web apps people made themselves. Most of its users are not programmers: they describe an app, get the code from you, and paste it into Perch on their phone. They cannot debug it there. So the first version has to open, fit the screen and keep their data, and it must only call functions Perch really has.

Three things go wrong when an app is written without this skill, and the skill exists to prevent them:

- **The wrong form.** Perch runs HTML. It refuses React source code, and a file that loads its scripts from a CDN stops working the moment the phone is offline.
- **Invented functions.** Inside Perch a page gets `window.perch` with exact names for reminders, Health, NFC and more. A guessed name fails silently on the phone.
- **A desktop page on a phone.** Small tap targets, text fields that zoom, content hidden behind the home indicator.

## Workflow

1. **Understand the app.** What should it do, and what must it remember? If the request is clear, start building. Ask only when the answer changes what you build (for example: "Do you have a server, or should it live on the iPhone?").

2. **Choose the kind of project.** One HTML file is the default: it needs no server, is stored on the iPhone and works offline. Choose an app on a server only when the user already has one or needs data shared between people. Section 1 of the guide has the table.

3. **Read `references/perch-guide.md` before you write code.** Read it completely the first time in a conversation. It is the full reference: the rules for the file, the iPhone checklist, every `window.perch` function with its arguments and limits, the data the user can send to the app, notifications and widgets, offline use, and testing. If a function is not in the guide, Perch does not have it. Say so and offer the nearest thing that exists.

4. **Write the app.** Start from the example in section 5 of the guide when you build a single file: it already has the right head, safe areas, dark mode, storage and the way to call an iPhone function.

5. **Check it before you hand it over.** Go through the list below. These are the mistakes that are cheap to fix now and impossible for the user to find later.

6. **Hand it over** as section 11 of the guide says: the complete file, then the few steps to get it into Perch.

## Check before handing over

- The file starts with `<!doctype html>`, and all CSS and JavaScript are inside it. No `import`, no JSX, no CDN.
- The viewport tag is the one from the guide, inputs have 16 px text, controls are at least 44 x 44 px, and nothing is wider than 320 px.
- Dark mode works, and bars at the edges respect the safe areas.
- Every change is saved at once. If the data matters, there are "Export data" and "Import data" buttons, because removing the project deletes its data. (From Perch 1.4 the user can also save a copy under Settings, Saved data.)
- Every use of `window.perch` checks that the part exists, and the button for it is hidden when it does not. The app is still useful in a normal browser.
- The first call that needs a permission follows a tap on a button that says what happens.
- A refusal (`e.code === "cancelled"`) is handled quietly, and other errors show `e.message`.
- Nothing is saved to Apple Health that the user did not enter or a device did not measure.
- You used only functions that are in the guide.

## Where the code goes

- **In the Claude apps:** give the app as one HTML file (an artifact or a file the user can copy or download), named after the app, for example `water.html`. Then the steps from section 11. On the same iPhone the user copies the code and pastes it in Perch, or shares the file to Perch.
- **In Claude Code or another coding tool:** write the file into the project. If the tools `perch_status`, `perch_check` and `perch_write_code` are connected, the user's iPhone is linked: use `perch_write_code` to put the new version on the phone, `perch_check` and `perch_screenshot` to see how it does, and repeat until the check is clean. If they are not connected and the user wants that, section 10 of the guide says how to switch the link on.

## Converting an app that exists

- **A React component or artifact.** Perch cannot run it as it is. Rewrite it as one plain HTML file with the same look and behaviour, and say in one sentence that you did. Keep the user's texts, colours and data format, so it feels like the same app.
- **A larger project with a build step.** Keep the framework. The user builds it and adds the output folder to Perch, or puts it on a server. Then add the iPhone functions where they help, each behind a check that it exists.
- **A hosted app that should work offline.** Section 9 of the guide.

## Fixing from a Perch report

Perch's tools can copy a report that starts with "Fix these problems in my web app. Change nothing else." It lists failed page checks, console errors and failed requests. Fix exactly what is listed, keep everything else as it is, and return the complete file again, because the user replaces the whole code in Perch.

## Say what you are sure of

You cannot see the iPhone unless the `perch_` tools are connected. Do not claim that the app was tested on a phone. If something depends on the device (Apple's language model needs a newer iPhone, a vibration needs System Haptics switched on, Health values need the user's permission in iOS), say so in one short sentence when you hand the app over.
