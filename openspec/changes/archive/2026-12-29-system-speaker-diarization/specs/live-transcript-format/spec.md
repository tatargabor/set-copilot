## IN SCOPE

- The `voice` field; per-voice buffers; the continuation-token rule

## OUT OF SCOPE

- Naming voices

## ADDED Requirements

### Requirement: A voiced line names its voice

A line cut from diarized speech SHALL carry `voice`, a positive integer, beside the unchanged
`speaker`. A line with no voice SHALL carry no such field.

#### Scenario: A remote line

- **WHEN** the system channel's voice 2 finishes `We agree.`
- **THEN** the line has `speaker: "system"` and `voice: 2`

### Requirement: Each voice is cut by its own rules

Each channel-and-voice SHALL have its own buffer: a change of voice SHALL NOT write another
voice's buffer, and `partial`, `cont` and `midWord` refer to the same voice's previous line.

#### Scenario: An interjection by another voice

- **WHEN** voice 1 has buffered `we decided to` and voice 2 says ` Yes.`
- **THEN** voice 2's line is written and voice 1's buffer keeps accumulating

### Requirement: A continuation token stays with the previous voice

A token SHALL be added to the channel's previous voice, whatever voice the service reports,
when that voice's last token ended in a letter or digit and the new token has no leading space
and starts with a lowercase letter or a digit, or is punctuation alone or followed by one. This holds also after that voice's
buffer was cut by silence or overflow. Scripts without case are never reassigned by a letter.
A reconnect of the channel SHALL write its voiced buffers as `partial` before the reconnect
event and forget the previous voice.

#### Scenario: The label flips inside a word

- **WHEN** voice 1 has buffered ` spec` and the next token `ification.` is labelled voice 2
- **THEN** voice 1's line reads `specification.`

#### Scenario: A new voice that starts with a capital

- **WHEN** voice 1 has buffered ` yes` and voice 2's next token is `No.`
- **THEN** `No.` is voice 2's

## MODIFIED Requirements

### Requirement: A channel's speech is cut into lines by that channel's own rules

The writer SHALL accumulate only final, non-empty recognised tokens, buffered per channel
(`mic`, `system`) and per voice on a diarized channel, and SHALL write such a buffer as a line on exactly one of three
conditions:

- **a sentence boundary** — a terminator (`.`, `?`, `!`, `…`) followed by whitespace or at the
  end of the buffer; the line carries every complete sentence up to the last such terminator,
  and the remainder stays buffered;
- **that buffer's own silence** — no new final token in that buffer for more than the
  silence timeout (3 s);
- **overflow** — the buffer holding more than the token cap (80 tokens).

When the capture closes, every non-empty buffer SHALL be written out. Non-final tokens SHALL
never reach a line.

#### Scenario: A sentence end writes the line

- **WHEN** the `mic` channel receives the final tokens `Hello`, ` world`, `.`
- **THEN** one line is written with `"text":"Hello world."` and `"speaker":"mic"`

#### Scenario: An unfinished sentence is held back

- **WHEN** a channel has received final tokens with no sentence terminator and less than 3 s
  have passed since its last token
- **THEN** nothing is written for that channel yet

#### Scenario: A non-final token is ignored

- **WHEN** a token arrives marked non-final
- **THEN** it contributes nothing to any buffer or line

#### Scenario: A buffer that never gets punctuation is safety-flushed

- **WHEN** a channel accumulates more than 80 final tokens without a sentence terminator
- **THEN** the buffer is written as a line marked `partial`

#### Scenario: The speaker's own pause cuts the line

- **WHEN** a channel has buffered text and receives no final token for more than 3 s
- **THEN** that buffer is written as a line marked `partial`

### Requirement: A speaker change never flushes the other channel

Speech on one channel or voice SHALL NOT cause another channel's or voice's buffer to be
written. Each
buffer SHALL be bounded only by its own sentence, silence and overflow rules.

This replaced a "natural turn-taking" flush that only holds for a single diarized stream. With
two independent channels speech genuinely overlaps, and the constant backchannel ("mhm", "aha")
on one channel severed the other's sentence wherever its token stream happened to stand — that
is, mid-word. Measured on a three-hour two-channel recording: 460 mid-word cuts, 44% of them
immediately after a cross-channel interjection, 154 after a backchannel of three words or less.
Dictation never showed it, because a mic-only capture has no second channel.

#### Scenario: A backchannel does not cut the other channel's sentence

- **WHEN** the `system` channel has buffered `we decided to postpone the speci` and the `mic`
  channel then says `Mhm.`
- **THEN** the `mic` line is written, and the `system` buffer is NOT written until its own
  sentence end, silence, or overflow — so `specification` is not split in two

### Requirement: A cut without a sentence boundary is marked, and so is how it resumes

A line written by the silence or overflow rule SHALL carry `"partial":true`. The next line
written for the same channel and voice SHALL carry `"cont":true`, and SHALL additionally carry
`"midWord":true` when its first token did not begin with whitespace — meaning the two lines'
adjoining words are halves of one word. A line written on a sentence boundary SHALL carry
neither `partial` nor, unless it resumes a partial line, `cont`.

The recogniser's leading space is the only evidence of a word boundary, and the line text is
trimmed when written, so the fact SHALL be recorded when the resuming token arrives, or it is
lost for good.

#### Scenario: A mid-word cut and its continuation

- **WHEN** a channel's buffer ending `…a speci` is cut by its own silence, and the channel
  resumes with the token `fication.`
- **THEN** the first line carries `"partial":true`, and the next carries `"cont":true` and
  `"midWord":true`

#### Scenario: A continuation that starts a new word

- **WHEN** a severed channel resumes with the token ` and then.`
- **THEN** the resuming line carries `"cont":true` and no `midWord`

### Requirement: One silence event is written per silence period

Once any final token has arrived, and when every buffer is empty and no final token
has arrived on any channel for more than the silence timeout, the writer SHALL append exactly one
`{"type":"silence","duration_ms":N,"ts":T}` event, where `duration_ms` is how long the silence
had lasted when written and `ts` is the timestamp of the last speech before it. No further
silence event SHALL be written until speech resumes. No silence event SHALL be written before
the first speech.

#### Scenario: A long pause yields one event

- **WHEN** speech stops and the capture stays quiet for several silence-timeout periods
- **THEN** exactly one silence event is written for that pause

#### Scenario: The next pause gets its own event

- **WHEN** speech resumes after a silence event and then stops again for longer than the timeout
- **THEN** a second silence event is written
