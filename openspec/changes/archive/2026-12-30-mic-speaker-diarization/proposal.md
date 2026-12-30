## Why

Several people can share one microphone: a room, or a remote device's microphone fed into the
capture. The `system` channel tells its voices apart, the `mic` channel does not, so everything
said in the room reads as one person. A reader of a finished transcript also cannot see whether
its voices were separated at all.

## What Changes

- In a meeting capture the real-time `mic` channel also asks for speaker diarization, so its
  lines carry `voice` and are labelled `<channel label>#<voice>` (`mic#1`, `mic#2`).
- `audio.diarizeMic: false` turns it off on a machine whose mic only ever hears one person.
  Default on.
- Dictation (`--mic-only`) is never diarized.
- `set-copilot transcript --stats` names each channel's voice count, or says it was not separated.

Not affected: writer, stitch, poll filter and transcript page (they already work per
channel-and-voice), the chunked and whisper backends, the fast lane.

## Capabilities

### New Capabilities

### Modified Capabilities

- `speech-to-text-backends`: meeting captures diarize both channels; the switch
- `transcript-stitch`: the voice count in the stats line

## Impact

`src/capture.ts`, `src/config.ts`, `src/transcript-build.ts`, `src/transcript-stitch-run.ts`,
`skills/meeting-copilot/SKILL.md`, `skills/transcript-recover/SKILL.md`, `README.md`,
`CLAUDE.md`. New config key `audio.diarizeMic`.
