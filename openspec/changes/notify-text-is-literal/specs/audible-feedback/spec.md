## IN SCOPE

- The notification's title and body are never read as script (macOS) or as options (Linux)

## OUT OF SCOPE

- Markup in the body that a Linux notification server chooses to render

## ADDED Requirements

### Requirement: Notification text is always literal

`notify` SHALL hand the title and the body to the platform's notifier as given, whatever
characters they hold. No part of either SHALL be interpreted as script or as an option.

#### Scenario: Quotes and backslashes on macOS

- **WHEN** `notify` runs on macOS with a body that holds quotes and backslashes
- **THEN** the body is passed as one string whose value equals the given text

#### Scenario: A body that starts with a dash on Linux

- **WHEN** `notify` runs on Linux with the body `-x marks the spot`
- **THEN** the notification is raised with that body
