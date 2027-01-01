# Perch Preview skill for AI coding tools

[Perch Preview](https://perchpreview.com) is an iPhone app for testing and using web apps you made yourself, with an AI builder or by hand. Inside Perch, a web page can use iPhone functions that Safari does not offer: Apple Health, Bluetooth, NFC, reminders, Face ID, widgets and a card on the Lock Screen. You need no Mac and no Apple developer account.

This skill teaches Claude Code, Cursor, Codex and other tools how to write such an app: one HTML file that fits the iPhone, works offline and uses only functions that exist.

## Install

```bash
npx skills add perchpreview.com
```

Or copy the folder `skills/perch-app` into the skills folder of your tool, for Claude Code `~/.claude/skills/`.

## Use

Say what you want, for example:

> Build me a habit tracker for Perch. Remind me every evening at 8.

Then copy the code. In Perch, tap + and "Paste code".

## More

- Guide with all functions: https://perchpreview.com/llms.txt
- Examples: https://perchpreview.com/examples
- App Store: https://apps.apple.com/app/id6852389588 (EU countries follow soon)

The skill contains two text files and no programs. iPhone and Apple Health are trademarks of Apple Inc. Perch is not connected with the makers of the AI tools.
