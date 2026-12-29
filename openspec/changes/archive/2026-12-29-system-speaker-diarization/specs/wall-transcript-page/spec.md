## IN SCOPE

- The voiced label and turn split on the transcript page

## OUT OF SCOPE

- Any other wall surface

## ADDED Requirements

### Requirement: The page tells voices apart

The transcript page SHALL treat each channel-and-voice as its own speaker, labelled
`<channel label>#<voice>`, where the channel label is the recorded `speakerName`, else the
configured name, else the channel. The line's `speaker` key SHALL be `<channel>#<voice>`, so a
change of voice opens a new turn.

#### Scenario: A voiced line

- **WHEN** a transcript line has `speaker: "system"` and `voice: 2`
- **THEN** the page's line is labelled `system#2`


