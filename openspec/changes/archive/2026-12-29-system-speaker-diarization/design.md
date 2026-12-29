## Context

One capture opens one Soniox stream per channel; only the `system` stream holds more than one
person.

## Goals / Non-Goals

**Goals:** say which remote lines are the same voice, within one stream.
**Non-Goals:** naming voices; diarizing the mic; matching voices across a reconnect; a config key.

## Decisions

- **`voice` is a new field, `speaker` keeps its two values.** Poll, the fast lane, replay
  validation and the wall's channel liveness all branch on `speaker === "system"`.
- **Buffers are keyed by channel + voice**, for the reason a channel change no longer flushes:
  an interjection must not sever the other person's sentence.
- **A continuation token stays with the previous voice.** A token with no leading space that
  arrives while the previous voice's buffer is mid-utterance is the rest of that word, or its
  punctuation; real-time diarization switches labels temporarily. A word is never split
  between two voices.
- **Voice numbers are offset per stream.** Soniox restarts at `1` on every connection. The
  client adds the highest number used so far. The alternative (reuse the numbers) silently
  merges two different people, which is worse than one person with two numbers.
- **The model name is not configurable.**

## Risks / Trade-offs

- [Real-time diarization misattributes sometimes] → the label is a hint; the skill says so.
- [Many reconnects give many numbers] → the reconnect marker in the transcript shows why.
- [`stt-rt-v6` writes numbers and currencies closer to speech] → accepted; v5 is retired soon.
