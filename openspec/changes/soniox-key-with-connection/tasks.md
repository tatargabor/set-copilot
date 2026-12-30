## 1. Client and probe

- [x] 1.1 `soniox-rt.ts`: header on every socket (the key trimmed: a stray line end is illegal in a header), no key in the start message [REQ: The real-time key is sent with the connection]
- [x] 1.2 `soniox-probe.ts`: the same with the dummy key [REQ: The real-time key is sent with the connection]
- [x] 1.3 Tests: header on connect and reconnect, no key in either start message, a key with a stray line end [REQ: The real-time key is sent with the connection]
- [x] 1.4 Live: `set-copilot probe` healthy, and real speech transcribed through the built client with the real key [REQ: The real-time key is sent with the connection]
