## IN SCOPE

- A minimum interval between two handovers for the AMBIENT early-return triggers, its config key, default, and persistence.
- Which triggers are immediate and which ambient.

## OUT OF SCOPE

- Changing the 250 ms tick, `maxWait`, the echo filter, or the fast-lane vocabulary.
- Per-trigger intervals (one interval for all ambient triggers).
- Auto-calibrating the interval from meeting pace.
- Making the copilot Monitor itself coalesce events (set-core's side).

## MODIFIED Requirements

### Requirement: A poll returns early on a line that should not wait

The poll SHALL return as soon as its unread batch contains a line the consumer must act on immediately rather than at the end of the wait — a direct address to the copilot (`"command":true`) or a fast-lane `command` or `command-abandoned` event. An urgent line (`"urgency":"high"`), a question (`"question":true`), or the silence that closes a spoken thought SHALL end the wait only once the minimum handover interval (see "Ambient returns are spaced by a minimum interval") has elapsed. A silence event SHALL end the wait only when the unread batch also contains a speaker-attributed line (speech, or an event naming a channel): a silence with nothing said before it closes no thought.

The fast-lane events return for the same reason a direct address does — they are instructions, and the inference gate the poll waits for has nothing to do with them. An abandonment is included because the operator needs to know at once that their command did not take. Ambient triggers are spaced because each handover wakes the consuming session once at its full context.

#### Scenario: A question does not wait out the poll

- **WHEN** a question line is appended during a poll's wait and the minimum interval since the last handover has elapsed
- **THEN** the poll returns at once with the batch containing it

#### Scenario: A direct address does not wait out the poll

- **WHEN** a line addressed to the copilot is appended during a poll's wait, whatever the time since the last handover
- **THEN** the poll returns at once, rather than leaving an instruction behind an ambient gate

#### Scenario: A fast-lane event does not wait out the poll

- **WHEN** a `{"type":"command"}` or `{"type":"command-abandoned"}` event is appended during a poll's wait, whatever the time since the last handover
- **THEN** the poll returns at once with the batch containing it

#### Scenario: A silence that closes speech ends the wait

- **WHEN** the unread batch holds a speech line followed by a silence event and the minimum interval has elapsed
- **THEN** the poll returns at once

#### Scenario: A silence alone does not end the wait

- **WHEN** the unread batch holds only a silence event
- **THEN** the poll keeps waiting

### Requirement: A poll returns once enough new speech has accumulated

The poll SHALL return when the number of new **speech** lines reaches a configured threshold and the minimum handover interval has elapsed, in addition to the other early-return triggers. A threshold of zero SHALL disable this behaviour, leaving the poll's returns exactly as they were.

The bound this gives is the point: without it, a line spoken in the middle of continuous speech waits for the next pause, which was measured at 30.7 s on average during a presentation. The minimum interval caps how often that bound may cost a wake.

#### Scenario: Accumulated speech ends the wait

- **WHEN** the threshold is reached by new speech lines during a poll's wait and the minimum interval has elapsed
- **THEN** the poll returns with those lines, without waiting for a pause or the full wait

#### Scenario: Below the threshold the poll keeps waiting

- **WHEN** fewer than the threshold's worth of new speech lines have arrived and no other trigger fired
- **THEN** the poll keeps waiting

#### Scenario: Non-speech does not count toward the threshold

- **WHEN** the new lines are non-speech events rather than spoken lines
- **THEN** they do not count toward the threshold, because a run of events is not something to react to

#### Scenario: A threshold of zero preserves the previous behaviour exactly

- **WHEN** the threshold is configured as zero
- **THEN** the poll returns only on the triggers it returned on before

#### Scenario: The existing triggers still fire first

- **WHEN** a question arrives before the threshold is reached and the minimum interval has elapsed
- **THEN** the poll returns at once, as it did before

## ADDED Requirements

### Requirement: Ambient returns are spaced by a minimum interval

The poll SHALL NOT end its wait on an ambient trigger (urgent line, question, closing silence, speech threshold) until at least `copilot.pollMinIntervalSec` seconds have passed since the previous handover; the time of the last handover SHALL be persisted in the runtime dir (`poll-last-emit`) so it holds across poll processes. Every line that arrived in the meantime SHALL be handed over together in one batch. The default SHALL be 60; `0` SHALL restore the previous behaviour exactly. A missing or unreadable `poll-last-emit` SHALL count as "no previous handover". The `maxWait` timeout flush, a command or wall-input trigger, and the end-of-capture drain SHALL be unaffected by the interval, and every handover that writes lines SHALL update the timestamp.

#### Scenario: An ambient trigger inside the interval is held

- **WHEN** a question arrives 20 s after the last handover with a 60 s interval
- **THEN** the poll keeps waiting, and returns the question together with any later lines once 60 s have passed or `maxWait` ends the poll

#### Scenario: Lines arriving while held go out in one batch

- **WHEN** several ambient triggers fire while the poll is held
- **THEN** one handover carries all new lines, and the next ambient trigger is measured from that handover

#### Scenario: An instruction is never held

- **WHEN** a fast-lane command, a `command:true` line or a wall input arrives 5 s after the last handover
- **THEN** the poll returns at the next tick

#### Scenario: The end of a capture is never held

- **WHEN** the capture exits with unread lines inside the interval
- **THEN** the lines are handed over, and the death notice follows on the next poll

#### Scenario: Zero restores the previous cadence

- **WHEN** `copilot.pollMinIntervalSec` is `0`
- **THEN** the poll returns on every trigger as it did before this requirement

#### Scenario: A missing timestamp does not hold the poll

- **WHEN** `poll-last-emit` does not exist or is not a number
- **THEN** ambient triggers are not held
