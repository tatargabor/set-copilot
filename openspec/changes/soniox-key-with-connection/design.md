## Context

Measured 2026-12-30 with a dummy key: with the header the socket opens, and the refusal still
arrives in band (`error_code: 401`, then a clean close), the same shape as with the key in the
start message. So the existing refusal handling and the probe's reading stay valid.

## Goals / Non-Goals

**Goals:** transcription keeps working after 15 January 2027.
**Non-Goals:** temporary keys; a refusal at the HTTP upgrade, which was not observed.

## Decisions

- **Header only, nothing in the start message.** Repeating the key there is allowed but
  deprecated.
- **Every connection sends it**, reconnects included: they share one code path.

## Risks / Trade-offs

- [A future refusal at the upgrade would be retried like a network drop] → out of scope; the
  reconnecting log line would name the HTTP status.
