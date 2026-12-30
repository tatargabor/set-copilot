## IN SCOPE

- The API key is sent with the real-time connection, by the capture and by the probe

## OUT OF SCOPE

- The chunked backend, temporary keys, and a refusal at the HTTP upgrade

## ADDED Requirements

### Requirement: The real-time key is sent with the connection

Every real-time WebSocket, a reconnect included, SHALL send the API key in the connection's
`Authorization: Bearer <key>` header. The start message SHALL NOT carry a key.
`set-copilot probe` SHALL authenticate the same way with its dummy key.

#### Scenario: A connection opens

- **WHEN** a real-time channel connects or reconnects
- **THEN** the connection carries the header and the start message holds no key

#### Scenario: The probe on a healthy path

- **WHEN** `set-copilot probe` runs and the service refuses the dummy key in band with 401
- **THEN** the probe reports the path healthy and exits 0
