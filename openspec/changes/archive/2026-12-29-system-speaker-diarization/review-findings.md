# Review findings — system-speaker-diarization

## Round 1 — 2026-12-29

Reviewers: adversarial-code-reviewer (blind), rules-conformance-auditor (blind). No CRITICAL.

### Status
| ID | Severity | Summary | Status |
|----|----------|---------|--------|
| M1 | MAJOR | Echo filter drops a line when voices are cut apart | RESOLVED — transcript-poll delta, tasks 3.2 |
| M2 | MAJOR | Continuation rule has no script or stream boundary | RESOLVED — live-transcript-format delta, tasks 2.1 |
| M3 | MAJOR | A word can split after a partial flush | RESOLVED — live-transcript-format delta |
| M4 | MAJOR | Writer hardcodes two buffers in several places | RESOLVED — tasks 2.1, 2.2 |
| M5 | MAJOR | ADDED-only deltas contradict base requirements | RESOLVED — MODIFIED blocks |
| M6 | MAJOR | transcript-recover says voices cannot be separated | RESOLVED — tasks 3.5 |
| M7 | MAJOR | Tasks lack REQ tags; tests only at the end | RESOLVED — tasks.md |
| m1 | MINOR | Rotation repair must stay per channel | RESOLVED — tasks 3.1, stitch delta |
| m2 | MINOR | String labels, probe model, config context, live-run form | RESOLVED — specs, tasks |
| m3 | MINOR | Page line shape unclear | RESOLVED — wall-transcript-page delta |

### Open decisions (the user's)
- A single remote voice is still labelled `system#1` (as the brief asked).
- With a configured system speaker name, a second voice reads `Name#2` although it is someone else.
- Diarization has no off switch.

### Checked and found OK
- (adversarial-code-reviewer) `speaker` keeps two values; no runtime-dir or public-wall invariant touched; no new config key.
- (rules-conformance-auditor) Delta headers, scope sections, capabilities and confidentiality are in order.

## Diff review — 2026-12-29 (code-reviewer via set-verdict, sonnet): PASS

1 MAJOR (a stray fragment moves a later sentence back in time) and 5 MINOR (digit/suffix label
flips, pre-drop words after the reconnect marker, skill wording, one-sided poll test, "v5"
comments). All RESOLVED in the same commit.
