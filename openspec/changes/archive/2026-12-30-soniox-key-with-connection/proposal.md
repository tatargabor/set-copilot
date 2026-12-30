## Why

From 15 January 2027 Soniox refuses a real-time connection that does not send its API key with
the connection (`401 unauthenticated`). Today the key travels only in the first message, so on
that day dictation and meetings stop transcribing. Source:
https://docs.soniox.com/guides/authentication/migrate-websocket-authentication

## What Changes

- The real-time client and `set-copilot probe` send `Authorization: Bearer <key>` when the
  WebSocket opens. The start message no longer carries a key.

Not affected: the chunked backend (HTTP, already sends the header), whisper, where the key is
read from.

## Capabilities

### New Capabilities

### Modified Capabilities

- `speech-to-text-backends`: how the real-time connection authenticates

## Impact

`src/soniox-rt.ts`, `src/soniox-probe.ts`. No config change.
