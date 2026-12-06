## Why

An automatic clear or compact gives a Claude Code session a new `CLAUDE_CODE_SESSION_ID`, while a
detached capture started earlier keeps recording in `.set/copilot/<old-session-id>/`. Measured
2026-12-06 in a live meeting (requested over the bus by a consumer project): the new session's
`status` read the default dir and said "capture: stopped" while the capture ran, the skill's
`${CLAUDE_CODE_SESSION_ID}` pointed at a dir with no capture, and the poll Monitor (30 min cap)
expired with nothing re-arming it. The meeting thread was lost until someone re-attached by hand.

## What Changes

- New read-only subcommand `set-copilot attach`: scans `<projectRoot>/.set/copilot/*/` for dirs whose
  `capture.pid` names a live process writing a meeting transcript (dictations and the default
  `/tmp` dir are never candidates). One → print its absolute path, exit 0. None → exit 1. Several →
  exit 2 listing them; it never guesses. Bad config → exit 3. Runs the config preflight dry.
- `set-copilot status` keeps reading its own runtime dir, but when that dir has no live capture and
  another dir in the project does, it appends a one-line hint naming that dir and the `attach` command.
- `meeting-copilot` skill: a new "Resuming after a clear" step — when the session has no capture in
  its own scoped dir, run `attach`, use the printed dir as `SET_COPILOT_DIR` for `prompt`, `poll`,
  `status`, `stop` and the mirror, and re-arm the poll Monitor. The poll offset lives in the dir, so
  nothing is lost.
- The per-session directory requirement gains one explicit exception: an attached dir, used
  byte-identically in every later command.
- `poll`, `stop`, `capture` and `mirror-follow` code is unchanged: they act only on the dir they are
  given. The mirror is NOT resumed after a clear (its follower derives the Claude session from the
  dir name); the skill says so. Re-keying it is a follow-up change.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
- `process-lifecycle`: adds `attach`; MODIFIES `status` (hint line).
- `session-skills`: MODIFIES the per-session directory requirement (attached-dir exception); adds the
  resume-after-clear requirement.

## Impact

- `src/cli.ts` (new `attach` command, `cmdStatus` hint), a small pure helper next to `capturePidPath`
  / `captureAlive` for the scan, `src/*.test.ts`, `skills/meeting-copilot/SKILL.md`, `skills/set-repair/SKILL.md` (an adopted dir is not an orphan), `set-copilot help`.
- Out of scope, owned by set-core: the auto-clear reload telling the new session to run `attach`.
- No config key, no runtime-dir file format change, no change to ownership or hand-over rules.
