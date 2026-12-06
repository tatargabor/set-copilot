## Context

Every per-session path derives from `SET_COPILOT_DIR`, which the skill builds from
`CLAUDE_CODE_SESSION_ID`. A clear changes the id, not the capture. `capturePidPath`/`captureAlive`
already decide liveness; `defaultRecoveryInputs` already enumerates `.set/copilot/*`. See proposal.md.

## Goals / Non-Goals

**Goals:** let a new session find and adopt a live capture explicitly; keep every other command's
dir rule unchanged.
**Non-Goals:** auto-attach inside `poll`/`stop`; changing `loadConfig` runtime-dir resolution;
moving or re-owning a capture's dir; the set-core reload hook.

## Decisions

1. **A separate `attach` command, not a fallback in `loadConfig`.** Making `runtimeDir` silently
   resolve to "whatever capture is live" would let `stop` end a capture the caller never named, and
   would break the invariant that capture and stop use byte-identical paths. `attach` only *prints*;
   the caller opts in by exporting the dir.
2. **Refuse to choose among several.** Two meetings in one project is rare but a wrong guess polls or
   stops the wrong recording. Exit 2 with candidates.
3. **Liveness via the existing `captureAlive`** (PID file + process check), so a stale file is not a
   capture and a replay counts like a capture.
4. **`status` hint is additive text on the same line family** and only when stopped here, so scripts
   reading the healthy case see no change.

## Risks / Trade-offs

- A dir's session-id name is not validated; any dir with a live `capture.pid` qualifies. Acceptable:
  the project's own `.set/` is trusted.
- Long-lived stale PID reuse by an unrelated process yields a false candidate — same weakness as
  the existing ownership check, inherited not added.

## Decisions added by review (round 1)

5. **Candidates are live meeting captures only**, under the project's `.set/copilot/*`. Dictation
   dirs are excluded (adopting another session's dictation and then `stop`-ing it would swallow it),
   and the machine-wide default dir is excluded (another project's capture). Several → exit 2.
6. **`attach` runs the config preflight dry** (like `backfill --check`), so "read-only" is literally
   true; a fatal config exits 3 so exit 1 keeps meaning "none".
7. **The mirror is not resumed.** `mirror-follow` and the `stop` drain take the Claude session from
   `basename(runtimeDir)` (`src/cli.ts:741`, `:791`), and `mirror-offset` is a bare byte offset. After
   adoption the old follower may still hold `mirror.pid`, and a new one would apply that offset to a
   different transcript. The skill states plainly that mirroring is off; re-keying is a follow-up.
8. **Skill edit:** after adopt, the skill tells the session to substitute the printed dir for the
   session-id path in every command, the fork mandate and `stop` included (shell state does not
   persist across tool calls, so a variable cannot carry it).
9. **Teardown:** an adopted capture ends by explicit `stop` against the adopted dir or by
   `--max-minutes`. This repo's SessionEnd hook stops `.set/copilot/$CLAUDE_CODE_SESSION_ID`, i.e.
   the new empty dir — harmless but it does not end the adopted capture; the skill says so. Which id
   that hook sees on `/clear` is to be measured in task 4.3 and recorded here.
10. **Old Monitor:** whether a poll Monitor survives `/clear` is to be measured (task 4.4). The skill
    re-arms only when no notifications from the earlier Monitor still arrive. (The skill's own cap is
    `timeout_ms: 7200000`; the 30 min figure in the field report is the consumer's.)

### Reproduction (field defect)

Documented CLI reproduction, recorded at apply time in this file: start a detached capture under
`SET_COPILOT_DIR=<tmp>/.set/copilot/A`, run `status` with `SET_COPILOT_DIR=<tmp>/.set/copilot/B`
(before: `capture: stopped` only; after: plus the hint), then `attach`.

### Recorded reproduction (apply, 2026-12-06)

Temp project, a live `sleep` PID standing in for the capture in `.set/copilot/A` (`capture.output` →
`transcript.jsonl`), caller's `SET_COPILOT_DIR` = `.set/copilot/B`, `SET_COPILOT_HOME` = tmp:

- `status` in B before: `capture: stopped · transcript: …/B/dictation.jsonl (0 lines)` and nothing else.
  After: the same line plus `a live meeting capture (pid N) records in …/A — run \`set-copilot attach\` to adopt it`.
- `status` in A: `capture: running …`, no hint.
- `attach` from B: prints `…/A`, exit 0; a before/after md5 of every file in the project is identical.
- Two live dirs: exit 2, both on stderr, stdout empty. Capture killed: exit 1.
- Not measured here (needs a real `/clear`): tasks 4.3 (session id seen by the SessionEnd hook) and
  4.4 (does a poll Monitor survive `/clear`). The skill is written to be safe either way (explicit
  `stop` on the adopted dir; re-arm only if the old Monitor is silent).
