## Context

`system-speaker-diarization` built everything per channel-and-voice and only asked the service
for it on `system`.

## Goals / Non-Goals

**Goals:** separate the voices on a shared microphone; make the separation visible in the stats.
**Non-Goals:** naming voices; matching voices between channels or across a reconnect; choosing
which voice may give a spoken command.

## Decisions

- **On by default for meetings, off for dictation.** A dictation is one person's instruction: a
  wrong voice change would only cut it up.
- **The switch is an `audio` key**, because whether a mic is shared is a fact of the machine, and
  every `audio` key already resolves from the machine's own config first. Only a literal `false`
  turns it off.
- **The label rule stays `<label>#<voice>`**, with a configured mic name too.
- **The stats count voice numbers, not people**, and name the reconnects, because a reconnect
  gives the same person a new number. A channel whose lines carry no voice reads
  `not separated`.

## Risks / Trade-offs

- [One person on a headset now reads `Name#1`, and a misattributed word may read `Name#2`] →
  the switch.
- [With a configured mic name, another person in the room reads `Name#2`] → the skill says the
  number is a voice, not that person.
- [Without headphones the mic also hears the remote side, which gets mic voices too] → poll's
  echo filter still compares across channels.
