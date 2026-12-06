## 1. Discovery helper and command

- [ ] 1.1 Add a pure scan helper (live meeting captures under `.set/copilot/*`, own dir only if under that tree) reusing `captureAlive` and `capture.output` [REQ: A session can discover a live meeting capture it does not own]
- [ ] 1.2 Add `set-copilot attach` (exit 0/1/2/3, read-only, dry-run config preflight) and list it in `help` [REQ: A session can discover a live meeting capture it does not own]
- [ ] 1.3 Unit tests: one live, none, two live, stale PID, live dictation excluded, default dir excluded; any CLI-spawning test sets `SET_COPILOT_HOME` and `SET_COPILOT_DIR` [REQ: A session can discover a live meeting capture it does not own]

## 2. Status hint

- [ ] 2.1 Pure `statusHint(...)` helper; `cmdStatus` appends it only when stopped here and live elsewhere, never containing `capture: running`; tests [REQ: status reports the capture state and the file it writes]

## 3. Skill

- [ ] 3.1 Add the "Resuming after a clear" step to `skills/meeting-copilot/SKILL.md`: attach, substitute the dir in every command family (prompt, poll, status, stop, wall-emit, fork mandate), re-arm poll unless the old Monitor still reports, ask on several, say the mirror is not resumed, teardown note [REQ: The meeting-copilot skill resumes a capture after a clear]
- [ ] 3.2 `skills/set-repair/SKILL.md`: a live follower in a dir whose session ended is not an orphan when that dir holds a live capture [REQ: The meeting-copilot skill resumes a capture after a clear]
- [ ] 3.3 Walk the documented skill sequence against a detached test capture and record the output [REQ: The meeting-copilot skill resumes a capture after a clear]

## 4. Verification

- [ ] 4.1 `npm run build` and `npm test`; run `attach` twice against a live detached capture and show nothing changed
- [ ] 4.2 Record the field reproduction (design.md) before/after
- [ ] 4.3 Measure which session id this repo's SessionEnd hook sees on `/clear`; record in design.md
- [ ] 4.4 Measure whether a poll Monitor survives `/clear`; record in design.md
- [ ] 4.5 `openspec validate attach-live-capture-after-clear --strict`
