## Why

`set-copilot notify` hands its title and body to the platform's notifier. On macOS they become
string literals of a one-line script, and one special character was not escaped, so a text
containing it could fail to show or be read as something other than text. The body of an alert
comes from what was said in a meeting, so it must always stay text.

## What Changes

- On macOS the title and the body are escaped completely: any text is shown as it was given.

Not affected: Linux, which passes both as separate arguments.

## Capabilities

### New Capabilities

### Modified Capabilities

- `audible-feedback`: the notification text is always literal

## Impact

`src/cli.ts`, new `src/applescript.ts`. No flag or config change.
