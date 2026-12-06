# Review findings — attach-live-capture-after-clear

## Round 1 — 2026-12-06

Reviewers: adversarial-code-reviewer (blind), rules-conformance-auditor (blind)

### Status
| ID | Severity | Summary | Status |
|----|----------|---------|--------|
| C1 | CRITICAL | Mirror follower/`stop` drain take the Claude session from the dir name; after adopt the mirror follows a dead transcript, plan said `mirror-follow` unchanged | RESOLVED — design.md decision 7, proposal.md, session-skills spec OUT OF SCOPE + skill says mirror is not resumed (scope narrowed, nothing waived) |
| M1 | MAJOR | SessionEnd hook / `/clear` teardown unexamined (adversarial 2) | RESOLVED — design.md decision 9, tasks 4.2, 4.3 |
| M2 | MAJOR | Skill hardcodes the session-id dir in ~30 lines; base requirement not MODIFIED (both) | RESOLVED — session-skills spec MODIFIED with all 3 base scenarios + new one, design decision 8, task 3.1 |
| M3 | MAJOR | `attach` cannot tell predecessor from another session's meeting/dictation | RESOLVED — meeting captures only, several → exit 2, spec scenarios, tasks 1.3. Residual: a lone live meeting of a parallel session is still adoptable; user decides if `--from <id>` is wanted |
| M4 | MAJOR | Own-dir scan pulls in `/tmp/set-copilot` | RESOLVED — spec: own dir only under `.set/copilot` tree; scenario |
| M5 | MAJOR | Old poll Monitor may survive `/clear` → two pollers on one offset | RESOLVED — skill re-arms only if the old one is silent; task 4.4 measures |
| M6 | MAJOR | Missing IN/OUT OF SCOPE in both deltas (auditor 1) | RESOLVED — both specs |
| M7 | MAJOR | "read-only" vs config preflight migration; exit 1 collision (auditor 6) | RESOLVED — dry-run preflight, exit 3, design decision 6 |
| M8 | MAJOR | Mirror named in skill step without ownership argument (auditor 3) | RESOLVED — same as C1 |
| m1 | MINOR | `status` "one line" base not MODIFIED; hint must not contain `capture: running` | RESOLVED — MODIFIED requirement + scenario |
| m2 | MINOR | `SET_COPILOT_HOME` missing; group 3 had no verification; `cmdStatus` untestable | RESOLVED — tasks 1.3, 2.1, 3.3 |
| m3 | MINOR | `set-repair` would call adopted follower an orphan | RESOLVED — task 3.2 |

### Findings
Details were returned by the two agents in this conversation; the table above is the merged record. Every CRITICAL cite was re-checked: `src/cli.ts:741` (`flag("--session") ?? basename(cfg.runtimeDir)`) and `:791` confirm C1.

### Rules verdicts
Auditor: no rule outright violated beyond the FAILs above (scope sections, MODIFIED alignment, mirror invariant, preflight/`SET_COPILOT_HOME`); all PASS/N-A otherwise.

### Checked and found OK
- (adversarial-code-reviewer) `attach` as a separate command, not a `loadConfig` fallback; refusing to guess among several; no config key; capture/stop/poll code untouched; no wall/redaction exposure; no overlap with other active changes except a note for `speak-follow-tts`.
- (rules-conformance-auditor) traceability tags, new requirement names, capability names, confidentiality, cross-cutting additivity.

### Open decisions (the user's)
- Whether `attach` needs a predecessor filter (`--from <old-id>` passed by the set-core reload) beyond "live meeting capture".
- Follow-up change to re-key the mirror after a clear (reported, not done here).
- `speak-follow-tts` gate checks only the follower's own dir (note for that change).
