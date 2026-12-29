## Why

Every remote participant arrives on one `system` channel, so a transcript of a call with two
people in one room cannot say who said what. Readers (a model writing a recap) then guess
and misattribute decisions. Soniox can separate speakers inside one stream, and the current
`stt-rt-v5` model is deprecated (retired 2027-02-01).

## What Changes

- The real-time model becomes `stt-rt-v6` (both channels, and `set-copilot probe`).
- The real-time `system` channel asks for speaker diarization. A transcript line of that
  channel carries `voice` (a positive integer); `speaker` stays `"mic"` / `"system"`.
- Each voice has its own line buffer, like each channel does.
- The stitched `.md` / `.jsonl` and the wall's transcript page label a voiced line
  `<channel label>#<voice>` (`system#1`, `system#2`).
- Poll's echo filter no longer compares two voices of one channel.
- After a reconnect the new stream's voices get new numbers: they are never claimed to be
  the same people as before.

Not affected: the mic channel, `mic`-only dictation, the chunked and whisper backends (no
diarization), replay, the fast lane.

## Capabilities

### New Capabilities

### Modified Capabilities

- `speech-to-text-backends`: model, diarization, voice numbering across reconnects
- `live-transcript-format`: `voice` field, per-voice buffers
- `transcript-stitch`: reassembly and labels per voice
- `transcript-poll`: echo filter between voices
- `wall-transcript-page`: voiced label

## Impact

`src/soniox-rt.ts`, `src/soniox-probe.ts`, `src/capture.ts`, `src/transcript-writer.ts`,
`src/transcript-build.ts`, `src/wall/server.ts`, `skills/meeting-copilot/SKILL.md`,
`skills/transcript-recover/SKILL.md`, `src/poll.ts`, `openspec/config.yaml`, `CLAUDE.md`. No new config key.
