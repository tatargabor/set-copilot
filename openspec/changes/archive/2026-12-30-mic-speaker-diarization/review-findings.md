# Review findings — mic-speaker-diarization

## Round 1 — 2026-12-30

Reviewers: adversarial-code-reviewer (blind), rules-conformance-auditor (blind). No CRITICAL.

| ID | Severity | Summary | Status |
|----|----------|---------|--------|
| F1 | MAJOR | The capture wiring is never run live | RESOLVED — task 4.3 |
| F2 | MINOR | The decision needs a named pure helper | RESOLVED — task 1.2 |
| F3 | MINOR | The skill says `mic` = you | RESOLVED — task 3.1 |
| F4 | MINOR | Unseparated channel with a reconnect is unspecified | RESOLVED — stitch delta |

## Diff review — 2026-12-30 (code-reviewer via set-verdict, sonnet): PASS

4 MINOR. Resolved: a stale comment, and the README now names the backend. Accepted: a non-boolean
`audio.diarizeMic` leaves it on without a warning (as specified); a key with another illegal
character stops the capture at start with the header named in the error.
