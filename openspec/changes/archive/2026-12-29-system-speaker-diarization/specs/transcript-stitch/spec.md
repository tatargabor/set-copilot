## IN SCOPE

- Reassembly, overlap marking and labels per voice

## OUT OF SCOPE

- Mapping voice numbers to names

## ADDED Requirements

### Requirement: Each voice is reassembled and labelled on its own

The stitch SHALL reassemble sentences per channel-and-voice, and SHALL label a voiced
sentence `<channel label>#<voice>` in the readable and the structured artifact, the latter
also carrying `voice`. `<channel label>` is the recorded `speakerName`, else the configured
name, else the channel. Clock-rotation repair and its restart count stay per channel. A voice silent for more than 10 s SHALL NOT be joined to its
next fragment. A recording with no voice SHALL stitch as before.

#### Scenario: Two voices interleaved

- **WHEN** system voice 1's sentence is split around a sentence of voice 2
- **THEN** the artifact holds voice 1's sentence whole, labelled `system#1`, and voice 2's
  labelled `system#2`

## MODIFIED Requirements

### Requirement: Fragmented transcript lines are reconstructed into whole sentences

The system SHALL reconstruct the capture's fragmented transcript lines into whole
sentences. Because a channel's fragments are complete *within* that channel, the system
SHALL rebuild each channel's text — each voice's, on a diarized channel — independently first, split that text into sentences,
and only then merge the finished sentences from both channels into one stream. The system
SHALL NOT attempt to reassemble across channels, which would interleave halves of two
different utterances.

#### Scenario: Six interleaved fragments become one sentence

- **WHEN** a transcript contains six consecutive `system` fragments of one utterance, with
  `mic` lines interleaved between them
- **THEN** the output contains that utterance as a single sentence attributed to `system`,
  with the interleaved `mic` speech kept as separate sentences

#### Scenario: A fragment that never reaches a sentence end still appears

- **WHEN** a channel's last fragment ends without sentence-ending punctuation (the capture
  stopped mid-utterance)
- **THEN** the trailing text is emitted as a sentence rather than discarded

### Requirement: Overlapping speech and connection losses are marked

The system SHALL mark a sentence whose time span overlaps a sentence from another channel or voice,
and SHALL render a `reconnect` event as a visible warning at its position in the transcript,
naming the gap. Non-speech events that carry no text (such as `silence`) SHALL be skipped.
A reader SHALL NOT be able to mistake a transcript with a transcription hole for a complete
one. When the recording-order fallback applies, overlap marks SHALL NOT be produced, because
they would be read off the same broken clocks; reconnect warnings SHALL still be rendered.

#### Scenario: A connection loss is visible in the output

- **WHEN** the input contains a `reconnect` event between two sentences
- **THEN** the output carries a warning line at that position stating that words may be
  missing, rather than joining the surrounding sentences seamlessly

#### Scenario: Silence events do not become text

- **WHEN** the input contains `{"type":"silence"}` lines
- **THEN** they produce no transcript text

#### Scenario: Overlapping speech is marked

- **WHEN** a `mic` sentence's span overlaps a `system` sentence's span
- **THEN** both are marked as overlapping in the output

#### Scenario: No overlap marks under the fallback

- **WHEN** the recording-order fallback applies to an input
- **THEN** no sentence in the output is marked as overlapping

#### Scenario: Two voices of one channel overlap

- **WHEN** a `system` voice 1 sentence's span overlaps a `system` voice 2 sentence's span
- **THEN** both are marked as overlapping

### Requirement: A recorded speaker label outranks the stitching machine's config

When a line carries a recorded `speakerName`, the stitch SHALL attribute the sentence to that
recorded label — in the readable transcript, the structured transcript, and every other
rendering of the sentence stream — and SHALL NOT replace it with the name the stitching
machine's `transcript.speakers.*` config resolves, not even when the config has an entry keyed
by the label itself or an explicit `--speakers` override names it: the label was written by the
machine that heard the voice, and every later machine's config answers a different microphone.
A line without a recorded `speakerName` SHALL keep today's behaviour: the stitching machine's
config maps the channel, falling back to the raw channel name. The label SHALL ride beside the
channel, not replace it: grouping and overlap marking SHALL continue to work on the
channel and voice, and rotation repair on the channel; a voice number is appended to whichever
label applies, so a degenerate config that resolves both channels to one label degrades
cosmetically (one name rendered twice) and never merges the channels' rebuild.

#### Scenario: A recorded label wins over the stitching machine's config

- **WHEN** a recording's mic lines carry `"speakerName": "gazda"` and the stitching machine's
  config maps `mic` to `"más"`
- **THEN** the sentence is attributed to `gazda`, in the readable and the structured artifacts

#### Scenario: A recording without the field keeps today's behaviour

- **WHEN** a pre-field recording's mic lines carry only `"speaker": "mic"` and the stitching
  machine's config maps `mic` to `"más"`
- **THEN** the sentence is attributed to `más`, exactly as before

#### Scenario: The recorded label is not fed back through the map

- **WHEN** a line carries `"speakerName": "gazda"` and the config — or an explicit `--speakers`
  override — maps `gazda` to some other string
- **THEN** the sentence is attributed to `gazda` — the recorded label is terminal

#### Scenario: Equal labels do not merge the channels

- **WHEN** a recording's mic and system lines both carry the same recorded `speakerName`, and
  the two channels' speech overlaps
- **THEN** the sentences remain distinct per channel with their overlap marked, and both render
  under the shared label
