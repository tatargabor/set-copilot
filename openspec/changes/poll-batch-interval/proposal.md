## Why

Measured 2026-12-06 (set-core `docs/research/token-usage-2026-12-06.md`): meeting-transcript Monitor events were 6% of a day's main-session tokens — 666 events in 24 h, each waking the listening session once at a ~255k context (~34k weighted tokens per event). `poll` returns early on silence, a question, an urgent line and every 2 speech lines (`pollDwell`), so a live meeting wakes the session every 10–30 s. Ambient reactions do not need that cadence; instructions do, and they have their own lane.

## What Changes

- New config key `copilot.pollMinIntervalSec` (default **60**, `0` = previous behaviour). The ambient early-return triggers — a silence that closes speech, a question, `urgency: high`, the `pollDwell` speech count — are held until that many seconds have passed since the last handover. All lines that arrive meanwhile go out in ONE batch.
- The last-handover time is persisted as `poll-last-emit` in the runtime dir, because every poll is its own process.
- **Never delayed:** fast-lane `command` / `command-abandoned`, `command:true` lines, wall input, and the capture-gone / capture-dead path (drain-before-dead is unchanged). The `maxWait` timeout flush is unchanged.
- `skills/meeting-copilot/SKILL.md`: say that a meeting copilot runs in its own fresh session, not in a long working thread (each wake re-reads the whole context); point at `set-copilot attach` for resuming after a clear.
- `docs/replay-harness.md`: batching raises ambient-reaction latency, so scorecards are comparable only between runs with the same `pollMinIntervalSec`; replay run records are checked for an existing place to carry the setting (see design).
- **BREAKING (behavioural default):** ambient lines now reach the copilot up to ~60 s later than before. Set `copilot.pollMinIntervalSec: 0` to restore the old cadence.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `transcript-poll`: the early-return triggers split into immediate (instructions, end of capture) and ambient (rate-limited by a minimum interval); the dwell requirement is gated by the same interval.

## Impact

- `src/poll.ts` (`pollDecision` gains the interval gate; `runPoll` reads/writes `poll-last-emit`), `src/config.ts` (new key + default + validation), `src/poll.test.ts`, `src/config.test.ts`.
- `skills/meeting-copilot/SKILL.md`, `docs/replay-harness.md`; the rendered policy/config docs if they list `pollDwell`.
- Consumers of the runtime dir: `poll-last-emit` is a new file owned by `poll`; `stop`, `set-repair`, replay need no change (a stale file only delays one ambient trigger by at most the interval).
- Requested by set-core over the bus (2026-12-06T15:22:06.558+01:00).
