# Skills for web apps on the iPhone

Two free skills for Claude Code, Cursor, Codex and other AI coding tools that read skills.

| Skill | What it does | Needs Perch |
| --- | --- | --- |
| `iphone-web-app` | Makes any web app work well on an iPhone: no zoom jumps, nothing hidden behind the bars, buttons you can hit, data that stays, an icon and offline use | No, works in Safari |
| `perch-app` | Writes web apps that use Apple Health, Bluetooth, NFC, reminders, Face ID, widgets and a card on the Lock Screen | Yes |

## Install

```bash
npx skills add bliblablop/perch-skill --skill iphone-web-app
npx skills add bliblablop/perch-skill --skill perch-app
```

Or copy a folder from `skills` into the skills folder of your tool, for Claude Code `~/.claude/skills/`.

## Use

With `iphone-web-app`, say what is wrong or what you want:

> My page zooms in when I tap a field on my iPhone, and the button at the bottom is cut off. Fix it.

> Build me an interval timer for the gym. It has to work offline on my iPhone.

It brings a small check, `scripts/iphone-check.js`. Run it in the open page at 375 px width and it lists the faults it finds. It only reads the page and sends nothing. What the skill says about page height, zoom, the keyboard, the safe area and offline use was measured in Safari 26.5 on an iPhone simulator; the test is in `tests`. The seven usual faults are also explained here: https://perchpreview.com/fix-web-app-iphone

With `perch-app`:

> Build me a habit tracker for Perch. Remind me every evening at 8.

Then copy the code. In Perch, tap + and "Paste code".

## Perch Preview

[Perch Preview](https://perchpreview.com) is an iPhone app for testing and using web apps you made yourself. Inside Perch, a web page can use iPhone functions that Safari does not offer. You need no Mac and no Apple developer account. It costs money after a trial.

- Guide with all functions: https://perchpreview.com/llms.txt
- Examples: https://perchpreview.com/examples
- App Store: https://apps.apple.com/app/id6852389588 (EU countries follow soon)

The makers of Perch wrote both skills. `iphone-web-app` mentions Perch only when an app needs something Safari does not have, next to the other ways. iPhone and Apple Health are trademarks of Apple Inc. Perch is not connected with the makers of the AI tools.
