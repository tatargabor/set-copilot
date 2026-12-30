## IN SCOPE

- The macOS notification's title and body are always literal text

## OUT OF SCOPE

- Linux notifications: title and body are already separate arguments

## ADDED Requirements

### Requirement: Notification text is always literal

`notify` SHALL show the title and the body exactly as given, whatever characters they hold. No
part of either SHALL be interpreted by the platform's notifier as anything but text.

#### Scenario: Quotes and backslashes on macOS

- **WHEN** `notify` runs on macOS with a body that holds quotes and backslashes
- **THEN** the body is passed as one string whose value equals the given text
