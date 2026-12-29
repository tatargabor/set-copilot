## IN SCOPE

- The echo filter between two voices of one channel

## OUT OF SCOPE

- Any other change to the echo rule

## MODIFIED Requirements

### Requirement: The batch is filtered of echoes and empty lines, never of events

Before a batch is returned, or counted toward an early return or a drain, the poll SHALL filter it:

- `silence`, `reconnect`, `command` and `command-abandoned` events SHALL pass through verbatim
  and SHALL never be deduplicated — a reconnect is the only signal that a stretch of the meeting
  may be missing, and a repeated command is a second instruction;
- a speech line whose text, reduced to its Unicode letters and digits, is empty (for example
  `...`) SHALL be dropped;
- a speech line whose reduced text contains, or is contained in, the reduced text of either of
  the two non-empty speech lines before it in the same batch (kept or dropped) SHALL be dropped as a mic/system echo,
  regardless of which channel spoke it — except that two lines of the SAME channel with
  different `voice` are never compared: they are two people, not an echo;
- any other line with no `text` SHALL be dropped.

The reduction SHALL keep letters and digits of every script; an accent-blind or Latin-only
reduction would collapse non-Latin text to nothing and make every line look like a duplicate.

#### Scenario: A system-channel echo of the mic is dropped

- **WHEN** a batch holds a `mic` line `Let's ship it on Friday.` followed by a `system` line
  `let's ship it on friday`
- **THEN** only the `mic` line is returned

#### Scenario: An ellipsis-only line is dropped

- **WHEN** a batch holds a speech line whose text is `...`
- **THEN** that line is not returned

#### Scenario: A reconnect survives the filter

- **WHEN** a batch holds a `reconnect` event between two speech lines
- **THEN** the reconnect event is returned verbatim

#### Scenario: A dead capture with only noise reports death

- **WHEN** the capture has exited and every unread line is dropped by the filter
- **THEN** the poll reports the capture as dead rather than returning an empty batch

#### Scenario: A short answer by another voice drops nothing

- **WHEN** a batch holds `system` voice 2 `No.` followed by `system` voice 1
  `We do not ship it on Friday.`
- **THEN** both lines are returned

