## IN SCOPE

- `stt-rt-v6`; diarization on the real-time system channel; voice numbering across reconnects

## OUT OF SCOPE

- Diarization on the mic channel, the chunked Soniox fallback and whisper

## MODIFIED Requirements

### Requirement: Real-time streaming sends raw PCM to Soniox's real-time model

In real-time mode each channel SHALL open a WebSocket to Soniox, send a configuration naming
the real-time model (`stt-rt-v6`), the language hint, the sample rate, `s16le` and one channel,
and then stream the channel's raw audio, emitting each received token — partial or final — as a
transcript event. A server error message SHALL be emitted as an error, not as text.
`set-copilot probe` SHALL name the same model.

#### Scenario: Tokens arrive as events

- **WHEN** the server sends a message with three tokens, one of them final
- **THEN** three transcript events are emitted for that channel, with only that one marked
  final

## ADDED Requirements

### Requirement: The system channel is diarized

The real-time `system` channel's configuration SHALL request speaker diarization and its
transcript events SHALL carry the token's voice number. The `mic` channel SHALL NOT request
it, and its events SHALL carry no voice. A token with no speaker label, or one that is not a
positive integer, SHALL carry no voice.

#### Scenario: Two remote speakers

- **WHEN** the server labels tokens `"1"` and `"2"` on the system channel
- **THEN** the events carry voice 1 and voice 2

### Requirement: Voices of a new stream get new numbers

The service numbers speakers from 1 on every connection. After a reconnect the client SHALL
offset the new stream's numbers past the highest number already used, so two streams never
share a voice number.

#### Scenario: Reconnect after two voices

- **WHEN** voices 1 and 2 were heard, the socket reconnects, and the new stream reports
  speaker `"1"`
- **THEN** the event carries voice 3
