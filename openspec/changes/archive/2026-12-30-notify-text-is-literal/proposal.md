## Why

`set-copilot notify` hands its title and body to the platform's notifier. On macOS they become
string literals of a one-line script, and one special character was not escaped, so a text
containing it could fail to show or be read as something other than text. The body of an alert
comes from what was said in a meeting, so it must always stay text.

## What Changes

- On macOS the title and the body are escaped completely.
- On Linux a title or body that starts with a dash is no longer read as an option of the notifier
  (measured: `Unknown option`, and no notification).

Not affected: markup such as `<b>` in the body, which some Linux notification servers render.

## Capabilities

### New Capabilities

### Modified Capabilities

- `audible-feedback`: the notification text is always literal

## Impact

`src/cli.ts`, new `src/applescript.ts`. No flag or config change.
