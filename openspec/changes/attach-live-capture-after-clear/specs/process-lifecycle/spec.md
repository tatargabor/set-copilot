## IN SCOPE

- `set-copilot attach` (read-only discovery of a live meeting capture), the `status` hint.

## OUT OF SCOPE

- Auto-attach inside `poll`, `stop`, `capture` or `loadConfig` runtime-dir resolution.
- Moving, renaming or re-owning a runtime dir.
- Re-keying the mirror follower to a new Claude session (separate change; see design.md).
- The auto-clear reload that tells the new session to run `attach` (owned by set-core).

## ADDED Requirements

### Requirement: A session can discover a live meeting capture it does not own

`set-copilot attach` SHALL scan every runtime dir directly under `<projectRoot>/.set/copilot/` and
report those whose `capture.pid` names a live process (a replay counts, as everywhere) and whose
`capture.output` names a meeting transcript (`transcript.jsonl`); a live dictation is not a
candidate. The caller's own runtime dir SHALL be scanned too, but only when it lies under that
tree — the machine-wide default dir is never a candidate. `attach` SHALL NOT create, rewrite,
reclaim or remove any runtime-dir file and SHALL NOT start, stop or signal any process; it SHALL run
the config preflight in dry-run mode so it never migrates a config. It SHALL NOT choose between
candidates:

- exactly one candidate: print its absolute path on stdout, exit 0;
- none: message on stderr, exit 1;
- more than one: every candidate (dir, PID) on stderr, nothing on stdout, exit 2;
- a config that cannot be loaded: message on stderr, exit 3.

#### Scenario: One live capture under another session's id

- **WHEN** `.set/copilot/old-id/capture.pid` names a live process writing `transcript.jsonl` and the caller's own dir has none
- **THEN** `attach` prints `<projectRoot>/.set/copilot/old-id` and exits 0, and no file changes

#### Scenario: Two live captures is not guessed

- **WHEN** two dirs hold a live meeting capture
- **THEN** `attach` exits 2 with both listed and prints nothing on stdout

#### Scenario: A stale PID file is not a capture

- **WHEN** the only `capture.pid` names a process that no longer exists
- **THEN** `attach` exits 1 and leaves the stale file in place

#### Scenario: A live dictation is not a meeting candidate

- **WHEN** the only live capture writes `dictation.jsonl`
- **THEN** `attach` exits 1

#### Scenario: The default dir of another project is not a candidate

- **WHEN** `SET_COPILOT_DIR` is unset and a capture is live in `/tmp/set-copilot`
- **THEN** `attach` does not report it

## MODIFIED Requirements

### Requirement: status reports the capture state and the file it writes

`status` SHALL print one line stating whether a capture (or replay) is live in the runtime dir —
by the same liveness rule the claim uses — together with the transcript path the owner recorded in
`capture.output` (the dictation transcript path when no owner ever recorded one) and that file's
non-empty line count. When its own dir has no live capture and `attach` would report one or more
meeting captures elsewhere in the project, `status` SHALL follow that line with one more line per
such capture naming its dir and the `set-copilot attach` command; that line SHALL NOT contain the
text `capture: running`. Otherwise the output is exactly the one line.

#### Scenario: A live meeting capture

- **WHEN** a meeting capture is live and has written 12 lines
- **THEN** `status` prints `capture: running`, the meeting transcript path, and `12 lines`

#### Scenario: Nothing ever ran

- **WHEN** `status` runs in a fresh runtime dir
- **THEN** it prints `capture: stopped` with the dictation transcript path and `0 lines`

#### Scenario: Stopped here, running elsewhere

- **WHEN** the session's dir has no live capture and another dir in the project has a live meeting capture
- **THEN** `status` prints `capture: stopped …` followed by a hint naming that dir, without `capture: running`
