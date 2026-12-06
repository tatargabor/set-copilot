## 1. Config

- [x] 1.1 Add `copilot.pollMinIntervalSec` (type, DEFAULTS=60, validation like `pollDwell`) in `src/config.ts`; list it wherever `pollDwell` is documented. [REQ: Ambient returns are spaced by a minimum interval]
- [x] 1.2 Config tests: default 60, `0` honoured, garbage → default. [REQ: Ambient returns are spaced by a minimum interval]

## 2. Poll

- [x] 2.1 Split `early` in `pollDecision` into immediate and ambient; gate ambient and dwell on `sinceLastEmitMs >= minIntervalMs` (negative/unknown = elapsed). [REQ: A poll returns early on a line that should not wait] [REQ: A poll returns once enough new speech has accumulated]
- [x] 2.2 `runPoll`: read `poll-last-emit`, pass elapsed time, write it whenever lines are handed over; wall-input and dead paths unchanged. [REQ: Ambient returns are spaced by a minimum interval]
- [x] 2.3 Tests in `src/poll.test.ts`: one per scenario (held inside the interval, one batch, command/wall-input never held, capture-gone never held, zero = old, missing file). [REQ: Ambient returns are spaced by a minimum interval]

## 3. Skill and docs

- [x] 3.1 `skills/meeting-copilot/SKILL.md` Phase 3: own fresh session, not a long working thread; resume via `attach`. [REQ: Ambient returns are spaced by a minimum interval]
- [ ] 3.2 (deferred: leak gate blocks docs/replay-harness.md on pre-existing private-repo name; patch kept) `docs/replay-harness.md`: scorecards compare only runs with equal `pollMinIntervalSec`; per design D6 check the run record and, if it carries poll settings, record the key there too. [REQ: Ambient returns are spaced by a minimum interval]

## 4. Verify

- [x] 4.1 `npm run build`, `npm test`, `openspec validate poll-batch-interval`; run the built CLI `poll` twice against a scratch runtime dir to show the second ambient trigger is held. [REQ: Ambient returns are spaced by a minimum interval]
