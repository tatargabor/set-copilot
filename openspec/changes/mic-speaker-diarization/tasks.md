## 1. Capture and config

- [x] 1.1 `config.ts`: `audio.diarizeMic`, default `true`, only a literal `false` turns it off [REQ: The channels of a meeting are diarized]
- [x] 1.2 `capture.ts`: a named pure decision; the mic client diarizes in a meeting capture unless switched off, never in a dictation [REQ: The channels of a meeting are diarized]
- [x] 1.3 Tests: the decision for meeting, dictation and switched off; the machine's `false` wins over a project's `true`; two voices on the mic [REQ: The channels of a meeting are diarized]

## 2. Stats

- [x] 2.1 `transcript-build.ts`: voice numbers and reconnects per channel in the stats; `transcript-stitch-run.ts`: print them [REQ: The stats say whether each channel's voices were separated]
- [x] 2.2 Tests: separated, not separated, with a reconnect; mic voices labelled `mic#1` / `mic#2` in the artifacts and on the transcript page [REQ: The stats say whether each channel's voices were separated]

## 3. Words

- [x] 3.1 `skills/meeting-copilot`, `skills/transcript-recover`, `README.md`, `CLAUDE.md`: voices on both channels (`mic` = this machine's microphone, not always the operator), the switch, the stats [REQ: The channels of a meeting are diarized]

## 4. Verification

- [x] 4.1 Full suite and build through `set-run-heavy` [REQ: The channels of a meeting are diarized]
- [x] 4.2 Live: two-voice audio through the built client as `mic` against Soniox gives voices 1 and 2, and its stitched file and stats show them [REQ: The channels of a meeting are diarized]
- [x] 4.3 CLI: `capture` in a scoped runtime dir hears a two-voice recording through a virtual microphone: a meeting capture writes mic voices, `--mic-only` writes none [REQ: The channels of a meeting are diarized]
