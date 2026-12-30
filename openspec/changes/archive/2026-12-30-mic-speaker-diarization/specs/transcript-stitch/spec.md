## IN SCOPE

- The voice separation of each channel in the `--stats` line

## OUT OF SCOPE

- The artifacts themselves: labels and reassembly per voice are unchanged

## ADDED Requirements

### Requirement: The stats say whether each channel's voices were separated

`set-copilot transcript --stats` SHALL name, for every channel with speech, how many voice
numbers its lines carry, or `not separated` when they carry none. When the channel reconnected
during the recording, a voice count SHALL be followed by the number of reconnects, because the
same person gets a new number after each one. `not separated` stands alone.

#### Scenario: A shared mic and an unseparated remote side

- **WHEN** the mic lines carry voices 1 and 2 and the system lines carry none
- **THEN** the stats line reads `voices: mic=2 system=not separated`

#### Scenario: A reconnect inflates the count

- **WHEN** the mic lines carry voices 1, 2 and 3 and the mic reconnected once
- **THEN** the stats line reads `voices: mic=3 (1 reconnect)`
