## 1. Literal text

- [x] 1.1 `src/applescript.ts`: escape backslash, then quote; `src/cli.ts` notify uses it [REQ: Notification text is always literal]
- [x] 1.2 Tests: quote, backslash, backslash before a quote, trailing backslash [REQ: Notification text is always literal]
- [x] 1.3 On a Mac, evaluate the escaped literal with `osascript` and compare it with the input [REQ: Notification text is always literal]
- [x] 1.4 Linux: end the notifier's options before the title; run it with a body that starts with a dash [REQ: Notification text is always literal]
