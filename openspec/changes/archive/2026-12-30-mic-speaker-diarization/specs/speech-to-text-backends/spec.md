## IN SCOPE

- Diarization on the real-time mic channel of a meeting capture, and its off switch

## OUT OF SCOPE

- Dictation, the chunked Soniox fallback and whisper: no diarization
- Restricting spoken commands to one voice of the mic

## RENAMED Requirements

- FROM: `### Requirement: The system channel is diarized`
- TO: `### Requirement: The channels of a meeting are diarized`

## MODIFIED Requirements

### Requirement: The channels of a meeting are diarized

In a meeting capture the configuration of both real-time channels SHALL request speaker
diarization, and their transcript events SHALL carry the token's voice number. With
`audio.diarizeMic` set to `false` the `mic` channel SHALL NOT request it; any other value SHALL
leave it on. A dictation (`--mic-only`) SHALL never request it, whatever that key says. The
events of a channel that did not request it SHALL carry no voice. A token with no speaker label,
or one that is not a positive integer, SHALL carry no voice.

#### Scenario: Two remote speakers

- **WHEN** the server labels tokens `"1"` and `"2"` on the system channel
- **THEN** the events carry voice 1 and voice 2

#### Scenario: Two people at one microphone

- **WHEN** a meeting capture runs and the server labels tokens `"1"` and `"2"` on the mic channel
- **THEN** the events carry voice 1 and voice 2

#### Scenario: Dictation stays one voice

- **WHEN** a capture runs with `--mic-only`
- **THEN** diarization is not requested and no line carries a voice

#### Scenario: A machine whose mic hears one person

- **WHEN** the machine's config sets `audio.diarizeMic` to `false` and a meeting capture runs
- **THEN** only the system channel requests diarization
