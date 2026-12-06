## IN SCOPE

- The meeting-copilot skill resumes polling against an attached capture after a clear.
- The per-session directory requirement admits one explicit exception: an attached dir.

## OUT OF SCOPE

- Resuming the chat→wall mirror after a clear (the follower derives its session from the dir name).
- Starting a capture from the resume step.

## MODIFIED Requirements

### Requirement: Every skill command runs against one per-session runtime directory

Every set-copilot command a session skill issues — capture, stop, status, digest, prompt, path,
poll, wall, wall-emit, wall-stop, mirror-follow, doctor — SHALL be scoped to the runtime directory
`$PWD/.set/copilot/${CLAUDE_CODE_SESSION_ID:-shared}`, written byte-identically in every command of
the skill, including the start and the stop of the same session. The one exception is a session
that attached to a capture started by an earlier session (after a clear): it SHALL use the dir
`set-copilot attach` printed in place of that path, again byte-identically in every command it
issues from then on, including `stop` and any fork mandate.

The directory is how commands find each other: `stop` locates the capture through the PID file in
it, and the keyword index, transcript, poll offset and wall state all live there. A command scoped
differently from its partner silently talks past it — a `stop` outside the directory looks in the
global runtime dir and can kill another session's capture; a `digest` outside it leaves the
capture without a keyword index, so no line is ever topic-tagged. Scoping per Claude session (the
id is the conversation's own id) is what keeps parallel sessions from overwriting each other's
recording, and scoping under the project rather than the shared temp dir is what keeps a meeting
from being lost to a reboot or a second session from being refused outright. The `shared`
fallback applies only when the harness provides no session id.

#### Scenario: Dictation start and stop resolve the same directory

- **WHEN** `/ds` starts a capture and `/dd` later stops it in the same Claude session
- **THEN** both commands run with the identical `SET_COPILOT_DIR`, and `stop` finds that session's
  capture through the PID file in it

#### Scenario: Two parallel sessions do not collide

- **WHEN** two Claude sessions in the same project each start a dictation
- **THEN** each capture writes into its own `.set/copilot/<session-id>/` directory, and stopping one
  leaves the other recording

#### Scenario: Every meeting-copilot command shares the directory

- **WHEN** the meeting copilot runs digest, prompt, capture, wall, poll, wall-emit, status and stop
  over one session
- **THEN** each of those commands carries the same `SET_COPILOT_DIR` prefix

#### Scenario: An attached session uses the attached dir everywhere

- **WHEN** a session attached to `.set/copilot/old-id` runs prompt, poll, status, wall-emit and stop
- **THEN** every one carries that same dir, not its own session id

## ADDED Requirements

### Requirement: The meeting-copilot skill resumes a capture after a clear

When the user is in a meeting and the session finds no capture in its own scoped dir (after a clear
or compact), the `meeting-copilot` skill SHALL tell it to run `set-copilot attach`: on one result,
use that dir for every later command, reload the policy with `prompt`, and re-arm the poll Monitor
(unless notifications from the earlier Monitor are still arriving), without restarting the capture
and with no chat message beyond one line. On several candidates it SHALL ask the user which one. It
SHALL NOT start a capture, and SHALL say aloud that the wall mirror is not resumed. When the user
later stops the meeting, `stop` SHALL run against the attached dir.

#### Scenario: Resume after an automatic clear

- **WHEN** the new session's `status` says stopped and `attach` prints one dir
- **THEN** the skill directs the session to re-run `prompt` and the poll Monitor against that dir,
  and the poll continues from the stored offset

#### Scenario: Several live meetings

- **WHEN** `attach` exits 2
- **THEN** the skill asks the user which dir, and attaches to none until answered
