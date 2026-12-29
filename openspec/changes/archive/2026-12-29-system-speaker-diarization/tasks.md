## 1. Client and capture

- [x] 1.1 `soniox-rt.ts`: model `stt-rt-v6`, `diarize` option, token voice as a number, per-stream offset; `soniox-probe.ts` model; `openspec/config.yaml` context [REQ: Real-time streaming sends raw PCM to Soniox's real-time model] [REQ: The system channel is diarized] [REQ: Voices of a new stream get new numbers]
- [x] 1.2 `capture.ts`: diarize the `system` real-time client only [REQ: The system channel is diarized]
- [x] 1.3 Tests: flag on `system` only, token voice, offset after reconnect, probe model

## 2. Writer

- [x] 2.1 `transcript-writer.ts`: `voice` field, per-voice buffers (silence flush, silence event, event `ts`, `close`, fast-lane close), continuation rule, reconnect forgets the voice [REQ: A voiced line names its voice] [REQ: Each voice is cut by its own rules] [REQ: A continuation token stays with the previous voice] [REQ: A channel's speech is cut into lines by that channel's own rules] [REQ: A speaker change never flushes the other channel] [REQ: A cut without a sentence boundary is marked, and so is how it resumes] [REQ: One silence event is written per silence period]
- [x] 2.2 Tests: two open voices at `close`, event `ts` with only voiced speech, the continuation cases

## 3. Stitch, poll, page

- [x] 3.1 `transcript-build.ts`: `voice` parsed, rebuild/overlap/label per voice, rotation repair per channel [REQ: Each voice is reassembled and labelled on its own] [REQ: Fragmented transcript lines are reconstructed into whole sentences] [REQ: Overlapping speech and connection losses are marked] [REQ: A recorded speaker label outranks the stitching machine's config]
- [x] 3.2 `poll.ts`: no echo comparison between voices of one channel [REQ: The batch is filtered of echoes and empty lines, never of events]
- [x] 3.3 `wall/server.ts`: voiced key and label [REQ: The page tells voices apart]
- [x] 3.4 Tests: interleaved voices, unvoiced recording unchanged, poll filter, page line
- [x] 3.5 `skills/meeting-copilot`, `skills/transcript-recover`, `CLAUDE.md`: describe `voice` [REQ: A voiced line names its voice]

## 4. Verification

- [x] 4.1 Full suite and build through `set-run-heavy`
- [x] 4.2 Live: two-voice audio through the built real-time client and writer against Soniox: `voice` 1 and 2 on `system`, none on `mic`; `set-copilot probe` healthy
