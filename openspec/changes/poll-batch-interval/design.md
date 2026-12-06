## Context

`pollDecision(alive, all, last, dwell)` is pure and decides "ready/dead/wait" per 250 ms tick; `runPoll` loops it, then flushes pending lines (also at `maxWait`). Each poll is a separate process (the skill's Monitor loop re-runs `npx set-copilot poll 60`), so any rate limit needs state on disk.

## Decisions

- **D1: gate in `pollDecision`, via a new `sinceLastEmitMs` / `minIntervalMs` argument.** `early` is split into `immediate` (command, command-abandoned, `command:true`) and `ambient` (urgency, question, silence+speech, dwell). `ready` on ambient only when `sinceLast >= minInterval`. Stays pure and unit-testable. Alternative (sleep in `runPoll` after a trigger) rejected: it would hide the rule from the pure function the tests assert on.
- **D2: `poll-last-emit` holds epoch ms, written by `runPoll` whenever it writes lines to stdout** (any reason, so a timeout flush also restarts the interval). Missing/garbled → treated as infinity. Written next to `poll-offset` with the same plain-file approach; no locking (one poll runs at a time per dir by design).
- **D3: wall-input stays outside the gate** (it already returns before `pollDecision`), as does the dead/capture-gone drain.
- **D4: default 60 = the Monitor loop's own `maxWait`.** With the loop calling `poll 60`, an ambient trigger held until the interval is released at the latest by the timeout flush, so the effective bound is ~one batch per 60 s; the config value matters when `maxWait` is larger or the loop is re-armed.
- **D5: config validation like `pollDwell`:** finite number ≥ 0, floored; else default. Per-machine? No — it is a meeting-style setting, project/user config as `pollDwell`.
- **D6: replay.** A replay is polled by the same consumer, so the gate applies unchanged. The scorecard latency dimensions depend on it; first check whether the run record already carries poll settings (`pollDwell`) — if so add `pollMinIntervalSec` beside it and have comparison treat a mismatch like a scenario-fingerprint mismatch (reported, not scored as a regression). If it carries none, only document the rule in `docs/replay-harness.md` (no new record field in this change).
- **Skill text:** one short paragraph in Phase 3 (own fresh session; each wake re-reads the whole context; resume via `attach`).

## Risks

- Ambient reactions are up to ~60 s later; the operator's instructions (fast lane, wall input) are unaffected. Mitigation: the key, `0` = old.
- Clock changes (NTP step) could make `sinceLast` negative → treated as elapsed (clamp `< 0` to infinity).

## Open Questions

None blocking; D6's record field is decided at apply time by reading the record code.
