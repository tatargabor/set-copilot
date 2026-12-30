# Review findings — notify-text-is-literal

## Round 1 — 2026-12-30

Reviewers: adversarial-code-reviewer (blind), rules-conformance-auditor (blind). No CRITICAL.

| ID | Severity | Summary | Status |
|----|----------|---------|--------|
| F1 | MAJOR | The fix is written before the review | RESOLVED — urgent security exception, reviewed after the fact, spec in the same commit |
| F2 | MAJOR | A Linux text that starts with a dash is read as an option | RESOLVED — task 1.4, scope widened |
| F3 | MINOR | `notify "t" --critical` takes the flag as the body | DEFERRED — separate behaviour, reported |
